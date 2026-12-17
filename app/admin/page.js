import { redirect } from "next/navigation";
import { currentRole } from "@/lib/auth";
import { readLogs, storeReady } from "@/lib/store";
import { planText, todayLabel } from "@/lib/plan";

export const dynamic = "force-dynamic";

const fmt = (t) =>
  new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Nairobi", dateStyle: "medium", timeStyle: "short" });

export default async function Admin({ searchParams }) {
  if ((await currentRole()) !== "admin") redirect("/admin/login");
  const { cleared } = await searchParams;
  const logs = await readLogs(500);
  return (
    <main className="band admin">
      <div className="wrap">
        <div className="bar">
          <h1>Saved searches</h1>
          <a href="/" className="go">Back to the library</a>
        </div>
        {!storeReady && <p className="err">Storage isn&apos;t connected, so searches aren&apos;t being saved. See the README.</p>}
        {cleared && <p>All saved searches were deleted.</p>}
        <p className="sub">
          Latest {logs.length} {logs.length === 1 ? "entry" : "entries"}, newest first (Nairobi time). In the Tools column, ✓ means the person chose to proceed and ✗ means they skipped it. Searches are stored
          encrypted and are visible only here.
        </p>
        {logs.length > 0 && (
          <div className="scroll">
            <table>
              <thead>
                <tr><th>When</th><th>Type</th><th>Search</th><th>Refinements</th><th>Tools</th><th>Final plan</th></tr>
              </thead>
              <tbody>
                {logs.map((l, i) => (
                  <tr key={i}>
                    <td style={{ whiteSpace: "nowrap" }}>{fmt(l.t)}</td>
                    <td>{l.type === "plan" ? "Final plan" : l.type === "refine" ? "Refine" : "Search"}</td>
                    <td>{l.q}</td>
                    <td>{(l.r || []).join(" \u2192 ")}</td>
                    <td>
                      {l.type === "plan"
                        ? (l.steps || []).map((s) => (s.choice === "yes" ? "\u2713 " : "\u2717 ") + s.tool).join(", ")
                        : (l.picks || []).join(", ") || "No match"}
                    </td>
                    <td>
                      {l.type === "plan" && (
                        <details>
                          <summary>View</summary>
                          <pre>{planText({ q: l.q, steps: l.steps || [], gap: l.gap, date: todayLabel(l.t) })}</pre>
                        </details>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <form method="post" action="/api/admin/clear" style={{ marginTop: 28 }}>
          <button className="btn danger" type="submit">Delete all saved searches</button>
        </form>
        <form method="post" action="/api/logout" style={{ marginTop: 12 }}>
          <button className="btn" type="submit">Sign out</button>
        </form>
      </div>
    </main>
  );
}
