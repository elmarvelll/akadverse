import { NextRequest } from "next/server";
import { getSummary } from "@/app/api/marketplace/checkout/summary/route.controller";
export async function GET(request: NextRequest) { return getSummary(request); }
