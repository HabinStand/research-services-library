// The tool library. Edit this file to add, remove or update tools.
// a: "self" = self-serve, "rs" = via Research Services
// k: "tp" = third-party, "rs" = built by Research Services
// t: extra search keywords (not shown to users)

export const TOOLS = [
  {
    n: "Robin", u: "https://meliore.withrobin.wiki/", k: "tp", a: "self", st: "Live",
    d: "Centralised knowledge base for Meliore insight.",
    s: "Third-party platform, made bespoke for Meliore",
    uses: [
      "Real-time talking points and scoping research grounded in our own work",
      "High-integrity background research to inform strategy and comms",
    ],
    t: "knowledge base insight talking points messaging lines briefing brief background research scoping scope evidence meliore our work what do we know existing analysis strategy comms wiki sources report summary topic issue explainer policy position argument case",
  },
  {
    n: "Scoutpost", u: "https://scoutpost.ai/", k: "tp", a: "rs", st: "Pilot",
    d: "AI \u201cscouts\u201d that watch web pages, social profiles, civic sources and topic beats, and flag leads.",
    s: "Paid, through our Indicator Lab membership",
    uses: ["Tracking key beats or actors", "Daily or weekly digest updates"],
    t: "monitor monitoring track tracking watch alert alerts website changes page social media profile beat topic news digest daily weekly leads newsletter civic council government consultation updates keep eye follow",
  },
  {
    n: "Spotlight", u: "https://spotlight.buriedsignals.com/", k: "tp", a: "rs", st: "Pilot",
    d: "AI agent system that runs structured OSINT investigations.",
    s: "Open-source tool; we use it through our Indicator Lab membership",
    uses: [
      "Automated opposition reports on key actors",
      "Structured OSINT investigations",
      "Evidence archiving (snapshots with URLs, capture times and links to claims)",
    ],
    t: "investigate investigation investigating osint opposition oppo dossier background check profile company person organisation organization lobby group funder funding network who behind due diligence evidence archive fact check factcheck verify connections links ownership actor deep dive",
  },
  {
    n: "Indicator Lab", u: "https://lab.indicator.media/", k: "tp", a: "rs", st: "Pilot",
    d: "Suite of AI-powered OSINT tools, plus expert support, for investigations and monitoring.",
    s: "Paid monthly membership (c. $22.95/month). The umbrella subscription for Spotlight, Scoutpost and higher OSINT Navigator limits",
    uses: [
      "AI-assisted OSINT investigations, using agents built on established OSINT methods",
      "Always-on monitoring, e.g. watch a website for changes, monitor a social media profile, track a ship",
      "Company and actor research",
      "Expert support: monthly workshops, office hours and training",
    ],
    t: "osint investigation investigate monitoring monitor track tracking ship vessel tanker cargo website changes social media profile company research actor training workshop learn methods agents",
  },
  {
    n: "OSINT Navigator", u: "https://navigator.indicator.media/?utm_source=lab", k: "tp", a: "self", st: "",
    d: "AI search that recommends the right OSINT tool for an investigation task, from 11,000+ tools in 18 curated toolkits.",
    s: "Freemium. A free account gives 10 searches a day; an Indicator membership gives 50; Indicator Lab gives 200",
    uses: ["Find tools to uncover who registered a domain, check whether a photo has been edited, or archive a webpage"],
    t: "which tool find tool recommend behind website site domain whois website owner owns registered registration photo image picture video verify verification edited fake manipulated archive webpage geolocate location osint method technique how do i",
  },
  {
    n: "SitDeck", u: "https://app.sitdeck.com/", k: "tp", a: "self", st: "Testing",
    d: "Real-time dashboard of global events and threats (conflicts, earthquakes, markets), built from 180+ public data providers.",
    s: "Freemium",
    uses: [
      "Build your own situation-monitoring dashboard from 55+ widgets",
      "AI chat analyst, custom alerts and a daily intelligence briefing",
    ],
    t: "dashboard situation situational awareness global events world conflict war crisis disaster earthquake markets prices oil gas energy geopolitics geopolitical threat risk foresight rapid response real time happening now live briefing shipping",
  },
  {
    n: "Agent Monitoring", u: "https://agent-monitor-dashboard-kappa.vercel.app/", k: "rs", a: "self", st: "Proof of concept",
    d: "Monitors targeted actors and gives real-time alerts when a relevance threshold is triggered.",
    s: "Free to teams, built by Research Services",
    uses: ["Tracking \u2018needle in a haystack\u2019 items: alerting when specific actors do, or are subject to, specific things"],
    t: "monitor monitoring alert alerts actors politicians mps ministers companies many large number needle haystack track tracking real time threshold watchlist notify notification when does says",
  },
  {
    n: "Statement Finder", u: "https://statement-finder-alpha.vercel.app/", k: "rs", a: "self", st: "Proof of concept",
    d: "Finds examples of what people and organisations have said.",
    s: "Free to teams, built by Research Services",
    uses: [
      "Find examples of [type of actor] saying [thing], more reliably than a general LLM",
      "For comms teams and anyone needing reliable, targeted evidence of particular actors saying specific things",
    ],
    t: "quote quotes quoting statement statements said say saying says claim claims evidence examples politician politicians mp mps minister party company ceo position stance record rebuttal hypocrisy u-turn support oppose backing back comments speech tweet",
  },
  {
    n: "Power Mapping tool", u: "https://power-mapping-for-campaigns.vercel.app/", k: "rs", a: "self", st: "Proof of concept",
    d: "Structured, AI-assisted power mapping for scoping strategies and campaigns.",
    s: "Free to teams, built by Research Services",
    uses: [
      "Map actors, score how moveable they are, and plot pathways to influence",
      "AI suggestions, based on your own insight, for leverage points, activation plans and strategy",
    ],
    t: "power map mapping stakeholder stakeholders actors influence influencers targets targeting campaign campaigns strategy strategic scoping plan planning leverage allies opponents decision makers moveable persuade theory of change",
  },
];

