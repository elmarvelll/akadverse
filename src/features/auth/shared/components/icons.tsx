// src/features/auth/shared/components/icons.tsx
//
// Akadverse's own icon set for the auth pages: 24px grid, 1.75 stroke, round caps/joins, slightly softened corners
// so they sit with the rounded cap mark in the logo. All decorative (aria-hidden); the controls they sit in carry the
// accessible names.

import Image from "next/image";
import googleG from "./google-g.webp";
import type { SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

function Icon({ size = 20, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const MailIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="3.5" />
    <path d="m4 7.5 6.6 4.7a2.4 2.4 0 0 0 2.8 0L20 7.5" />
  </Icon>
);

export const LockIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="10" width="16" height="11" rx="3.5" />
    <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
    <path d="M12 14.5v2" />
  </Icon>
);

export const UserIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="8.5" r="3.75" />
    <path d="M4.75 20c.9-3.4 3.8-5.5 7.25-5.5s6.35 2.1 7.25 5.5" />
  </Icon>
);

// Student ID card: for the matric number.
export const IdCardIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.75" y="5" width="18.5" height="14" rx="3" />
    <circle cx="8.5" cy="11" r="2" />
    <path d="M5.75 16c.5-1.4 1.6-2.2 2.75-2.2s2.25.8 2.75 2.2" />
    <path d="M14 10h4M14 13.5h3" />
  </Icon>
);

export const PinIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.25" />
  </Icon>
);

export const EyeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

export const EyeOffIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9.9 5.75A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.6 3.4M6.4 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1.1" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="m3.5 3.5 17 17" />
  </Icon>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
  </Icon>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Icon>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
);

export const CrossIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m7 7 10 10M17 7 7 17" />
  </Icon>
);

export const AlertIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.25M12 16.25v.25" />
  </Icon>
);

export const InfoIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.25M12 7.75v.25" />
  </Icon>
);

export { SpinnerIcon } from "./spinner";

// ---- third-party marks (brand colours, not stroke icons) -------------------------------------------------------------

// Google's current gradient "G" (a supplied image: its blended colours can't be drawn with flat SVG paths).
export function GoogleMark({ size = 18 }: { size?: number }) {
  return <Image src={googleG} alt="" width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

export function MicrosoftMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F35325" />
      <rect x="11" y="1" width="9" height="9" fill="#81BC06" />
      <rect x="1" y="11" width="9" height="9" fill="#05A6F0" />
      <rect x="11" y="11" width="9" height="9" fill="#FFBA08" />
    </svg>
  );
}

// Griddy Icons "hide-sidebar" and "expand-sidebar" (MIT, https://github.com/griddy-icons/griddy-icons): an arrow to a line.
export const HideSidebarIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path fillRule="evenodd" clipRule="evenodd" d="M3 21V3h1.5v18zm6.31-9.75l4.97-4.97l-1.06-1.06l-5.897 5.896a1.25 1.25 0 0 0 0 1.768l5.897 5.896l1.06-1.06l-4.97-4.97H21v-1.5z" />
  </svg>
);
export const ExpandSidebarIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path fillRule="evenodd" clipRule="evenodd" d="M21 21h-1.5V3H21zm-6.31-9.75L9.72 6.28l1.06-1.06l5.897 5.896a1.25 1.25 0 0 1 0 1.768L10.78 18.78l-1.06-1.06l4.97-4.97H3v-1.5z" />
  </svg>
);
