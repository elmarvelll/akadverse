"use client";
import { signOut } from "next-auth/react";
import { ChevronDown, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import TopBarPopover from "./TopBarPopover";

export default function AccountMenu({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => word.charAt(0)).join("").toUpperCase();
  return (
    <TopBarPopover label={`Account: ${name}`} buttonClass="gap-2 p-1 text-left sm:p-1.5 xl:pr-2.5" panelClass="p-2 sm:w-56" trigger={(open) => (
      <>
        <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-[11px] font-semibold text-white">{initials}</span>
        <span className="hidden max-w-40 xl:block">
          <span className="block truncate text-[13px] font-semibold leading-tight text-gray-900">{name}</span>
          <span className="block text-[11px] leading-tight text-gray-500">Institution admin</span>
        </span>
        <motion.span aria-hidden initial={false} animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 26 }} className="hidden shrink-0 text-gray-700 sm:block"><ChevronDown size={14} /></motion.span>
      </>
    )}>
      {() => (
        <>
          <div className="px-3 py-2 xl:hidden">
            <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
            <p className="text-xs text-gray-500">Institution admin</p>
          </div>
          <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100 active:scale-[0.98]">
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </>
      )}
    </TopBarPopover>
  );
}
