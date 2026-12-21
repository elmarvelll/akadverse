import { revalidateTag } from "next/cache";
import { academicOptionsTag, institutionAcademicsTag, institutionConfigurationsTag, institutionConfigurationTag, institutionListTag } from "./tags.server";

/** Call only after a successful database commit, in a Route Handler/Server Action. */
export function invalidateInstitutionSignupCache(id?: string) {
  revalidateTag(institutionListTag, { expire: 0 });
  revalidateTag(id ? institutionConfigurationTag(id) : institutionConfigurationsTag, { expire: 0 });
  revalidateTag(id ? institutionAcademicsTag(id) : academicOptionsTag, { expire: 0 });
}
