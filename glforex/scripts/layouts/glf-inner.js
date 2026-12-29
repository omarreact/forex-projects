/**
 * Inner pages of greylabelforex.org. Same world as the home page: midnight banner over a photo, cobalt,
 * amber, hard corners. The copy and its order come from the Markdown page and scripts/layouts/plan.js;
 * this file decides how each part looks. Every kind of section has several designs, and the page's place
 * in the site picks one, so neighbouring pages differ and no design repeats within a page.
 * Styles: scripts/brand/inner-glf.css. Behaviour: scripts/brand/inner-glf.js. Banner drawings: glf-panels.js.
 */
const { esc, deco, parseBlocks, renderBlocks, plainTable, pointsOf } = require("./shared");
const { icon, pickIcon } = require("./icons");
const photos = require("../brand/photos");
const POOL = require("./glf-photos");
const PANELS = require("./glf-panels");
const mega = require("./glf-mega");

// Banner photos, one per page, in the order of the pages in each part of the site.
const HERO = {
  "about-us": ["1664353655151-9d94a9170eb0", "1512403754473-27835f7b9984", "1435575653489-b0873ec954e2"],
  "forex-white-label": ["1783542785013-bbbdf23e9149", "1758260193408-3d7164c318b0", "1550510537-89d5433de5cb", "1608841828390-a4eb54fb1987", "1785788361028-cd2ff8a5523e"],
  "forex-grey-label": ["1514939775307-d44e7f10cabd", "1611728337177-89dfbbdc7a3a", "1599578705716-8d3d9246f53b", "1782743549468-97ead60055f9", "1617336422396-e1dfc4210ec5"],
  "mt-admin-license": ["1594345558880-804452ebc6b1", "1604869515882-4d10fa4b0492", "1606814540563-5c02d62fd409"],
  "forex-broker-turnkey": ["1560179707-f14e90ef3623", "1462396240927-52058a6a84ec", "1773775098057-bc43ea51c347"],
  "forex-liquidity": ["1727434032773-af3cd98375ba", "1517181875630-f72350452109", "1776052823208-b9d3df048e34", "1644088379091-d574269d422f"],
  "forex-crm": ["1513563326940-e76e4641069e", "1576731753569-3e93a228048c", "1554469384-e58fac16e23a", "1443527394413-4b820fd08dde", "1462206092226-f46025ffe607", "1508385082359-f38ae991e8f2"],
  "trading-platforms": ["1697618365363-1f4638b9c7d5", "1597733336794-12d05021d510", "1579548122080-c35fd6820ecb", "1675334758735-5f989ff8237f"],
  "forex-company-license": ["1501167786227-4cba60f6d58f", "1541354329998-f4d9a9f9297f", "1565347878134-064b9185ced8", "1762792049412-7bf096c0f016"],
  "branding-marketing": ["1663427929868-3941f957bb36", "1446776653964-20c1d3a81b06", "1763831781185-2290dd2ad87f", "1531819177115-428566ccfb50", "1446776899648-aa78eefe8ed0"],
  "tools-for-brokers": ["1496096265110-f83ad7f96608", "1684610527413-66eec7828690", "1523961131990-5ea7c61b2107", "1579567761406-4684ee0c75b6", "1760075999984-bbdea1f86b8d", "1562575214-da9fcf59b907"],
  pricing: ["1621831337128-35676ca30868"], blog: ["1596564309076-01c1868b07a4"], faq: ["1481026469463-66327c86e544"], contact: ["1460472178825-e5240623afd5"], "get-quote": ["1575516478880-7dfb1a114073"],
};
const BORROW = { identity: ["legal", "crm"], crm: ["code", "platform"], platform: ["crm", "mobile"], liquidity: ["platform", "servers"], payments: ["mobile", "crm"], risk: ["servers", "platform"], servers: ["code", "risk"], code: ["servers", "crm"], support: ["launch", "partner"], partner: ["launch", "support"], legal: ["partner", "crm"], mobile: ["crm", "payments"], brand: ["launch", "crm"], launch: ["partner", "support"] };
const turn = {}; // how far each photo pool has been used, across the whole site

