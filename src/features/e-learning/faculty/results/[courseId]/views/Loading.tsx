import { HeaderBones, LoadingRegion, TableBones } from "@/components/skeletons";
export default function Loading() { return <LoadingRegion label="Loading result sheet"><HeaderBones /><TableBones rows={8} cols={6} /></LoadingRegion>; }
