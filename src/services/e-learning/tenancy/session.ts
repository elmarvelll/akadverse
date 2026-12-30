import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";


// Request memoization only: never retain an identity across requests or users.
export const academicRequestSession = cache(() =>
  getServerSession(authOptions),
);