/** Everything a page remembers while its sections are drawn. */
function state(ctx) {
  if (!ctx.gi) ctx.gi = { i: Math.max(0, ctx.pages.indexOf(ctx.page)), k: 0, photos: new Set(), used: new Set(), dark: 0, lastDark: true, lastTone: "", icons: new Set(), subject: SUBJECT.find(([re]) => re.test(ctx.page.href))[1] };
  return ctx.gi;
}
// What a photo shows when a heading names no subject of its own: the subject of the page.
const SUBJECT = [[/kyc/, "identity"], [/mobile/, "mobile"], [/payment|merchant/, "payments"], [/risk-management/, "risk"], [/ib-|about-us/, "partner"], [/admin-license/, "servers"], [/liquidity/, "liquidity"], [/crm|pricing|blog|report/, "crm"], [/company-license/, "legal"], [/branding/, "brand"], [/plugins|tools/, "code"], [/contact/, "support"], [/turnkey|grey-label|get-quote/, "launch"], [/./, "platform"]];
function photo(S, topic, cls) {
  const own = /kyc|identit|verif/i.test(topic) ? "identity" : photos.topicOf(topic);
  const first = topic && own !== "platform" ? own : S.subject;
  for (const key of [first, ...(BORROW[first] || []), ...Object.keys(POOL)]) {
    const pool = POOL[key];
    for (let n = 0; n < pool.length; n++) {
      const at = (turn[key] || 0) % pool.length;
      turn[key] = at + 1;
      if (!S.photos.has(pool[at])) { S.photos.add(pool[at]); return photos.img(pool[at], cls || "gi-img"); }
    }
  }
  return "";
}

/** Picks a design: the next one in turn that is new on this page and does not put two dark sections in a row. */
function choose(S, stride, list) {
  const start = (Math.floor(S.i / stride) + S.k) % list.length;
  const order = list.map((_, n) => list[(start + n) % list.length]);
  const ok = (v) => !S.used.has(v.id) && !(v.dark && (S.lastDark || S.dark >= 2)) && !(v.kin && S.used.has(v.kin));
  const v = order.find(ok) || order.find((x) => !(x.dark && S.lastDark)) || order[0];
  S.used.add(v.id); if (v.kin) S.used.add(v.kin);
  S.k++; S.lastDark = !!v.dark; if (v.dark) S.dark++;
  return v;
}
/** White and mist take turns under the light sections. */
function tone(S) { S.lastTone = S.lastTone === "is-white" ? "is-mist" : "is-white"; return S.lastTone; }

