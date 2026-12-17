"use client";

import { useRef, useState } from "react";
import { TOOLS, keywordSearch, byName, rateTool, ratePlan, SPEED, DIFFICULTY } from "@/lib/tools";
import { planText, todayLabel } from "@/lib/plan";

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

// Traffic light: level 0 (Fast / Simple) is green, 1 amber, 2 red.
// Speed fills more dots the faster it is; difficulty fills more dots the harder it is.
function Meter({ label, words, level, fill }) {
  return (
    <span className={"meter c" + level} title={label + ": " + words[level]}>
      <span className="ml">{label}</span>
      <span className="dots" aria-hidden="true">
        {[0, 1, 2].map((i) => <i key={i} className={i < fill ? "on" : undefined} />)}
      </span>
      <span className="mv">{words[level]}</span>
    </span>
  );
}

function Rating({ r }) {
  if (!r) return null;
  return (
    <div className="rating">
      <Meter label="Speed" words={SPEED} level={r.speed} fill={3 - r.speed} />
      <Meter label="Difficulty" words={DIFFICULTY} level={r.diff} fill={r.diff + 1} />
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
  const [plan, setPlan] = useState(null);
  const [hits, setHits] = useState([]);
  const [refs, setRefs] = useState([]);
  const [rq, setRq] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all");
  const [choices, setChoices] = useState([]);
  const [final, setFinal] = useState("");
  const [copied, setCopied] = useState(false);
  const resRef = useRef(null);

  const scroll = () =>
    requestAnimationFrame(() =>
      resRef.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      })
    );

  async function ask(query, nextRefs) {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: query, refinements: nextRefs, shown: (plan?.steps || []).map((s) => s.tool) }),
      });
      if (r.status === 401) { location.href = "/login"; return; }
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      setPlan(data);
      setChoices([]);
      setFinal("");
      setRefs(nextRefs);
      setRq("");
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  function search(text) {
    const query = text.trim();
    if (!query || busy) return;
    setQ(query);
    setActive(query);
    setPlan(null);
    setChoices([]);
    setFinal("");
    setRefs([]);
    setRq("");
    setHits(keywordSearch(query));
    scroll();
    ask(query, []);
  }

  function refine(e) {
    e.preventDefault();
    const extra = rq.trim();
    if (!extra || busy) return;
    ask(active, [...refs, extra]);
  }

  function reset() {
    if (busy) return;
    setQ("");
    setActive("");
    setPlan(null);
    setHits([]);
    setRefs([]);
    setRq("");
    setErr("");
    setChoices([]);
    setFinal("");
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(() => document.getElementById("q")?.focus(), 0);
  }

  const steps = plan?.steps || [];
  const decided = steps.length > 0 && steps.every((_, i) => choices[i]);

  function choose(i, c) {
    const next = [...choices];
    next[i] = next[i] === c ? undefined : c;
    setChoices(next);
    setFinal("");
  }

  function makeFinal() {
    if (!decided) return;
    const chosen = steps.map((s, i) => ({ ...s, choice: choices[i] }));
    const text = planText({ q: active, steps: chosen, gap: plan.gap, date: todayLabel() });
    setFinal(text);
    setCopied(false);
    requestAnimationFrame(() => document.getElementById("final")?.scrollIntoView({ block: "start", behavior: "smooth" }));
    fetch("/api/decision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: active, r: refs, steps: chosen, gap: plan.gap }),
    }).catch(() => {});
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(final);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <header className="band">
        <div className="wrap">
          <div className="top">
            {active && <button type="button" onClick={reset} disabled={busy}>New request</button>}
            <form method="post" action="/api/logout"><button type="submit">Sign out</button></form>
          </div>
          <h1>Research tools and services planner</h1>
          <p>Find tools and services that can help you meet your research needs, and get help planning how to use them!</p>
          <form className="sb" role="search" onSubmit={(e) => { e.preventDefault(); search(q); }}>
            <input
              id="q" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. find quotes of MPs backing new gas" aria-label="Describe what you need" maxLength={500}
            />
            <button className="btn" type="submit" disabled={busy}>Suggest</button>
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
            <div className="rh">
              <h2>{refs.length ? "Your revised plan" : "Your plan"}</h2>
              <button type="button" className="btn new" onClick={reset} disabled={busy}>New request</button>
            </div>
            <p className="sub">For &ldquo;{active}&rdquo;</p>

            {busy && !plan && <p className="msg working">Working out which tools fit each part of your request&hellip;</p>}

            {plan && (
              <>
                {plan.summary && <p className="msg">{plan.summary}</p>}
                {steps.length > 0 && (
                  <div className="overall">
                    <span className="ol">{steps.length > 1 ? `Overall, for this ${steps.length}-part request` : "Overall"}</span>
                    <Rating r={ratePlan(steps.map((s) => byName(s.tool)))} />
                  </div>
                )}
                {steps.length > 0 && (
                  <ol className="steps">
                    {steps.map((s, i) => {
                      const x = byName(s.tool);
                      return (
                        <li key={i} className={"step" + (choices[i] ? " " + choices[i] : "")}>
                          <div className="num" aria-hidden="true">{i + 1}</div>
                          <div className="body">
                            <p className="line">
                              To <b>{s.part}</b>, use <a href={x.u} target="_blank" rel="noopener noreferrer" className="tl">{x.n}</a> to {s.action}.
                            </p>
                            <Tags x={x} />
                            <Rating r={rateTool(x)} />
                            {s.alt && byName(s.alt) && (
                              <p className="alt">
                                <span>Also consider</span>{" "}
                                <a href={byName(s.alt).u} target="_blank" rel="noopener noreferrer">{s.alt}</a>
                                {s.why ? ` ${s.why}` : ""}
                                {byName(s.alt).a === "rs" ? " (via Research Services)" : ""}.
                              </p>
                            )}
                            <p className="ask">
                              {x.d}{x.a === "rs" ? " You can\u2019t use this yourself: contact Research Services and we\u2019ll run it for you." : ""}
                            </p>
                            <div className="choice" role="group" aria-label={`Step ${i + 1}: proceed or skip`}>
                              <button type="button" className="tick" aria-pressed={choices[i] === "yes"} onClick={() => choose(i, "yes")}>&#10003; Proceed</button>
                              <button type="button" className="cross" aria-pressed={choices[i] === "no"} onClick={() => choose(i, "no")}>&#10007; Skip</button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
                {(plan.gap || !steps.length) && (
                  <div className="none">
                    <p>
                      <b>Not covered by our tools: </b>
                      {plan.gap || "none of our tools is an obvious fit."} Contact Research Services and we&apos;ll help you work out the best approach.
                    </p>
                  </div>
                )}
                {steps.length > 0 && (
                  <div className="decide">
                    <p>
                      {decided
                        ? "All steps decided."
                        : `Tick or cross each step (${choices.filter(Boolean).length} of ${steps.length} done), then create your plan.`}
                    </p>
                    <button type="button" className="btn go-btn" onClick={makeFinal} disabled={!decided}>
                      {final ? "Update my plan" : "Create my plan"}
                    </button>
                  </div>
                )}
                {final && (
                  <div className="final" id="final">
                    <div className="fh">
                      <h3>Your final plan</h3>
                      <div className="fb">
                        <button type="button" className="btn" onClick={copy}>{copied ? "Copied" : "Copy text"}</button>
                        <button type="button" className="btn ghost" onClick={() => window.print()}>Print</button>
                      </div>
                    </div>
                    <pre>{final}</pre>
                    <p className="note">Paste it into an email, Slack or a doc to share it. Your choices are saved privately for Research Services.</p>
                  </div>
                )}
              </>
            )}

            {!plan && !busy && err && (
              <>
                <p className="err">{err} Here are quick keyword matches instead.</p>
                {hits.length ? (
                  <div className="picks">
                    {hits.map((h, i) => {
                      const x = byName(h.name);
                      return (
                        <article key={x.n} className={"pick" + (i ? "" : " first")}>
                          <div className="rk">{i ? "Also worth a look" : "Best match"}</div>
                          <h3>{x.n}</h3>
                          <p className="d">{x.d}</p>
                          <Tags x={x} />
                          <Rating r={rateTool(x)} />
                          <Go x={x} />
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="none"><p>No keyword matches either. Contact Research Services and we&apos;ll help.</p></div>
                )}
              </>
            )}

            <div className="refine">
              <h3>Not quite right? Refine</h3>
              <p>Tell us what&apos;s missing or what you&apos;re really after, and Claude will rework the plan.</p>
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
              {plan && err && <p className="err">{err}</p>}
              <p className="note">Plans are made by Claude (Anthropic) from your search and any refinements.</p>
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
                <Rating r={rateTool(x)} />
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
          <p>
            <b>Speed</b> and <b>difficulty</b> are a rough guide to the effort each tool involves. Requests with several parts
            are rated slow and hard overall.
          </p>
          <p>Searches are saved privately so Research Services can improve the library. Only admins can see them.</p>
        </div>
      </footer>
    </>
  );
}
