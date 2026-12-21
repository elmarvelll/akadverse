// src/components/auth-select.tsx
//
// Labelled, required dropdown for the auth pages: the shared <Dropdown> under a field label, coloured by
// .akv-dropdown in auth/auth.css.

"use client";

import type { ReactNode } from "react";
import { Dropdown, type DropdownOption } from "@/components/dropdown";

interface AuthSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder: string;
  disabled?: boolean;
  icon?: ReactNode;
  loading?: boolean;
}

export function AuthSelect({ id, label, ...dropdown }: AuthSelectProps) {
  const labelId = `${id}-label`;
  return (
    <div className="min-w-0">
      <label
        id={labelId}
        htmlFor={id}
        className="akv-label"
        // A label click would press the button and open the list; just focus it, like any other field.
        onClick={(e) => {
          e.preventDefault();
          document.getElementById(id)?.focus();
        }}
      >
        {label}
      </label>
      <Dropdown id={id} labelId={labelId} required className="akv-dropdown" {...dropdown} />
    </div>
  );
}
