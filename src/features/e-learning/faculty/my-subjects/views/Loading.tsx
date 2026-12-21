import { CardGridBones, HeaderBones, LoadingRegion } from "@/features/e-learning/shared/components/Skeletons";
export default function Loading() { return <LoadingRegion label="Loading your subjects"><HeaderBones /><CardGridBones count={4} /></LoadingRegion>; }
