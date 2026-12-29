/**
 * Inner pages of forexbrokertechnology.com, in the design language of its home page.
 * Every section of the Markdown page gets the layout that suits its shape: feature lists, named
 * points, steps, tables, pairs of short sections, questions. Neighbouring sections never share a
 * layout, and the copy keeps its words and order. PAGES holds each page's banner and photos.
 */
const { esc, deco, icon, blocksOf } = require("./home-kit");
const { pickIcon } = require("./icons");
const photos = require("../brand/photos");
const draw = require("./draw-fbtc");
const CAT = require("../../refarence/photos/catalog.json");

const full = (short) => {
  const id = Object.keys(CAT).find((k) => k.startsWith(short + "-"));
  if (!id) throw new Error(`No photo ${short} in refarence/photos/catalog.json`);
  return id;
};
const feeds = [["Forex", "feed", "Live", "Updating"], ["Commodities", "coins", "Live", "Updating"], ["Indices", "report", "Live", "Updating"], ["Metals", "layers", "Live", "Updating"], ["Crypto", "web", "Live", "Updating"]];
const servers = (v) => [[`${v} Server`, "servers", "Online", "Checked"], ["Manager", "user", "Online", "Checked"], ["Admin", "tune", "Online", "Checked"], ["Data feeds", "feed", "Online", "Checked"]];
const api = [["Accounts", "user"], ["Trades", "platform"], ["Deposits", "payments"], ["Reports", "report"]];

