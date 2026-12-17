import { byName, rateTool, ratePlan, SPEED, DIFFICULTY } from "./tools";

// Builds the short, shareable text version of a plan.
// steps: [{ part, tool, action, choice: "yes" | "no" }]
export function planText({ q, steps, gap, date }) {
  const yes = steps.filter((s) => s.choice === "yes" && byName(s.tool));
  const no = steps.filter((s) => s.choice === "no" && byName(s.tool));
  const lines = [`Research plan (${date})`, `Need: ${q}`, ""];

  if (yes.length) {
    yes.forEach((s, i) => {
      const x = byName(s.tool);
      const r = rateTool(x);
      lines.push(`${i + 1}. To ${s.part}, use ${x.n} to ${s.action}.`);
      lines.push(
        `   ${x.a === "rs" ? "Via Research Services" : "Self-serve"} | Speed: ${SPEED[r.speed]} | Difficulty: ${DIFFICULTY[r.diff]} | ${x.u}`
      );
    });
    const o = ratePlan(yes.map((s) => byName(s.tool)));
    lines.push("", `Overall: Speed ${SPEED[o.speed]}, Difficulty ${DIFFICULTY[o.diff]}`);
    const rs = yes.filter((s) => byName(s.tool).a === "rs").map((s) => byName(s.tool).n);
    if (rs.length) lines.push(`Next step: contact Research Services to run ${[...new Set(rs)].join(" and ")}.`);
  } else {
    lines.push("No tools chosen. Contact Research Services to discuss other options.");
  }
  if (no.length) lines.push(`Not proceeding with: ${no.map((s) => `${byName(s.tool).n} (to ${s.part})`).join("; ")}`);
  if (gap) lines.push(`Not covered by our tools: ${gap}`);
  return lines.join("\n");
}

export const todayLabel = (t = Date.now()) =>
  new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
