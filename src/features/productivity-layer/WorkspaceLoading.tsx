import { HeaderBones, ListBones, LoadingRegion, StatBones } from "@/components/skeletons";

/** What a Productivity section shows until its saved data has loaded. */
export function WorkspaceLoading({ label }: { label: string }) {
  return <main><LoadingRegion label={label}><HeaderBones /><StatBones /><ListBones rows={5} /></LoadingRegion></main>;
}
