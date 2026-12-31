import { badRequest, ServiceError } from "@/lib/service-error";
export async function boundedRequestBody(request: Request, limit = 3 * 1024 * 1024) {
  if (Number(request.headers.get("content-length") ?? 0) > limit) throw new ServiceError(413, "The upload request is too large.");
  if (!request.body) throw badRequest("A request body is required.");
  const reader = request.body.getReader(), chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) { const value = await reader.read(); if (value.done) break; length += value.value.byteLength; if (length > limit) { await reader.cancel(); throw new ServiceError(413, "The upload request is too large."); } chunks.push(value.value); }
  } finally { reader.releaseLock(); }
  const result = new Uint8Array(length); let offset = 0;
  for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.byteLength; }
  return result;
}
