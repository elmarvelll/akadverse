// src/features/e-learning/shared/components/icons/ClassroomKidsIcon.tsx
//
// "classroom-kids" from UIX Icons Sharp (Iconify id uix-sharp:classroom-kids), by MD Rakib Shekh — MIT licensed:
// https://github.com/mdrakibshekh/uix-icons. Inlined instead of adding an icon dependency for one glyph, and shaped
// like a lucide icon (size / color / strokeWidth / className) so it drops into the nav config next to them.

import { forwardRef } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

const ClassroomKidsIcon = forwardRef<SVGSVGElement, LucideProps>(function ClassroomKidsIcon(
  { size = 24, color = "currentColor", strokeWidth = 1.5, absoluteStrokeWidth, className, ...rest },
  ref,
) {
  const stroke = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(size) : strokeWidth;
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" className={className} {...rest}>
      <g fill="none" stroke={color} strokeLinecap="square" strokeMiterlimit={3.5} strokeWidth={stroke}>
        <path d="M13.3 16.5H2.5V4h19v8.5m-18 7h8.4" />
        <path d="M6.5 11c1.5-3.5 3-3.5 3.5-1s2 2.5 3.5-1m2.5 6.75a2 2 0 1 0 4 0a2 2 0 1 0-4 0Zm-1.75 6c0-1.75 1.75-3 3.75-3s3.75 1.25 3.75 3" />
      </g>
    </svg>
  );
}) as LucideIcon;

export default ClassroomKidsIcon;
