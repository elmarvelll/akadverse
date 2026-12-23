// scripts/admin/create-super-admin.ts
//
//   npm run admin:create-super-admin -- --email ops@akadverse.org --first Ada --last Obi
//
// Creates a super admin: a separate account with no institution. You type the password
// at a hidden prompt; it is never accepted as an argument, printed or emailed. Refuses an
// email that already has an account. Prints the database host; for one that isn't on this
// machine, you type the host to confirm before anything is written (guard.ts).

import { askHidden, askVisible, confirmDatabaseHost, databaseHost, readFlag } from "./guard";

async function main() {
  const args = process.argv.slice(2);
  const email = readFlag(args, "email"), firstName = readFlag(args, "first"), lastName = readFlag(args, "last");
  if (!email || !firstName || !lastName) {
    throw new Error("Usage: npm run admin:create-super-admin -- --email ops@akadverse.org --first Ada --last Obi");
  }
  if (args.some((arg) => arg.startsWith("--password"))) throw new Error("Don't pass a password on the command line. You'll be asked for it.");
  const host = databaseHost(process.env.DATABASE_URL);
  if (!process.stdin.isTTY) throw new Error("Run this in a terminal: it asks for the password at a hidden prompt.");
  console.log(`Database: ${host}`);
  await confirmDatabaseHost(host, askVisible, true);
  const password = await askHidden("Password for the new super admin: ");
  if (password !== (await askHidden("Type it again: "))) throw new Error("The two passwords don't match. Nothing was created.");
  // Imported after the host check, so the database client never loads for a refused target.
  const { createSuperAdmin } = await import("@/services/admin/super-admins");
  databaseLoaded = true;
  const user = await createSuperAdmin({ email, firstName, lastName, password });
  console.log(`Created super admin ${user.email} (${user.id}). Sign in at /login.`);
}

let databaseLoaded = false;
main()
  .catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; })
  .finally(async () => { if (databaseLoaded) await (await import("@/lib/database/prisma")).prisma.$disconnect(); });
