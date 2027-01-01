import type { ReactNode } from "react";
import Link from "next/link";
import { displayDate } from "../academic-session";
import styles from "./curriculum-navigation.module.css";

type Version = {
  id: string; name: string; version: number; source: string | null;
  uniqueCourses: number; allocations: number; programmes: number;
  status: string; isActive: boolean; createdAt: Date; updatedAt: Date;
};

/** A native stretched link covers the row; the separate action stays above it. */
export default function CurriculumVersionRow({ curriculum: c, base, children }: { curriculum: Version; base: string; children: ReactNode }) {
  return <tr className={styles.row}>
    <td className="p-3">
      <Link className={`${styles.link} font-semibold text-gray-900`} href={`${base}/${c.id}`}>{c.name} · V{c.version}</Link>
      <p className="mt-1 text-xs text-gray-500">{c.source || "Institution curriculum"}</p>
    </td>
    <td className="p-3">{c.uniqueCourses}</td>
    <td className="p-3">{c.allocations}</td>
    <td className="p-3">{c.programmes}</td>
    <td className="p-3">{c.status === "SAVED" ? "Draft" : c.status === "PUBLISHED" ? "Published" : "Archived"}{!c.isActive && " · Inactive"}</td>
    <td className="p-3 text-xs text-gray-500">{displayDate(c.createdAt)}<br />{displayDate(c.updatedAt)}</td>
    <td className="p-3"><div className={styles.actions}>{children}</div></td>
  </tr>;
}
