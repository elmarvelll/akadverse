// The West African countries a university can join from (ISO 3166-1 two-letter codes), for the country dropdown and for
// checking a submitted code. Adding one also needs its flag in public/flags (4x3 files from the flag-icons package).

const DIAL_CODES: Record<string, string> = {
  BF: "226", BJ: "229", CI: "225", CV: "238", GH: "233", GM: "220", GN: "224", GW: "245",
  LR: "231", ML: "223", MR: "222", NE: "227", NG: "234", SL: "232", SN: "221", TG: "228",
};
const CODES = Object.keys(DIAL_CODES);
// Other names people search for.
const ALSO_KNOWN_AS: Record<string, string> = { CI: "Ivory Coast", CV: "Cabo Verde" };

const names = new Intl.DisplayNames(["en"], { type: "region" });

export const isCountryCode = (value: unknown): value is string => typeof value === "string" && CODES.includes(value);
/** Works for any country, since a request may have been saved with one that is no longer offered. */
export const countryName = (code: string) => (/^[A-Z]{2}$/.test(code) ? names.of(code) ?? code : code);
/** The phone code without its "+"; Nigeria's for a country that isn't offered. */
export const dialCode = (code: string) => DIAL_CODES[code] ?? DIAL_CODES.NG;
/** A phone number with its country code. Nine digits: a three-digit code and the shortest local numbers, near enough. */
export const isPhoneNumber = (phone: string) => /^\+?[0-9][0-9 ()-]{6,19}$/.test(phone) && phone.replace(/\D/g, "").length >= 9;
export const countryFlag = (code: string) => `/flags/${code.toLowerCase()}.svg`;
export const COUNTRY_OPTIONS = CODES.map((value) => ({ value, label: countryName(value), keywords: ALSO_KNOWN_AS[value] }))
  .sort((a, b) => a.label.localeCompare(b.label, "en"));
