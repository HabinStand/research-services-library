import crypto from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "rtl_session";
const USER_DAYS = 30;
const ADMIN_HOURS = 12;

function secret() {
  const s = process.env.SESSION_SECRET || "";
  if (s.length < 32) throw new Error("SESSION_SECRET must be set (at least 32 characters)");
  return s;
}

// Changing a password changes this, which logs out everyone using the old one.
const pwVersion = (pw) => crypto.createHash("sha256").update(pw || "").digest("hex").slice(0, 10);
const versionFor = (role) =>
  role === "admin" ? pwVersion(process.env.ADMIN_PASSWORD) : pwVersion(process.env.APP_PASSWORD);

const b64 = (s) => Buffer.from(s).toString("base64url");
const sign = (data) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

export function makeToken(role) {
  const ms = role === "admin" ? ADMIN_HOURS * 3600e3 : USER_DAYS * 86400e3;
  const body = b64(JSON.stringify({ r: role, exp: Date.now() + ms, v: versionFor(role) }));
  return { token: body + "." + sign(body), maxAge: Math.floor(ms / 1000) };
}

export function readToken(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const want = sign(body);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    if (p.exp < Date.now() || p.v !== versionFor(p.r)) return null;
    return p.r; // "user" or "admin"
  } catch {
    return null;
  }
}

export async function currentRole() {
  const jar = await cookies();
  return readToken(jar.get(COOKIE)?.value);
}

// Constant-time password check
export function passwordOk(given, expected) {
  if (!expected) return false;
  const a = crypto.createHash("sha256").update(String(given || "")).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export const cookieOpts = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge,
});

// Reject POSTs coming from other sites
export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  if (origin === "null") return false;
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientIp(req) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}
