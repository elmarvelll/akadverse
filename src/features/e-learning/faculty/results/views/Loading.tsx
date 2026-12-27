import { HeaderBones, ListBones, LoadingRegion } from "@/components/skeletons";
export default function Loading() { return <LoadingRegion label="Loading results"><HeaderBones /><ListBones rows={5} /></LoadingRegion>; }
