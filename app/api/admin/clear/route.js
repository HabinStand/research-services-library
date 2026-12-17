import { NextResponse } from "next/server";
import { currentRole, sameOrigin } from "@/lib/auth";
import { clearLogs } from "@/lib/store";

export async function POST(req) {
  if (!sameOrigin(req) || (await currentRole()) !== "admin") {
    return NextResponse.redirect(new URL("/admin/login", req.url), 303);
  }
  await clearLogs();
  return NextResponse.redirect(new URL("/admin?cleared=1", req.url), 303);
}
