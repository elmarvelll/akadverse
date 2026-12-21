import { CardGridBones, HeaderBones, LoadingRegion } from "@/features/e-learning/shared/components/Skeletons";
export default function Loading() { return <LoadingRegion label="Loading your courses"><HeaderBones /><CardGridBones count={6} /></LoadingRegion>; }