// back: banner photo (1920 wide); art: banner drawing; also: second button; pics: photos for the sections, in order.
const PAGES = {
  "/about-us/": { back: "1664353655151", art: () => draw.hub("Your brokerage", "building", [["Platform", "platform"], ["Liquidity", "drop"], ["Servers", "servers"], ["Website", "web"]]), also: ["/our-solution/", "See our solutions"], pics: ["1758518730151", "1531403009284", "1758691737543"] },
  "/company-formation/": { back: "1758260193408", art: () => draw.places(), also: ["/saintlucia-company-formation/", "Compare jurisdictions"], pics: ["1562564055", "1449157291145", "1758518731462"] },
  "/payment/": { back: "1760344594784", art: () => draw.route([["Client pays", "payments"], ["Payment is checked", "lock"], ["Funds settle", "bank"], ["Account is funded", "check"]]), also: ["/forex-crm/", "See the CRM"], pics: ["1556742502", "1758612215034", "1596843720750"] },
  "/forex-crm/": { back: "1644088379091", art: () => draw.stack([["Onboarding", "id", "Automated", "New client"], ["KYC", "check", "Automated", "Approved"], ["Deposits", "payments", "Tracked", "Credited"], ["IB commissions", "partner", "Tracked", "Paid"], ["Reports", "report", "Daily", "Updated"]], true), also: ["/payment/", "See payments"], pics: ["1784729553968", "1783115259399", "1551288049"] },
  "/our-solution/": { back: "1684610529682", art: () => draw.hub("Your brokerage", "building", [["License", "legal"], ["White label", "platform"], ["CRM", "crm"], ["Website", "web"]]), also: ["/company-formation/", "Start with a company"], pics: ["1517048676732", "1763038311036", "1759310610325"] },
  "/mt5-integrations/": { back: "1776052823208", art: () => draw.hub("MT5", "platform", [["CRM", "crm"], ["Payments", "payments"], ["Back office", "report"], ["Liquidity", "drop"]]), also: ["/mt5-manager-api/", "See the MT5 API"], pics: ["1768055105681", "1560221328", "1766218334217"] },
  "/mt4-integrations/": { back: "1594915440248", art: () => draw.hub("MT4", "platform", [["CRM", "crm"], ["Payments", "payments"], ["Back office", "report"], ["Liquidity", "drop"]]), also: ["/mt4-manager-api/", "See the MT4 API"], pics: ["1682559736721", "1590283603385", "1525182008055"] },
  "/mt5-data-feeds/": { back: "1757484965213", art: () => draw.stack(feeds, true), also: ["/liquidity-solution/", "See liquidity"], pics: ["1773266110858", "1612178991541", "1695668548342"] },
  "/mt4-data-feeds/": { back: "1768055104895", art: () => draw.stack(feeds, true), also: ["/liquidity-solution/", "See liquidity"], pics: ["1651341050677", "1745270917331", "1761587941453"] },
  "/logo-design/": { back: "1760902419069", art: () => draw.route([["Discovery", "search"], ["Concepts", "brand"], ["Revisions", "tune"], ["Branding kit", "layers"]]), also: ["/forex-web-design/", "See web design"], pics: ["1613759612065", "1763705857736", "1716471330463"] },
  "/forex-web-design/": { back: "1625838144804", art: () => draw.hub("Your website", "web", [["CRM", "crm"], ["Payments", "payments"], ["MT4 / MT5", "platform"], ["Languages", "chat"]]), also: ["/logo-design/", "See logo design"], pics: ["1559028012", "1522542550221", "1467232004584"] },
  "/forex-seo-services/": { back: "1446776653964", art: () => draw.route([["Keyword research", "search"], ["On-page SEO", "web"], ["Technical SEO", "code"], ["Content", "megaphone"]]), also: ["/digital-marketing/", "See digital marketing"], pics: ["1504868584819", "1691643158804", "1533750349088"] },
  "/digital-marketing/": { back: "1531819177115", art: () => draw.hub("New traders", "team", [["PPC ads", "target"], ["Landing pages", "web"], ["SEO", "search"], ["Affiliates", "partner"]]), also: ["/forex-seo-services/", "See SEO services"], pics: ["1560472354", "1519389950473", "1551650975"] },
  "/dedicated-server-mt5/": { back: "1584169417032", art: () => draw.stack(servers("MT5"), true), also: ["/mt5-integrations/", "See MT5 integrations"], pics: ["1782094673136", "1564457461758", "1683322499436"] },
  "/dedicated-server-mt4/": { back: "1558494949", art: () => draw.stack(servers("MT4"), true), also: ["/mt4-integrations/", "See MT4 integrations"], pics: ["1695668548342", "1762163516269", "1584169417032"] },
  "/liquidity-solution/": { back: "1663427929868", art: () => draw.hub("One price stream", "drop", [["Tier-1 banks", "bank"], ["ECNs", "liquidity"], ["Prime of Prime", "layers"], ["MT4 / MT5", "platform"]]), also: ["/bridge/", "See the bridge"], pics: ["1649003515353", "1645226880663", "1580519542036"] },
  "/risk-management/": { back: "1672617195300", art: () => draw.stack([["Monitoring", "report", "Normal", "Spiking"], ["Alerts", "chat", "Ready", "Sent"], ["Group rules", "tune", "Set", "Applied"], ["Routing", "bridge", "Normal", "Switched"]]), also: ["/bridge/", "See the bridge"], pics: ["1768055104929", "1582139329536", "1738737271801"] },
  "/mt5-manager-api/": { back: "1675334758735", art: () => draw.hub("MT5 Manager API", "code", api), also: ["/mt5-integrations/", "See MT5 integrations"], pics: ["1555949963", "1619410283995", "1550439062"] },
  "/mt4-manager-api/": { back: "1606814540563", art: () => draw.hub("MT4 Manager API", "code", api), also: ["/mt4-integrations/", "See MT4 integrations"], pics: ["1461749280684", "1542831371", "1515879218367"] },
  "/bridge/": { back: "1709054952884", art: () => draw.route([["Trader places an order", "user"], ["Bridge routes it", "bridge"], ["Provider fills it", "drop"], ["Risk rules keep watch", "risk"]]), also: ["/liquidity-solution/", "See liquidity"], pics: ["1683322499436", "1689732888407", "1682559736721"] },
  "/saintlucia-company-formation/": { back: "1599939571322", art: () => draw.places(0), also: ["/company-formation/", "All jurisdictions"], pics: ["1664463760781", "1758519289074", "1768055104923"] },
  "/comoros-company-formation/": { back: "1768300835487", art: () => draw.places(1), also: ["/company-formation/", "All jurisdictions"], pics: ["1521791055366", "1581553673739", "1554224155"] },
  "/mauritius-company-formation/": { back: "1514939775307", art: () => draw.places(2), also: ["/company-formation/", "All jurisdictions"], pics: ["1764147385045", "1758518729908", "1450101499163"] },
  "/get-quote/": { back: "1783542785013" },
};

