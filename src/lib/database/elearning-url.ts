import { runtimeDatabaseUrl, type DatabasePoolOptions } from "./runtime-url";

// Transaction pooling remains the default for deployments. A persistent development
// server may explicitly choose session pooling after checking its connection budget.
export function elearningRuntimeUrl(value: string | undefined, options: DatabasePoolOptions = {}): string | undefined {
  const result = runtimeDatabaseUrl(value, { ...options, mode: options.mode ?? "transaction" });
  if (!result) return result;
  const url = new URL(result);
  if (url.hostname.endsWith(".pooler.supabase.com") && url.port === "6543" && !url.searchParams.has("connection_limit")) {
    url.searchParams.set("connection_limit", "2");
  }
  return url.toString();
}
