// scripts/admin/convert-platform-admins.ts
//
//   npm run admin:convert-platform-admins              # preview: lists what would change
//   npm run admin:convert-platform-admins -- --apply   # makes the change
//
// Turns existing isAdmin accounts into super_admin accounts. An admin who also belongs
// to an institution can't simply become a super admin (a super admin has no institution),
// so while any such account remains, the command lists them and changes nothing.
// Prints the database host; with --apply on a database that isn't on this machine, you
// type the host to confirm before anything is written (guard.ts).

import { askVisible, confirmDatabaseHost, databaseHost } from "./guard";

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const host = databaseHost(process.env.DATABASE_URL);
  const { planPlatformAdminConversion, applyPlatformAdminConversion } = await import("@/services/admin/super-admins");
  databaseLoaded = true;
  console.log(`Database: ${host}${apply ? "" : "  (preview: nothing will change)"}`);

  const plan = await planPlatformAdminConversion();
  if (plan.blocked.length > 0) {
    console.log("\nThese admins belong to an institution. Give each person a separate super admin account");
    console.log("(npm run admin:create-super-admin), then remove isAdmin from these accounts by hand:");
    for (const user of plan.blocked) console.log(`  ${user.email}  role=${user.role}  institution=${user.institution}`);
    console.log("\nNothing was changed.");
    process.exitCode = 1;
    return;
  }
  console.log(plan.convert.length ? "\nWill become super_admin:" : "\nNo isAdmin accounts to convert.");
  for (const user of plan.convert) {
    console.log(`  ${user.email}  role=${user.role}${user.hasPassword ? "" : "  (no password: reset it at /forgot-password, admins sign in with a password only)"}`);
  }
  if (plan.mirror.length) {
    console.log("\nSuper admins missing the legacy isAdmin flag (it will be set):");
    for (const user of plan.mirror) console.log(`  ${user.email}`);
  }
  if (!apply) {
    console.log("\nRun again with --apply to make these changes. Converted admins must sign in again.");
    return;
  }
  await confirmDatabaseHost(host, askVisible, Boolean(process.stdin.isTTY));
  const result = await applyPlatformAdminConversion();
  console.log(`\nConverted ${result.converted} account(s); set the legacy flag on ${result.mirrored}. Converted admins must sign in again.`);
}

let databaseLoaded = false;
main()
  .catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; })
  .finally(async () => { if (databaseLoaded) await (await import("@/lib/database/prisma")).prisma.$disconnect(); });
