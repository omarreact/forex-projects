/**
 * Stroke icons (24 x 24, currentColor) and the rule that picks one from a heading.
 * Used by greylabelforex.org, forexbrokertech.net and forexbrokertechnology.com.
 */
const ICON = {
  platform: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  desktop: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  crm: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 6.5a3 3 0 0 1 0 5.6M18 14.5c1.4.7 2.3 2.2 2.5 4.5"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.8 16c.4-1.5 1.4-2.2 2.7-2.2s2.3.7 2.7 2.2M14 10h4M14 14h4"/>',
  liquidity: '<path d="M4 8h12M12 4l4 4-4 4M20 16H8M12 12l-4 4 4 4"/>',
  drop: '<path d="M12 3.5c3.5 4.3 5.8 7.3 5.8 10.3A5.8 5.8 0 0 1 6.2 13.8c0-3 2.3-6 5.8-10.3z"/><path d="M9.2 14.2c.2 1.6 1.3 2.6 2.8 2.8"/>',
  bridge: '<path d="M2.5 17h19M5 17V8M19 17V8M5 8c2.5 5 11.5 5 14 0M9 17v-5.6M15 17v-5.6M12 17v-5"/>',
  payments: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  coins: '<ellipse cx="9" cy="6.5" rx="5.5" ry="2.7"/><path d="M3.5 6.5v5c0 1.5 2.5 2.7 5.5 2.7M14.5 6.5v2.3"/><ellipse cx="15" cy="12.5" rx="5.5" ry="2.7"/><path d="M9.5 12.5v5c0 1.5 2.5 2.7 5.5 2.7s5.5-1.2 5.5-2.7v-5"/>',
  risk: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>',
  gauge: '<path d="M4 17a8.5 8.5 0 1 1 16 0M12 15l4-5"/><circle cx="12" cy="15.5" r="1.3"/>',
  servers: '<rect x="3.5" y="3.5" width="17" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="17" height="7" rx="1.8"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
  feed: '<path d="M3 12h3.5l2-6 4 12 3-9 1.5 3H21"/>',
  launch: '<path d="M5 15c-1.5 1.2-2 3.5-2 6 2.5 0 4.8-.5 6-2M14.5 4.5c2.6-1 4.9-1.1 6.5-1-.1 1.6-.1 3.9-1 6.5-1.2 3.3-4.6 6.3-8 8L8 14c1.7-3.4 4.7-6.8 8-8z"/><circle cx="15.5" cy="8.5" r="1.6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.3 2"/>',
  legal: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  building: '<path d="M4 21V5.5L13 3v18M13 9l7 2v10M2.5 21h19M7 8.5h2.5M7 12h2.5M7 15.5h2.5M16 14h1.5M16 17.5h1.5"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5zM5.5 12v5.5M10 12v5.5M14 12v5.5M18.5 12v5.5M3 20.5h18"/>',
  scale: '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-2.7 6.5h5.4zM19 7l-2.7 6.5h5.4z"/>',
  support: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-1.5 2.5-4 2.5h-2"/>',
  chat: '<path d="M4 5.5h16v11H10.5L6 20.5v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  brand: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.7 1.6-1.5 0-1.4-1.4-1.6-1.4-3 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15.5" cy="7.5" r="1.2"/>',
  megaphone: '<path d="M4 10v4h3l8 4V6l-8 4zM18.5 9.5c1.3 1.4 1.3 3.6 0 5M7.5 14.5 9 20h2.5l-1.3-4.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  partner: '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m10.7 7.7-4.4 8M13.3 7.7l4.4 8M7.5 18h9"/>',
  team: '<circle cx="12" cy="8" r="3"/><path d="M6.5 19.5c.5-3.2 2.7-5 5.5-5s5 1.8 5.5 5M5.5 11a2.2 2.2 0 1 1 .6-4.3M18.5 11a2.2 2.2 0 1 0-.6-4.3M2.5 17c.2-1.7 1-2.9 2.3-3.5M21.5 17c-.2-1.7-1-2.9-2.3-3.5"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3.5a6 6 0 0 1-12 0zM12 17.5V21"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.2"/><path d="M15.5 8.5V5.7a2.2 2.2 0 0 0-2.2-2.2H5.7a2.2 2.2 0 0 0-2.2 2.2v7.6a2.2 2.2 0 0 0 2.2 2.2h2.8"/>',
  report: '<path d="M4 20.5h16M6.5 17v-5M11 17V6.5M15.5 17v-8M20 17V4"/>',
  grow: '<path d="M3 17l6-6 4 4 8-9M15.5 6H21v5.5"/>',
  down: '<path d="M3 7l6 6 4-4 8 9M15.5 18H21v-5.5"/>',
  steps: '<path d="M3 20h5v-5h5v-5h5V5h3"/>',
  layers: '<path d="m12 3.5 9 4.5-9 4.5L3 8zM3.5 12 12 16.3 20.5 12M3.5 16 12 20.3 20.5 16"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  tune: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16 9.5"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 1.9M12 16.7h.01"/>',
  play: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M10.3 9v6l5-3z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  user: '<circle cx="12" cy="8" r="3.7"/><path d="M5 20c.6-3.9 3.3-6 7-6s6.4 2.1 7 6"/>',
};

