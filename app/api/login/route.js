import { NextResponse } from "next/server";
import { COOKIE, makeToken, passwordOk, cookieOpts, sameOrigin, clientIp } from "@/lib/auth";
import { allow } from "@/lib/store";

export async function POST(req) {
  const go = (p) => NextResponse.redirect(new URL(p, req.url), 303);
  if (!sameOrigin(req)) return go("/login");
  if (!(await allow("login", clientIp(req), 10, 900))) return go("/login?e=2");
  const form = await req.formData();
  if (!passwordOk(form.get("password"), process.env.APP_PASSWORD)) return go("/login?e=1");
  const { token, maxAge } = makeToken("user");
  const res = go("/");
  res.cookies.set(COOKIE, token, cookieOpts(maxAge));
  return res;
}
