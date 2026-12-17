// GUIDANCE FOR THE PLANNER
// This is the main place to improve the app's suggestions.
// Everything here is plain English and is sent to Claude with every search.
// Edit freely in GitHub; Vercel redeploys automatically.
// Keep the tool names exactly as they appear in lib/tools.js.

// 1. When to use each tool, and when not to.
export const BEST_FOR = {
  "Robin": {
    best: "Drawing on what Meliore already knows: talking points, background briefings, and scoping a topic from our own research.",
    not: "New external investigations, ongoing monitoring, or finding quotes from specific actors.",
  },
  "Scoutpost": {
    best: "Watching web pages, social profiles, civic sources (councils, consultations) or a topic beat over time, with daily or weekly digests of new leads.",
    not: "Alerts about what specific named actors say or do (use Agent Monitoring), or one-off research.",
  },
  "Spotlight": {
    best: "One-off deep investigations into an organisation, person or network: funders, ownership, connections, and opposition reports with archived evidence.",
    not: "Quick lookups, ongoing monitoring, or finding quotes.",
  },
  "OSINT Navigator": {
    best: "Finding the right specialist tool for a narrow technical check: who owns a website or domain, whether an image is edited, archiving a page, geolocation.",
    not: "Doing the research itself, or broad investigations.",
  },
  "SitDeck": {
    best: "Real-time awareness of global events and crises (conflicts, disasters, markets, energy prices) for rapid response or foresight. Ongoing real time monitoring which produces raw data, which an agent can be used to interpret.",
    not: "Tracking specific actors or a narrow topic in depth, or providing simple, easy to use, outputs.",
  },
  "Agent Monitoring": {
    best: "Ongoing alerts when specific named actors (politicians, ministers, companies) do or say something relevant, including long watchlists. Finding very specific actions or items in noisy environments, and sending real-time alerts",
    not: "Watching broad topics or websites (use Scoutpost), or finding what someone said in the past (use Statement Finder).",
  },
  "Statement Finder": {
    best: "Finding past, verifiable examples of specific actors saying specific things: quotes, positions, U-turns, with AI fact-checking.",
    not: "Alerts about future statements (use Agent Monitoring).",
  },
  "Power Mapping tool": {
    best: "Planning a campaign or strategy: mapping actors, their influence and how moveable they are, and choosing targets.",
    not: "Researching facts about actors. For background research on these actors, use Robin",
  },
};

// 2. House rules: how to choose between tools.
export const RULES = [
  "Past vs future: what someone HAS said is Statement Finder; alerts when they say something in future is Agent Monitoring.",
  "Over time, specific named people or organisations is Agent Monitoring; topics, websites or sources is Scoutpost. If a request covers both, use both, or give the other as the alternative.",
  "A deep one-off investigation into an organisation or person is Spotlight. A narrow technical check (domain owner, image verification) is OSINT Navigator.",
  "If the request could draw on Meliore's existing work (talking points, briefings, background), include Robin.",
  "When two tools fit equally well, prefer the self-serve one: it's faster for the user.",
  "Use the fewest steps that cover the need. Don't add steps just to use more tools.",
  "Whenever a second tool is a reasonable fit for a step, name it as the alternative.",
];

// 3. Worked examples of good plans. Add ones from real requests the app got wrong.
export const EXAMPLES = [
  {
    request: "Alert me when the energy minister mentions coal",
    plan: [
      { part: "get alerts when the minister mentions coal", tool: "Agent Monitoring", action: "set up alerts on the minister for coal-related statements and actions", alt: "Scoutpost", why: "if you also want to watch coal news or official sources more broadly" },
    ],
  },
  {
    request: "Background on a lobby group and what it has said about heat pumps",
    plan: [
      { part: "find out who is behind the group", tool: "Spotlight", action: "ask Research Services to run an investigation into its funders, staff and connections", alt: "OSINT Navigator", why: "for a quick self-serve check of its website and domain ownership" },
      { part: "find what it has said about heat pumps", tool: "Statement Finder", action: "collect and fact-check its public statements on heat pumps", alt: "Robin", why: "if Meliore has already covered this group" },
    ],
  },
  {
    request: "Talking points on heat pumps for a meeting with an MP",
    plan: [
      { part: "prepare talking points on heat pumps", tool: "Robin", action: "pull evidence-based talking points from Meliore's existing work", alt: "Statement Finder", why: "to add the MP's own past statements on heat pumps" },
    ],
  },
];
