export interface DatabasePoolOptions { mode?: "session" | "transaction"; connectionLimit?: number }

/** Explicit per-deployment options; defaults preserve the existing connection strategy. */
export function databasePoolOptions(): DatabasePoolOptions {
  const mode = process.env.DB_POOL_MODE;
  const limit = process.env.DB_CONNECTION_LIMIT;
  if (mode && mode !== "session" && mode !== "transaction") throw new Error("DB_POOL_MODE must be session or transaction.");
  const connectionLimit = limit ? Number(limit) : undefined;
  if (connectionLimit !== undefined && (!Number.isInteger(connectionLimit) || connectionLimit < 1 || connectionLimit > 100)) {
    throw new Error("DB_CONNECTION_LIMIT must be an integer from 1 to 100.");
  }
  return { mode: mode === "session" || mode === "transaction" ? mode : undefined, connectionLimit };
}

export function runtimeDatabaseUrl(value: string | undefined, options: DatabasePoolOptions = {}): string | undefined {
  if (!value) return value;
  const url = new URL(value);
  if (url.hostname.endsWith(".pooler.supabase.com")) {
    if (options.mode === "session") {
      url.port = "5432";
      url.searchParams.delete("pgbouncer");
    } else if (options.mode === "transaction") {
      url.port = "6543";
      url.searchParams.set("pgbouncer", "true");
    }
  }
  if (options.connectionLimit !== undefined) url.searchParams.set("connection_limit", String(options.connectionLimit));
  return url.toString();
}
