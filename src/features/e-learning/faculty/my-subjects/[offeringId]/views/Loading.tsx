import { DetailBones, FormBones, LoadingRegion } from "@/features/e-learning/shared/components/Skeletons";
export default function Loading() { return <LoadingRegion label="Loading subject"><DetailBones /><FormBones fields={3} /></LoadingRegion>; }
