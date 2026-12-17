import crypto from "node:crypto";

// Upstash Redis over its REST API. The Vercel Marketplace integration sets KV_REST_API_*.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const storeReady = Boolean(URL_ && TOKEN);

const LOG_KEY = "rtl:log";
const MAX_LOG = 5000;

async function redis(...cmd) {
  if (!storeReady) return null;
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!r.ok) throw new Error("Storage error " + r.status);
  return (await r.json()).result;
}

// AES-256-GCM: what's saved in the database is unreadable without LOG_ENCRYPTION_KEY.
function key() {
  const k = process.env.LOG_ENCRYPTION_KEY || "";
  if (k.length < 32) throw new Error("LOG_ENCRYPTION_KEY must be set (at least 32 characters)");
  return crypto.createHash("sha256").update(k).digest();
}
function encrypt(obj) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
}
function decrypt(s) {
  try {
    const [iv, tag, data] = s.split(".").map((b) => Buffer.from(b, "base64"));
    const d = crypto.createDecipheriv("aes-256-gcm", key(), iv);
    d.setAuthTag(tag);
    return JSON.parse(Buffer.concat([d.update(data), d.final()]).toString("utf8"));
  } catch {
    return null;
  }
}

export async function saveLog(entry) {
  if (!storeReady) return;
  await redis("LPUSH", LOG_KEY, encrypt({ ...entry, t: Date.now() }));
  await redis("LTRIM", LOG_KEY, 0, MAX_LOG - 1);
}

export async function readLogs(limit = 500) {
  if (!storeReady) return [];
  const rows = (await redis("LRANGE", LOG_KEY, 0, limit - 1)) || [];
  return rows.map(decrypt).filter(Boolean);
}

export async function clearLogs() {
  if (storeReady) await redis("DEL", LOG_KEY);
}

// Fixed-window rate limit. Returns true if the action is allowed.
export async function allow(bucket, id, max, windowSec) {
  if (!storeReady) return true;
  const k = `rtl:rl:${bucket}:${crypto.createHash("sha256").update(id).digest("hex").slice(0, 16)}`;
  const n = await redis("INCR", k);
  if (n === 1) await redis("EXPIRE", k, windowSec);
  return n <= max;
}
