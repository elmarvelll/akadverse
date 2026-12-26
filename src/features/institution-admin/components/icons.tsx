// Icons from outside lucide-react, drawn here so they don't need their whole packages.
import type { ComponentType } from "react";

export interface IconProps { size?: number | string; className?: string }
/** Any icon a tile, card or row can show: one from lucide-react, or one from this file. */
export type IconType = ComponentType<IconProps & { strokeWidth?: number }>;

/** Ant Design "audit-outlined" (MIT licence). */
export function AuditIcon({ size = 16, className }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 1024 1024" fill="currentColor" aria-hidden className={className}><path d="M296 250c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8h384c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8zm184 144H296c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8h184c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8m-48 458H208V148h560v320c0 4.4 3.6 8 8 8h56c4.4 0 8-3.6 8-8V108c0-17.7-14.3-32-32-32H168c-17.7 0-32 14.3-32 32v784c0 17.7 14.3 32 32 32h264c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8m440-88H728v-36.6c46.3-13.8 80-56.6 80-107.4c0-61.9-50.1-112-112-112s-112 50.1-112 112c0 50.7 33.7 93.6 80 107.4V764H520c-8.8 0-16 7.2-16 16v152c0 8.8 7.2 16 16 16h352c8.8 0 16-7.2 16-16V780c0-8.8-7.2-16-16-16M646 620c0-27.6 22.4-50 50-50s50 22.4 50 50s-22.4 50-50 50s-50-22.4-50-50m180 266H566v-60h260z" /></svg>;
}

/** Material Symbols Light "groups-outline" (Apache 2.0 licence). Wide and short, so it is scaled up to look as big as the icons beside it. */
export function TeamIcon({ size = 16, className }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`scale-[1.3] ${className ?? ""}`}><path d="M1 17.577v-.863q0-.922.985-1.53q.984-.607 2.534-.607q.229 0 .49.022q.262.022.556.072q-.234.41-.342.84q-.107.431-.107.864v1.202zm6 0v-1.125q0-.604.351-1.105q.351-.5 1.036-.866q.684-.365 1.595-.548t2.01-.183q1.121 0 2.032.183t1.595.548t1.033.866t.348 1.105v1.125zm11.885 0v-1.196q0-.479-.105-.902t-.314-.808q.313-.05.562-.072t.472-.022q1.55 0 2.525.605T23 16.714v.863zm-10.856-1h7.948v-.212q-.058-.711-1.166-1.163q-1.109-.452-2.811-.452t-2.81.452q-1.11.452-1.161 1.164zm-3.515-2.943q-.589 0-1.003-.417q-.415-.418-.415-1.005q0-.581.418-.993t1.005-.411q.581 0 1.002.411q.421.412.421.998q0 .57-.41.993q-.411.424-1.018.424m14.986 0q-.575 0-.999-.424t-.424-.993q0-.586.424-.998t1.003-.411q.596 0 1.008.411t.411.993q0 .587-.409 1.005q-.41.418-1.014.418M12.007 13q-.91 0-1.555-.64q-.644-.639-.644-1.552q0-.932.639-1.562q.64-.63 1.553-.63q.932 0 1.562.628t.63 1.557q0 .91-.628 1.555T12.007 13m.003-1q.492 0 .837-.355t.345-.847t-.342-.837t-.85-.346q-.483 0-.837.343q-.355.343-.355.85q0 .482.355.837q.354.355.847.355M12 10.808" /></svg>;
}

/** Clarity "organization-line" (MIT licence). Departments, and the lecturers in them. */
export function OrganizationIcon({ size = 16, className }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 36 36" fill="currentColor" aria-hidden className={className}><path d="M9.8 18.8h16.4v3.08h1.6V17.2h-9V14h-1.6v3.2h-9v4.68h1.6z M14 23H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2M4 31v-6h10v6Z M32 23H22a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2m-10 8v-6h10v6Z M13 13h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H13a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2m0-8h10v6H13Z" /></svg>;
}

/** UIX Sharp "academic-advisor" (MIT licence). Students. */
export function StudentIcon({ size = 16, className, strokeWidth = 1.5 }: IconProps & { strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="square" strokeMiterlimit={3.5} strokeWidth={strokeWidth} aria-hidden className={className}><path d="M3.5 6L12 2.5L20.5 6L12 9.5Z" /><path d="M7.75 7.75V11a4.25 4.25 0 0 0 8.5 0V7.75M4.5 21.5c0-2 3.25-3.5 7.5-3.5s7.5 1.5 7.5 3.5m1-15.5v4.5" /></svg>;
}
