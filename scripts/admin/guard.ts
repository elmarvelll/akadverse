// scripts/admin/guard.ts
//
// The database check every admin command runs. Each command prints the database host
// first. A database on this machine needs nothing more. For any other host (staging or
// production), the command asks you to type that host, and writes nothing unless what
// you type matches. Staging and production each have their own databases, and both hold
// real accounts.

import { createInterface } from "node:readline";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]", "host.docker.internal"]);

export function databaseHost(databaseUrl: string | undefined): string {
  if (!databaseUrl) throw new Error("DATABASE_URL is not set. Add it to .env (see scripts/local/.env.example).");
  try {
    return new URL(databaseUrl).hostname;
  } catch {
    throw new Error("DATABASE_URL is not a valid database URL.");
  }
}

export function isLocalHost(host: string): boolean {
  return LOCAL_HOSTS.has(host);
}

export type Ask = (question: string) => Promise<string>;

// Call right before the first write. Returns for a local database or a typed match;
// otherwise throws with a message that says what to do.
// `name` is the variable the host came from, for the message.
export async function confirmDatabaseHost(host: string, ask: Ask, interactive: boolean, name = "DATABASE_URL"): Promise<void> {
  if (isLocalHost(host)) return;
  if (!interactive) {
    throw new Error(`${name} points at "${host}", which is not this machine. Run this in a terminal: you'll be asked to type the host to confirm. Nothing was changed.`);
  }
  const answer = await ask(`\n${name} points at "${host}", which is not this machine.\nType the host to confirm, or anything else to stop: `);
  if (answer.trim() !== host) throw new Error(`What you typed doesn't match "${host}". Nothing was changed.`);
}

// A visible prompt, for the host confirmation.
export const askVisible: Ask = (question) => new Promise((resolve) => {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  rl.question(question, (answer) => { rl.close(); resolve(answer); });
});

// A hidden prompt, for passwords: shows the question once, then nothing that is typed.
export const askHidden: Ask = (question) => new Promise((resolve) => {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  const output = rl as unknown as { _writeToOutput: (text: string) => void };
  let asked = false;
  output._writeToOutput = (text: string) => { if (!asked) { process.stdout.write(text); asked = true; } };
  rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); });
});

// "--name value" or "--name=value".
export function readFlag(args: string[], name: string): string | undefined {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === `--${name}`) return args[i + 1];
    if (args[i].startsWith(`--${name}=`)) return args[i].slice(name.length + 3);
  }
  return undefined;
}
