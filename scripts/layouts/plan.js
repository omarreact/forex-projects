/**
 * Layout first: every page follows the section order of its template page, and the copy
 * is placed into those sections in its own order. Nothing is added, dropped or reordered.
 *
 * Slots, drawn by each template in its own markup:
 *   split  heading on one side, text on the other
 *   rows   text and photo rows
 *   grid   cards
 *   band   accent band with three or four cards, or one short statement
 *   sticky heading that stays in view beside a list of points
 *   photo  one short section with a large photo
 *   duo    two panels side by side
 *   auto   anything else (FAQ, tables, package cards, numbered steps)
 */
const { classify, parseBlocks } = require("./shared");

// Section order of the template pages (home, platform/features, about, pricing, integration ...).
const ORDER = {
  kovra: {
    home: ["sticky", "photo", "grid", "split", "band", "rows", "duo"],
    about: ["split", "band", "grid", "photo", "rows", "duo", "sticky"],
    pricing: ["grid", "split", "band", "duo", "rows", "photo"],
    integration: ["split", "grid", "rows", "band", "duo", "photo"],
    platform: ["rows", "grid", "band", "split", "photo", "duo", "sticky"],
  },
  sinora: {
    home: ["split", "duo", "rows", "band", "sticky", "photo", "grid"],
    about: ["photo", "split", "grid", "band", "sticky", "duo", "rows"],
    pricing: ["duo", "sticky", "grid", "photo", "split", "band"],
    integration: ["rows", "duo", "band", "sticky", "photo", "split"],
    platform: ["rows", "duo", "band", "sticky", "photo", "split", "grid"],
  },
  introx: {
    home: ["grid", "band", "rows", "sticky", "split", "photo", "duo"],
    about: ["split", "grid", "band", "photo", "duo", "rows", "sticky"],
    pricing: ["grid", "duo", "band", "split", "sticky", "photo"],
    integration: ["split", "sticky", "grid", "photo", "band", "duo"],
    platform: ["band", "sticky", "split", "grid", "photo", "duo", "rows"],
  },
  fundoro: {
    home: ["band", "split", "sticky", "grid", "rows", "photo", "duo"],
    about: ["split", "photo", "rows", "grid", "band", "sticky", "duo"],
    pricing: ["grid", "split", "band", "rows", "photo", "duo", "sticky"],
    integration: ["split", "rows", "sticky", "band", "photo", "grid", "duo"],
    platform: ["band", "grid", "rows", "split", "sticky", "photo", "duo"],
  },
};

function pageType(ctx) {
  const t = `${ctx.layout || ""}`.toLowerCase();
  if (ctx.isHome) return "home";
  if (/about|customers/.test(t)) return "about";
  if (/pricing/.test(t)) return "pricing";
  if (/integration/.test(t)) return "integration";
  return "platform";
}

