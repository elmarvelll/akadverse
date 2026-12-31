// The student and faculty home pages' outline: the top bar, the greeting and the workspace cards. Also shown when moving
// from there into a workspace, until that workspace's own frame is ready.
import { Bone } from "@/components/skeletons";

export default function WorkspaceLoading() {
  return (
    <div role="status" aria-busy="true" className="min-h-screen bg-white">
      <span className="sr-only">Loading…</span>
      <div aria-hidden className="fixed inset-x-0 top-0 flex h-16 items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-6"><Bone className="h-7 w-32" /><Bone className="size-9 rounded-full" /></div>
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-[82px] sm:px-6 sm:pb-12 sm:pt-[150px]">
        <div className="mb-12 space-y-3"><Bone className="h-10 w-96 max-w-full" /><Bone className="h-5 w-64 max-w-full" /></div>
        <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-2">
          {[0, 1].map((n) => (
            <div key={n} className="min-h-[240px] space-y-4 rounded-2xl p-6 shadow-[0_2px_8px_rgba(16,24,40,0.07)] sm:min-h-[260px] sm:p-8"><Bone className="size-14" /><Bone className="h-7 w-40" /><Bone className="h-4 w-full" /><Bone className="h-4 w-2/3" /></div>
          ))}
        </div>
      </div>
    </div>
  );
}
