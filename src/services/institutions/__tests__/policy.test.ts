import "@tests/helpers/env";
import { it } from "node:test";
import assert from "node:assert/strict";
import { assertAcademicMembership, effectiveDomain, emailMatchesDomain, identityKey, institutionalEmail, institutionRole, normalizeDomain, typedSchoolEmail } from "@/services/institutions/policy";
import { parseDirectory, safeWebsite } from "@/services/institutions/directory";

it("normalizes domains and rejects emails, paths, wildcards, malformed or overlong hosts", () => {
  assert.equal(normalizeDomain(" STU.CU.EDU.NG "), "stu.cu.edu.ng");
  for (const value of [null, 1, "a@b.edu.ng", "https://cu.edu.ng", "cu.edu.ng/path", "*.cu.edu.ng", "foo..ng", "-x.edu.ng", "a_1.edu.ng", "localhost", "a." + "x".repeat(64), "x.".repeat(130) + "ng", "cu.edu.ng:443", "cu.edu.ng\n.attacker.test"]) assert.throws(() => normalizeDomain(value));
});
it("compares exact parsed email domains, including negative spoofing cases", () => {
  assert.equal(emailMatchesDomain(" Student@stu.cu.edu.ng ", "stu.cu.edu.ng"), true);
  for (const email of ["s@fake-stu.cu.edu.ng.example.com", "s@fake-stu.cu.edu.ng", "s@stu.cu.edu.ng.evil.test", "s@@stu.cu.edu.ng", "s@cu.edu.ng", "s @stu.cu.edu.ng"]) assert.equal(emailMatchesDomain(email, "stu.cu.edu.ng"), false);
  assert.equal(institutionalEmail(" Student ", "STU.CU.EDU.NG"), "student@stu.cu.edu.ng");
  assert.throws(() => institutionalEmail("s@attacker.test", "stu.cu.edu.ng"));
});
it("takes the part before the @, or a whole address from before a domain change", () => {
  assert.equal(typedSchoolEmail(" Ada ", "new.edu.ng"), "ada@new.edu.ng");
  assert.equal(typedSchoolEmail(" Ada@OLD.edu.ng ", "new.edu.ng"), "ada@old.edu.ng");
  for (const value of ["", null, "a b", "ada@", "@old.edu.ng", "a@b@c.ng", "ada@localhost"]) assert.throws(() => typedSchoolEmail(value, "new.edu.ng"));
});
it("resolves each role independently; removal restores default exclusively", () => {
  const institution = { defaultDomain: "university.edu.ng", roleDomains: [{ role: "student", customDomain: "students.edu.ng" }] };
  assert.equal(effectiveDomain(institution, "student"), "students.edu.ng");
  assert.equal(effectiveDomain(institution, "faculty"), "university.edu.ng");
  assert.equal(emailMatchesDomain("s@university.edu.ng", effectiveDomain(institution, "student")), false);
  institution.roleDomains = [];
  assert.equal(effectiveDomain(institution, "student"), "university.edu.ng");
  for (const role of ["super_admin", "admin", "lecturer", "level_adviser", null]) assert.throws(() => institutionRole(role));
});
it("requires enabled E-Learning, verified active membership, approval and matching roles", () => {
  const member = { isActive: true, requestedRole: "student", emailVerifiedAt: new Date(), institution: { isApproved: true, isActive: true, elearningEnabled: true } };
  assert.doesNotThrow(() => assertAcademicMembership(member, "student"));
  for (const value of [null, { ...member, isActive: false }, { ...member, emailVerifiedAt: null }, { ...member, requestedRole: "hod" }, { ...member, institution: { ...member.institution, elearningEnabled: false } }, { ...member, institution: { ...member.institution, isActive: false } }, { ...member, institution: { ...member.institution, isApproved: false } }]) assert.throws(() => assertAcademicMembership(value, "student"));
});
it("deduplicates directory rows and preserves multiple domains and missing-domain entries", () => {
  const row = { name: "Covenant University", country: "Nigeria", alpha_two_code: "NG", domains: ["CU.EDU.NG", "invalid@domain"], web_pages: ["https://www.cu.edu.ng/", "javascript:alert(1)"] };
  const results = parseDirectory([row, { ...row, name: " Covenant   University ", domains: ["covenantuniversity.edu.ng"] }, { ...row, name: "No domains", domains: [] }, null, { name: 1 }]);
  assert.equal(results.length, 2);
  assert.deepEqual(results[0].domains, ["cu.edu.ng", "covenantuniversity.edu.ng"]);
  assert.deepEqual(results[0].websites, ["https://www.cu.edu.ng/"]);
  assert.equal(results[1].domains.length, 0);
  assert.equal(identityKey("Covenant  University", "ng"), identityKey(" covenant university ", "NG"));
  assert.throws(() => parseDirectory({}));
  assert.equal(safeWebsite("https://user:secret@university.edu.ng/"), null);
  assert.equal(safeWebsite("file:///etc/passwd"), null);
});