const STOP = new Set(
  "a an the of to for in on and or i we me my our us is are be can do does how what who which this that it with about some any need want find get help new".split(" ")
);
const stem = (w) => w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, "").replace(/(.)\1$/, "$1");
const words = (s) =>
  s.toLowerCase().replace(/[^a-z0-9' -]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w));

const IDX = TOOLS.map((x) => ({
  x,
  tag: new Set(words(x.t).map(stem)),
  body: new Set(words(x.d + " " + x.uses.join(" ")).map(stem)),
  name: stem(x.n.toLowerCase()),
  tt: " " + x.t + " ",
}));

// Keyword ranking: returns up to `max` tools with the words that matched.
export function keywordSearch(q, exclude = [], max = 3) {
  const ws = words(q);
  const ss = ws.map(stem);
  return IDX.filter((r) => !exclude.includes(r.x.n))
    .map((r) => {
      let p = 0;
      const hit = new Set();
      ss.forEach((s, i) => {
        if (s.length < 2) return;
        if (r.name.includes(s) && s.length > 2) { p += 6; hit.add(ws[i]); }
        if (r.tag.has(s)) { p += 3; hit.add(ws[i]); }
        else if (s.length > 3 && [...r.tag].some((t) => t.startsWith(s) || (s.startsWith(t) && t.length > 3))) { p += 1.5; hit.add(ws[i]); }
        if (r.body.has(s)) { p += 1; hit.add(ws[i]); }
      });
      for (let i = 0; i < ws.length - 1; i++) {
        if (r.tt.includes(" " + ws[i] + " " + ws[i + 1] + " ")) p += 3;
      }
      return { name: r.x.n, p, hit: [...hit] };
    })
    .filter((r) => r.p >= 2.5)
    .sort((a, b) => b.p - a.p)
    .slice(0, max);
}

export const byName = (n) => TOOLS.find((t) => t.n === n);

// "Pricing": how fast and how hard each step is likely to be.
// Edit these rules to change the scores shown in the app.
export const SPEED = ["Fast", "Medium", "Slow"];
export const DIFFICULTY = ["Simple", "Medium", "Hard"];

// Score levels: 0 = Fast / Simple, 1 = Medium, 2 = Slow / Hard
const RULES = {
  self: { speed: 0, diff: 0 }, // self-serve: little time, low complexity
  rs: { speed: 2, diff: 1 },   // via Research Services: takes time, may involve several people
};

export function rateTool(x) {
  return RULES[x.a] || RULES.self;
}

// A request with several parts takes longer and is more complex overall.
export function ratePlan(tools) {
  if (!tools.length) return null;
  if (tools.length > 1) return { speed: 2, diff: 2 };
  return rateTool(tools[0]);
}
