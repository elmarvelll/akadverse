import { FiltersBones, HeaderBones, LoadingRegion, TableBones } from "@/components/skeletons";
export default function Loading() { return <LoadingRegion label="Loading course structures"><HeaderBones /><FiltersBones /><TableBones rows={5} cols={5} /></LoadingRegion>; }
