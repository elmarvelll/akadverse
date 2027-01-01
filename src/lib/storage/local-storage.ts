// src/lib/storage/local-storage.ts
//
// LOCAL DEVELOPMENT ONLY: a drop-in stand-in for Supabase Storage that keeps course-material files on this machine's
// disk, so uploads and the Study Zone viewer work without any cloud project. Turned on with STORAGE_DRIVER=local
// (see src/lib/storage/supabase-storage.ts, which delegates here). Refused on Vercel, whose filesystem is temporary.
//
//   STORAGE_DRIVER=local          use this driver
//   LOCAL_STORAGE_DIR             optional, default ".local-storage" (relative to the project root; git-ignored)
//
// It keeps the same security shape as the Supabase flow: the browser only ever gets short-lived URLs that the server
// signed (HMAC with NEXTAUTH_SECRET) after its own authorization checks, and those URLs are served by
// src/app/api/storage/local/[...key]/route.ts, which verifies the signature before touching the disk.

import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, open, rm, stat } from "node:fs/promises";
import path from "node:path";
import { ServiceError } from "@/lib/service-error";

export const LOCAL_STORAGE_ROUTE = "/api/storage/local";
export type LocalOp = "upload" | "download";

const UPLOAD_URL_TTL_SECONDS = 2 * 60 * 60; // same as a Supabase signed upload URL

export function isLocalStorage() {
  if (process.env.STORAGE_DRIVER !== "local") return false;
  if (process.env.VERCEL) throw new ServiceError(503, "Local file storage can't be used on a deployed server. Configure Supabase Storage instead.");
  return true;
}

function secret() {
  const s = process.env.NEXTAUTH_SECRET;
  if (!s) throw new ServiceError(503, "Local file storage needs NEXTAUTH_SECRET to sign file links.");
  return s;
}

// Local files are created at runtime and must never be bundled into a deployment.
const root = () => path.resolve(/* turbopackIgnore: true */ process.env.LOCAL_STORAGE_DIR || ".local-storage");

// The file on disk for bucket/path. Never resolves outside the storage folder.
export function localFilePath(bucket: string, objectPath: string) {
  const base = root();
  const full = path.resolve(base, bucket, objectPath);
  if (!bucket || !objectPath || bucket.includes("/") || bucket.includes("..") || objectPath.split("/").includes("..") || !full.startsWith(base + path.sep)) {
    throw new ServiceError(400, "Invalid file path.");
  }
  return full;
}

const signature = (op: LocalOp, bucket: string, objectPath: string, exp: number) =>
  createHmac("sha256", secret()).update(`${op}\n${bucket}\n${objectPath}\n${exp}`).digest("base64url");

export function verifyLocalSignature(op: LocalOp, bucket: string, objectPath: string, exp: string | null, sig: string | null) {
  const expiry = Number(exp);
  if (!sig || !Number.isInteger(expiry) || expiry * 1000 < Date.now()) return false;
  const expected = Buffer.from(signature(op, bucket, objectPath, expiry));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

function signedUrl(op: LocalOp, bucket: string, objectPath: string, ttlSeconds: number) {
  localFilePath(bucket, objectPath); // reject bad paths before handing out a URL
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const query = new URLSearchParams({ exp: String(exp), sig: signature(op, bucket, objectPath, exp) });
  return `${LOCAL_STORAGE_ROUTE}/${op}/${encodeURIComponent(bucket)}/${encodePath(objectPath)}?${query}`;
}

export async function localCreateSignedUploadUrl(bucket: string, objectPath: string) {
  return { uploadUrl: signedUrl("upload", bucket, objectPath, UPLOAD_URL_TTL_SECONDS), path: objectPath };
}

export async function localGetObjectSize(bucket: string, objectPath: string): Promise<number | null> {
  try {
    const s = await stat(/* turbopackIgnore: true */ localFilePath(bucket, objectPath));
    return s.isFile() ? s.size : null;
  } catch {
    return null;
  }
}

export async function localRemoveObject(bucket: string, objectPath: string) {
  await rm(localFilePath(bucket, objectPath), { force: true });
}

export async function localRemoveFolder(bucket: string, folder: string) {
  await rm(localFilePath(bucket, folder), { recursive: true, force: true });
}

export async function localCreateSignedDownloadUrl(bucket: string, objectPath: string, downloadName: string | null, expiresInSeconds = 60) {
  // Same behaviour as Supabase when the record exists but the file doesn't.
  if ((await localGetObjectSize(bucket, objectPath)) === null) throw new ServiceError(404, "This file is no longer available. Please contact your lecturer.");
  const url = signedUrl("download", bucket, objectPath, expiresInSeconds);
  return downloadName === null ? url : `${url}&download=${encodeURIComponent(downloadName)}`;
}

export async function localEnsureBucket(bucket: string) {
  const dir = path.resolve(root(), bucket);
  try {
    await stat(/* turbopackIgnore: true */ dir);
    return "updated" as const;
  } catch {
    await mkdir(dir, { recursive: true });
    return "created" as const;
  }
}

/** Server-side bounded inspection of an already authorized object; never relaxes the HTTP download gate. */
export async function localReadObjectPrefix(bucket:string,objectPath:string,count:number){
 if(!Number.isInteger(count)||count<1||count>8*1024*1024)throw new ServiceError(400,"Invalid object inspection size.");
 const handle=await open(/* turbopackIgnore: true */ localFilePath(bucket,objectPath),'r');
 try{const bytes=Buffer.alloc(count);const result=await handle.read(bytes,0,count,0);return bytes.subarray(0,result.bytesRead);}finally{await handle.close();}
}
