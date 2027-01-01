import { Bone, CardGridBones, HeaderBones, LoadingRegion } from "@/components/skeletons";
export default function Loading() {
  return (
    <LoadingRegion label="Loading dashboard">
      <HeaderBones />
      <Bone className="h-32 w-full rounded-2xl" />
      <CardGridBones count={4} />
      <Bone className="h-56 w-full rounded-2xl" />
      <div className="grid gap-6 xl:grid-cols-3"><Bone className="h-72 rounded-2xl xl:col-span-2" /><Bone className="h-72 rounded-2xl" /></div>
    </LoadingRegion>
  );
}
