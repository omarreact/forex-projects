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
    if (para.length) out.push({ t: "p", html: inline(para.join(" ")) });
  }
  return out;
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
  if (items.length >= 2 && (ctx.isFaq || items.every((it) => /\?\s*$/.test(it.title)))) return { kind: "faq", blocks };
  if (ctx.isFaq && items.length) return { kind: "faq", blocks };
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

module.exports = { esc, inline, deco, parseBlocks, renderBlocks, plainTable, classify, splitIntro, readTemplate, svgsAfter, wordCount };
