import { NextResponse } from "next/server";
import { currentRole, sameOrigin } from "@/lib/auth";
import { keywordSearch } from "@/lib/tools";
import { saveLog } from "@/lib/store";

// Records a keyword search (encrypted) so admins can see what people look for.
export async function POST(req) {
  if (!sameOrigin(req) || !(await currentRole())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { q } = await req.json().catch(() => ({}));
  const query = String(q || "").trim().slice(0, 500);
  if (!query) return NextResponse.json({ ok: false }, { status: 400 });
  const picks = keywordSearch(query).map((p) => p.name);
  try {
    await saveLog({ type: "search", q: query, picks });
  } catch (e) {
    console.error("log failed", e.message);
  }
  return NextResponse.json({ ok: true });
}
