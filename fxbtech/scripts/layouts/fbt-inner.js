/**
 * Inner pages of forexbrokertech.net. Each page opens with its own machine from the home banner's
 * world (fbt-scene.js), wired to two related pages, and closes on its own last section.
 * In between, the copy decides the drawing: lists become check panels, sequences a wired track,
 * groups of points tiles or a ledger, short sections pairs. All words come from the Markdown page;
 * anything added is wrapped in deco(). Styles: scripts/brand/inner-fbt.css.
 */
const { esc, deco, parseBlocks, renderBlocks, plainTable } = require("./shared");
const { icon, pickIcon, hasRule } = require("./icons");
const { trio, solo } = require("./fbt-scene");
const { PANELS } = require("./fbt-mega");
const { FACE, POSTS, pickFor, shot } = require("./fbt-photos");

// Which machine stands for which page (names from MACHINES in fbt-scene.js).
const MACHINE_OF = {
  "/about-us/": "tower", "/about-us/why-choose-us/": "stack", "/about-us/testimonials/": "chat",
  "/forex-white-label/": "server", "/forex-white-label/mt4-white-label/": "mt4", "/forex-white-label/mt5-white-label/": "mt5", "/forex-white-label/pricing/": "coins", "/forex-white-label/vs-grey-label/": "steps",
  "/forex-grey-label/": "mini", "/forex-grey-label/mt4-grey-label/": "mt4", "/forex-grey-label/mt5-grey-label/": "mt5", "/forex-grey-label/pricing/": "coins", "/forex-grey-label/upgrade-to-admin/": "steps",
  "/mt-admin-license/": "doc", "/mt-admin-license/mt4-admin/": "mt4", "/mt-admin-license/mt5-admin/": "mt5",
  "/forex-broker-turnkey/": "stack", "/forex-broker-turnkey/packages/": "coins", "/forex-broker-turnkey/how-it-works/": "days",
  "/forex-liquidity/": "liq", "/forex-liquidity/liquidity-bridge/": "bridge", "/forex-liquidity/prime-of-prime/": "bank", "/forex-liquidity/a-book-b-book/": "router",
  "/forex-crm/": "crm", "/forex-crm/traders-room/": "apps", "/forex-crm/ib-portal/": "tree", "/forex-crm/back-office/": "office", "/forex-crm/kyc/": "id", "/forex-crm/payments-automation/": "pay",
  "/trading-platforms/": "terminal", "/trading-platforms/web-trader/": "web", "/trading-platforms/mobile-app/": "apps", "/trading-platforms/desktop/": "terminal",
  "/tools-for-brokers/": "modules", "/tools-for-brokers/mt-plugins/": "modules", "/tools-for-brokers/risk-management/": "risk", "/tools-for-brokers/payment-gateways/": "pay", "/tools-for-brokers/reports/": "rep", "/tools-for-brokers/copy-trading/": "copy",
  "/forex-company-license/": "tower", "/forex-company-license/company-formation/": "tower", "/forex-company-license/license-options/": "doc", "/forex-company-license/bank-merchant-account/": "bank",
  "/branding-marketing/": "swatch", "/branding-marketing/website-design/": "site", "/branding-marketing/brand-identity/": "swatch", "/branding-marketing/forex-marketing/": "rep", "/branding-marketing/ib-marketing/": "tree",
  "/pricing/": "coins", "/get-quote/": "doc", "/faq/": "chat", "/contact/": "chat", "/blog/": "news", "/sitemap/": "tree",
};
// Pages outside a service group point here.
const SIDES = {
  "/pricing/": ["/forex-white-label/", "/forex-broker-turnkey/"],
  "/get-quote/": ["/pricing/", "/forex-broker-turnkey/how-it-works/"],
  "/faq/": ["/forex-broker-turnkey/how-it-works/", "/pricing/"],
  "/contact/": ["/pricing/", "/faq/"],
  "/blog/": ["/trading-platforms/", "/tools-for-brokers/risk-management/"],
  "/sitemap/": ["/forex-white-label/", "/forex-crm/"],
  "/about-us/": ["/about-us/testimonials/", "/about-us/why-choose-us/"],
  "/forex-white-label/vs-grey-label/": ["/forex-grey-label/", "/forex-white-label/"],
  "/forex-broker-turnkey/packages/": ["/forex-broker-turnkey/", "/forex-broker-turnkey/how-it-works/"],
};
// Shorter names for the tags in the drawing, where two sit side by side on a phone.
const TAG = { "/forex-company-license/company-formation/": "Company Formation", "/forex-company-license/bank-merchant-account/": "Bank Accounts", "/forex-grey-label/upgrade-to-admin/": "Upgrade Path", "/trading-platforms/mobile-app/": "Mobile App", "/branding-marketing/": "Branding", "/branding-marketing/ib-marketing/": "IB Marketing", "/branding-marketing/brand-identity/": "Brand Identity", "/tools-for-brokers/copy-trading/": "Copy Trading", "/tools-for-brokers/reports/": "Reports", "/forex-crm/ib-portal/": "IB Portal", "/forex-crm/kyc/": "KYC", "/forex-liquidity/a-book-b-book/": "A-Book, B-Book" };
// What each package or model leads to on the price page.
const MODEL_HREF = [[/^grey label/i, "/forex-grey-label/", "launch", [0]], [/^white label/i, "/forex-white-label/", "tune", [0, 1]], [/^admin/i, "/mt-admin-license/", "servers", [0, 1, 2]], [/^turnkey/i, "/forex-broker-turnkey/", "layers", [0, 1, 3, 4]]];
const COVERS = ["Your brand", "Pricing and execution control", "Own server and license", "Company and banking", "Website and branding"];

