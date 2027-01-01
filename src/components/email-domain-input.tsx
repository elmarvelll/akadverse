// src/components/email-domain-input.tsx
//
// Signup receives the effective institution/role domain from the backend: the person types only the part before the @,
// the domain sits fixed at the end of the field, and the complete address is shown underneath. Someone whose school email
// ends differently (it was given before the university changed its domain) types all of it, and the fixed ending goes away.
// Login continues to accept a complete stored email address.

"use client";

import { MailIcon } from "@/features/auth/shared/components/icons";
import { TextInput } from "@/features/auth/shared/components/ui";

interface EmailDomainInputProps {
  domain: string;
  localPart: string;
  onLocalPartChange: (value: string) => void;
}

export function EmailDomainInput({ domain, localPart, onLocalPartChange }: EmailDomainInputProps) {
  const whole = localPart.includes("@");
  return (
    <div>
      <TextInput
        id="su-email"
        icon={<MailIcon />}
        type="text"
        placeholder="Email"
        value={localPart}
        onChange={(e) => onLocalPartChange(e.target.value)}
        required
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-describedby={whole ? undefined : "su-email-domain"}
        trailing={whole ? undefined : (
          <span id="su-email-domain" data-testid="email-domain" title={`@${domain} (set by your institution and role)`} className="akv-suffix">
            @{domain}
          </span>
        )}
      />
      {localPart.trim() ? (
        // The complete address — deliberately prominent (not a small caption): it is exactly what will be used.
        <div className="akv-chip">
          <MailIcon size={16} className="shrink-0" />
          <span className="min-w-0 break-all" data-testid="full-email">{whole ? localPart.trim() : `${localPart.trim()}@${domain}`}</span>
        </div>
      ) : (
        <p className="akv-hint">Type the part before the @. If your school email ends differently, type all of it.</p>
      )}
    </div>
  );
}