const count = (t) => String(t).replace(/<[^>]+>/g, " ").replace(/[#*_`>|]/g, " ").split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;

function measure(sec, ctx) {
  const c = classify(sec, ctx);
  const items = sec.items.map((i) => count(i.body));
  const lists = c.blocks.filter((b) => b.t === "ul" || b.t === "ol");
  return {
    kind: c.kind,
    words: count(sec.blocks.join(" ")),
    n: sec.items.length,
    avg: items.length ? items.reduce((a, b) => a + b, 0) / items.length : 0,
    max: Math.max(0, ...items),
    lists: lists.length,
    points: lists.length === 1 ? lists[0].items.length : 0,
    pointWords: lists.length === 1 ? lists[0].items.reduce((a, i) => a + count(i), 0) / lists[0].items.length : 0,
    paras: c.blocks.filter((b) => b.t === "p").length,
    table: c.blocks.some((b) => b.t === "table") || sec.items.some((i) => parseBlocks(i.body).some((b) => b.t === "table")),
    itemList: sec.items.some((i) => /^\s*([-*]|\d+\.)\s/m.test(i.body) || /[✔✓]/.test(i.body)),
    titled: !!sec.title,
  };
}

const FORCED = new Set(["faq", "packages", "notes"]);

/** How well a run of sections suits a slot. Lower is better; null = it does not fit. */
function fit(slot, run) {
  const a = run[0];
  if (run.length === 1) {
    if (FORCED.has(a.kind) || a.table) return slot === "auto" ? 0 : null;
    if (slot === "auto") return a.n > 9 ? 0 : a.kind === "steps" ? 0.2 : 5;
    if (a.kind === "steps" && slot !== "sticky") return null;
    const plain = a.n === 0;
    switch (slot) {
      case "split":
        if (a.n === 1) return a.titled && a.words + a.max <= (a.words < 8 ? 420 : 260) ? (a.words < 8 ? 0.05 : 0.35) : null;
        return plain && a.titled && a.words >= 8 && a.words <= 230 ? (a.words < 30 ? 0.7 : 0.1) : null;
      case "photo":
        if (a.n === 1) return a.titled && a.words + a.max >= 40 && a.words + a.max <= 190 ? 0.25 : null;
        return plain && a.titled && a.words <= 75 && a.lists <= 1 && a.points <= 5 ? (a.words > 60 || a.lists ? 0.5 : 0.1) : null;
      case "band":
        if (plain) return a.titled && a.lists === 0 && a.words <= 65 ? 0.6 : null;
        return a.n >= 3 && a.n <= 4 && a.max <= 60 && !a.itemList ? 0 : null;
      case "rows":
        if (a.n === 1) return a.titled && a.words >= 18 && a.max >= 14 && a.words <= 190 ? 0.15 : null;
        if (plain) return a.titled && a.words >= 45 && a.words <= 170 ? 0.8 : null;
        return a.n >= 2 && a.n <= 3 && a.avg >= 18 ? 0.1 : null;
      case "grid":
        return a.n >= 3 && a.n <= 9 && a.max <= 80 ? (a.itemList ? 0.5 : 0.05) : null;
      case "sticky":
        if (plain) return a.titled && a.points >= 3 && a.points <= 12 && a.paras <= 3 ? 0 : null;
        return a.n >= 2 && a.n <= 7 && a.max <= 140 ? (a.n === 2 ? 0.4 : 0.1) + (a.itemList ? 1 : 0) : null;
      case "duo":
        return a.n === 1 && a.titled && a.words >= 8 ? 0 : a.n === 2 && a.titled && a.max <= 160 ? 0.2 : null;
      default:
        return null;
    }
  }
  if (run.some((s) => s.n || s.table || !s.titled || FORCED.has(s.kind) || s.kind === "steps" || s.words < 4)) return null;
  const words = run.map((s) => s.words);
  const max = Math.max(...words), min = Math.min(...words);
  const uneven = max > min * 3 ? 0.4 : 0;
  const lists = run.some((s) => s.lists);
  switch (slot) {
    case "grid":
      return run.length >= 3 && run.length <= 6 && max <= 60 && !lists ? 0.3 + uneven + (run.length === 5 ? 0.1 : 0) : null;
    case "band":
      return run.length >= 3 && run.length <= 4 && max <= 45 && !lists ? 0.3 + uneven : null;
    case "sticky":
      return null;
    case "rows":
      return run.length <= 3 && min >= 14 && max <= 150 ? 0.3 + uneven : null;
    case "duo":
      return run.length === 2 && min >= 10 && max <= 130 ? 0.35 + uneven : null;
    default:
      return null;
  }
}

const SLOTS = ["split", "rows", "grid", "band", "sticky", "photo", "duo", "auto"];

/** Cheapest way through the copy, in order, that stays closest to the template's section order. */
function plan(family, secs, ctx) {
  const seq = ORDER[family][pageType(ctx)];
  const m = secs.map((s) => measure(s, ctx));
  const memo = new Map();
  const best = (i, j, p1, p2) => {
    if (i === secs.length) return { cost: 0, next: null };
    const key = `${i}|${j % seq.length}|${p1}|${p2}`;
    if (memo.has(key)) return memo.get(key);
    let win = { cost: Infinity };
    for (let k = 1; k <= 6 && i + k <= secs.length; k++) {
      for (const slot of SLOTS) {
        const f = fit(slot, m.slice(i, i + k));
        if (f === null) continue;
        let cost = f + 0.55;
        if (slot !== "auto") {
          if (slot !== seq[j % seq.length]) cost += 0.7;
          if (slot === p1) cost += 4;
          else if (slot === p2) cost += 1.4;
        }
        const rest = best(i + k, slot === "auto" && f === 0 ? j : j + 1, slot === "auto" ? p1 : slot, slot === "auto" ? p2 : p1);
        if (cost + rest.cost < win.cost) win = { cost: cost + rest.cost, slot, k, next: rest };
      }
    }
    memo.set(key, win);
    return win;
  };
  const out = [];
  let at = 0;
  for (let node = best(0, 0, "", ""); node.next; node = node.next) {
    out.push({ slot: node.slot, secs: secs.slice(at, at + node.k) });
    at += node.k;
  }
  if (at !== secs.length) throw new Error(`Layout plan lost sections on ${ctx.page.href}`);
  return out;
}

module.exports = { plan };
