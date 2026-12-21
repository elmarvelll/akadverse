// src/components/auth-visual-panel.tsx
//
// The right-hand image panel on the login/signup split-screen layout.
// Hidden below the `lg` breakpoint (see the `hidden lg:flex` below) — on
// tablet and phone widths the form takes the full screen instead, which is
// what makes this layout mobile-responsive in the first place.
//
// The background is the layered-paper photo in ./auth/auth-panel.jpg, cropped
// from its centre to fill the panel. It stays lazy so phones and tablets,
// where the panel is hidden, never download it.

import Image from "next/image";
import panelPhoto from "../features/auth/shared/components/auth-panel.jpg";

export function AuthVisualPanel({ isDarkMode }: { isDarkMode: boolean }) {
  return (
    <div className="hidden lg:flex absolute top-0 bottom-0 right-0 w-[48.6%] rounded-l-[32px] shadow-2xl z-20 overflow-hidden bg-neutral-900">
      {/* The photo is 3:2 and the panel is usually taller than that, so its drawn width follows the screen height. */}
      <Image src={panelPhoto} alt="" fill sizes="max(48.6vw, 150vh)" placeholder="blur" className="object-cover object-center" />
      {/* Inset by 1px so the thin white edge sits on the undimmed photo and stays bright. */}
      <div className={`absolute inset-px rounded-l-[31px] ${isDarkMode ? "bg-black/25" : "bg-white/10"}`} />
      <div className="absolute inset-0 rounded-l-[32px] border border-white/20" />
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        <div className="bg-white/30 backdrop-blur-sm rounded-full p-8 shadow-2xl">
          <BookGlyph />
        </div>
      </div>
    </div>
  );
}

// Kept as its own small component only so both callers of AuthVisualPanel
// get the exact same icon without importing lucide-react's Book icon in
// two places for a purely decorative glyph.
function BookGlyph() {
  return (
    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
