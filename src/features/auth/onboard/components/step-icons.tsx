// The onboarding sidebar's four step icons, from outside lucide-react. Drawn here so they don't need their whole packages.
interface IconProps { size?: number }

/** Google Material Icons "outline-email" (Apache 2.0 licence). */
export function EmailStepIcon({ size = 20 }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2zm-2 0l-8 5l-8-5zm0 12H4V8l8 5l8-5z" /></svg>;
}

/** Clarity "building-line" (MIT licence). */
export function InstitutionStepIcon({ size = 20 }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 36 36" fill="currentColor" aria-hidden="true" focusable="false"><path d="M31 8h-8v2h8v21h-8v2h10V10a2 2 0 0 0-2-2 M19.88 3H6.12A2.12 2.12 0 0 0 4 5.12V33h18V5.12A2.12 2.12 0 0 0 19.88 3M20 31h-3v-3H9v3H6V5.12A.12.12 0 0 1 6.12 5h13.76a.12.12 0 0 1 .12.12Z M8 8h2v2H8z M12 8h2v2h-2z M16 8h2v2h-2z M8 13h2v2H8z M12 13h2v2h-2z M16 13h2v2h-2z M8 18h2v2H8z M12 18h2v2h-2z M16 18h2v2h-2z M8 23h2v2H8z M12 23h2v2h-2z M16 23h2v2h-2z M23 13h2v2h-2z M27 13h2v2h-2z M23 18h2v2h-2z M27 18h2v2h-2z M23 23h2v2h-2z M27 23h2v2h-2z" /></svg>;
}

/** Framework7 "person" (MIT licence). The empty edge is cropped so it looks as big as the others. */
export function PersonStepIcon({ size = 20 }: IconProps) {
  return <svg width={size} height={size} viewBox="5 5 46 46" fill="currentColor" aria-hidden="true" focusable="false"><path d="M28.012 28.023c5.578 0 10.125-4.968 10.125-11.015c0-6-4.5-10.711-10.125-10.711c-5.555 0-10.125 4.805-10.125 10.758c.023 6.023 4.57 10.968 10.125 10.968m0-3.539c-3.422 0-6.352-3.28-6.352-7.43c0-4.077 2.883-7.218 6.352-7.218c3.515 0 6.351 3.094 6.351 7.172c0 4.148-2.883 7.476-6.351 7.476m-14.719 25.22h29.438c3.89 0 5.742-1.173 5.742-3.75c0-6.142-7.735-15.024-20.461-15.024c-12.727 0-20.485 8.883-20.485 15.023c0 2.578 1.852 3.75 5.766 3.75m-1.125-3.54c-.61 0-.867-.164-.867-.656c0-3.844 5.953-11.04 16.71-11.04c10.759 0 16.688 7.196 16.688 11.04c0 .492-.234.656-.843.656Z" /></svg>;
}

/** Elegant "documents" (GPL 3.0 licence). Its lines are very thin, so a stroke thickens them to match the others. */
export function DocumentsStepIcon({ size = 20 }: IconProps) {
  return <svg width={size} height={size} viewBox="-0.5 -1.5 35 35" fill="currentColor" stroke="currentColor" strokeWidth={0.7} aria-hidden="true" focusable="false"><path d="M1.512 28H19.5c.827 0 1.5-.673 1.5-1.5v-19c0-.023-.01-.043-.013-.065a.4.4 0 0 0-.013-.062a.5.5 0 0 0-.122-.227L13.853.147a.5.5 0 0 0-.289-.135C13.543.01 13.523 0 13.5 0H1.506C.676 0 0 .673 0 1.5v25c0 .827.678 1.5 1.512 1.5M14 1.707L19.293 7H14.5a.5.5 0 0 1-.5-.5zM1 1.5c0-.276.227-.5.506-.5H13v5.5c0 .827.673 1.5 1.5 1.5H20v18.5a.5.5 0 0 1-.5.5H1.512A.506.506 0 0 1 1 26.5z M4.5 12h12a.5.5 0 0 0 0-1h-12a.5.5 0 0 0 0 1m0 4h12a.5.5 0 0 0 0-1h-12a.5.5 0 0 0 0 1m0-8h5a.5.5 0 0 0 0-1h-5a.5.5 0 0 0 0 1m0 12h12a.5.5 0 0 0 0-1h-12a.5.5 0 0 0 0 1m0 4h12a.5.5 0 0 0 0-1h-12a.5.5 0 0 0 0 1 M21.5 5H26v5.5c0 .827.673 1.5 1.5 1.5H33v18.5a.5.5 0 0 1-.5.5H14.512a.506.506 0 0 1-.512-.5v-1a.5.5 0 0 0-1 0v1c0 .827.678 1.5 1.512 1.5H32.5c.827 0 1.5-.673 1.5-1.5v-19c0-.023-.01-.043-.013-.065a.4.4 0 0 0-.013-.062a.5.5 0 0 0-.122-.227l-6.999-6.999a.5.5 0 0 0-.289-.134C26.543 4.01 26.523 4 26.5 4h-5a.5.5 0 0 0 0 1m6 6a.5.5 0 0 1-.5-.5V5.707L32.293 11z M23.5 16h6a.5.5 0 0 0 0-1h-6a.5.5 0 0 0 0 1m0 4h6a.5.5 0 0 0 0-1h-6a.5.5 0 0 0 0 1m0 4h6a.5.5 0 0 0 0-1h-6a.5.5 0 0 0 0 1m0 4h6a.5.5 0 0 0 0-1h-6a.5.5 0 0 0 0 1" /></svg>;
}
