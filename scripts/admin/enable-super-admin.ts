// scripts/admin/enable-super-admin.ts
//
//   npm run admin:enable-super-admin -- --email ops@akadverse.org
//
// Undoes "Disable account" on the Users page: the super admin can sign in again. Only a
// disabled super admin account can be enabled, and the change is recorded in the audit
// log. Prints the database host; for one that isn't on this machine, you type the host to
// confirm before anything is written (guard.ts).

import { askVisible, confirmDatabaseHost, databaseHost, readFlag } from "./guard";

async function main() {
  const args = process.argv.slice(2);
  const email = readFlag(args, "email");
  if (!email) throw new Error("Usage: npm run admin:enable-super-admin -- --email ops@akadverse.org");
  const host = databaseHost(process.env.DATABASE_URL);
  console.log(`Database: ${host}`);
  console.log(`Will enable the disabled super admin account ${email.trim().toLowerCase()}.`);
  await confirmDatabaseHost(host, askVisible, Boolean(process.stdin.isTTY));
  // Imported after the host check, so the database client never loads for a refused target.
  const { enableSuperAdmin } = await import("@/services/admin/super-admins");
  databaseLoaded = true;
  const user = await enableSuperAdmin(email);
  console.log(`Enabled super admin ${user.email} (${user.id}). They can sign in at /login.`);
}

let databaseLoaded = false;
main()
  .catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; })
  .finally(async () => { if (databaseLoaded) await (await import("@/lib/database/prisma")).prisma.$disconnect(); });
