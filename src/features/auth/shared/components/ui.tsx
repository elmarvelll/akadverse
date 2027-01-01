// src/features/auth/shared/components/ui.tsx
//
// Primitives shared by every auth page: fields, buttons, alerts, the "or" divider, and the
// Google/Microsoft buttons. Styling lives in auth.css (scoped to .akv-auth) so the same markup works in light and dark.

"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { AlertIcon, CheckIcon, GoogleMark, InfoIcon, MicrosoftMark, SpinnerIcon } from "@/features/auth/shared/components/icons";

export function Field({ label, htmlFor, hint, children, className = "" }: { label: ReactNode; htmlFor?: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="akv-label">
          {label}
        </label>
      ) : (
        <span className="akv-label">{label}</span>
      )}
      {children}
      {hint && <p className="akv-hint">{hint}</p>}
    </div>
  );
}

// An input inside the rounded control, with an optional leading icon and trailing node (e.g. the eye button).
export function TextInput({ icon, trailing, className = "", ...input }: InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode; trailing?: ReactNode }) {
  return (
    <div className={`akv-control ${className}`} data-disabled={input.disabled ? "true" : undefined}>
      {icon && <span className="akv-lead">{icon}</span>}
      <input {...input} />
      {trailing}
    </div>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary"; loading?: boolean; loadingText?: string };

export function Button({ variant = "primary", loading, loadingText, children, className = "", ...rest }: ButtonProps) {
  return (
    <button {...rest} aria-busy={loading || undefined} className={`akv-btn akv-btn-${variant} ${className}`}>
      {loading ? (
        <>
          <SpinnerIcon size={17} />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function Alert({ tone = "error", children, action }: { tone?: "error" | "info" | "success"; children: ReactNode; action?: ReactNode }) {
  const Icon = tone === "error" ? AlertIcon : tone === "success" ? CheckIcon : InfoIcon;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`akv-alert akv-alert-${tone}`}>
      <Icon size={18} className="mt-px shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  );
}

export function Divider({ children = "or" }: { children?: ReactNode }) {
  return <div className="akv-divider">{children}</div>;
}

// "or" + the "Continue with Microsoft" / "Continue with Google" buttons, stacked. Goes under the email form. Which ones show is decided by useSignInProviders.
export function ContinueWith({
  google,
  microsoft,
  pending,
  disabled,
  onSelect,
}: {
  google: boolean;
  microsoft: boolean;
  pending: "google" | "microsoft" | null;
  disabled?: boolean;
  onSelect: (provider: "google" | "microsoft") => void;
}) {
  if (!google && !microsoft) return null;
  const button = (provider: "google" | "microsoft", name: string, mark: ReactNode) => (
    <Button
      type="button"
      variant="secondary"
      onClick={() => onSelect(provider)}
      disabled={disabled || pending !== null}
      loading={pending === provider}
      loadingText="Redirecting…"
    >
      {mark}
      Continue with {name}
    </Button>
  );
  return (
    <div className="space-y-5">
      <Divider>or</Divider>
      <div className="grid gap-3">
        {microsoft && button("microsoft", "Microsoft", <MicrosoftMark />)}
        {google && button("google", "Google", <GoogleMark />)}
      </div>
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 pt-3">
      <span className="text-[12px] font-semibold uppercase tracking-[0.07em]" style={{ color: "var(--akv-ink-2)" }}>
        {children}
      </span>
      <span className="h-px flex-1" style={{ background: "var(--akv-line)" }} />
    </div>
  );
}
