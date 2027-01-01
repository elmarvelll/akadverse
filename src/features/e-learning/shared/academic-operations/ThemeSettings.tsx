"use client";
import { useAdminTheme } from "@/features/institution-admin/components/theme";
export default function ThemeSettings() {
  const { dark, setDark } = useAdminTheme();
  return <fieldset className="space-y-3"><legend className="text-lg font-semibold text-gray-900">Appearance</legend><p className="text-sm text-gray-500">Your preference is shared across AkadVerse and follows your device when your choice matches its theme.</p><div className="flex gap-3"><button type="button" aria-pressed={!dark} onClick={()=>setDark(false)} className="rounded-lg border px-4 py-2 text-sm">Light</button><button type="button" aria-pressed={dark} onClick={()=>setDark(true)} className="rounded-lg border px-4 py-2 text-sm">Dark</button></div></fieldset>;
}