// Menu data as { href: [name, icon] } and the pages that belong together.
const NAME = {}, GROUPS = [];
for (const p of PANELS) for (const [href, ic, , links, name] of p.cols) {
  if (p.id !== "pricing") GROUPS.push({ hub: href, list: [href, ...links.map(([h]) => h)] });
  if (!NAME[href]) NAME[href] = [name, ic];
  for (const [h, i, n] of links) if (!NAME[h]) NAME[h] = [n, i];
}
NAME["/blog/"] = ["Blog", "report"]; NAME["/faq/"] = ["FAQ", "question"];

const seedOf = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const count = (t) => String(t).replace(/<[^>]+>/g, " ").split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;

const R = {
  p: (h) => `<p>${h}</p>`,
  ul: (items) => `<ul class="in-ticks">${items.map((i) => `<li>${icon("check")}<span>${i}</span></li>`).join("")}</ul>`,
  ol: (items) => `<ol class="in-ol">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`,
  table: (h, r) => plainTable(h, r, "in-table"),
};
// The copy often leaves blank lines between list items: join them back into one list.
const joined = (t) => parseBlocks(Array.isArray(t) ? t.join("\n") : t).reduce((out, x) => {
  const last = out[out.length - 1];
  if (last && last.items && last.t === x.t) last.items = last.items.concat(x.items);
  else out.push({ ...x });
  return out;
}, []);
const md = (t) => renderBlocks(joined(t), R);
// The title decides the icon; the text only helps when the title says nothing the rules know.
const TOPIC = [[/introducing|\bIBs?\b|partner|referral|hierarch|introductions/i, "partner"], [/startup|founder|start lean|launch|go live|first time/i, "launch"], [/region|reach|international|countr|language|multilingual/i, "web"], [/upload/i, "id"], [/alert|notif|expiry|swaps/i, "clock"], [/restrict|permission|security|requirement/i, "lock"], [/logo|brand(ing|ed)?\b|identity/i, "brand"], [/train|staff|team|relationship/i, "team"], [/upgrade|growth|path|migrat/i, "steps"], [/wallet|crypto|coin/i, "coins"], [/support|voice|client/i, "support"], [/transfer|routing|connect/i, "liquidity"], [/practical/i, "tune"], [/commitment|agree/i, "legal"], [/bonus|promot/i, "megaphone"], [/cost|fee|price|quote/i, "coins"]];
const pic = (title, html, used) => {
  const hit = TOPIC.find(([re, n]) => re.test(title) && !(used && used.has(n)));
  if (hit) { if (used) used.add(hit[1]); return hit[1]; }
  return pickIcon(hasRule(title) || !html ? title : title + " " + html, used);
};
const body = (s) => md(s.blocks || s.body);

