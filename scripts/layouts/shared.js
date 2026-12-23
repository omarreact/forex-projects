/**
 * Shared helpers for the per-template layouts.
 * Each layout turns one parsed Markdown page into that template's own section markup.
 */
const fs = require("fs");
const path = require("path");
const { marked } = require("marked");

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(text) {
  return marked.parseInline(String(text || ""), { async: false });
}

// Decorative text (badges, button labels) sits between these markers.
// check-build.js leaves it out of the copy word count, because it is not page copy.
function deco(html) {
  return html ? `<!--d-->${html}<!--/d-->` : "";
}

function isTableLine(line) {
  const t = line.trim();
  if (!t) return false;
  if (/^\|.+\|$/.test(t)) return true;
  return t.includes(" | ") && t.split(" | ").length >= 3;
}

function splitRow(line) {
  let t = line.trim();
  if (t.startsWith("|")) t = t.slice(1);
  if (t.endsWith("|")) t = t.slice(0, -1);
  return t.split("|").map((c) => c.trim());
}

const UL_RE = /^\s*[-*]\s+/;
const OL_RE = /^\s*\d+\.\s+/;

/** Markdown text -> list of blocks: p, ul, ol, table. */
function parseBlocks(markdown) {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim() === "---") {
      i++;
      continue;
    }
    if (isTableLine(line)) {
      const rows = [];
      while (i < lines.length && isTableLine(lines[i])) rows.push(splitRow(lines[i++]));
      const body = rows.filter((r) => !r.every((c) => /^:?-{3,}:?$/.test(c)));
      if (body.length) out.push({ t: "table", head: body[0].map(inline), rows: body.slice(1).map((r) => r.map(inline)) });
      continue;
    }
    if (UL_RE.test(line) || OL_RE.test(line)) {
      const ordered = OL_RE.test(line);
      const items = [];
      while (i < lines.length && (UL_RE.test(lines[i]) || OL_RE.test(lines[i]))) {
        items.push(inline(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, "")));
        i++;
      }
      out.push({ t: ordered ? "ol" : "ul", items });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !isTableLine(lines[i]) && !UL_RE.test(lines[i]) && !OL_RE.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    if (para.length) out.push(...paragraph(para.join(" ")));
  }
  return out;
}

/** A paragraph, or the list it was meant to be: "You get: ✔ one ✔ two" and "**Step 1 ...** ... **Step 2 ...** ...". */
function paragraph(text) {
  const ticks = text.split(/\s*(?:✔|✓|•|▪|🔹)\s+/u);
  if (ticks.length >= 3) {
    const [lead, ...items] = ticks;
    return (lead.trim() ? [{ t: "p", html: inline(lead.trim()) }] : []).concat({ t: "ul", items: items.map((i) => inline(i.trim())) });
  }
  const steps = text.split(/\s*(?=\*\*Step \d+\b)/).filter(Boolean);
  if (steps.length >= 3 && steps.every((x) => /^\*\*Step \d+/.test(x))) return [{ t: "ol", items: steps.map((x) => inline(x.trim())) }];
  return [{ t: "p", html: inline(text) }];
}

/** The first list in a section, with the text before and after it kept in order. */
function around(blocks, type) {
  const at = blocks.findIndex((b) => b.t === type);
  return { lead: blocks.slice(0, at), list: blocks[at], tail: blocks.slice(at + 1) };
}

/** The points of a section: its ### items, or its one list, with the text before and after. */
function pointsOf(sec) {
  const all = parseBlocks(sec.blocks.join("\n"));
  const at = all.findIndex((b) => b.t === "ul" || b.t === "ol");
  if (sec.items.length || at < 0) return { lead: all, points: sec.items.map((i) => ({ title: i.title, md: i.body })), tail: [] };
  return { lead: all.slice(0, at), points: all[at].items.map((html) => ({ title: "", html })), tail: all.slice(at + 1) };
}

/** Card grid class: three across for 3, 5, 6 or 9 cards, otherwise four; a short last row stretches. */
function cols(n) {
  return n === 2 ? "bf-g bf-g2" : [3, 5, 6, 9].includes(n) ? "bf-g bf-g3" : "bf-g bf-g4";
}

