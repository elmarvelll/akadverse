import { notFound } from "@/lib/service-error";

const contextFields = ["programmeId", "academicSessionId", "semesterId", "programme", "academicSession", "semester"] as const;
type ContextField = typeof contextFields[number];
type Operational<T> = T & { [K in keyof T & ContextField]: NonNullable<T[K]> };

// Existing teaching/registration workflows require a session-bound structure. Reusable
// blueprints cannot enter those workflows until the future assignment system exists.
export function operationalCurriculum<T extends object>(value: T): Operational<T> {
  for (const field of contextFields) {
    if (field in value && value[field as keyof T] == null) throw notFound("This curriculum has no operational academic context.");
  }
  return value as Operational<T>;
}
