// Matching what somebody types at sign-up with the student and staff lists the university uploaded.

/** A registration, matric or staff number in capitals without spaces, or null when it has characters that aren't allowed. */
export function cleanNumber(raw: unknown): string | null {
  const number = String(raw ?? "").replace(/\s+/g, "").toUpperCase();
  return number.length <= 30 && /^[A-Z0-9][A-Z0-9/._-]*$/.test(number) ? number : null;
}

const words = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Whether what somebody typed as first and last name is this person, in either order, accents and capitals aside. */
export function namesMatch(typed: { firstName: string; lastName: string }, record: { firstName: string; lastName: string; otherNames: string | null }): boolean {
  const known = new Set(words(`${record.firstName} ${record.lastName} ${record.otherNames ?? ""}`));
  const first = words(typed.firstName), last = words(typed.lastName);
  const given = [...first, ...last];
  if (!first.length || !last.length || !given.every((word) => known.has(word))) return false;
  // The surname must be there, and something besides it, so "Doe Doe" isn't Jane Doe.
  const surname = words(record.lastName);
  return surname.some((word) => given.includes(word)) && new Set(given).size > 1;
}