// First match wins; the second name is used when the first is already taken nearby.
const RULES = [
  [/faq|question/i, "question", "chat"],
  [/\bvs\b|versus|which|compare|or both|choos(e|ing) (your|between)|right (for|choice)/i, "scale", "tune"],
  [/a-?\/?b.?book|b-book|hybrid|smart order|routing|switching/i, "liquidity", "tune"],
  [/bridge|connectivity|connect/i, "bridge", "plug"],
  [/liquidit|prime of prime|\bpop\b|aggregat|spread/i, "drop", "liquidity"],
  [/latency|speed|fast|execution|real.?time|performance/i, "gauge", "feed"],
  [/data.?feed|price|quote feed|market data/i, "feed", "report"],
  [/copy trading|pamm|mam\b|duplicate/i, "copy", "team"],
  [/\bapi\b|plugin|integrat|develop|custom|code/i, "plug", "code"],
  [/crypto|setup cost|cost|fee|pricing|budget|dollar|spend|afford|package|plan\b|numbers/i, "coins", "payments"],
  [/bank|merchant/i, "bank", "payments"],
  [/payment|deposit|withdraw|\bpsp|gateway|settle|wallet|card/i, "payments", "coins"],
  [/kyc|identity|verif|onboard|document/i, "id", "check"],
  [/fraud|encrypt|security|secure|privacy|protect/i, "lock", "risk"],
  [/risk|exposure|margin|complian|regulat/i, "risk", "lock"],
  [/compan(y|ies) (form|reg|set)|formation|incorporat|jurisdiction|offshore|saint|mauritius|comoros|office/i, "building", "legal"],
  [/licen[cs]e|legal|terms|disclosure|contract/i, "legal", "scale"],
  [/mobile|ios|android|phone/i, "mobile", "platform"],
  [/web trader|browser|global|region|international|world|countr|market(s)? (you|entry)/i, "web", "target"],
  [/desktop/i, "desktop", "platform"],
  [/seo|search|keyword/i, "search", "report"],
  [/marketing|campaign|promot|content|social/i, "megaphone", "target"],
  [/brand|logo|design|identity|website/i, "brand", "web"],
  [/report|analytic|insight|track|monitor|dashboard/i, "report", "gauge"],
  [/server|hosting|infrastructure|uptime|cloud|stable|reliab/i, "servers", "layers"],
  [/\bib\b|affiliate|introducing|partner|commission|referral/i, "partner", "team"],
  [/crm|client|portal|back.?office|admin|account|trader'?s room/i, "crm", "user"],
  [/support|help|contact/i, "support", "chat"],
  [/talk|conversation|ready|begin|get (started|in touch)|let'?s|demo|book/i, "chat", "support"],
  [/day|time|timeline|hours|when|days/i, "clock", "steps"],
  [/launch|start|founder|new broker|first/i, "launch", "grow"],
  [/grow|scal|upgrade|expan|later|future|next level|long/i, "grow", "steps"],
  [/step|process|how it works|how we|works|journey/i, "steps", "clock"],
  [/team|people|who|specialist|expert|experience|clients say|about/i, "team", "user"],
  [/everything|includ|feature|stack|system|tools|what|under one/i, "layers", "check"],
  [/platform|mt4|mt5|metatrader|terminal|trad/i, "platform", "report"],
  [/why|advantage|benefit|different|control|manage/i, "check", "target"],
];
function pickIcon(text, used) {
  const t = String(text || "").replace(/<[^>]+>/g, " ");
  const hits = RULES.filter(([re]) => re.test(t)).flatMap(([, a, b]) => [a, b]);
  const pool = hits.concat(["target", "layers", "check", "steps", "tune", "report", "web", "grow", "team", "clock"]);
  const name = (used && pool.find((n) => !used.has(n))) || pool[0];
  if (used) used.add(name);
  return name;
}
const FOOTER = { About: "team", Company: "building", "White Label": "tune", "Grey Label": "launch", "Admin License": "servers", Turnkey: "layers", Liquidity: "drop", CRM: "crm", Platforms: "platform", "Company and License": "legal", "Branding and Marketing": "megaphone", "Broker Tools": "plug", Resources: "question", Integrations: "plug", Services: "brand", Solutions: "layers", Jurisdictions: "web" };
const footIcon = (title) => icon(FOOTER[title] || pickIcon(title));
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic">${ICON[name] || ICON.check}</svg>`;
/** True when the text itself names a topic the rules know. */
const hasRule = (text) => RULES.some(([re]) => re.test(String(text || "")));
module.exports = { ICON, icon, pickIcon, hasRule, footIcon };
