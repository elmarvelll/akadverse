import { redirect } from "next/navigation";

// Course Structure is now one workflow (select -> add -> review -> submit).
export default function Legacy() {
  redirect("/dapu/e-learning/course-structure");
}
