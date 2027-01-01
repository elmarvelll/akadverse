// /api/storage/local/{upload|download}/<bucket>/<path...>?exp=…&sig=…
//
// LOCAL DEVELOPMENT ONLY: serves the signed URLs issued by src/lib/storage/local-storage.ts (STORAGE_DRIVER=local).
// PUT stores one uploaded file; GET returns one file. Both refuse anything without a valid, unexpired signature, so
// this route grants nothing the server didn't already authorize. src/proxy.ts lets a signed PUT through without a
// session (as Supabase does, for /onboard); a GET still needs a signed-in user.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { CANONICAL_MIME, MAX_MATERIAL_BYTES, extensionOf } from "@/lib/course-materials/config";
import { ServiceError } from "@/lib/service-error";
import { isLocalStorage, localFilePath, verifyLocalSignature, type LocalOp } from "@/lib/storage/local-storage";

type Params = { params: Promise<{ key: string[] }> };

async function resolve(req: Request, params: Params["params"], op: LocalOp) {
  if (!isLocalStorage()) return { error: new Response(null, { status: 404 }) };
  const [routeOp, bucket, ...rest] = (await params).key;
  const objectPath = rest.join("/");
  if (routeOp !== op || !bucket || !objectPath) return { error: new Response(null, { status: 404 }) };
  const q = new URL(req.url).searchParams;
  if (!verifyLocalSignature(op, bucket, objectPath, q.get("exp"), q.get("sig"))) return { error: Response.json({ error: "This link has expired or is invalid." }, { status: 403 }) };
  try {
    return { file: localFilePath(bucket, objectPath), objectPath, query: q };
  } catch (e) {
    if (e instanceof ServiceError) return { error: Response.json({ error: e.message }, { status: e.status }) };
    throw e;
  }
}

export async function PUT(req: Request, { params }: Params) {
  const r = await resolve(req, params, "upload");
  if (r.error) return r.error;
  const declared = Number(req.headers.get("content-length"));
  if (declared > MAX_MATERIAL_BYTES) return Response.json({ error: "File too large." }, { status: 413 });
  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length > MAX_MATERIAL_BYTES) return Response.json({ error: "File too large." }, { status: 413 });
  await mkdir(path.dirname(r.file), { recursive: true });
  try {
    // "wx": never overwrite an existing object (Supabase's x-upsert: false).
    await writeFile(r.file, bytes, { flag: "wx" });
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "EEXIST") return Response.json({ error: "That file already exists." }, { status: 409 });
    throw e;
  }
  return Response.json({ Key: r.objectPath });
}

export async function GET(req: Request, { params }: Params) {
  const r = await resolve(req, params, "download");
  if (r.error) return r.error;
  let bytes: Buffer;
  try {
    // Uploaded local files exist only at runtime; exclude them from build tracing.
    bytes = await readFile(/* turbopackIgnore: true */ r.file);
  } catch {
    return Response.json({ error: "This file is no longer available." }, { status: 404 });
  }
  const download = r.query.get("download");
  const type = CANONICAL_MIME[extensionOf(download ?? r.objectPath)] ?? "application/octet-stream";
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": type,
      "Content-Length": String(bytes.length),
      "Content-Disposition": download ? `attachment; filename*=UTF-8''${encodeURIComponent(download)}` : "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
