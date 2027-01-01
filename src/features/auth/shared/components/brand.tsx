// src/features/auth/shared/components/brand.tsx
//
// The Akadverse mark (graduation cap: navy board, teal chevron, light-blue base, tassel) redrawn as a vector so it
// stays crisp at any size and can sit on light or dark backgrounds. `onDark` lightens the navy board so it doesn't
// disappear on the dark theme.

export function AkadverseMark({ size = 36, onDark = false, className = "" }: { size?: number; onDark?: boolean; className?: string }) {
  const board = onDark ? "#cfe6f2" : "#0f3460";
  return (
    <svg width={size} height={(size * 56) / 64} viewBox="0 0 64 56" className={className} aria-hidden="true" focusable="false">
      {/* mortarboard: a thick inverted chevron */}
      <path d="M3 19.5 32 4l29 15.5-8.6 4.6L32 13.2 11.6 24.1Z" fill={board} />
      {/* inner teal chevron */}
      <path d="m15.5 26.2 7.6-4.1L32 27l8.9-4.9 7.6 4.1L32 35.3Z" fill="#17769a" />
      {/* base / book */}
      <path d="M11.5 29.6 32 40.8l20.5-11.2v9.5L32 50.3 11.5 39.1Z" fill="#3aa7c9" />
      {/* tassel */}
      <path d="M56.6 21.3v15.2" stroke={onDark ? "#7fcbe3" : "#3aa7c9"} strokeWidth="2.6" strokeLinecap="round" />
      <rect x="54.4" y="35.4" width="4.4" height="9" rx="2.2" fill={onDark ? "#7fcbe3" : "#3aa7c9"} />
    </svg>
  );
}

export function AkadverseLogo({ onDark = false, compact = false }: { onDark?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="Akadverse">
      <AkadverseMark size={compact ? 30 : 34} onDark={onDark} />
      <span className="flex flex-col leading-none">
        <span
          className="akv-display text-[17px] tracking-[0.02em]"
          style={{ color: onDark ? "#ffffff" : "var(--akv-ink)", letterSpacing: "0.04em", fontWeight: 700 }}
        >
          AKADVERSE
        </span>
        {!compact && (
          <span className="mt-1 text-[9.5px] font-medium tracking-[0.18em]" style={{ color: "var(--akv-ink-3)" }}>
            EDTECH ECOSYSTEM
          </span>
        )}
      </span>
    </span>
  );
}
