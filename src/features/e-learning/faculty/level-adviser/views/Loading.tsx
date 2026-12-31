import { HeaderBones, LoadingRegion, TableBones } from "@/components/skeletons";
export default function Loading() { return <LoadingRegion label="Loading registrations"><HeaderBones /><TableBones rows={6} cols={4} /></LoadingRegion>; }
