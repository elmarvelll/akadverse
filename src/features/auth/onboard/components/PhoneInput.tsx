// The phone field on /onboard: a flag that opens the country list, then the number, starting with that country's code.
// The flag follows the number, so typing or pasting another country's code changes it.

"use client";

import Image from "next/image";
import { Dropdown } from "@/components/dropdown";
import { COUNTRY_OPTIONS, countryFlag, dialCode } from "@/lib/countries";

const OPTIONS = COUNTRY_OPTIONS.map((country) => ({
  ...country, label: `${country.label} (+${dialCode(country.value)})`,
  icon: <Image src={countryFlag(country.value)} alt="" width={20} height={14} unoptimized className="akv-flag" />,
}));
// Countries whose local numbers start with a 0 that is dropped after the country code. Elsewhere a 0 belongs to the number.
const DROPS_ZERO = ["NG", "GH", "SL", "LR"];

const countryOf = (phone: string) => COUNTRY_OPTIONS.find(({ value }) => phone.replace(/[^\d+]/g, "").startsWith(`+${dialCode(value)}`))?.value;

/** "0803 123 4567" and "+234 0803 123 4567" → "+234 803 123 4567". Only a code → "", since no number was given. */
function tidy(typed: string, country: string) {
  const code = `+${dialCode(country)}`;
  let phone = typed.trim();
  if (phone && !phone.startsWith("+")) phone = `${code} ${phone}`;
  if (!phone.startsWith(code)) return phone;
  let rest = phone.slice(code.length).trim();
  if (DROPS_ZERO.includes(country)) rest = rest.replace(/^0\s*/, "");
  return rest && `${code} ${rest}`;
}

export function PhoneInput({ id, value, defaultCountry, onChange }: { id: string; value: string; defaultCountry: string; onChange: (value: string) => void }) {
  const country = countryOf(value) ?? defaultCountry;
  return (
    <div className="akv-control akv-phone">
      <Dropdown aria-label="Country code" className="akv-dropdown" options={OPTIONS} search value={country}
        onChange={(next) => {
          // Keeps the number and swaps the code in front of it.
          const code = `+${dialCode(country)}`;
          const rest = (value.startsWith(code) ? value.slice(code.length) : value.startsWith("+") ? "" : value).trim();
          onChange(`+${dialCode(next)} ${rest}`);
        }} />
      <input id={id} type="tel" autoComplete="tel" aria-required="true" value={value || `+${dialCode(country)} `}
        onChange={(event) => onChange(event.target.value)} onBlur={() => onChange(tidy(value, country) || (countryOf(value) ? `+${dialCode(country)} ` : ""))} />
    </div>
  );
}
