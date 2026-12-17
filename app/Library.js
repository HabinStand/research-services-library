"use client";

import { useRef, useState } from "react";
import { TOOLS, keywordSearch, byName } from "@/lib/tools";

const EXAMPLES = [
  "Find quotes of MPs backing new gas",
  "Who is behind this website?",
  "Background on a lobby group",
  "Alert me when a minister mentions coal",
  "Plan targets for a new campaign",
  "Talking points on heat pumps",
  "What's happening in a crisis right now",
];

const FILTERS = [
  ["all", "All"],
  ["self", "Self-serve"],
  ["rsa", "Via Research Services"],
  ["tp", "Third-party"],
  ["rs", "Built by Research Services"],
];

const keep = (f, x) =>
  f === "all" || (f === "self" && x.a === "self") || (f === "rsa" && x.a === "rs") || (f === "tp" && x.k === "tp") || (f === "rs" && x.k === "rs");

function Tags({ x, kind }) {
  return (
    <div className="tags">
      {x.a === "rs" ? <span className="tg rs">Via Research Services</span> : <span className="tg">Self-serve</span>}
      {x.st && <span className="tg st">{x.st}</span>}
      {kind && <span className="tg">{x.k === "rs" ? "Built by Research Services" : "Third-party"}</span>}
    </div>
  );
}

function Go({ x }) {
  if (x.a === "rs")
    return (
      <>
        <p className="ask">You can&apos;t use this yourself: contact Research Services and we&apos;ll run it for you.</p>
        <a className="go" href={x.u} target="_blank" rel="noopener noreferrer">About {x.n} &rarr;</a>
      </>
    );
  return <a className="go" href={x.u} target="_blank" rel="noopener noreferrer">Open {x.n} &rarr;</a>;
}

export default function Library() {
  const [q, setQ] = useState("");
  const [active, setActive] = useState("");
  const [hits, setHits] = useState([]);
  const [refs, setRefs] = useState([]);
  const [ai, setAi] = useState(null);
  const [rq, setRq] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all");
  const resRef = useRef(null);

  const scroll = () =>
    requestAnimationFrame(() =>
      resRef.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      })
    );

  function search(text) {
    const query = text.trim();
    if (!query) return;
    setQ(query);
    setActive(query);
    setHits(keywordSearch(query));
    setRefs([]);
    setAi(null);
    setErr("");
    setRq("");
    scroll();
    fetch("/api/log", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: query }) })
      .then((r) => { if (r.status === 401) location.href = "/login"; })
      .catch(() => {});
  }

  async function refine(e) {
    e.preventDefault();
    const extra = rq.trim();
    if (!extra || busy) return;
    const nextRefs = [...refs, extra];
    const shown = [...new Set([...hits.map((h) => h.name), ...(ai?.picks || []).map((p) => p.name)])];
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: active, refinements: nextRefs, shown }),
      });
      if (r.status === 401) { location.href = "/login"; return; }
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setRefs(nextRefs);
      setAi(data);
      setRq("");
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  const picks = ai
    ? ai.picks.map((p) => ({ x: byName(p.name), reason: p.reason }))
    : hits.map((h) => ({ x: byName(h.name), hit: h.hit }));

  return (
    <>
      <header className="band">
        <div className="wrap">
          <div className="top">
            <form method="post" action="/api/logout"><button type="submit">Sign out</button></form>
          </div>
          <h1>Research tools library</h1>
          <p>Search for tools available via Research Services that might be able to help you meet your research needs!</p>
          <form className="sb" role="search" onSubmit={(e) => { e.preventDefault(); search(q); }}>
            <input
              id="q" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. find quotes of MPs backing new gas" aria-label="Describe what you need" maxLength={500}
            />
            <button className="btn" type="submit">Suggest</button>
          </form>
          <div className="ex">
            <span>Try:</span>
            {EXAMPLES.map((x) => (
              <button key={x} type="button" onClick={() => search(x)}>{x}</button>
            ))}
          </div>
        </div>
      </header>

      {active && (
        <section className="band" id="res" ref={resRef}>
          <div className="wrap">
            <h2>{ai ? "Refined suggestions" : picks.length ? (picks.length === 1 ? "Our suggestion" : "Our suggestions") : "No clear match"}</h2>
            <p className="sub">For &ldquo;{active}&rdquo;{picks.length ? ", best match first." : ""}</p>
            {ai?.message && <p className="msg">{ai.message}</p>}

            {picks.length ? (
              <div className="picks">
                {picks.map(({ x, hit, reason }, i) => (
                  <article key={x.n} className={"pick" + (i ? "" : " first")}>
                    <div className="rk">{i ? "Also worth a look" : "Best match"}</div>
                    <h3>{x.n}</h3>
                    <p className="d">{x.d}</p>
                    <Tags x={x} />
                    {reason && <p className="reason">{reason}</p>}
                    {hit && (
                      <div className="why">
                        Matched on: {hit.map((h, j) => (<span key={h}>{j ? ", " : ""}<b>{h}</b></span>))}
                      </div>
                    )}
                    <Go x={x} />
                  </article>
                ))}
              </div>
            ) : (
              <div className="none">
                <p>
                  None of our tools is an obvious fit. Use Refine below to explain more about what you need, or contact
                  Research Services and we&apos;ll help you work out the best approach.
                </p>
              </div>
            )}

            <div className="refine">
              <h3>Not quite right? Refine</h3>
              <p>Tell us what&apos;s missing or what you&apos;re really after, and Claude will look again across the whole library.</p>
              {refs.length > 0 && (
                <ol className="trail">{refs.map((r, i) => <li key={i}>{r}</li>)}</ol>
              )}
              <form onSubmit={refine}>
                <input
                  id="refine" value={rq} onChange={(e) => setRq(e.target.value)} maxLength={500}
                  placeholder="e.g. I need ongoing alerts, not a one-off search" aria-label="Refine your search"
                />
                <button className="btn" type="submit" disabled={busy}>{busy ? "Thinking\u2026" : "Refine"}</button>
              </form>
              {err && <p className="err">{err}</p>}
              <p className="note">Refine sends your search and refinements to Claude (Anthropic) to suggest tools.</p>
            </div>
          </div>
        </section>
      )}

      <section className="band" id="lib">
        <div className="wrap">
          <h2>All tools</h2>
          <div className="fl">
            {FILTERS.map(([k, l]) => (
              <button key={k} type="button" aria-pressed={k === filter} onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
          <div className="grid">
            {TOOLS.filter((x) => keep(filter, x)).map((x) => (
              <article key={x.n} className="tool">
                <h3><a href={x.u} target="_blank" rel="noopener noreferrer">{x.n}</a></h3>
                <p className="d">{x.d}</p>
                <Tags x={x} kind />
                <dl><dt>Subscription</dt><dd>{x.s}</dd></dl>
                <ul>{x.uses.map((u) => <li key={u}>{u}</li>)}</ul>
                <Go x={x} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="band">
        <div className="wrap">
          <p>
            <b>Self-serve</b> means your team can use the tool directly. <b>Via Research Services</b> means you can&apos;t
            use it yourself: contact Research Services and we&apos;ll run it for you. Not sure which tool fits? Ask us anyway.
          </p>
          <p>Searches are saved privately so Research Services can improve the library. Only admins can see them.</p>
        </div>
      </footer>
    </>
  );
}
