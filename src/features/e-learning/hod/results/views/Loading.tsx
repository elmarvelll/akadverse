import { HeaderBones, LoadingRegion, TableBones, Bone } from "@/features/e-learning/shared/components/Skeletons";
export default function Loading() { return <LoadingRegion label="Loading results"><HeaderBones /><Bone className="h-10 w-full max-w-md" /><TableBones rows={7} cols={5} /></LoadingRegion>; }
