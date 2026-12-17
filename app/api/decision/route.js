import { NextResponse } from "next/server";
import { currentRole, sameOrigin, clientIp } from "@/lib/auth";
import { byName } from "@/lib/tools";
import { allow, saveLog } from "@/lib/store";

// Saves which steps a user ticked or crossed, so admins can see the final plan.
export async function POST(req) {
  if (!sameOrigin(req) || !(await currentRole())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!(await allow("decision", clientIp(req), 60, 3600)))
    return NextResponse.json({ error: "Too many plans this hour. Please try again later." }, { status: 429 });

  const b = await req.json().catch(() => ({}));
  const cut = (s, n) => String(s || "").trim().slice(0, n);
  const q = cut(b.q, 500);
  const r = (Array.isArray(b.r) ? b.r : []).map((x) => cut(x, 500)).filter(Boolean).slice(-5);
  const steps = (Array.isArray(b.steps) ? b.steps : [])
    .filter((s) => s && byName(s.tool) && (s.choice === "yes" || s.choice === "no"))
    .slice(0, 4)
    .map((s) => ({ part: cut(s.part, 200), tool: s.tool, action: cut(s.action, 300), choice: s.choice }));
  const gap = cut(b.gap, 400);
  if (!q || !steps.length) return NextResponse.json({ error: "Nothing to save." }, { status: 400 });

  try {
    await saveLog({ type: "plan", q, r, steps, gap, picks: steps.filter((s) => s.choice === "yes").map((s) => s.tool) });
  } catch (e) {
    console.error("log failed", e.message);
  }
  return NextResponse.json({ ok: true });
}
