import { NextResponse } from "next/server";
import { COOKIE, makeToken, passwordOk, cookieOpts, sameOrigin, clientIp } from "@/lib/auth";
import { allow } from "@/lib/store";

export async function POST(req) {
  const go = (p) => NextResponse.redirect(new URL(p, req.url), 303);
  if (!sameOrigin(req)) return go("/admin/login");
  if (!(await allow("admin-login", clientIp(req), 5, 900))) return go("/admin/login?e=2");
  const form = await req.formData();
  if (!passwordOk(form.get("password"), process.env.ADMIN_PASSWORD)) return go("/admin/login?e=1");
  const { token, maxAge } = makeToken("admin");
  const res = go("/admin");
  res.cookies.set(COOKIE, token, cookieOpts(maxAge));
  return res;
}
