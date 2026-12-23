// Tabs of the super admin E-Learning area: approved institutions, and university requests (roles plan, phase 3).
import Link from "next/link";

export function ElearningTabs({ current, pending }: { current: "institutions" | "requests"; pending?: number }) {
  const tab = (key: "institutions" | "requests", href: string, label: string) => (
    <Link href={href} aria-current={current === key ? "page" : undefined}
      className={`inline-block px-4 py-3 ${current === key ? "border-b-2 border-blue-600 font-semibold text-blue-700" : "text-gray-600 hover:text-gray-900"}`}>{label}</Link>
  );
  return (
    <nav aria-label="E-Learning administration" className="my-6 flex border-b">
      {tab("institutions", "/super-admin/e-learning", "Institutions")}
      {tab("requests", "/super-admin/e-learning/requests", pending ? `Requests (${pending})` : "Requests")}
    </nav>
  );
}