// Headings: hyphenated words stay on one line.
const T = (t) => esc(t).replace(/\b[\w&#;]+(?:-\w+)+\b/g, (w) => (w.length < 16 ? `<span class="gi-nw">${w}</span>` : w));
const ic = (text, S) => deco(`<span class="gi-ic" aria-hidden="true">${icon(pickIcon(text, S && S.icons))}</span>`);
// "Grey label: branded access ..." shows its first words as a label.
const lead = (html) => html.replace(/^([^<:.]{2,38}):\s/, (m, a) => (a.split(" ").length <= 5 ? `<b>${a}:</b> ` : m));
function points(items, S) {
  const used = new Set();
  const plain = (h) => h.replace(/<[^>]+>/g, " ");
  return `<ul class="gi-pts${items.length > 5 ? " is-many" : ""}">${items.map((t) => `<li>${deco(`<i aria-hidden="true">${icon(pickIcon(plain(t), used))}</i>`)}<span>${lead(t)}</span></li>`).join("")}</ul>`;
}
const R = {
  p: (h) => `<p>${h}</p>`,
  ul: (items) => points(items),
  ol: (items) => `<ol class="gi-ol">${items.map((t) => `<li><span>${lead(t)}</span></li>`).join("")}</ol>`,
  table: (h, rows) => plainTable(h, rows, "gi-table"),
};
const blocks = (list) => renderBlocks(list, R);
const md = (text) => blocks(parseBlocks(text));
const own = (sec) => sec.blocks.join("\n");

/** The parts of a slot: several short sections, or the ### items of one section. */
function parts(secs) {
  if (secs.length > 1) return secs.map((s) => ({ title: s.title, html: md(own(s)), tag: "h2", topic: s.title, size: own(s).length }));
  return secs[0].items.map((i) => ({ title: i.title, html: md(i.body), tag: "h3", topic: i.title, size: i.body.length }));
}
const whole = (s) => ({ title: s.title, html: md(own(s)), tag: "h2", topic: s.title, size: own(s).length });
const under = (s) => s.items.map((i) => `<h3 class="gi-h3">${T(i.title)}</h3>${md(i.body)}`).join("");
const h = (it, cls) => `<${it.tag} class="${cls || "gi-h"}">${T(it.title)}</${it.tag}>`;
const text = (it) => `<div class="gi-txt">${it.html}</div>`;
const sec = (cls, body, wrap) => `<section class="gi ${cls}">${wrap === false ? body : `<div class="gi-w">${body}</div>`}</section>`;
/** Heading above several parts: title on the left, its text on the right. */
function top(s) {
  if (!s.title) return "";
  const body = md(own(s));
  return `<div class="gi-top${!body ? " is-solo" : /<table/.test(body) ? " is-table" : /<[uo]l/.test(body) || body.length > 330 ? " is-long" : ""}"><h2 class="gi-h2">${T(s.title)}</h2>${body ? `<div class="gi-txt">${body}</div>` : ""}</div>`;
}

const SLOTS = {
  // Two or three parts, each with a photo.
  rows(secs, S) {
    const single = secs.length === 1 && secs[0].items.length < 2;
    const list = single ? [whole(secs[0]), ...parts(secs)] : parts(secs);
    const head = secs.length === 1 && !single ? top(secs[0]) : "";
    const long = Math.max(...list.map((i) => i.size)) > 620;
    return choose(S, 1, [
      { id: "mosaic", kin: "bleed", fn: () => (S.lastTone = list.length % 2 ? "is-white" : "is-mist") && sec("gi-mos is-white", (head ? `<div class="gi-w">${head}</div>` : "") + list.map((it, k) => `<div class="gi-mos-r${(S.i + k) % 2 ? " is-rev" : ""}"><div class="gi-mos-p">${photo(S, it.topic)}</div><div class="gi-mos-t"><div>${ic(it.title, S)}${h(it)}${text(it)}</div></div></div>`).join(""), false) },
      { id: "pair", fn: () => sec(`gi-pair ${tone(S)}`, head + `<div class="gi-pair-g is-${list.length}">${list.map((it) => `<article><figure>${photo(S, it.topic)}${ic(it.title, S)}</figure>${h(it)}${text(it)}</article>`).join("")}</div>`) },
      { id: "ledge", fn: () => sec(`gi-ledge ${tone(S)}`, head + `<div class="gi-ledge-p">${photo(S, list[0].topic, "gi-img tpl-wide-img")}</div><div class="gi-ledge-c is-${list.length}">${list.map((it) => `<article>${ic(it.title, S)}${h(it)}${text(it)}</article>`).join("")}</div>`) },
      { id: "index", fn: () => sec(`gi-idx ${tone(S)}`, head + `<div class="gi-idx-g"><div class="gi-idx-l">${list.map((it) => `<article>${ic(it.title, S)}<div>${h(it)}${text(it)}</div></article>`).join("")}</div><div class="gi-idx-p">${photo(S, list[0].topic)}${list.length > 2 || long ? photo(S, list[1].topic) : ""}</div></div>`) },
    ]).fn();
  },

  // Two parts of equal rank.
  duo(secs, S) {
    const one = secs.length === 1 && secs[0].items.length === 1;
    const list = one ? [whole(secs[0]), parts(secs)[0]] : parts(secs);
    const head = secs.length === 1 && !one ? top(secs[0]) : "";
    const [a, b] = list;
    return choose(S, 2, [
      { id: "joined", fn: () => sec(`gi-join ${tone(S)}`, head + `<div class="gi-join-g"><div class="gi-on">${ic(a.title, S)}${h(a)}${text(a)}</div><div class="gi-on is-blue">${ic(b.title, S)}${h(b)}${text(b)}</div></div>`) },
      { id: "note", fn: () => sec(`gi-note ${tone(S)}`, head + `<div class="gi-note-g"><div>${ic(a.title, S)}${h(a, "gi-h is-big")}${text(a)}</div><aside>${ic(b.title, S)}${h(b)}${text(b)}</aside></div>`) },
      { id: "night", dark: true, fn: () => sec("gi-night gi-dark", `<div class="gi-bg">${photo(S, a.topic, "gi-img tpl-wide-img")}</div><div class="gi-w">${head}<div class="gi-night-g">${[a, b].map((it) => `<div class="gi-on">${ic(it.title, S)}${h(it)}${text(it)}</div>`).join("")}</div></div>`, false) },
      { id: "corner", fn: () => sec(`gi-corner ${tone(S)}`, head + `<div class="gi-corner-g"><div class="gi-corner-a">${ic(a.title, S)}${h(a)}${text(a)}</div><div class="gi-corner-p">${photo(S, a.topic)}</div><div class="gi-corner-b gi-on is-blue">${ic(b.title, S)}${h(b)}${text(b)}</div></div>`) },
    ]).fn();
  },

  // One section with a large photo.
  photo([a], S) {
    const body = `${ic(a.title, S)}<h2 class="gi-h2">${T(a.title)}</h2><div class="gi-txt">${md(own(a))}${under(a)}</div>`;
    const topic = a.title;
    return choose(S, 3, [
      { id: "half", kin: "bleed", fn: () => (S.lastTone = "is-white") && sec("gi-mos is-white", `<div class="gi-mos-r is-tall${S.i % 2 ? "" : " is-rev"}"><div class="gi-mos-p">${photo(S, topic)}</div><div class="gi-mos-t"><div>${body}</div></div></div>`, false) },
      { id: "stage", fn: () => sec(`gi-stage${S.i % 2 ? " is-rev" : ""} ${tone(S)}`, `<div class="gi-stage-p">${photo(S, topic, "gi-img tpl-wide-img")}</div><div class="gi-stage-t">${body}</div>`) },
      { id: "twin", fn: () => sec(`gi-twin ${tone(S)}`, `<div class="gi-twin-g"><div>${body}</div><div class="gi-twin-p">${photo(S, topic)}${photo(S, topic)}</div></div>`) },
    ]).fn();
  },

  // Heading on one side, text on the other.
  split([a], S) {
    const body = `<h2 class="gi-h2">${T(a.title)}</h2>`, txt = `<div class="gi-txt">${md(own(a))}${under(a)}</div>`;
    return choose(S, 2, [
      { id: "cobalt", dark: true, fn: () => sec("gi-say is-cobalt gi-on", `<div class="gi-say-g"><div>${ic(a.title, S)}${body}</div>${txt}</div>`) },
      { id: "plain", fn: () => sec(`gi-say ${tone(S)}`, `<div class="gi-say-g"><div>${ic(a.title, S)}${body}</div>${txt}</div>`) },
      { id: "amber", fn: () => sec(`gi-say ${tone(S)}`, `<div class="gi-say-c"><div>${ic(a.title, S)}${body}</div>${txt}</div>`) },
    ]).fn();
  },

  // Heading that stays in view beside a list.
  sticky([a], S) {
    const { lead: before, points: pts, tail } = pointsOf(a);
    const used = new Set();
    const left = `<div class="gi-stick">${ic(a.title, S)}<h2 class="gi-h2">${T(a.title)}</h2><div class="gi-txt">${blocks(before)}</div></div>`;
    if (a.items.length) return choose(S, 2, [{ id: "lines", fn: () => sec(`gi-lines ${tone(S)}`, `<div class="gi-lines-g">${left}<div>${pts.map((x) => `<article>${deco(`<span class="gi-ic" aria-hidden="true">${icon(pickIcon(x.title, used))}</span>`)}<div><h3 class="gi-h">${T(x.title)}</h3><div class="gi-txt">${md(x.md)}</div></div></article>`).join("")}</div></div>`) }]).fn();
    const li = pts.map((x) => `<li>${deco(`<i aria-hidden="true">${icon(pickIcon(x.html.replace(/<[^>]+>/g, " "), used))}</i>`)}<span>${lead(x.html)}</span></li>`).join("");
    const end = tail.length ? `<div class="gi-txt gi-tail">${blocks(tail)}</div>` : "";
    return choose(S, 2, [
      { id: "wire", fn: () => sec(`gi-wire ${tone(S)}`, `<div class="gi-lines-g">${left}<div><ul class="gi-wire-l">${li}</ul>${end}</div></div>`) },
      { id: "board", dark: true, fn: () => sec("gi-board gi-dark", `<div class="gi-on"><div class="gi-top"><h2 class="gi-h2">${T(a.title)}</h2><div class="gi-txt">${blocks(before)}</div></div><ul class="gi-board-l is-${pts.length % 3 === 0 ? 3 : pts.length % 4 === 0 ? 4 : pts.length === 5 ? 5 : 3}">${li}</ul>${end}</div>`) },
    ]).fn();
  },

  // Three or four short parts, or one short statement.
  band(secs, S) {
    if (secs.length === 1 && !secs[0].items.length) return choose(S, 1, [{ id: "claim", fn: () => sec(`gi-claim ${tone(S)}`, `<div class="gi-claim-g">${ic(secs[0].title, S)}<h2 class="gi-h">${T(secs[0].title)}</h2><div class="gi-txt">${md(own(secs[0]))}</div></div>`) }]).fn();
    const list = parts(secs), head = secs.length === 1 ? top(secs[0]) : "";
    return choose(S, 2, [
      { id: "columns", dark: true, fn: () => sec("gi-cols gi-dark", `<div class="gi-bg">${photo(S, "", "gi-img tpl-wide-img")}</div><div class="gi-w gi-on">${head}<div class="gi-cols-g is-${list.length}">${list.map((it) => `<div>${ic(it.title, S)}${h(it)}${text(it)}</div>`).join("")}</div></div>`, false) },
      { id: "cells", fn: () => cells(list, head, S) },
    ]).fn();
  },

  // A set of cards.
  grid(secs, S) {
    const list = parts(secs), head = secs.length === 1 ? top(secs[0]) : "";
    return choose(S, 2, [
      { id: "tiles", kin: "cells", fn: () => cells(list, head, S) },
      { id: "list2", fn: () => sec(`gi-two ${tone(S)}`, head + `<div class="gi-two-g">${list.map((it) => `<article>${ic(it.title, S)}<div>${h(it)}${text(it)}</div></article>`).join("")}</div>`) },
    ]).fn();
  },
};

/** One joined board of cells; photos fill the places the copy leaves open. */
function cells(list, head, S) {
  const cols = list.length === 4 || list.length === 7 || list.length === 8 ? 4 : 3;
  const n = list.length, rows = cols === 4 && n === 4 ? 1 : Math.ceil((n + 1) / cols);
  const free = cols === 4 && n === 4 ? 0 : rows * cols - n;
  const cell = (it, k) => `<div class="gi-cell${k === 0 ? " is-first gi-on" : ""}">${ic(it.title, S)}${h(it)}${text(it)}</div>`;
  const pic = free ? `<div class="gi-cell is-photo" style="--span:${Math.min(free, cols)}">${photo(S, "")}</div>` : "";
  const out = list.map(cell);
  if (pic) out.splice(free === cols ? n : Math.min(n, cols - free), 0, pic);
  return sec(`gi-cells ${tone(S)}`, head + `<div class="gi-cells-g is-${cols}">${out.join("")}</div>`);
}

/* ---------- banner ---------- */
const node = ([i, label, line], cls) => `<span class="gi-n ${cls || ""}"><i>${icon(i)}</i><b>${esc(label)}</b>${line ? `<small>${esc(line)}</small>` : ""}</span>`;
const DRAW = {
  chain: (p) => `<ol class="gi-chain" style="--n:${p.steps.length}">${p.steps.map((s, k) => `<li${k === p.at ? ' class="is-at"' : ""} style="--k:${k}">${node(s)}</li>`).join("")}</ol>`,
  hub(p) {
    const n = p.parts.length, at = (k) => { const a = (-90 + (360 / n) * k + (n === 4 ? 45 : 0)) * (Math.PI / 180); return [50 + 38 * Math.cos(a), 50 + 38 * Math.sin(a)]; };
    return `<div class="gi-hub"><svg viewBox="0 0 100 100" aria-hidden="true">${p.parts.map((_, k) => { const [x, y] = at(k); return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L50 50"/><path class="run" style="--k:${k}" pathLength="10" d="M${x.toFixed(1)} ${y.toFixed(1)}L50 50"/>`; }).join("")}</svg>${node(p.mid, "is-mid")}<ul>${p.parts.map((s, k) => { const [x, y] = at(k); return `<li style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${node(s)}</li>`; }).join("")}</ul></div>`;
  },
  ladder: (p) => `<ol class="gi-lad">${p.levels.map((s, k) => `<li class="${k === p.at ? "is-at" : ""}" style="--k:${k}">${node(s)}</li>`).join("")}</ol>`,
  own: (p) => `<div class="gi-own"><div><p>You run</p><ul>${p.you.map((s) => `<li>${node(s)}</li>`).join("")}</ul></div><div class="is-we"><p>We look after</p><ul>${p.we.map((s) => `<li>${node(s)}</li>`).join("")}</ul></div></div>`,
  sheet: (p) => `<ul class="gi-sheet">${p.rows.map((s, k) => `<li style="--k:${k}">${node(s)}</li>`).join("")}</ul>`,
  pick: (p) => `<div class="gi-pick" data-pick><div class="gi-pick-b" role="group" aria-label="${esc(p.title)}">${p.tabs.map(([t], k) => `<button type="button" aria-pressed="${k === 0}">${esc(t)}</button>`).join("")}</div>${p.tabs.map(([t, list], k) => `<ul${k ? " hidden" : ""} aria-label="${esc(t)}">${list.map((s) => `<li>${node(s)}</li>`).join("")}</ul>`).join("")}</div>`,
};

function family(ctx) {
  const dir = ctx.page.href.split("/")[1];
  return { dir, list: ctx.pages.filter((p) => p.href.split("/")[1] === dir && p.href.split("/").length > 2) };
}

exports.hero = function (ctx, h1, intro) {
  const S = state(ctx), { dir, list } = family(ctx), at = Math.max(0, list.indexOf(ctx.page));
  const slim = ctx.isLegal || !HERO[dir];
  const id = slim ? "" : HERO[dir][at % HERO[dir].length];
  if (!slim && at >= HERO[dir].length) console.warn(`Banner: ${ctx.page.href} shares its photo; add one to HERO in glf-inner.js`);
  if (id) S.photos.add(id);
  const isForm = /^(contact|get-quote)$/.test(dir), panel = PANELS[ctx.page.href];
  if (!panel && !slim && !isForm && !ctx.isFaq) console.warn(`Banner: no drawing for ${ctx.page.href} in glf-panels.js`);
  const hub = list[0] && list[0] !== ctx.page && list.length > 1 ? list[0] : null;
  const crumbs = `<nav class="gi-crumb" aria-label="You are here"><a href="/">Home</a>${hub ? `<a href="${hub.href}">${esc(mega.short(hub, ctx).replace(/ Overview$|^All (?=[A-Z])/g, ""))}</a>` : ""}<span aria-current="page">${esc(mega.short(ctx.page, ctx).replace(/ Overview$|^All (?=[A-Z])/g, ""))}</span></nav>`;
  let side = "";
  if (panel) side = deco(`<div class="gi-panel is-${panel.kind}"><p class="gi-panel-t">${esc(panel.title)}</p>${DRAW[panel.kind](panel)}</div>`);
  if (ctx.isFaq) side = deco(`<div class="gi-panel is-find"><label for="gi-find">Find an answer</label><div class="gi-find">${icon("search")}<input id="gi-find" type="search" placeholder="Try licence, MT5 or fees" autocomplete="off"></div><p class="gi-find-n" role="status" aria-live="polite"></p></div>`);
  const btns = slim || isForm ? "" : deco(`<div class="gi-btns">${ctx.quote ? `<a class="gi-btn" href="${ctx.quote.href}">${icon("legal")}${esc(ctx.quote.navLabel)}</a>` : ""}<a class="gi-btn is-line" href="/contact/">${icon("chat")}Contact us</a></div>`);
  const tabs = list.length > 1 && !slim ? deco(`<nav class="gi-tabs" aria-label="Pages in this section"><div class="gi-w"><ul>${list.map((p) => `<li><a href="${p.href}"${p === ctx.page ? ' aria-current="page"' : ""}>${icon(mega.iconOf(p))}${esc(mega.short(p, ctx))}</a></li>`).join("")}</ul></div></nav>`) : "";
  return `<section class="gi-hero gi-dark tpl-inner-hero${slim ? " is-slim" : ""}${isForm ? " is-form" : ""}${side ? "" : " is-solo"}">` +
    (id ? `<div class="gi-hero-bg" aria-hidden="true"><img src="/brand/photos/${id}-960x540.webp" srcset="/brand/photos/${id}-960x540.webp 960w, /brand/photos/${id}-1920x1080.webp 1920w" sizes="(max-width: 900px) 70vw, 100vw" width="1920" height="1080" alt="" fetchpriority="high"></div>` : "") +
    `<div class="gi-w gi-hero-g"><div class="gi-hero-t">${deco(crumbs)}<h1>${T(h1)}</h1>${intro ? `<p class="gi-hero-l">${intro}</p>` : ""}${btns}</div>${side}</div>${tabs}</section>`;
};

exports.introRest = (ctx, list) => { const S = state(ctx); S.lastTone = "is-white"; return sec("gi-open is-white", `<div class="gi-txt">${blocks(list)}</div>`); };
exports.slot = (ctx, name, secs) => SLOTS[name](secs, state(ctx));

function faq(ctx, s, c) {
  const S = state(ctx), topic = s.title || ctx.page.navLabel;
  const items = s.items.map((it) => `<div class="gi-q"><div class="gi-q-t" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3>${T(it.title)}</h3>${deco(`<i aria-hidden="true"></i>`)}</div><div class="gi-q-a tpl-faq-a"><div class="gi-txt">${md(it.body)}</div></div></div>`).join("");
  const more = ctx.isFaq ? "" : deco(`<a class="gi-more" href="/faq/">All questions${icon("arrow")}</a><div class="gi-faq-p">${photo(S, ["contact", "launch", "partner"][S.i % 3])}</div>`);
  const head = s.title ? `<h2 class="gi-h2">${T(s.title)}</h2>${c.blocks.length ? `<div class="gi-txt">${blocks(c.blocks)}</div>` : ""}` : deco(`<h2 class="gi-h2">${ctx.isFaq ? "More questions" : "Frequently asked questions"}</h2>`);
  return sec(`gi-faq ${tone(S)}${ctx.isFaq ? " is-page" : ""}`, `<div class="gi-faq-g"><div class="gi-stick">${ctx.isFaq ? ic(topic, S) : ""}${head}${more}</div><div>${items}</div></div>`);
}

exports.section = function (ctx, s, c) {
  const S = state(ctx);
  if (c.kind === "faq") return faq(ctx, s, c);
  if (ctx.page.href === "/sitemap/") return sec("gi-map is-white", `<div class="gi-map-g">${s.title ? `<h2 class="gi-h">${T(s.title)}</h2>` : "<div></div>"}<div class="gi-txt">${blocks(c.blocks)}${under(s)}</div></div>`);
  if (c.kind === "packages") {
    const last = s.tiers.length - 1;
    return sec(`gi-tiers ${tone(S)}`, `<div class="gi-tiers-g is-${s.tiers.length}">${s.tiers.map((t, k) => `<div class="gi-tier${k === last ? " gi-on" : ""}"><div class="gi-tier-h">${ic(t.title, S)}<h2 class="gi-h is-big">${T(t.title)}</h2><div class="gi-txt">${md(t.blocks.join("\n"))}</div></div>${t.items.map((i) => `<h3 class="gi-h3">${T(i.title)}</h3><div class="gi-txt">${md(i.body)}</div>`).join("")}${ctx.quote ? deco(`<a class="gi-btn" href="${ctx.quote.href}">${esc(ctx.quote.navLabel)}</a>`) : ""}</div>`).join("")}</div>`);
  }
  if (c.kind === "steps") {
    const at = c.blocks.findIndex((b) => b.t === "ol"), tail = c.blocks.slice(at + 1), n = c.blocks[at].items.length;
    S.lastDark = false; S.k++;
    return sec(`gi-steps ${tone(S)}`, `<div class="gi-top"><h2 class="gi-h2">${T(s.title)}</h2><div class="gi-txt">${blocks(c.blocks.slice(0, at))}</div></div><ol class="gi-steps-l is-${n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n === 5 ? 5 : 4}">${c.blocks[at].items.map((t) => `<li><span>${lead(t)}</span></li>`).join("")}</ol>${tail.length ? `<div class="gi-txt gi-tail">${blocks(tail)}</div>` : ""}`);
  }
  if (c.kind === "cards" || c.kind === "pricing") return SLOTS.grid([s], S);
  S.lastDark = false; S.k++;
  const wide = c.blocks.some((b) => b.t === "table") || s.items.some((i) => parseBlocks(i.body).some((b) => b.t === "table"));
  return sec(`gi-prose ${tone(S)}`, `<div class="${wide ? "gi-prose-w" : "gi-say-g"}"><div>${ic(s.title || "", S)}${s.title ? `<h2 class="gi-h2">${T(s.title)}</h2>` : ""}</div><div class="gi-txt">${blocks(c.blocks)}${under(s)}</div></div>`);
};

/** Legal pages and the sitemap: one column to read, with the contents beside it. */
exports.legal = function (ctx, rest, sections) {
  const L = { ...R, ul: (items) => `<ul class="gi-dots">${items.map((t) => `<li>${t}</li>`).join("")}</ul>` };
  const body = (t) => renderBlocks(parseBlocks(t), L);
  const titled = sections.filter((s) => s.title);
  const toc = titled.length > 3 ? deco(`<nav class="gi-toc" aria-label="On this page"><p>On this page</p><ul>${titled.map((s, k) => `<li><a href="#s-${k + 1}">${esc(s.title.replace(/^\d+\.\s*/, ""))}</a></li>`).join("")}</ul></nav>`) : "";
  let k = 0;
  return sec("gi-legal is-white", `<div class="gi-legal-g">${toc || "<div></div>"}<div class="gi-txt">${renderBlocks(rest, L)}${sections.map((s) => `${s.title ? `<h2 id="s-${++k}" class="gi-h">${T(s.title)}</h2>` : ""}${body(own(s))}${s.items.map((i) => `<h3 class="gi-h3">${T(i.title)}</h3>${body(i.body)}`).join("")}`).join("")}</div></div>`);
};

exports.cta = function (ctx) {
  if (!ctx.quote) return "";
  const { list } = family(ctx), S = state(ctx);
  const next = list.length > 1 && list.includes(ctx.page) ? list[(list.indexOf(ctx.page) + 1) % list.length] : ctx.pages.find((p) => p.href === (ctx.page.href === "/pricing/" ? "/forex-broker-turnkey/packages/" : "/pricing/"));
  const line = mega.lineOf(next);
  return `<section class="gi gi-cta cta"><div class="gi-w gi-cta-g"><div class="gi-cta-a gi-on"><h2 class="gi-h2">${T(ctx.homeH1)}</h2><div class="gi-btns"><a class="gi-btn is-white" href="${ctx.quote.href}">${icon("legal")}${esc(ctx.quote.navLabel)}</a><a class="gi-btn is-line" href="/contact/">${icon("chat")}Contact us</a></div></div>` +
    `<a class="gi-next" href="${next.href}">${photo(S, `${next.navLabel} ${next.href}`)}<span><small>Next page</small><b>${esc(mega.short(next, ctx))}</b>${line ? `<em>${esc(line)}</em>` : ""}</span><i aria-hidden="true">${icon("arrow")}</i></a></div></section>`;
};
