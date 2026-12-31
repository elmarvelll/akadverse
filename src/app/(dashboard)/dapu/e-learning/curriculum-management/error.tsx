"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div role="alert" className="space-y-4 rounded-xl border border-red-100 bg-white p-6"><h2 className="font-semibold">Curriculum Management could not load</h2><p className="text-sm text-gray-600">Try again. If this continues after an update, ask your administrator to check that the Curriculum Management database patch has been applied.</p><button className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white" onClick={reset}>Try again</button></div>;
}
