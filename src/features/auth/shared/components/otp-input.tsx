// src/features/auth/shared/components/otp-input.tsx
//
// 6-digit code entry shown as six boxes. Under the boxes is ONE real <input> (id kept as before so scripts and
// autofill keep working): numeric keypad on phones, one-time-code autofill, paste-friendly (non-digits stripped).
// The boxes are only a picture of that input's value, with a caret in the next empty box while focused.

"use client";

import { useState } from "react";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
  autoFocus?: boolean;
  // The page already shows the label beside the boxes.
  hideLabel?: boolean;
}

export function OtpInput({ value, onChange, disabled, id = "signup-otp", label = "6-digit verification code", autoFocus = true, hideLabel = false }: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, 5);

  return (
    <div>
      {!hideLabel && (
        <label htmlFor={id} className="akv-label">
          {label}
        </label>
      )}
      <div className="akv-otp" data-disabled={disabled ? "true" : undefined}>
        {Array.from({ length: 6 }, (_, i) => {
          const ch = value[i] ?? "";
          const isActive = focused && !disabled && i === active && (value.length < 6 || i === 5);
          return (
            <div key={i} className="akv-otp-box" data-filled={ch ? "true" : undefined} data-active={isActive ? "true" : undefined} aria-hidden="true">
              {ch || (isActive ? <span className="akv-otp-caret" /> : null)}
            </div>
          );
        })}
        <input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          maxLength={6}
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
          aria-label={label}
        />
      </div>
    </div>
  );
}
