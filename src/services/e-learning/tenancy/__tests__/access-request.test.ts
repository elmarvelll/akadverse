import "@tests/helpers/env";
import { before, it, mock } from "node:test";
import assert from "node:assert/strict";

type Membership = { institutionId: string; isActive: boolean; requestedRole: string; emailVerifiedAt: Date | null; staffStatus: string; institution: { isActive: boolean; isApproved: boolean; elearningEnabled: boolean } };
let user: { id: string; role: string; institutionMembership: Membership } | null;
let session: { user: { id: string; role: string } } | null;
let ready = true;
const base = { $extends: (): unknown => base };
mock.module("next-auth", { namedExports: { getServerSession: async () => session } });
mock.module("@/auth", { namedExports: { authOptions: {} } });
mock.module("@/lib/database/prisma", { namedExports: { prisma: { user: { findUnique: async () => user } } } });
mock.module("@/lib/database/elearning", { namedExports: {
  elearningBaseClient: base,
  elearningDb: { academicWorkspace: { findUnique: async () => ({ isReady: ready, semesterNames: ["First", "Second"] }) } },
  verifiedMemberships: async () => new Map(),
} });
let requireElearningRole: typeof import("../../shared/auth").requireElearningRole;
before(async () => { ({ requireElearningRole } = await import("../../shared/auth")); });
function reset() {
  user = { id: "member", role: "dapu", institutionMembership: {
    institutionId: "school", isActive: true, requestedRole: "dapu", emailVerifiedAt: new Date(), staffStatus: "APPROVED",
    institution: { isActive: true, isApproved: true, elearningEnabled: true },
  } };
  session = { user: { id: "member", role: "dapu" } };
  ready = true;
}
it("retains the role gate after sharing identity and academic access resolution", async () => {
  reset();
  assert.equal((await requireElearningRole(["dapu"])).user.id, "member");
  await assert.rejects(requireElearningRole(["student"]), { status: 403 });
  session = null;
  await assert.rejects(requireElearningRole(["dapu"]), { status: 401 });
});
it("refuses changed membership, institution and workspace eligibility on later requests", async () => {
  const cases: (() => void)[] = [
    () => { user!.role = "student"; },
    () => { user!.institutionMembership.isActive = false; },
    () => { user!.institutionMembership.emailVerifiedAt = null; },
    () => { user!.institutionMembership.staffStatus = "PENDING"; },
    () => { user!.institutionMembership.institution.isActive = false; },
    () => { user!.institutionMembership.institution.isApproved = false; },
    () => { user!.institutionMembership.institution.elearningEnabled = false; },
    () => { ready = false; },
  ];
  for (const change of cases) {
    reset();
    assert.equal((await requireElearningRole(["dapu"])).user.id, "member");
    change();
    await assert.rejects(requireElearningRole(["dapu"]), { status: 403 });
  }
});