// ---------- reading the copy ----------
const plainText = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const count = (h) => (plainText(h).match(/\S+/g) || []).length;
/** "**Name** – rest" or "**Name:** rest" -> its two parts. */
const point = (h) => {
  const m = h.match(/^([A-Z]?)<strong>([\s\S]*?)<\/strong>\s*([\s\S]*)$/);
  if (!m || !m[3]) return { name: "", rest: h };
  const mark = /:\s*$/.test(m[2]) || /^[:–−—-]/.test(m[3]);
  if (!mark) return { name: "", rest: h };
  return { name: (m[1] + m[2]).replace(/:\s*$/, ""), rest: m[3].replace(/^[:–−—-]\s*/, "") };
};
const unnumbered = (t) => t.replace(/^Q?\d+[.:)]\s*/, "");

/** One section of the copy as parts the layouts can place. */
function read(sec) {
  let blocks = [];
  for (const raw of blocksOf(sec)) {
    const b = raw.items ? { ...raw, items: raw.items.flatMap((i) => i.split(/\s*[✔✓]\s*/).filter(Boolean)) } : raw.t === "p" ? { ...raw, html: raw.html.replace(/\*{2,}(?=[.\s]*$)/, "") } : raw;
    const last = blocks[blocks.length - 1];
    if (last && last.items && last.t === b.t) last.items = last.items.concat(b.items);
    else blocks.push({ ...b });
  }
  const out = { title: sec.title || "", items: sec.items.map((i) => ({ title: unnumbered(i.title), blocks: read({ blocks: [i.body], items: [] }).blocks })), kind: sec.kind, ol: false };
  // "**1. Name** text" paragraphs are a feature list.
  const isFeature = (b) => b.t === "p" && /^<strong>\d+\.\s/.test(b.html);
  if (!out.items.length && blocks.filter(isFeature).length >= 3) {
    out.items = blocks.filter(isFeature).map((b) => { const m = b.html.match(/^<strong>\d+\.\s*([\s\S]*?)<\/strong>\s*([\s\S]*)$/); return { title: plainText(m[1]).replace(/&amp;/g, "&"), blocks: [{ t: "p", html: m[2] }] }; });
    blocks = blocks.filter((b) => !isFeature(b));
  }
  const at = blocks.findIndex((b) => b.items);
  out.blocks = blocks;
  out.table = blocks.find((b) => b.t === "table");
  out.lead = at < 0 ? blocks : blocks.slice(0, at);
  out.points = at < 0 ? [] : blocks[at].items.map(point);
  out.ol = at >= 0 && blocks[at].t === "ol";
  out.tail = at < 0 ? [] : blocks.slice(at + 1);
  out.named = out.points.length > 0 && out.points.filter((p) => p.name).length >= out.points.length - 1;
  out.words = blocks.reduce((n, b) => n + (b.t === "p" ? count(b.html) : b.items ? b.items.reduce((a, i) => a + count(i), 0) : 0), 0);
  return out;
}