/** Render blocks with a family's own markup for each block type. */
function renderBlocks(blocks, r) {
  return blocks
    .map((b) => {
      if (b.t === "p") return r.p(b.html);
      if (b.t === "ul") return r.ul(b.items);
      if (b.t === "ol") return r.ol(b.items);
      if (b.t === "table") return r.table(b.head, b.rows);
      return "";
    })
    .join("\n");
}

function plainTable(head, rows, cls) {
  return (
    `<div class="tpl-table-wrap"><table class="tpl-table ${cls || ""}"><thead><tr>` +
    head.map((c) => `<th>${c}</th>`).join("") +
    `</tr></thead><tbody>` +
    rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") +
    `</tbody></table></div>`
  );
}

function wordCount(blocks) {
  const text = blocks
    .map((b) => (b.t === "p" ? b.html : b.t === "table" ? [...b.head, ...b.rows.flat()].join(" ") : b.items.join(" ")))
    .join(" ")
    .replace(/<[^>]+>/g, " ");
  return (text.match(/\S+/g) || []).length;
}

/**
 * Decide which template component suits a section:
 * faq, pricing, cards, steps, list or prose.
 */
function classify(section, ctx) {
  const items = section.items;
  const blocks = parseBlocks(section.blocks.join("\n"));
  if (section.kind) return { kind: section.kind, blocks };
  if (items.length >= 2 && (ctx.isFaq || items.every((it) => /\?\s*$/.test(it.title)))) return { kind: "faq", blocks };
  if (ctx.isFaq && items.length) return { kind: "faq", blocks };
  // "Questions Brokers Ask" with a single question is still an FAQ.
  if (items.length === 1 && /\bquestions?\b/i.test(section.title || "") && /\?\s*$/.test(items[0].title)) return { kind: "faq", blocks };
  const planLike =
    items.length >= 2 &&
    items.length <= 4 &&
    items.every((it) => it.title.split(" ").length <= 6) &&
    (/pricing/i.test(ctx.layout) || /pric|package|plan\b|plans\b/i.test(section.title || ""));
  if (planLike) return { kind: "pricing", blocks };
  if (items.length >= 2) return { kind: "cards", blocks };
  const ols = blocks.filter((b) => b.t === "ol");
  const paras = blocks.filter((b) => b.t === "p");
  if (!items.length && ols.length === 1 && ols[0].items.length >= 3 && paras.length <= 2) return { kind: "steps", blocks };
  const uls = blocks.filter((b) => b.t === "ul");
  if (!items.length && uls.length === 1 && uls[0].items.length >= 4 && paras.length <= 2 && !blocks.some((b) => b.t === "table")) {
    return { kind: "list", blocks };
  }
  return { kind: "prose", blocks };
}

/**
 * Intro (text before the first ##) -> lead paragraph for the hero and the rest.
 * With maxWords, a long first paragraph is cut at a sentence boundary: the
 * banner keeps the opening sentences and the remainder becomes the first
 * paragraph of the intro section below it, so no copy is lost.
 */
function splitIntro(intro, opts) {
  const blocks = parseBlocks(intro);
  if (!blocks.length || blocks[0].t !== "p") return { lead: "", rest: blocks };
  const lead = blocks[0].html, rest = blocks.slice(1);
  const max = opts && opts.maxWords;
  const words = (h) => h.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (!max || words(lead) <= max) return { lead, rest };
  const sentences = lead.split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/);
  let keep = 1;
  while (keep < sentences.length && words(sentences.slice(0, keep + 1).join(" ")) <= max) keep++;
  if (keep >= sentences.length) return { lead, rest };
  return {
    lead: sentences.slice(0, keep).join(" "),
    rest: [{ t: "p", html: sentences.slice(keep).join(" ") }].concat(rest),
  };
}

/**
 * Clean up slips from the copy export, never the wording:
 * "broker , you" -> "broker, you"; a numbered list, an FAQ heading or questions that were
 * run together on one line go back on lines of their own.
 */
