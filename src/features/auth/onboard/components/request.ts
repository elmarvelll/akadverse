// What the /onboard screens share: the request as the API returns it, and the upload rules (checked again on the server).

import { isAxiosError } from "axios";

export type Kind = "logo" | "letter" | "staffId" | "nucLicence";
export interface RequestView {
  status: "DRAFT" | "REQUESTED" | "REJECTED"; email: string; firstName: string; lastName: string; jobTitle: string; phone: string; staffId: string;
  directoryKey: string | null; universityName: string | null; isPrivate: boolean;
  website: string; countryCode: string; address: string; city: string; state: string;
  documents: Record<Kind, boolean>; decisionReason: string | null;
}
export interface University { key: string; name: string; website: string | null }

export const KIND_LABEL: Record<Kind, string> = { logo: "Logo", letter: "Official letter", staffId: "Staff ID card", nucLicence: "NUC licence" };
export const messageOf = (err: unknown, fallback: string) => (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) || fallback;

const IMAGES = ["image/jpeg", "image/png"];
export const acceptFor = (kind: Kind) => (kind === "logo" ? ".jpg,.jpeg,.png,image/jpeg,image/png" : ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png");
export function fileProblem(kind: Kind, file: File) {
  if (!IMAGES.includes(file.type) && (kind === "logo" || file.type !== "application/pdf")) return kind === "logo" ? "Use a JPG or PNG file." : "Use a PDF, JPG or PNG file.";
  if (file.size === 0) return "This file is empty.";
  return file.size > 5 * 1024 * 1024 ? "This file is larger than 5 MB." : "";
}

/** Sends a file straight to storage with its one-time link. */
export function upload(url: string, file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
    xhr.onerror = () => resolve(false);
    xhr.send(file);
  });
}