/** Sections as the page shows them: joined questions and side notes become sections of their own. */
function sectionsOf(list) {
  return list.flatMap((sec) => {
    const s = read(sec);
    const ask = s.items.length && s.items.every((i) => /\?\s*$/.test(i.title));
    if (ask && s.items.length > 1) {
      // "... FAQs **1. First question?** answer" ran into the paragraph above it.
      const last = s.blocks[s.blocks.length - 1];
      const m = last && last.t === "p" && last.html.replace(/<strong>\s*FAQs:?\s*/, "FAQs<strong>").replace(/(FAQs<strong>[^<]*\?)(?=[^<\s])/, "$1</strong> <strong>").match(/^([\s\S]*?)(FAQs)\s*<strong>\s*(?:1\.)?\s*([\s\S]*?\?)\s*<\/strong>\s*([\s\S]*)$/);
      if (!m) return [{ ...s, kind: "faq" }];
      const before = s.blocks.slice(0, -1).concat(m[1].trim() ? [{ t: "p", html: m[1].trim() }] : []);
      const top = read({ title: s.title, blocks: [], items: [] });
      return [{ ...rebuild(top, before) }, { ...top, title: m[2], kind: "faq", items: [{ title: plainText(m[3]).replace(/&amp;/g, "&"), blocks: [{ t: "p", html: m[4] }] }].concat(s.items) }];
    }
    if (s.items.length === 1) {
      const it = s.items[0];
      return [{ ...s, items: [], pair: true }, { ...rebuild(read({ title: it.title.replace(/:\s*$/, ""), blocks: [], items: [] }), it.blocks), sub: true }];
    }
    return [s];
  });
}
function rebuild(s, blocks) {
  const at = blocks.findIndex((b) => b.items);
  const points = at < 0 ? [] : blocks[at].items.map(point);
  return { ...s, blocks, lead: at < 0 ? blocks : blocks.slice(0, at), points, tail: at < 0 ? [] : blocks.slice(at + 1), named: points.length > 0 && points.every((p) => p.name), words: blocks.reduce((n, b) => n + (b.t === "p" ? count(b.html) : b.items.reduce((a, i) => a + count(i), 0)), 0) };
}

