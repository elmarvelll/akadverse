// src/features/auth/shared/components/password-input.tsx
//
// Shared password field for the auth pages: lock icon, show/hide toggle, and (when `showStrength` is on, i.e. when a
// NEW password is being chosen) a strength meter with a checklist, shown once typing starts. Styling comes from components/auth/auth.css.

"use client";

import { useState } from "react";
import { CheckIcon, CrossIcon, EyeIcon, EyeOffIcon, LockIcon } from "@/features/auth/shared/components/icons";
import { TextInput } from "@/features/auth/shared/components/ui";

interface PasswordInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  id?: string;
  // Sign-up enforces a minimum length; login doesn't need to (the account already exists).
  minLength?: number;
  autoComplete?: "current-password" | "new-password";
  showStrength?: boolean;
  disabled?: boolean;
}

// One bar and one checklist line per rule. This is guidance: only the 8-character minimum is enforced (here through
// `minLength`, and again by the server).
const RULES: { label: string; test: (pw: string) => boolean }[] = [
  { label: "At least 8 characters", test: (pw) => pw.length >= 8 },
  { label: "At least 1 number", test: (pw) => /\d/.test(pw) },
  { label: "At least 1 lowercase letter", test: (pw) => /\p{Ll}/u.test(pw) },
  { label: "At least 1 uppercase letter", test: (pw) => /\p{Lu}/u.test(pw) },
  { label: "At least 1 special character", test: (pw) => /[^\p{L}\p{N}\s]/u.test(pw) },
];

const LEVEL_LABEL = { weak: "Weak password", medium: "Medium password", strong: "Strong password" };

function PasswordStrength({ value }: { value: string }) {
  const met = RULES.map((rule) => rule.test(value));
  const score = met.filter(Boolean).length;
  // Too short is always weak, whatever it mixes: it can't be submitted yet.
  const level = !met[0] || score <= 2 ? "weak" : score < RULES.length ? "medium" : "strong";

  return (
    <div className="akv-strength" data-level={level}>
      <div className="akv-strength-bars" aria-hidden="true">
        {RULES.map((rule, i) => (
          <span key={rule.label} data-on={i < score} />
        ))}
      </div>
      <p className="akv-strength-label" role="status">{LEVEL_LABEL[level]}</p>
      <ul className="akv-rules">
        {RULES.map((rule, i) => (
          <li key={rule.label} data-met={met[i]}>
            <span>{met[i] ? <CheckIcon size={12} strokeWidth={2.75} /> : <CrossIcon size={12} strokeWidth={2.5} />}</span>
            <span>
              {rule.label}
              <span className="sr-only">{met[i] ? " (done)" : " (not yet)"}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PasswordInput({ value, onChange, placeholder, id, minLength, autoComplete = "current-password", showStrength, disabled }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <TextInput
        id={id}
        icon={<LockIcon />}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        disabled={disabled}
        trailing={
          <button type="button" onClick={() => setVisible((v) => !v)} className="akv-icon-btn" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible}>
            {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
          </button>
        }
      />
      {showStrength && value && <PasswordStrength value={value} />}
    </div>
  );
}
