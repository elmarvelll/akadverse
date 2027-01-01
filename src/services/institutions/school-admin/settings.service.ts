// The institution admin's Configuration Panel: the university's name, website and logo, and its modules. Every change
// is audited.
import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { createSignedDownloadUrl, createSignedUploadUrl, getObjectSize, removeObject } from "@/lib/storage/supabase-storage";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { recordAudit } from "@/services/audit/record-audit";
import { openWorkspace, readWorkspace, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { safeWebsite } from "@/services/institutions/directory";
import { onboardingBucket } from "@/services/institutions/onboarding/config";
import { ensureOnboardingBucket } from "@/services/institutions/onboarding/request.service";
import { readChecklist } from "./stage.service";

export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
const LOGO_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg" };
const LOGO_LINK_SECONDS = 300;
// Marketplace isn't here: it isn't separated by university yet, so only a super admin switches it.
const SWITCHES = { elearning: "elearningEnabled", productivity: "productivityEnabled" } as const;

const folder = (institutionId: string) => `schools/${institutionId}/`;
/** Changes whenever the logo does, so browsers fetch the new one. Null when there is no logo. */
const versionOf = (logoPath: string | null) => logoPath?.split("/").pop() ?? null;

/** Locks the school's row, so two admins saving at once apply one after the other, and returns it as it is now. */
async function lockSchool(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT "id" FROM "Institution" WHERE "id" = ${id} FOR UPDATE`;
  return tx.institution.findUniqueOrThrow({ where: { id }, select: { name: true, website: true, supportEmail: true, logoPath: true, elearningEnabled: true, productivityEnabled: true } });
}
const audit = (tx: Prisma.TransactionClient, admin: SchoolAdmin, action: string, before: Prisma.InputJsonValue, after: Prisma.InputJsonValue) =>
  recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action, targetType: "Institution", targetId: admin.institutionId, before, after });

export async function readLogoVersion(institutionId: string) {
  return versionOf((await prisma.institution.findUnique({ where: { id: institutionId }, select: { logoPath: true } }))?.logoPath ?? null);
}

export async function readSettings(admin: SchoolAdmin) {
  const [school, workspace] = await Promise.all([
    prisma.institution.findUniqueOrThrow({ where: { id: admin.institutionId }, select: { name: true, website: true, supportEmail: true, logoPath: true, stage: true, elearningEnabled: true, productivityEnabled: true, marketplaceEnabled: true } }),
    readWorkspace(admin.institutionId),
  ]);
  return {
    details: { name: school.name, website: school.website ?? "", supportEmail: school.supportEmail ?? "", logo: versionOf(school.logoPath) },
    modules: {
      // Past setup, E-Learning works only once the school's workspace is open, so until then it shows as off.
      elearning: school.elearningEnabled && (school.stage === "SETUP" || workspace.isReady),
      productivity: school.productivityEnabled, marketplace: school.marketplaceEnabled,
    },
  };
}
export type SchoolSettings = Awaited<ReturnType<typeof readSettings>>;

async function saveDetails(admin: SchoolAdmin, input: Record<string, unknown>) {
  const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
  if (name.length < 3 || name.length > 200) throw badRequest("Enter your university's name (3 to 200 characters), for example University of Science.");
  const typed = typeof input.website === "string" ? input.website.trim() : "";
  const website = typed ? safeWebsite(/^https?:\/\//i.test(typed) ? typed : `https://${typed}`) : null;
  if (typed && !website) throw badRequest("Enter your university's website, for example https://university.edu.");
  const support = typeof input.supportEmail === "string" ? input.supportEmail.trim().toLowerCase() : "";
  if (support && (support.length > 254 || !/^[^\s@<>?&]+@[^\s@<>?&]+\.[a-z]{2,}$/.test(support))) throw badRequest("Enter a full support email, for example ict@university.edu, or leave it empty.");
  await prisma.$transaction(async (tx) => {
    const before = await lockSchool(tx, admin.institutionId);
    // Left out by the caller: stays as it is.
    const supportEmail = input.supportEmail === undefined ? before.supportEmail : support || null;
    if (before.name === name && before.website === website && before.supportEmail === supportEmail) return;
    // People choose their school by name when they sign up, so no two may look the same.
    if (before.name !== name && await tx.institution.findFirst({ where: { id: { not: admin.institutionId }, name: { equals: name, mode: "insensitive" } }, select: { id: true } })) throw conflict("Another university on AkadVerse already uses this name.");
    await tx.institution.update({ where: { id: admin.institutionId }, data: { name, website, supportEmail } });
    await audit(tx, admin, "INSTITUTION_DETAILS_SAVED", { name: before.name, website: before.website, supportEmail: before.supportEmail }, { name, website, supportEmail });
  });
}

async function setModule(admin: SchoolAdmin, input: Record<string, unknown>) {
  const name = input.module;
  if (name !== "elearning" && name !== "productivity") throw badRequest("Only AkadVerse can change this module.");
  if (typeof input.on !== "boolean") throw badRequest("Turn the module on or off.");
  const field = SWITCHES[name], on = input.on;
  if (name === "elearning" && on && admin.institution.stage !== "SETUP") {
    // During setup, opening staff sign-up opens the workspace. After it, turning E-Learning on does.
    if (!(await readChecklist(admin)).complete) throw conflict("Finish every setup step on the Overview page first, then turn on E-Learning.");
    await openWorkspace(admin.institutionId);
  }
  await prisma.$transaction(async (tx) => {
    const before = await lockSchool(tx, admin.institutionId);
    if (before[field] === on && name !== "elearning") return;
    await tx.institution.update({ where: { id: admin.institutionId }, data: { [field]: on } });
    await audit(tx, admin, "INSTITUTION_MODULES_CHANGED", { [field]: !on }, { [field]: on });
  });
}

/** A one-time link the browser uploads the new logo to. Nothing changes until saveLogo. */
export async function logoUploadUrl(admin: SchoolAdmin, input: Record<string, unknown>) {
  const extension = Object.hasOwn(LOGO_TYPES, String(input.mimeType)) ? LOGO_TYPES[String(input.mimeType)] : null;
  if (!extension) throw badRequest("Upload the logo as a PNG or JPG.");
  const size = Number(input.size);
  if (!Number.isSafeInteger(size) || size <= 0) throw badRequest("The logo file is empty. Choose the file again.");
  if (size > LOGO_MAX_BYTES) throw badRequest("The logo is larger than 2 MB. Choose a smaller file.");
  await ensureOnboardingBucket();
  return createSignedUploadUrl(onboardingBucket(), `${folder(admin.institutionId)}logo-${randomUUID()}.${extension}`);
}

/** Saves an uploaded logo, or removes the logo when `path` is null. */
async function saveLogo(admin: SchoolAdmin, path: unknown) {
  if (path !== null) {
    // Only a file this school's own upload link made.
    const own = typeof path === "string" && path.startsWith(folder(admin.institutionId)) && /^logo-[0-9a-f-]{36}\.(png|jpg)$/.test(path.slice(folder(admin.institutionId).length));
    if (!own) throw badRequest("Upload the logo again.");
    const size = await getObjectSize(onboardingBucket(), path);
    if (size === null) throw badRequest("The logo didn't finish uploading. Upload it again.");
    if (size > LOGO_MAX_BYTES) {
      await removeObject(onboardingBucket(), path).catch(() => {});
      throw badRequest("The logo is larger than 2 MB. Choose a smaller file.");
    }
  }
  const logoPath = path as string | null;
  const old = await prisma.$transaction(async (tx) => {
    const before = await lockSchool(tx, admin.institutionId);
    if (before.logoPath === logoPath) return null;
    await tx.institution.update({ where: { id: admin.institutionId }, data: { logoPath } });
    await audit(tx, admin, logoPath ? "INSTITUTION_LOGO_CHANGED" : "INSTITUTION_LOGO_REMOVED", { logo: versionOf(before.logoPath) }, { logo: versionOf(logoPath) });
    return before.logoPath;
  });
  // The logo sent with the school's request to join stays with that request.
  if (old?.startsWith(folder(admin.institutionId))) await removeObject(onboardingBucket(), old).catch(() => console.warn("[institution-admin] old logo left in storage", { institutionId: admin.institutionId }));
}

/** A short-lived link to the school's logo. */
export async function logoLink(admin: SchoolAdmin) {
  const school = await prisma.institution.findUnique({ where: { id: admin.institutionId }, select: { logoPath: true } });
  if (!school?.logoPath) throw notFound("Your university has no logo yet.");
  return { url: await createSignedDownloadUrl(onboardingBucket(), school.logoPath, null, LOGO_LINK_SECONDS), seconds: LOGO_LINK_SECONDS };
}

/** { action: "details", name, website, supportEmail } | { action: "module", module, on } | { action: "logo", path } */
export async function saveSettings(admin: SchoolAdmin, input: Record<string, unknown>) {
  switch (input.action) {
    case "details": await saveDetails(admin, input); break;
    case "module": await setModule(admin, input); break;
    case "logo": await saveLogo(admin, input.path ?? null); break;
    default: throw badRequest("Choose what to change.");
  }
  invalidateInstitutionSignupCache(admin.institutionId);
  return readSettings(admin);
}