module.exports = function inner() {
  const by = (ctx) => (ctx._by = ctx._by || Object.fromEntries(ctx.pages.map((p) => [p.href, p])));
  const name = (ctx, href) => (NAME[href] && NAME[href][0]) || (by(ctx)[href] || ctx.page).navLabel || "";
  const icOf = (href) => (NAME[href] ? NAME[href][1] : "check");
  const groupOf = (href) => GROUPS.find((g) => g.list.includes(href));
  const btns = () => deco(`<div class="bt-btns"><a class="bt-btn" href="/get-quote/">${icon("legal")}Get a Quote</a><a class="bt-btn is-line" href="/contact/">${icon("play")}Ask for a live demo</a></div>`);
  const sec = (cls, inside, attr) => `<section class="${cls}"${attr || ""}><div class="bt-w">${inside}</div></section>`;
  /** Photos already on this page. Pages linked at its foot keep their own photo for themselves. */
  const usedOn = (ctx) => (ctx._ph = ctx._ph || new Set([ctx.page.href, ...((groupOf(ctx.page.href) || { list: [] }).list)].map((h) => FACE[h]).filter(Boolean)));
  const ph = (ctx, title, text, w, cls, opt) => deco(`<div class="in-ph${cls ? " " + cls : ""}">${shot(pickFor(usedOn(ctx), title, text), w, opt)}</div>`);
  const face = (ctx, w, cls, opt) => deco(`<div class="in-ph${cls ? " " + cls : ""}">${shot(FACE[ctx.page.href], w, opt)}</div>`);
  /** The page's own photo the first time, then one that fits the words. */
  const main = (st, title, text, w, cls) => { if (!st.faced && FACE[st.ctx.page.href]) { st.faced = true; return face(st.ctx, w, cls); } return ph(st.ctx, title, text, w, cls); };
  const tile = (n) => `<i class="bt-ic" aria-hidden="true">${icon(n)}</i>`;

  // ---------- opening ----------
  function crumbs(ctx) {
    const g = groupOf(ctx.page.href), hub = g && g.hub !== ctx.page.href && g.hub !== "/contact/" ? g.hub : null;
    return deco(`<nav class="in-crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${hub ? `<i></i><a href="${hub}">${esc(name(ctx, hub))}</a>` : ""}<i></i><span>${esc(name(ctx, ctx.page.href))}</span></nav>`);
  }
  function sidesOf(ctx) {
    const here = ctx.page.href, g = groupOf(here);
    const list = (SIDES[here] || (g ? g.list : [])).filter((h) => h !== here), at = g ? g.list.indexOf(here) : 0;
    const turned = SIDES[here] ? list : list.slice(Math.max(0, at - 1)).concat(list.slice(0, Math.max(0, at - 1)));
    // Neighbours that look different from this page and from each other come first.
    const out = [], seen = new Set([MACHINE_OF[here]]);
    for (const pass of [0, 1]) for (const h of turned) if (out.length < 2 && !out.includes(h) && (pass || !seen.has(MACHINE_OF[h]))) { out.push(h); seen.add(MACHINE_OF[h]); }
    return out.map((h) => [MACHINE_OF[h] || "doc", esc(TAG[h] || name(ctx, h)), h, icOf(h)]);
  }
  function hero(ctx, h1, lead, opt) {
    const o = opt || {}, m = MACHINE_OF[ctx.page.href];
    return `<section class="bt-hero in-hero${o.cls ? " " + o.cls : ""}"><div class="bt-w bt-hero-g"><div class="bt-hero-t">${crumbs(ctx)}<h1>${esc(h1)}</h1>${lead ? `<p>${lead}</p>` : ""}${o.plain ? "" : btns()}</div>${o.side !== undefined ? o.side : m ? deco(trio(m, sidesOf(ctx))) : ""}</div></section>`;
  }

  // ---------- groups of points ----------
  const SEQ = /step|workflow|process|day \d|getting ready|how .* works/i;
  const pts = (list, tag) => list.map((i) => ({ title: i.title, html: i.html !== undefined ? i.html : body(i), tag: tag || "h3" }));
  const headOf = (s) => (s ? `<div class="in-head"><h2>${esc(s.title)}</h2>${s.blocks ? body(s) : ""}</div>` : "");
  const V = {
    // A wire with the points on it; numbered when the copy is a sequence.
    track(st, s, list, seq) {
      const used = new Set();
      return `${headOf(s)}<div class="in-track is-${list.length} in-play${seq ? " is-seq" : ""}">${list.map((p, k) => `<div style="--k:${k}">${seq ? deco(`<i class="bt-ic" aria-hidden="true">${k + 1}</i>`) : tile(pic(p.title, p.html, used))}${ph(st.ctx, p.title, p.html, 380, "", { half: true })}<${p.tag}>${esc(p.title)}</${p.tag}>${p.html}</div>`).join("")}</div>`;
    },
    // Tiles that fill whole rows; the first one is the wide blue one when the count needs it.
    tiles(st, s, list) {
      const used = new Set(), n = list.length;
      return `${headOf(s)}<div class="in-tiles is-${n}">${list.map((p, k) => `<div class="in-tile">${ph(st.ctx, p.title, p.html, 620, "", { half: true })}${tile(pic(p.title, p.html, used))}<div><${p.tag}>${esc(p.title)}</${p.tag}>${p.html}</div></div>`).join("")}</div>`;
    },
    // Heading stays on the left, points are the lines of a ledger.
    ledger(st, s, list) {
      const used = new Set();
      return `<div class="in-ledger"><div class="in-side">${headOf(s)}${main(st, s ? s.title : list[0].title, "", 480, "is-tall")}</div><div class="in-rows in-play">${list.map((p, k) => `<div style="--k:${k}">${tile(pic(p.title, p.html, used))}<${p.tag}>${esc(p.title)}</${p.tag}><div>${p.html}</div></div>`).join("")}</div></div>`;
    },
  };
  function points(st, s, list) {
    const n = list.length, seq = s && SEQ.test(s.title), long = Math.max(...list.map((p) => count(p.html))) > 34;
    let pick;
    if ((seq || /^day \d/i.test(list[0].title)) && n <= 4) pick = "track";
    else {
      const fits = [n <= 4 && !long && "track", "tiles", n >= 3 && n <= 8 && "ledger"].filter(Boolean).filter((x) => x !== st.last);
      pick = fits[(st.seed + st.turn++) % fits.length];
    }
    st.last = pick;
    return V[pick](st, s, list, seq);
  }

  // ---------- short sections ----------
  function shorts(st, run) {
    if (run.length >= 3) return points(st, null, pts(run, "h2"));
    if (run.length === 2) {
      const used = new Set();
      return `<div class="in-duo${st.seed % 2 ? " is-flip" : ""}">${run.map((s) => `<div>${ph(st.ctx, s.title, s.blocks.join(" "), 640, "is-card")}${tile(pic(s.title, "", used))}<div><h2>${esc(s.title)}</h2>${body(s)}</div></div>`).join("")}</div>`;
    }
    const s = run[0];
    st.flip = st.flip === undefined ? !!(st.seed % 2) : !st.flip;
    return `<div class="in-split${st.flip ? " is-flip" : ""}">${main(st, s.title, s.blocks.join(" "), 620)}<div><h2>${esc(s.title)}</h2>${body(s)}</div></div>`;
  }

  // ---------- the page's own last section, or a general invitation, as the closing band ----------
  const CLOSE_TITLE = /^(get|launch|start|bring|plan |discuss|talk|request|next|grow your|add |let.s|go live|pick|book|apply|speak|see |ask|work with|build|set ?up|begin|recommended|ready)|quote|consult/i;
  const closing = (s) => s && !s.items.length && !s.kind && s.title && count(s.blocks.join(" ")) <= 45 && !/^\s*[-*]\s/m.test(s.blocks.join("\n")) && (CLOSE_TITLE.test(s.title) || /\b(tell us|share your|send (us|your|brand)|ask us|we.ll (help|show|recommend|get|design))\b/i.test(s.blocks.join(" ")));
  function band(ctx, s) {
    const m = MACHINE_OF[ctx.page.href] || "server";
    const words = s ? `<h2>${esc(s.title)}</h2>${body(s)}` : `<h2>See it running before you decide</h2><p>Ask for a live demo, or get an itemized quote with no obligation.</p>`;
    const inside = `<div class="in-close"><div>${words}${deco(`<div class="bt-btns"><a class="bt-btn is-white" href="/get-quote/">${icon("legal")}Get a Quote</a><a class="bt-btn is-line" href="/contact/">${icon("chat")}Contact us</a></div>`)}</div>${deco(`<div class="in-close-art" aria-hidden="true">${solo(m)}</div>`)}</div>`;
    return s ? sec("in-end", inside) : deco(sec("in-end", inside));
  }
  function related(ctx) {
    const here = ctx.page.href, g = groupOf(here);
    if (!g || g.hub === "/contact/") return "";
    const list = g.list.filter((h) => h !== here);
    if (!list.length) return "";
    return deco(sec("in-more", `<h2>${g.hub === "/about-us/" ? "More about us" : `More on ${esc(name(ctx, g.hub))}`}</h2><div class="in-links is-${list.length}">${list.map((h) => `<a href="${h}"><span class="in-ph">${shot(FACE[h], 300, { mute: true, half: true })}</span><span>${esc(name(ctx, h))}</span>${icon("arrow")}</a>`).join("")}</div>`));
  }

  // ---------- special sections ----------
  const checks = (st, s, b) => {
    const at = b.findIndex((x) => x.t === "ul"), before = b.slice(0, at), after = b.slice(at + 1);
    return `<div class="in-checks in-play"><div><h2>${esc(s.title)}</h2>${renderBlocks(before, R)}${main(st, s.title, "", 440, "is-inset")}</div><ul>${b[at].items.map((t, k) => `<li style="--k:${k}">${icon("check")}<span>${t}</span></li>`).join("")}</ul>${after.length ? `<div class="in-after">${renderBlocks(after, R)}</div>` : ""}</div>`;
  };
  const tiers = (ctx, list) => `<div class="in-tiers">${list.map((t, k) => `<div>${ph(ctx, ["startup", "growth", "enterprise"][k], "", 400, "is-card")}${tile(["launch", "grow", "building"][k] || "layers")}<h2>${esc(t.title)}</h2>${body(t)}${(t.items || []).map((i) => `<h3>${esc(i.title)}</h3>${body(i)}`).join("")}${deco(`<a class="bt-btn${k === 1 ? " is-white" : " is-line"}" href="/get-quote/">Get a Quote</a>`)}</div>`).join("")}</div>`;
  const models = (ctx, s) => `${headOf(s)}<div class="bt-frame">${s.items.map((it) => { const m = MODEL_HREF.find(([re]) => re.test(it.title)); return `<div class="bt-col">${deco(`<div class="in-ph is-card">${shot(FACE[m[1]], 320, { half: true })}</div>`)}<i class="bt-ic" aria-hidden="true">${icon(m[2])}</i><h3>${esc(it.title)}</h3>${body(it)}${deco(`<ul class="bt-leds">${COVERS.map((c, i) => `<li class="${m[3].includes(i) ? "on" : ""}"><i></i>${c}${m[3].includes(i) ? "" : `<span class="bt-sr"> not included</span>`}</li>`).join("")}</ul><a href="${m[1]}" class="bt-more">See this model${icon("arrow")}</a>`)}</div>`; }).join("")}</div>`;
  const answers = (s) => s.items.map((i) => `<div class="in-qa"><h3>${icon("question")}${esc(i.title)}</h3>${body(i)}</div>`).join("");

  /** The sections of a service page, in the order of the copy. */
  function flow(ctx, st, sections) {
    const out = [];
    for (let i = 0; i < sections.length; ) {
      const s = sections[i], b = joined(s.blocks || []), lists = b.filter((x) => x.t === "ul");
      if (s.kind === "packages") { out.push(tiers(ctx, s.tiers)); i++; continue; }
      if (s.items.length >= 2 && s.items.every((it) => MODEL_HREF.some(([re]) => re.test(it.title)))) { out.push(models(ctx, s)); i++; continue; }
      if (s.items.length >= 2 && s.items.every((it) => /\?\s*$/.test(it.title))) { out.push(`${headOf(s)}<div class="in-qas">${answers(s)}</div>`); i++; continue; }
      if (s.items.length >= 2) { out.push(points(st, s, pts(s.items))); i++; continue; }
      if (lists.length === 1 && lists[0].items.length >= 3) { out.push(checks(st, s, b)); st.last = "checks"; i++; continue; }
      if (s.items.length || b.some((x) => x.t !== "p")) { out.push(`<div class="in-prose"><h2>${esc(s.title)}</h2>${body(s)}${s.items.map((it) => `<h3>${esc(it.title)}</h3>${body(it)}`).join("")}</div>`); i++; continue; }
      let j = i;
      while (j < sections.length && !sections[j].items.length && !sections[j].kind && sections[j].title && !/^\s*([-*]|\d+\.|\|)/m.test(sections[j].blocks.join("\n"))) j++;
      out.push(shorts(st, sections.slice(i, j))); i = j;
    }
    return out.map((h, k) => sec(k % 2 ? "in-sec is-alt" : "in-sec", h)).join("");
  }

  const wrap = (html, cls) => `<div class="bt in${cls ? " " + cls : ""}">${html}</div>`;
  const coverOf = (ctx, p) => POSTS[ctx.pages.filter((x) => x.component === "article").findIndex((x) => x.href === p.href) % POSTS.length];
  const minutes = (p) => Math.max(1, Math.round((p.body.match(/\S+/g) || []).length / 220));
  const card = (ctx, p, n) => `<a class="in-post" href="${p.href}"><span class="in-post-ph">${shot(coverOf(ctx, p), n ? 420 : 860, { mute: true })}</span><span class="in-post-t"><b>${esc(p.navLabel)}</b><small>${icon("clock")}${minutes(p)} min read</small></span></a>`;

  const slug = (t) => String(t).toLowerCase().replace(/<[^>]+>|&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  /** Long texts: a contents list that stays beside the column. */
  function doc(ctx, rest, sections, withPhotos) {
    const titled = sections.filter((s) => s.title);
    const toc = titled.length > 3 ? deco(`<nav class="in-toc" aria-label="On this page"><b>On this page</b>${titled.map((s) => `<a href="#${slug(s.title)}">${esc(s.title)}</a>`).join("")}</nav>`) : "";
    const every = Math.max(2, Math.round(titled.length / 3)); let at = 0;
    const text = sections.map((s) => {
      const qa = s.items.length && s.items.every((i) => /\?\s*$/.test(i.title));
      const before = withPhotos && s.title && ++at > 1 && (at - 1) % every === 0 && at < titled.length && !qa ? ph(ctx, s.title, s.blocks.join(" ") + s.items.map((i) => i.title).join(" "), 740, "is-wide") : "";
      return `${before}${s.title ? `<h2 id="${slug(s.title)}">${esc(s.title)}</h2>` : ""}${body(s)}${qa ? `<div class="in-qas is-doc">${answers(s)}</div>` : s.items.map((it) => `<h3>${esc(it.title)}</h3>${body(it)}`).join("")}`;
    }).join("");
    return sec("in-sec in-doc-sec", `<div class="in-doc-g">${toc}<div class="in-doc">${renderBlocks(rest, R)}${text}</div></div>`);
  }

  return {
    /** Whole <main> of a normal page. */
    page(ctx, h1, intro, sections, form) {
      const href = ctx.page.href, st = { seed: seedOf(href), turn: 0, last: "", ctx };
      ctx.homeAssets = "fbt";
      ctx.closed = true;
      const strip = href === "/about-us/" ? deco(`<div class="in-strip">${["team", "partner", "server"].map((k) => `<div class="in-ph">${shot(pickFor(usedOn(ctx), k), 420)}</div>`).join("")}</div>`) : "";
      const rest = intro.rest.length ? sec("in-lead", `<div class="in-big">${renderBlocks(intro.rest, R)}</div>${strip}`) : "";

      if (ctx.page.component === "legal") return wrap(hero(ctx, h1, intro.lead, { plain: true, side: deco(`<div class="in-cover">${shot(FACE[href], 640, { eager: true })}</div>`), cls: "is-doc" }) + doc(ctx, intro.rest, sections));
      if (href === "/sitemap/") {
        const list = (s) => `<ul>${md(s.blocks).replace(/^<p>|<\/p>$/g, "").split(/,\s*(?=<a )/).map((x) => `<li>${x}</li>`).join("")}</ul>`;
        return wrap(hero(ctx, h1, intro.lead, { plain: true, side: "", cls: "is-low" }) + sec("in-sec", `<div class="in-index">${sections.map((s) => `<div>${ph(ctx, s.title, "", 290, "is-strip", { half: true })}<h2>${esc(s.title)}</h2>${list(s)}</div>`).join("")}</div>`));
      }
      if (href === "/faq/") {
        const nav = deco(`<nav class="in-toc" aria-label="Question groups"><b>Questions about</b>${sections.map((s) => `<a href="#${slug(s.title)}">${esc(s.title.replace(/ Questions$/, ""))}</a>`).join("")}</nav>`);
        return wrap(hero(ctx, h1, intro.lead) + rest + sec("in-sec", `<div class="in-doc-g is-faq">${nav}<div>${sections.map((s) => `<div class="in-qgroup">${ph(ctx, { "Starting Out": "launch", "Technology Questions": "server", "Support Questions": "support" }[s.title] || "trading", "", 740, "is-wide")}<h2 id="${slug(s.title)}">${esc(s.title)}</h2><div class="in-qas">${answers(s)}</div></div>`).join("")}</div></div>`) + band(ctx, null));
      }
      if (form) {
        const [first, ...others] = sections, used = new Set();
        const aside = `<div class="in-aside"><h2>${esc(first.title)}</h2>${body(first)}${first.items.map((i) => `<div>${tile(pic(i.title, "", used))}<div><h3>${esc(i.title)}</h3>${body(i)}</div></div>`).join("")}${face(ctx, 420, "is-card")}</div>`;
        return wrap(hero(ctx, h1, intro.lead, { plain: true }) + rest + `<section class="in-sec in-form"><div class="bt-w in-form-g">${form}${aside}</div></section>` + sec("in-sec is-alt", shorts(st, others)));
      }
      if (href === "/blog/") {
        const posts = ctx.pages.filter((p) => p.component === "article"), [cover1, who, latest] = sections;
        return wrap(hero(ctx, h1, intro.lead, { plain: true }) + rest + sec("in-sec", V.track(st, cover1, pts(cover1.items), false)) +
          sec("in-sec is-alt", `<div class="in-latest"><div><h2>${esc(who.title)}</h2>${body(who)}</div><div><h2>${esc(latest.title)}</h2>${body(latest)}</div></div>${deco(`<div class="in-posts">${posts.map((p, n) => card(ctx, p, n)).join("")}</div>`)}`) + band(ctx, null));
      }
      const last = sections[sections.length - 1], own = closing(last);
      return wrap(hero(ctx, h1, intro.lead) + rest + flow(ctx, st, own ? sections.slice(0, -1) : sections) + related(ctx) + band(ctx, own ? last : null));
    },

    article(ctx, h1, lead, rest, sections) {
      ctx.homeAssets = "fbt"; ctx.closed = true; ctx._ph = new Set([coverOf(ctx, ctx.page)]);
      const top = `<section class="bt-hero in-hero is-post"><div class="bt-w bt-hero-g"><div class="bt-hero-t">${deco(`<nav class="in-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i></i><a href="${ctx.blogHref}">Blog</a></nav>`)}<h1>${esc(h1)}</h1>${lead ? `<p>${lead}</p>` : ""}${deco(`<p class="in-min">${icon("clock")}${ctx.readMinutes} min read</p>`)}</div>${deco(`<div class="in-cover">${shot(coverOf(ctx, ctx.page), 640, { eager: true })}</div>`)}</div></section>`;
      return wrap(top + doc(ctx, rest, sections, true));
    },
    moreArticles: (ctx, posts) => `<section class="bt in in-after-main"><div class="bt-w"><h2>More articles</h2><div class="in-posts is-3">${posts.map((p, n) => card(ctx, p, n)).join("")}</div></div></section>`,
  };
};
