"use client";

import { Alert } from "@/features/auth/shared/components/ui";
import { SpinnerIcon } from "@/features/auth/shared/components/icons";

export function SignupFormLoading({ message = "Getting your form ready…", academicFields = 0 }: { message?: string; academicFields?: number }) {
  const field = (key?: number) => (
    <div key={key}>
      <div className="akv-skeleton mb-2 h-3 w-20" />
      <div className="akv-skeleton h-12" />
    </div>
  );
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-4" data-testid="signup-form-loading">
      <p className="akv-muted flex items-center gap-2 text-[14px]">
        <SpinnerIcon size={16} />
        {message}
      </p>
      <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
        <div className="grid grid-cols-2 gap-4">{field(0)}{field(1)}</div>
        {field()}
        {academicFields > 0 && <div className="grid grid-cols-2 gap-4">{Array.from({ length: academicFields }, (_, i) => field(i))}</div>}
        {field()}
        <div className="akv-skeleton h-12" />
      </div>
    </div>
  );
}

export function SignupLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert action={<button type="button" onClick={onRetry} className="shrink-0 font-semibold underline underline-offset-2">Try again</button>}>
      {message}
    </Alert>
  );
}
