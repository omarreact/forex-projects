/** Helpers shared by the custom home pages (home-glf.js, home-fbt.js, home-fbtc.js). */
const { esc, deco, parseBlocks, renderBlocks } = require("./shared");
const photos = require("../brand/photos");
const { icon } = require("./icons");

const R = {
  p: (h) => `<p>${h}</p>`,
  ul: (i) => `<ul>${i.map((x) => `<li>${x}</li>`).join("")}</ul>`,
  ol: (i) => `<ol>${i.map((x) => `<li>${x}</li>`).join("")}</ol>`,
  table: () => "",
};
const blocksOf = (s) => parseBlocks(s.blocks ? s.blocks.join("\n") : s.body);
const html = (blocks) => renderBlocks(blocks, R);
/** Blocks before the first list, its items, and the blocks after it. */
function listed(s, type) {
  // The copy often leaves blank lines between list items: join them back into one list.
  const b = blocksOf(s).reduce((out, x) => {
    const last = out[out.length - 1];
    if (last && last.items && last.t === x.t) last.items = last.items.concat(x.items);
    else out.push({ ...x });
    return out;
  }, []);
  const at = b.findIndex((x) => (type ? x.t === type : x.t === "ul" || x.t === "ol"));
  if (at < 0) return { before: b, items: [], after: [] };
  return { before: b.slice(0, at), items: b[at].items, after: b.slice(at + 1) };
}
/** An illustration: decoration, hidden from screen readers and left out of the copy check. */
const art = (h, cls) => deco(`<div class="art ${cls || ""}" aria-hidden="true">${h}</div>`);
const photo = (id, cls, sizes, wide) =>
  `<img src="/brand/photos/${id}-1000x750.webp" srcset="/brand/photos/${id}-500x375.webp 500w, /brand/photos/${id}-1000x750.webp 1000w${wide ? `, /brand/photos/${id}-1920x1080.webp 1920w` : ""}" sizes="${sizes || "(max-width: 900px) 92vw, 620px"}" width="1000" height="750" alt="${esc(photos.alt(id))}" class="${cls || ""}" loading="lazy" decoding="async">`;
const link = (href, text, cls) => `<a href="${href}" class="${cls}">${esc(text)}${icon("arrow")}</a>`;
/** "Title: rest" keeps its words and becomes a bold name with a line under it. */
const named = (t) => {
  const m = t.match(/^([^:<]{2,60}):\s+([\s\S]+)$/);
  return m ? { name: m[1], rest: m[2][0].toUpperCase() + m[2].slice(1) } : { name: t, rest: "" };
};
const matches = (secs, want) => secs.length === want.length && want.every((re, i) => re.test(secs[i].title));
module.exports = { esc, deco, icon, html, blocksOf, listed, art, photo, link, named, matches };
