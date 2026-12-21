import { TimeFrameEditor } from "@/features/e-learning/dapu/components/TimeFrameEditor";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  return <TimeFrameEditor type="RESULT_REVALIDATION" title="Result Revalidation Timeframe" error={q.error} />;
}
