"use client";
import ThemeButton from "@/features/institution-admin/components/ThemeButton";
export default function AppearanceSettings() {
  return <section className="space-y-3"><h2 className="text-lg font-semibold">Appearance &amp; Theme</h2><p className="text-sm text-gray-500">Use the same personal theme preference as your sign-in and institution administration pages. Your device preference applies when no override is saved.</p><ThemeButton /></section>;
}
