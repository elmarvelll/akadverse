"use client";

import { useRouter } from "next/navigation";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";
import { primary } from "./PageParts";

export default function SemesterActivationForm({ action, semesterId }: { action: (data: FormData) => Promise<void>; semesterId: string }) {
  const router = useRouter();
  return <form action={async data => { await action(data); router.refresh(); }}>
    <input type="hidden" name="semesterId" value={semesterId} />
    <SubmitButton className={primary} pendingLabel="Activating…">Activate semester</SubmitButton>
  </form>;
}