function tidy(markdown) {
  return String(markdown || "")
    .replace(/([\w)*”"'’]) +([,.;:!?])(?=\s|$)/gm, "$1$2")
    .replace(/^1\.\s+.* 2\.\s.* 3\.\s.*$/gm, (line) => {
      const out = [];
      let rest = line;
      for (let n = 2; ; n++) {
        const at = rest.search(new RegExp(`\\s${n}\\.\\s`));
        if (at < 0) return out.concat(rest.trim()).join("\n");
        out.push(rest.slice(0, at).trim());
        rest = rest.slice(at).trim();
      }
    })
    .replace(/(\S)\*\*FAQs?\*\*[ \t]*$/gm, "$1\n\n## FAQs\n")
    .replace(/(\S) \*\*(Q\d+[.:] [^*]+\?)\*\*[ \t]+/g, "$1\n\n### $2\n\n");
}

const NUMBERED = /^\d+[.)]\s+/;
const QUESTION = /^\*\*\s*(?:Q\d+[:.]\s*)?(.+\?)\s*\*\*\s*$/;
const TIER = /\b(seed|grow|lead|starter|growth|professional|entry|enterprise)\b/i;
const textWords = (lines) => (Array.isArray(lines) ? lines.join("\n") : lines).replace(/[#*_`>|-]/g, " ").split(/\s+/).filter(Boolean).length;
const hasTable = (sec) => sec.blocks.some(isTableLine);

/** Pull "**Q1: ...?**" + answer pairs out of a run of lines. */
function takeQuestions(lines) {
  const at = lines.findIndex((l) => QUESTION.test(l.trim()));
  if (at < 0) return { rest: lines, items: [] };
  const items = [];
  for (const line of lines.slice(at)) {
    const m = line.trim().match(QUESTION);
    if (m) items.push({ title: m[1].trim(), body: "" });
    else items[items.length - 1].body += line + "\n";
  }
  return items.length >= 2 ? { rest: lines.slice(0, at), items } : { rest: lines, items: [] };
}

/**
 * Put each part of the copy into the component it belongs in. Only the structure
 * changes: no words are added, removed or reordered. Sections it creates carry a
 * `kind`, which classify() then respects.
 */
function restructure(input, ctx) {
  let secs = input.map((s) => ({ ...s, blocks: [...s.blocks], items: s.items.map((i) => ({ ...i })) }));

  // Headings that start at ### before any ## become normal sections (no skipped level).
  secs = secs.flatMap((s) =>
    !s.title && s.items.length && !textWords(s.blocks) ? s.items.map((i) => ({ title: i.title, blocks: i.body.split("\n"), items: [] })) : [s]
  );

  // A feature list written as sibling headings ("1. ...", "2. ...", or short sections
  // under an empty heading) becomes one section with cards.
  const grouped = [];
  for (let i = 0; i < secs.length; i++) {
    const s = secs[i];
    const empty = !s.items.length && !textWords(s.blocks);
    let j = i + 1;
    if (!s.items.length && !NUMBERED.test(s.title)) {
      while (j < secs.length && NUMBERED.test(secs[j].title) && !secs[j].items.length) j++;
      if (j === i + 1 && empty) {
        while (j < secs.length && !secs[j].items.length && !NUMBERED.test(secs[j].title) && textWords(secs[j].blocks) > 0 && textWords(secs[j].blocks) <= 45) j++;
      }
    }
    if (j - i - 1 >= 3) {
      grouped.push({ ...s, items: secs.slice(i + 1, j).map((x) => ({ title: x.title, body: x.blocks.join("\n") })), kind: "cards" });
      i = j - 1;
    } else grouped.push(s);
  }
  secs = grouped;

  // Questions and answers written as bold lines, and "FAQs1. ..." labels, move into the FAQ component.
  secs = secs.flatMap((s) => {
    const label = s.items.findIndex((i) => /^FAQs?\s*(?=\d)/i.test(i.title));
    if (label >= 0) {
      const faq = s.items.slice(label).map((i, n) => (n ? i : { ...i, title: i.title.replace(/^FAQs?\s*(?=\d)/i, "") }));
      return [{ ...s, items: s.items.slice(0, label) }, { title: "FAQs", blocks: [], items: faq, kind: "faq" }];
    }
    const own = takeQuestions(s.blocks);
    if (own.items.length && !textWords(own.rest) && !s.items.length) return [{ ...s, blocks: [], items: own.items, kind: "faq" }];
    if (own.items.length) return [{ ...s, blocks: own.rest }, { title: "", blocks: [], items: own.items, kind: "faq" }].concat(s.items.length ? [{ title: "", blocks: [], items: s.items }] : []);
    const last = s.items[s.items.length - 1];
    if (last) {
      const inner = takeQuestions(last.body.split("\n"));
      if (inner.items.length) return [{ ...s, items: s.items.slice(0, -1).concat({ ...last, body: inner.rest.join("\n") }) }, { title: "", blocks: [], items: inner.items, kind: "faq" }];
    }
    return [s];
  });

  // Headings after the numbered questions of an FAQ are sections of their own, not questions.
  secs = secs.flatMap((s) => {
    const isQ = (i) => /^Q?\d+[.:)]/.test(i.title);
    if (!/^FAQs?$/i.test(s.title || "") || !s.items.some(isQ) || s.items.every(isQ)) return [s];
    const cut = s.items.findIndex((i) => !isQ(i));
    return [{ ...s, items: s.items.slice(0, cut), kind: "faq" }].concat(s.items.slice(cut).map((i) => ({ title: i.title, blocks: i.body.split("\n"), items: [] })));
  });

  // "1. ... 2. ... 3. ..." followed by an unnumbered heading: that heading starts its own section.
  secs = secs.flatMap((s) => {
    const cut = s.items.findIndex((i) => !NUMBERED.test(i.title));
    if (s.kind === "faq" || cut < 3) return [s];
    return [{ ...s, items: s.items.slice(0, cut) }].concat(s.items.slice(cut).map((i) => ({ title: i.title, blocks: i.body.split("\n"), items: [] })));
  });

  // Package tiers sit side by side, like the template's plans.
  if (/packages/.test(ctx.page.href)) {
    const at = secs.findIndex((s, i) => i + 2 < secs.length && [0, 1, 2].every((k) => TIER.test(secs[i + k].title) && !hasTable(secs[i + k])));
    if (at >= 0) secs.splice(at, 3, { title: "", blocks: [], items: [], kind: "packages", tiers: secs.slice(at, at + 3) });
  }

  return ctx.groupShort ? groupShortSections(secs) : secs;
}

/** Long runs of very short sections become card groups with a full band between them. */
function groupShortSections(secs) {
  const short = (s, i) => i > 0 && i < secs.length - 1 && s.title && !s.kind && !s.items.length && !hasTable(s) && textWords(s.blocks) > 0 && textWords(s.blocks) <= 45;
  const out = [];
  for (let i = 0; i < secs.length; ) {
    let j = i;
    while (j < secs.length && short(secs[j], j)) j++;
    if (j - i < 3) {
      out.push(secs[i++]);
      continue;
    }
    while (i < j) {
      const left = j - i;
      if (left < 2) { out.push(secs[i++]); break; }
      // In a long run, the wordiest section keeps its own full band between two card groups.
      const options = left <= 6 ? [left] : [3, 4, 5, 6].filter((t) => left - t - 1 === 0 || left - t - 1 >= 2);
      const take = options.reduce((best, t) => (left > 6 && textWords(secs[i + t].blocks) > textWords(secs[i + best].blocks) ? t : best), options[0]);
      out.push({ title: "", blocks: [], items: [], kind: "notes", notes: secs.slice(i, i + take) });
      i += take;
      if (i < j) out.push(secs[i++]);
    }
  }
  return out;
}

/** Read a template file once. */
const fileCache = new Map();
function readTemplate(dir, name) {
  const full = path.join(dir, name);
  if (!fileCache.has(full)) fileCache.set(full, fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "");
  return fileCache.get(full);
}

/** All outer HTML matches of <svg> inside elements that follow `marker` in a template file. */
function svgsAfter(html, marker, limit) {
  const out = [];
  let from = 0;
  while (out.length < (limit || 99)) {
    const at = html.indexOf(marker, from);
    if (at < 0) break;
    const s = html.indexOf("<svg", at);
    const e = html.indexOf("</svg>", s);
    if (s < 0 || e < 0) break;
    out.push(html.slice(s, e + 6));
    from = e;
  }
  return out;
}

module.exports = { around, cols, pointsOf, esc, inline, deco, parseBlocks, renderBlocks, plainTable, classify, restructure, tidy, splitIntro, readTemplate, svgsAfter, wordCount };