// ---------- drawing the sections ----------
const paras = (blocks) => blocks.map((b) => (b.t === "p" ? `<p>${b.html}</p>` : b.items ? checks(b.items.map(point)) : "")).join("");
const mark = `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
const checks = (pts) => `<ul class="ti-ck">${pts.map((p) => `<li>${mark}<span>${p.name ? `<strong class="ti-nm">${p.name}</strong> ` : ""}${p.rest}</span></li>`).join("")}</ul>`;
const defs = (pts) => { const used = new Set(); return `<ul class="ti-defs">${pts.map((p) => `<li><i>${icon(pickIcon(plainText(p.name || p.rest), used))}</i><div>${p.name ? `<b>${p.name}</b> ` : ""}<span>${p.rest}</span></div></li>`).join("")}</ul>`; };
const list = (s) => (s.named ? defs(s.points) : checks(s.points));
const img = (short, sizes, wide) => {
  const id = full(short);
  return `<img src="/brand/photos/${id}-1000x750.webp" srcset="/brand/photos/${id}-500x375.webp 500w, /brand/photos/${id}-1000x750.webp 1000w" sizes="${sizes || "(max-width: 900px) 92vw, 620px"}" width="1000" height="750" alt="${esc(photos.alt(id))}" loading="lazy" decoding="async">`;
};
const head = (s, cls) => (s.title ? `<${s.sub ? "h3" : "h2"} class="ti-h${cls || ""}">${esc(s.title)}</${s.sub ? "h3" : "h2"}>` : "");
const wrap = (tone, name, inner) => `<section class="ti tx-${name}${tone ? ` is-${tone}` : ""}"><div class="tc-w">${inner}</div></section>`;
const go = (quote, also) => deco(`<div class="tc-btns"><a class="tc-btn" href="${quote}">Get a Quote${icon("arrow")}</a>${also ? `<a class="tc-btn is-line" href="${also[0]}">${also[1]}</a>` : ""}</div>`);

const LAYOUT = {
  split: (s) => `<div class="ti-two"><div class="ti-side">${head(s)}</div><div class="ti-text">${paras(s.lead)}${s.points.length ? list(s) : ""}${paras(s.tail)}</div></div>`,
  defs: (s) => `<div class="ti-two"><div class="ti-side">${head(s)}${paras(s.lead)}</div><div>${list(s)}${s.tail.length ? `<div class="ti-tail">${paras(s.tail)}</div>` : ""}</div></div>`,
  shot: (s, c) => `<div class="ti-shot${c.flip() ? " is-rev" : ""}"><div class="ti-pic">${img(c.pic())}</div><div class="ti-text">${head(s)}${paras(s.lead)}${s.points.length ? list(s) : ""}${paras(s.tail)}</div></div>`,
  say: (s) => `<div class="ti-say">${head(s)}<div>${paras(s.blocks)}</div></div>`,
  grid: (s) => { const used = new Set(); return `${head(s)}${s.lead.length ? `<div class="ti-lead">${paras(s.lead)}</div>` : ""}<ul class="ti-grid">${s.points.map((p) => `<li><i>${icon(pickIcon(plainText(p.name || p.rest), used))}</i><span>${p.name ? `<strong>${p.name}</strong> ` : ""}${p.rest}</span></li>`).join("")}</ul>${s.tail.length ? `<div class="ti-tail">${paras(s.tail)}</div>` : ""}`; },
  duo: (a, b, c) => { const used = new Set(); return `<div class="ti-duo v${c.duos++ % 3}">${[a, b].map((s) => `<div>${deco(`<i>${icon(pickIcon(s.title, used))}</i>`)}${head(s, " is-s")}${paras(s.lead)}${s.points.length ? checks(s.points) : ""}${paras(s.tail)}</div>`).join("")}</div>`; },
  cells: (run) => { const used = new Set(); return `<div class="ti-cells n${run.length}">${run.map((s) => `<div>${deco(`<i>${icon(pickIcon(s.title, used))}</i>`)}${head(s, " is-s")}${paras(s.blocks)}</div>`).join("")}</div>`; },
  steps: (s) => `${head(s)}${s.lead.length ? `<div class="ti-lead">${paras(s.lead)}</div>` : ""}<ol class="ti-steps n${s.points.length}" data-steps>${s.points.map((p, k) => { const m = !p.name && p.rest.match(/^<strong>([\s\S]*?)<\/strong>\s*([\s\S]*)$/); const [name, rest] = p.name ? [p.name, p.rest] : m ? [m[1], m[2]] : ["", p.rest]; return `<li>${deco(`<i>${k + 1}</i>`)}<div>${name ? `<b>${name}</b> ` : ""}<span>${rest}</span></div></li>`; }).join("")}</ol>${s.tail.length ? `<div class="ti-tail">${paras(s.tail)}</div>` : ""}`,
  stats: (s) => `<div class="ti-stats"><div>${head(s)}${paras(s.lead)}</div><ul>${s.points.map((p) => { const m = p.name.match(/^(\S*\d\S*)\s+([\s\S]*)$/); return `<li><b>${m[1]}</b> <strong>${m[2]}</strong> <span>${p.rest}</span></li>`; }).join("")}</ul></div>`,
  // Features: a list to choose from, with the chosen one on a photo.
  pick: (s, c) => { const used = new Set(); return `${top(s)}<div class="ti-pick" data-tabs>${s.items.map((i, k) => `<div class="ti-op${k ? "" : " on"}"><h3><button type="button" aria-expanded="${k ? "false" : "true"}">${icon(pickIcon(i.title, used))}<span>${esc(i.title)}</span></button></h3><div class="ti-op-b"><div>${paras(i.blocks)}</div></div></div>`).join("")}${deco(`<div class="ti-op-ph">${img(c.pic(), "(max-width: 900px) 92vw, 700px")}</div>`)}</div>`; },
  dir: (s) => { const used = new Set(); return `${top(s)}<div class="ti-dir">${s.items.map((i) => `<div><i>${icon(pickIcon(i.title, used))}</i><div><h3>${esc(i.title)}</h3>${paras(i.blocks)}</div></div>`).join("")}</div>`; },
  dark: (s) => { const used = new Set(); return `${top(s)}<div class="ti-dark n${s.items.length}">${s.items.map((i) => `<div><i>${icon(pickIcon(i.title, used))}</i><h3>${esc(i.title)}</h3>${paras(i.blocks)}</div>`).join("")}</div>`; },
  faq: (s, c) => `<div class="ti-two"><div class="ti-side">${head(s)}${paras(s.blocks)}${deco(`<div class="tc-btns"><a class="tc-btn is-line" href="${c.quote}">Ask your own question</a></div>`)}</div><div class="ti-faq">${s.items.map((i) => `<div class="tpl-faq-item"><div class="tpl-faq-q" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3 class="tpl-faq-title">${esc(i.title)}</h3><span class="tpl-faq-icon"></span></div><div class="tpl-faq-a">${paras(i.blocks)}</div></div>`).join("")}</div></div>`,
  act: (s, c) => `<div class="ti-act"><div>${head(s)}${paras(s.blocks)}${go(c.quote)}</div><div class="ti-pic">${img(c.pic())}</div></div>`,
};
const top = (s) => `<div class="ti-top">${head(s)}${s.blocks.length ? `<div>${paras(s.blocks)}</div>` : ""}</div>`;

/** A table, and under it the short lists that were written as plain lines ("What Our CRM Handles"). */
function table(s) {
  const t = s.table, after = s.blocks.slice(s.blocks.indexOf(t) + 1), before = s.blocks.slice(0, s.blocks.indexOf(t));
  const cell = (h) => `<span class="tc-in">${icon("check")}</span>${h}`;
  const sheet = `<div class="tc-diff">${head(s)}${paras(before)}<table><thead><tr>${t.head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, k) => `<td>${k ? cell(c) : c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const isName = (b, next) => b.t === "p" && count(b.html) <= 8 && !/[.!?:]\s*$/.test(plainText(b.html)) && next;
  const loose = [], groups = [];
  after.forEach((b, k) => { if (isName(b, after[k + 1])) groups.push({ title: plainText(b.html).replace(/&amp;/g, "&"), blocks: [] }); else (groups.length ? groups[groups.length - 1].blocks : loose).push(b); });
  return { sheet: sheet + (loose.length ? `<div class="ti-tail">${paras(loose)}</div>` : ""), groups };
}

const CLOSER = /next level|^ready to|take control|vision into|let.?s build|scale with|scale your brokerage|^empower|launch your|integrate\. excel|^partner with|next step|further$|grow your brokerage\?|^book a|stop worrying/i;
const STEPS = /\bsteps?\b|how it works/i;

/** Chooses a layout for each run of sections. */
function compose(secs, c) {
  const out = [];
  const last = () => (out.length ? out[out.length - 1].name : "");
  const add = (name, inner, tone) => out.push({ name, inner, tone });
  const plain = (s) => s && !s.items.length && !s.table && s.kind !== "faq" && s.words > 0;
  const step = (s) => STEPS.test(s.title) && s.points.length >= 3;
  const stat = (s) => s.points.length > 1 && s.points.every((p) => /^\d/.test(p.name));
  const closer = (s) => CLOSER.test(s.title);
  const small = (s) => plain(s) && !closer(s) && !step(s) && !stat(s) && s.words <= 60 && s.points.length <= 4;
  const half = (s) => plain(s) && !step(s) && !stat(s) && s.words <= 125 && s.points.length <= 7;
  let features = c.seed % 3, usedNavy = false;
  for (let i = 0; i < secs.length; i++) {
    const s = secs[i], n = secs[i + 1];
    if (s.kind === "faq") { add("faq", LAYOUT.faq(s, c)); continue; }
    if (s.table) {
      const t = table(s); add("table", t.sheet, "p");
      if (t.groups.length > 1) add("cells", LAYOUT.cells(t.groups.map((g) => ({ ...g, sub: true }))), "");
      else if (t.groups.length) add("grid", LAYOUT.grid(rebuild(read({ title: t.groups[0].title, blocks: [], items: [] }), t.groups[0].blocks)));
      continue;
    }
    if (!s.words && !s.items.length) { out.push({ name: "slogan", raw: `<section class="tc-last"><div class="tc-last-bg">${img(c.pic(), "100vw")}</div><div class="tc-w">${head(s)}</div></section>` }); continue; }
    if (s.items.length) {
      const order = s.items.length === 3 && s.items.every((x) => x.blocks.length === 1) ? ["dark"] : ["pick", "dark", "dir"];
      let name = order[features++ % order.length];
      if (s.items.some((x) => x.blocks.length > 1)) name = "pick"; // lists inside a feature need the room
      if (name === "dark" && usedNavy) name = "dir";
      if (name === "dark") usedNavy = true;
      add(name, LAYOUT[name](s, c), name === "dark" ? "n" : name === "dir" ? "p" : "");
      continue;
    }
    if (step(s)) { add("steps", LAYOUT.steps(s)); continue; }
    if (stat(s)) { add("stats", LAYOUT.stats(s), "g"); continue; }
    if (s.pair && n && n.sub) { if (closer(n) && s.points.length) add(last() === "shot" ? "split" : "shot", LAYOUT[last() === "shot" ? "split" : "shot"](s, c)), add("act", LAYOUT.act(n, c)); else add("duo", LAYOUT.duo(s, n, c)); i++; continue; }
    let run = 0; while (small(secs[i + run])) run++;
    if (run >= 3) { run = Math.min(run, 6); add("cells", LAYOUT.cells(secs.slice(i, i + run))); i += run - 1; continue; }
    if (closer(s) && s.words >= 20 && last() !== "act") { add("act", LAYOUT.act(s, c)); continue; }
    if (last() !== "duo" && half(s) && half(n) && !n.pair && !closer(n) && Math.max(s.words, n.words) <= 3.2 * Math.min(s.words, n.words)) { add("duo", LAYOUT.duo(s, n, c)); i++; continue; }
    if (!s.points.length) {
      if (s.words <= 48) { add("say", LAYOUT.say(s), !out.some((x) => x.tone === "g") ? "g" : ""); continue; }
      const name = last() === "split" ? "shot" : "split"; add(name, LAYOUT[name](s, c)); continue;
    }
    if (!s.named && s.points.length >= 6 && s.points.every((p) => count(p.rest) <= 9)) { add("grid", LAYOUT.grid(s)); continue; }
    const wants = s.named ? (last() === "defs" || (s.points.length <= 5 && last() !== "shot") ? "shot" : "defs") : last() === "shot" ? "split" : "shot";
    add(wants, LAYOUT[wants](s, c));
  }
  // White and tinted grounds take turns; navy, green and photo sections keep their own.
  let tint = true;
  return out.map((x) => { if (x.raw) return x.raw; if (x.tone === undefined) x.tone = (tint = !tint) ? "p" : ""; else tint = x.tone === "p" || (x.tone === "" ? false : tint); return wrap(x.tone, x.name, x.inner); }).join("\n");
}

module.exports = function innerFbtc(ctx, h1, intro, sections, form) {
  const page = PAGES[ctx.page.href];
  if (!page) return null;
  const id = full(page.back), quote = ctx.quote.href;
  let at = 0, turn = 0;
  const c = { duos: 0, quote, seed: photos.seed(ctx.page.href), pic: () => page.pics[at++ % page.pics.length], flip: () => turn++ % 2 === 1 };
  const back = deco(`<div class="ts-bg" aria-hidden="true"><picture class="is-on"><source media="(max-width: 900px)" srcset="/brand/photos/${id}-1280x720.webp"><img src="/brand/photos/${id}-1920x1080.webp" width="1920" height="1080" alt="" fetchpriority="high" decoding="async"></picture></div>`);
  const crumb = deco(`<p class="ti-crumb"><a href="/">Home</a>${icon("arrow")}<span>${esc(ctx.parentLabel)}</span></p>`);
  const banner = `<section class="tc-hero ti-hero${page.art ? "" : " is-plain"}">${back}<div class="tc-w ts-g"><div>${crumb}<h1>${esc(h1)}</h1>${intro.lead ? `<p>${intro.lead}</p>` : ""}${page.art ? go(quote, page.also) : ""}</div>${page.art ? deco(`<div class="ts-pics" data-solo>${page.art()}</div>`) : ""}</div></section>`;
  const open = intro.rest.length ? `<section class="ti tx-open"><div class="tc-w">${paras(intro.rest)}</div></section>` : "";
  return `<div class="tc">\n${banner}\n${open}\n${compose(sectionsOf(sections), c)}\n</div>${form || ""}`;
};
module.exports.PAGES = PAGES;
