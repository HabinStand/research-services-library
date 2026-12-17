import { NextResponse } from "next/server";
import { COOKIE, cookieOpts } from "@/lib/auth";

export async function POST(req) {
  const res = NextResponse.redirect(new URL("/login", req.url), 303);
  res.cookies.set(COOKIE, "", { ...cookieOpts(0), expires: new Date(0) });
  return res;
}
