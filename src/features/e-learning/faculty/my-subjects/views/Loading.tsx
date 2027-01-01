import { CardGridBones, HeaderBones, LoadingRegion } from "@/components/skeletons";
export default function Loading() { return <LoadingRegion label="Loading your subjects"><HeaderBones /><CardGridBones count={4} /></LoadingRegion>; }
