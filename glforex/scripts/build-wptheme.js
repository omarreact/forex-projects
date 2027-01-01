/**
 * Makes the WordPress theme: npm run wptheme
 *
 *   html/               the website: its sections, photos, icons, fonts, film and scripts
 *   wptheme/theme/      the theme code written by hand (PHP, editor, Site Panel)
 *        |
 *        v
 *   wptheme/build/greylabelforex/       the finished theme
 *   wptheme/greylabelforex-theme.zip    the same, ready to upload in WordPress
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const HTML = path.join(ROOT, "html");
const CODE = path.join(ROOT, "wptheme", "theme");
const SLUG = "greylabelforex";
const OUT = path.join(ROOT, "wptheme", "build", SLUG);
const ZIP = path.join(ROOT, "wptheme", `${SLUG}-theme.zip`);

const read = (...file) => fs.readFileSync(path.join(...file), "utf8").replace(/\r\n/g, "\n");
const write = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  fs.writeFileSync(path.join(OUT, file), text);
};
const need = (value, what) => { if (!value) throw new Error(`Not found: ${what}`); return value; };
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const slugOf = (name) => name.toLowerCase().replace(/&\w+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- 1 Files ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(CODE, OUT, { recursive: true });
fs.cpSync(path.join(HTML, "assets"), path.join(OUT, "assets"), { recursive: true });
// Photos and films stay on the live website: the theme loads them from GLF_MEDIA (functions.php)
["js", "photos", "video"].forEach((folder) => fs.rmSync(path.join(OUT, "assets", folder), { recursive: true, force: true }));

/* ---------- 2 Pages and sections ---------- */

/** One section of the site as one block. */
const block = ({ name, html }) => {
  const attributes = JSON.stringify({ metadata: { name } })
    .replace(/--/g, "\\u002d\\u002d").replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  return `<!-- wp:glf/section ${attributes} -->\n${html}\n<!-- /wp:glf/section -->`;
};

function readPage(file) {
  const [, settings, body] = need(read(HTML, "pages", file).match(/^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/), `settings in ${file}`);
  const page = { key: file.replace(".html", "").split(path.sep).join("/") };
  settings.split("\n").forEach((line) => { const at = line.indexOf(":"); page[line.slice(0, at).trim()] = line.slice(at + 1).trim(); });
  const parts = body.replace(/<script[\s\S]*?<\/script>/g, "").split(/^<!-- ===== (.*?) ===== -->$/m).slice(1);
  page.sections = [];
  for (let i = 0; i < parts.length; i += 2) {
    const [, name, design] = parts[i].match(/^(.*?)(?:\s*\(([^)]*)\))?$/);
    const html = parts[i + 1]
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace("{{sitemap}}", '<div data-glf-sitemap></div>') // WordPress makes the list itself: inc/sitemap.php
      .replace(/<form id="bf-(\w+)"[\s\S]*?<\/form>/, '<div data-glf-form="$1"></div>')
      .replace(/\n\s*\n+/g, "\n").trim();
    if ((html.match(/<section\b/g) || []).length !== 1 || !html.endsWith("</section>")) throw new Error(`${file}: "${name}" is not one section`);
    page.sections.push({ name: name.split(":")[0].trim(), title: name, design, html, home: page.key === "home" });
  }
  return page;
}

const pages = fs.readdirSync(path.join(HTML, "pages"), { recursive: true }).filter((file) => file.endsWith(".html")).map(readPage);
const front = need(pages.find((page) => page.url === "/"), "the home page");
// The home page first, and every page after the page above it
const depth = (page) => page.url.split("/").length;
pages.sort((a, b) => (b === front) - (a === front) || depth(a) - depth(b) || (a.key < b.key ? -1 : 1));
pages.forEach((page) => { if (depth(page) > 3 && !pages.some((other) => other.url === page.url.replace(/[^/]+\/$/, ""))) throw new Error(`${page.key}: there is no page above it`); });

write("content/pages.json", JSON.stringify(pages.map((page) => ({
  key: page.key,
  slug: page === front ? "home" : page.key === "404" ? "page-not-found" : page.url.replace(/^\/|\/$/g, ""),
  title: text(page.menu),
  seo_title: text(page.title),
  description: text(page.description),
  parent: page.parent || "",
  group: text(page.group || ""),
  noindex: page.hidden === "yes",
  content: page.sections.map(block).join("\n\n"),
}))));

write("content/sitemap.json", JSON.stringify(need(pages.find((page) => page.key === "sitemap"), "the sitemap page").groups.split(" | "))); // categories in their order

// The library: one example of every design. Name in the comments of the pages -> [group, name in the library]
const designs = {
  "page banner": ["glf-top", "Banner with a drawing"], "slim page banner": ["glf-top", "Banner, short"], "Opening text": ["glf-top", "Opening text"], "film, trading clock": ["glf-top", "Home banner with film and clock"],
  "photo and text mosaic": ["glf-text", "Photos and texts, side by side"], "offset photo beside text": ["glf-text", "Photo beside text, with a blue box"], "two texts and a photo": ["glf-text", "Text with two photos"],
  "text over a wide photo": ["glf-text", "Text over a wide photo"], "card over a wide photo": ["glf-text", "Card over a wide photo"], "heading beside rows": ["glf-text", "Heading beside rows"], "statement": ["glf-text", "Statement in a box"],
  "blue statement": ["glf-text", "Statement on blue"], "big claim": ["glf-text", "Big claim"], "two columns": ["glf-text", "Two columns"], "long text": ["glf-text", "Long text"], "note with link": ["glf-text", "Note with a link"],
  "dark section with photo": ["glf-text", "Dark section with a photo"], "questions and answers": ["glf-text", "Questions and answers"], "questions and answers with photo": ["glf-text", "Questions and answers with a photo"],
  "photo beside text": ["glf-text", "Photo with a list, beside text"], "Contracts that merge, statement": ["glf-text", "Papers that become one"], "support messages": ["glf-text", "Photo with messages"],
  "two photo cards": ["glf-cards", "Two photo cards"], "cell grid": ["glf-cards", "Grid of cells"], "all pages": ["glf-cards", "List of all pages"], "index list with photo": ["glf-cards", "Numbered list with a photo"], "columns on a dark photo": ["glf-cards", "Columns on a dark photo"],
  "photo cards on dark": ["glf-cards", "Photo cards on dark"], "packages": ["glf-cards", "Packages"], "panel on dark": ["glf-cards", "Panel on dark"], "text, photos, connected systems": ["glf-cards", "Three photos and connected systems"],
  "list that joins up": ["glf-data", "List that joins up"], "steps on a wire": ["glf-data", "Steps on a line"], "steps with slider": ["glf-data", "Rising steps with a slider"], "two-day timeline": ["glf-data", "Timeline with a player"], "text beside two trading windows": ["glf-data", "Text beside two trading windows"],
  "closing band": ["glf-action", "Next step with the next page"], "call to action with photo": ["glf-action", "Call to action with a photo"], "short quote form on a photo": ["glf-action", "Short form on a photo"], "form page banner": ["glf-top", "Banner above a form"], "form": ["glf-action", "Form"],
};
const library = [];
const first = ["forex-crm/kyc", "forex-crm", "forex-grey-label"].map((key) => need(pages.find((page) => page.key === key), key));
[...first, ...pages.filter((page) => page !== front && !first.includes(page) && page.key !== "404"), front].forEach((page) => page.sections.forEach((section) => {
  const [group, title] = need(designs[section.design || section.title], `a library name for "${section.design || section.title}" in ${page.key}`);
  // Banners differ in the drawing beside the text: one of each kind
  const kind = section.design !== "page banner" ? "" : /<ol style="--sec/.test(section.html) ? ": steps" : /viewBox="0 0 100 100"/.test(section.html) ? ": network" : /<table/.test(section.html) ? ": table" : "";
  const item = { slug: slugOf(title + kind), title: title + kind, group, html: section.html };
  if (!library.some((other) => other.slug === item.slug)) library.push(item);
}));
const order = ["glf-top", "glf-text", "glf-cards", "glf-data", "glf-action"];
library.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));

// Ready pages: the client starts from one of these and changes the words
const layout = (key, title, about) => ({ slug: slugOf(title), title, about, content: need(pages.find((page) => page.key === key), key).sections.map(block).join("\n\n") });
const pick = (...titles) => titles.map((title) => { const s = need(library.find((item) => item.title === title), title); return block({ name: s.title, html: s.html }); }).join("\n\n");
const layouts = [
  { slug: "short-page", title: "Short page", about: "Banner, opening text, a photo with text and a next step", content: pick("Banner, short", "Opening text", "Photo beside text, with a blue box", "Next step with the next page") },
  { slug: "info-page", title: "Information page", about: "Banner, text, points, rows and questions", content: pick("Banner with a drawing: steps", "Text with two photos", "Grid of cells", "Heading beside rows", "Questions and answers", "Next step with the next page") },
  layout("forex-crm/kyc", "Service page", "A full page about one service, with questions"),
  layout("forex-crm", "Overview page", "A group of services, with links to their pages"),
  layout("forex-broker-turnkey/packages", "Packages page", "What is in each package"),
  layout("about-us", "About page", "Who you are and how you work"),
  layout("contact", "Contact page", "Banner and the contact form"),
  layout("privacy-policy", "Legal page", "Plain text with headings"),
];
write("content/library.json", JSON.stringify({ sections: library, layouts }));

/* Text sizes of headings: "Heading size" in the Site Panel makes them larger or smaller */
const theme = read(HTML, "parts", "theme.css");
const headings = {};
pages.forEach((page) => page.sections.forEach(({ html }) => [...html.matchAll(/<h[1-4][^>]*class="([^"]*)"/g)].forEach(([, classes]) => classes.split(" ").forEach((name) => {
  const [, token] = name.match(/^text-(\[(?!color)[\d.]+rem\]|\[clamp\(.*\)\]|h[1-3]|xl|2xl|3xl|lg)$/) || [];
  if (token) headings[name] = token[0] === "[" ? token.slice(1, -1).replace(/_/g, " ") : need(theme.match(new RegExp(`--text-${token}: ([^;]+);`)), `size ${token}`)[1];
}))));
write("content/headings.json", JSON.stringify(headings));

/* ---------- 3 Header, footer and closing band: what the Site Panel starts with ---------- */
const header = read(HTML, "parts", "header.html");
const footer = read(HTML, "parts", "footer.html");
const band = need(need(pages.find((page) => page.key === "blog"), "the blog page").sections.find((section) => section.design === "closing band"), "the closing band of the blog page").html;
const find = (source, pattern, what) => need(source.match(pattern), what || pattern)[1];
const label = (html) => ({ label: text(html) });

const menu = header.split("<div data-menu-group").slice(1).map((part) => ({
  label: find(part, /aria-label="Show (.*?) pages"/),
  url: "",
  bar: /Still choosing/.test(part),
  services: part.split("<div data-service").slice(1).map((service) => ({
    label: text(find(service, /<b [^>]*>(.*?)<\/b>/)), url: find(service, /<a href="([^"]*)" class="group\/hub/), icon: find(service, /icons\.svg#([\w-]+)/), image: find(service, /data-src="([^"]*)"/), width: +find(service, /width="(\d+)"/), height: +find(service, /height="(\d+)"/),
    links: [...service.matchAll(/<a href="([^"]*)" class="menu-link">(.*?)<\/a>/g)].map(([, url, name]) => ({ ...label(name), url, hide: [] })), hide: [],
  })),
  links: [...part.matchAll(/<a href="([^"]*)" class="group\/link menu-item">[\s\S]*?icons\.svg#([\w-]+)[\s\S]*?<b [^>]*>(.*?)<\/b><small [^>]*>(.*?)<\/small>/g)].map(([, url, icon, name, about]) => ({ ...label(name), url, icon, text: text(about), hide: [] })),
  hide: [],
}));
const bar = header.slice(header.indexOf("Still choosing?") - 200);
const defaults = {
  chat: { whatsapp: "+" + find(header, /wa\.me\/(\d+)/), telegram: find(header, /t\.me\/(\w+)/) },
  header: {
    menu,
    bar: { text: text(find(bar, /<\/svg>(Still choosing\?)/)), link: text(find(bar, /Still choosing\? <a [^>]*>(.*?)<\/a>/)), link_url: find(bar, /Still choosing\? <a href="([^"]*)"/), label: text(find(bar, /class="group\/quote[^>]*>(.*?)<svg/)), url: find(bar, /<a href="([^"]*)" class="group\/quote/) },
    button: { label: text(find(header, /<div class="text-\[1\.25rem\][^>]*>(.*?)<\/div>/)), url: find(header, /<a href="([^"]*)" class="flex max-w-full/) },
  },
  footer: {
    blurb: text(find(footer, /<p class="leading-\[1\.55\]">(.*?)<\/p>/)),
    button: { label: text(find(footer, /class="inline-flex min-h-12[^>]*>(.*?)<svg/)), url: find(footer, /<a href="([^"]*)" class="inline-flex min-h-12/) },
    copyright: text(find(footer, /<div>(©.*?)<\/div>/)).replace(/\b20\d\d\b/, "{year}"),
    groups: footer.split("<details").slice(1).map((part) => ({
      label: text(find(part, /<\/svg>([^<]+)<\/summary>/)),
      icon: find(part, /icons\.svg#([\w-]+)/),
      links: [...part.matchAll(/<a href="([^"]*)" class="footer-link">(.*?)<\/a>/g)].map(([, url, name]) => ({ ...label(name), url, hide: [] })),
      hide: [],
    })),
    legal: text(find(footer, /<span>(Legal)<\/span>/)),
    links: [...footer.slice(footer.indexOf("data-legal")).matchAll(/<a href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map(([, url, name]) => ({ ...label(name), url, hide: [] })),
  },
  band: {
    title: text(find(band, /<h2[^>]*>(.*?)<\/h2>/)),
    buttons: [...band.matchAll(/<a href="([^"]*)" class="btn ([^"]*)">[\s\S]*?icons\.svg#([\w-]+)"\/><\/svg>(.*?)<\/a>/g)].map(([, url, style, icon, name]) => ({ ...label(name), url, icon, style: /bg-white\//.test(style) ? "outline" : "white" })),
    card: { show: true, url: find(band, /<a href="([^"]*)" class="group relative/), image: find(band, /<img src="([^"]*)"/), small: text(find(band, /<small[^>]*>(.*?)<\/small>/)), title: text(find(band, /<b [^>]*>(.*?)<\/b>/)), text: text(find(band, /<em[^>]*>(.*?)<\/em>/)) },
  },
};
if (menu.length !== 4 || menu.some((group) => !group.services.length || group.services.some((service) => !service.links.length)) || defaults.footer.groups.some((group) => !group.links.length) || !defaults.footer.links.length || defaults.band.buttons.length !== 2) throw new Error("The menu, footer or closing band changed: update build-wptheme.js");
write("content/defaults.json", JSON.stringify(defaults));
write("content/icons.json", JSON.stringify([...read(HTML, "assets", "icons.svg").matchAll(/<symbol id="([\w-]+)"/g)].map(([, id]) => id).filter((id) => !/^(whatsapp|telegram)$/.test(id))));

/* ---------- 4 Scripts: the ones of the website, with the forms sent to this WordPress ---------- */
const small = (code) => code.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, "").replace(/^\s*\/\/.*$/gm, "").replace(/^\s+/gm, "").replace(/\n+/g, "\n");
const change = (file, swaps) => swaps.reduce((code, [from, to]) => { if (!code.includes(from)) throw new Error(`${file} changed, update build-wptheme.js: ${from.slice(0, 60)}`); return code.split(from).join(to); }, read(HTML, "assets", "js", file));
const script = change("site.js", [
  ['matchMedia("(prefers-reduced-motion: reduce)").matches;', 'matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-calm");'],
  // A service in the menu may have no pages below it
  ['all("[data-service]", menu);', 'all("[data-service]", menu).filter((s) => one("[data-unfold]", s));'],
  ['if (current) unfold(current, true);', 'if (services.includes(current)) unfold(current, true);'],
  // Measure all headings first, then change them: one layout instead of one per heading
  ['all("[data-lively] h2, h3[data-rise]").forEach((heading) => {', 'all("[data-lively] h2, h3[data-rise]").filter((h) => h.getBoundingClientRect().top >= innerHeight * 0.95).forEach((heading) => {'],
  ['    if (heading.getBoundingClientRect().top < innerHeight * 0.95) return;\n', ''],
  // The number of steps may change
  ['`${(k / 3) * 100}%`', '`${(k / Math.max(1, steps.length - 1)) * 100}%`'],
  ['[0, 1, 2, 3, 0].forEach(', '[...steps.keys(), 0].forEach('],
  // Cities of the clock, their hours and the words of the timeline are set in the editor
  ['[from, to] = HOURS[i];', '[from, to] = city.dataset.hours ? city.dataset.hours.split("-").map(Number) : HOURS[i] || HOURS[0];'],
  ['["#7C93FF", "#38C6E8", "#4F6BFF", "#FFB547"][i] }', '["#7C93FF", "#38C6E8", "#4F6BFF", "#FFB547"][i % 4] }'],
  ['weekends === 4', 'weekends === cities.length'],
  ['`${ready ? "After day 2" : `Hour ${Math.round((t / 0.6) * 48)}`}${now ? `: ${now}` : ready ? ": technology ready" : ""}`', '`${ready ? plan.dataset.after ?? "After day 2" : `${plan.dataset.hour ?? "Hour"} ${Math.round((t / 0.6) * 48)}`}${now ? `: ${now}` : ready ? `: ${plan.dataset.ready ?? "technology ready"}` : ""}`'],
  ['if (wanted.get("region") && !form.message.value)', 'if (wanted.get("region") && form.message && !form.message.value)'],
  ['    if (!form.dataset.key) return say("bad", "Online sending is not switched on yet. Please try again later.");\n', ''],
  ['{ access_key: form.dataset.key, subject: form.dataset.subject, from_name: form.dataset.from, page: location.pathname }', '{ form: form.dataset.form, page: location.pathname, wait: Math.round(performance.now()) }'],
  ['data[field.name] = field.value.trim(); });', 'data[field.name] = field.value.trim(); else if (field.checked) data[field.name] = "Yes"; });'],
  ['fetch("https://api.web3forms.com/submit"', 'fetch(form.action'],
  ['!(await response.json()).success', '!(await response.json()).sent'],
  ['"Thank you. Your message has been sent and we will reply soon."', 'form.dataset.ok'],
  ['"Sorry, the message could not be sent. Please try again in a few minutes."', 'form.dataset.bad'],
]);
const hero = change("hero.js", [['"/assets/video/', 'banner.dataset.media + "/assets/video/']]);

// Every part is a file of its own: the numbered blocks of site.js, or a file in theme/scripts/. loader.js explains the settings.
const PARTS = {
  effects: { from: [5, 6], attrs: ["data-lively", "data-glow", "data-lean", "data-drift", "data-wire", "data-pick"], moving: true },
  film: { from: ["hero"], attrs: ["data-market"], moving: true },
  clock: { from: [12], attrs: ["data-clock"] },
  candles: { from: [9], attrs: ["data-candle-banner"], moving: true },
  rail: { from: [10], attrs: ["data-rail"], wide: 1200 },
  lists: { from: [11], attrs: ["data-choose", "data-tab-row", "data-wipe", "data-fill-line"] },
  questions: { from: [7, 8], attrs: ["data-faq-q"], near: true },
  contracts: { from: [13], attrs: ["data-merge"], near: true, moving: true },
  systems: { from: [14], attrs: ["data-wire"], near: true },
  stairs: { from: [15], attrs: ["data-stairs"], near: true },
  windows: { from: [16], attrs: ["data-pick", "data-candles"], near: true },
  plan: { from: [17], attrs: ["data-run"], near: true },
  chat: { from: [18], attrs: ["data-chat"], near: true },
  forms: { from: [19], attrs: ["data-form"], near: true },
  article: { from: ["article"], attrs: ["data-contents", "data-copy"] },
  guard: { from: ["guard"], attrs: ["data-guard"] },
  social: { from: ["social"], attrs: ["data-social"] },
};
const CORE = [1, 2, 3, 4]; // helpers, menu, footer, scroll loop: on every page
// The version of the theme stays 1. This mark changes when something in it changes, so browsers take the new files
const VERSION = (() => {
  const hash = require("crypto").createHash("sha1"), add = (dir) => fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((entry) => (entry.isDirectory() ? add(path.join(dir, entry.name)) : hash.update(fs.readFileSync(path.join(dir, entry.name)))));
  [CODE, path.join(OUT, "content")].forEach(add);
  [__filename, ...[path.join(HTML, "assets", "js", "site.js"), path.join(HTML, "parts", "theme.css")]].forEach((file) => hash.update(fs.readFileSync(file)));
  return hash.digest("hex").slice(0, 8);
})();
write("content/build.txt", VERSION);
// Words that Site Panel > Words can change: in the scripts they go through word()
const SPOKEN = JSON.parse(read(CODE, "content", "words.json")).flatMap(({ scripts }) => scripts), MIXED = [["clock", "`Your time, ${mine.day}`", "`${word(\"Your time\")}, ${mine.day}`"], ["clock", "`${open.join(\" and \")} ${open.length > 1 ? \"are\" : \"is\"} open`", "`${open.join(` ${word(\"and\")} `)} ${open.length > 1 ? word(\"are\") : word(\"is\")} ${word(\"open\")}`"], ["questions", "`${hits} ${hits === 1 ? \"answer\" : \"answers\"} below`", "`${hits} ${hits === 1 ? word(\"answer\") : word(\"answers\")} ${word(\"below\")}`"], ["systems", "`${count} of ${systems.length} connected`", "`${count} ${word(\"of\")} ${systems.length} ${word(\"connected\")}`"]];
const spoken = (code, part) => {
  MIXED.filter(([name]) => name === part).forEach(([, before, after]) => { if (!code.includes(before)) throw new Error(`Script "${part}" changed: ${before}`); code = code.replace(before, () => after); });
  // A name in front of a colon, as in { "London": 1 }, is not a text
  return SPOKEN.reduce((all, text) => all.split(`"${text}"`).reduce((done, rest) => done + (/word\($/.test(done) || (/[{,]\s*$/.test(done) && /^\s*:/.test(rest)) ? `"${text}"` : `word("${text}")`) + rest), code);
};
const blocks = Object.fromEntries(script.split(/^(?=\/\* -{10} \d+ )/m).slice(1).map((code) => [code.match(/\d+/)[0], code]));
const names = (code) => [...code.matchAll(/^const (\w+)/gm)].map(([, name]) => name);
const core = read(CODE, "scripts", "words.js") + spoken(CORE.map((n) => blocks[n]).join("\n"), "core"), shared = names(core);
const codeOf = ({ from }) => from.map((source) => (typeof source === "number" ? need(blocks[source], `block ${source} of site.js`) : source === "hero" ? hero : read(CODE, "scripts", `${source}.js`))).join("\n");
const used = new Set([...CORE, ...Object.values(PARTS).flatMap(({ from }) => from)].map(String));
Object.keys(blocks).forEach((n) => { if (!used.has(n)) throw new Error(`Block ${n} of site.js belongs to no part: update PARTS in build-wptheme.js`); });
const own = Object.fromEntries(Object.entries(PARTS).map(([part, settings]) => [part, spoken(codeOf(settings), part)]));
Object.entries(own).forEach(([part, code]) => {
  Object.entries(own).forEach(([other, theirs]) => names(theirs).forEach((name) => { if (other !== part && !names(code).includes(name) && new RegExp(`(?<![\\w.\\[-])${name}\\(`).test(code)) throw new Error(`Part "${part}" uses ${name} of part "${other}"`); }));
  const needs = shared.filter((name) => !names(code).includes(name) && new RegExp(`(?<![\\w.-])${name}\\b`).test(code));
  write(`assets/js/${part}.js`, small(`${needs.length ? `import { ${needs.join(", ")} } from "./core.js?v=${VERSION}";\n` : ""}${code}`));
});
const forLoader = Object.fromEntries(Object.entries(PARTS).map(([part, { from, ...rest }]) => [part, rest]));
write("assets/js/core.js", small(`${core}\n${read(CODE, "scripts", "loader.js").replace('"{{PARTS}}"', JSON.stringify(forLoader)).replace("{{VERSION}}", VERSION)}\nexport { ${shared.join(", ")} };\n`));
fs.rmSync(path.join(OUT, "scripts"), { recursive: true });

/* ---------- 5 CSS: Tailwind, then cut in pieces so that a page gets only what it uses ---------- */
const css = read(HTML, "parts", "theme.css").replace(/@source "[^"]*";\n/g, "")
  .replace('@import "tailwindcss" source(none);', `@import "tailwindcss" source(none);\n@source "../**/*.{php,js}";\n@source "../content/*.json";\n${read(CODE, "editor", "safelist.css")}`)
  + "\n" + read(CODE, "editor", "article.css");
write("assets/theme.css", css);
execFileSync(process.execPath, [path.join(ROOT, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs"), "-i", path.join(OUT, "assets", "theme.css"), "-o", path.join(OUT, "assets", "site.css"), "--minify"], { stdio: "pipe", cwd: ROOT });
["assets/theme.css", "editor/safelist.css", "editor/article.css"].forEach((file) => fs.rmSync(path.join(OUT, file)));

const pieces = []; // [ wrapper, what must be on the page, rule ]
const cut = (source, wrapper) => {
  let depth = 0, start = 0, open = 0, quote = "";
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === "\\") { i++; continue; }
    if (quote) { if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === "/" && source[i + 1] === "*") { i = source.indexOf("*/", i) + 1; if (!depth) start = i + 1; continue; }
    if (c === ";" && !depth) { pieces.push([wrapper, 0, source.slice(start, i + 1)]); start = i + 1; }
    if (c === "{" && !depth++) open = i;
    if (c === "}" && !--depth) {
      const head = source.slice(start, open), body = source.slice(open + 1, i), rule = source.slice(start, i + 1);
      start = i + 1;
      if (/^@(layer (theme|base|properties)|font-face)/.test(head)) pieces.push([wrapper, 0, rule]);
      else if (/^@(property|keyframes) /.test(head)) pieces.push([wrapper, [head.split(" ")[1]], rule]);
      else if (/^@(layer|media|supports|container)/.test(head)) cut(body, `${wrapper}${head}{`);
      else {
        const classes = head.split(/(?<!\\),(?![^(\[]*[)\]])/).map((one) => {
          // "in-on:block" is written as ":where(.is-on) .in-on\:block": the class of the page comes after it
          while (/^:where\([^()]*(\([^()]*\)[^()]*)*\) /.test(one)) one = one.replace(/^:where\([^()]*(\([^()]*\)[^()]*)*\) /, "");
          const found = one.replace(/\\,/g, "\0").match(/\.((?:\\.|[\w-]|\0|[^\x00-\x7f])+)/);
          return found && found[1].replace(/\0/g, ",").replace(/\\([0-9a-f]{1,6}) ?/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16))).replace(/\\(.)/g, "$1");
        });
        pieces.push([wrapper, classes.includes(null) || classes.includes(undefined) ? 0 : [...new Set(classes)], rule]);
      }
    }
  }
};
cut(read(OUT, "assets", "site.css"), "");
const known = new Set(pieces.flatMap(([, classes]) => classes || []));
const classesIn = (code) => [...new Set(code.match(/[^\s"'`<>=]+/g))].filter((word) => known.has(word));
const php = (value) => (Array.isArray(value) ? `[${value.map(php).join(",")}]` : value && typeof value === "object" ? `[${Object.entries(value).map(([key, item]) => `${php(key)}=>${php(item)}`).join(",")}]` : typeof value === "string" ? `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'` : String(value));
write("assets/css-pieces.php", `<?php // Made by build-wptheme.js: the rules of site.css, one by one\nreturn ['always' => ${php(classesIn(core))}, 'pieces' => ${php(pieces)}];\n`);
write("assets/parts.php", `<?php // Made by build-wptheme.js: the scripts of the site, what calls for them, and the classes they add\nreturn ${php(Object.fromEntries(Object.entries(PARTS).map(([part, { attrs, near }]) => [part, { attrs, now: !near, classes: classesIn(own[part]) }])))};\n`);

/* ---------- 6 ZIP ---------- */
const files = fs.readdirSync(OUT, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name)).sort();
const local = [], central = [];
let at = 0;
files.forEach((file) => {
  const data = fs.readFileSync(file), name = Buffer.from(`${SLUG}/${path.relative(OUT, file).split(path.sep).join("/")}`);
  const packed = /\.(webp|woff2|png|webm|mp4)$/.test(file) ? data : zlib.deflateRawSync(data, { level: 9 });
  const info = Buffer.alloc(26); // version, flags, method, time, date, crc, sizes, name length, extra length
  info.writeUInt16LE(20, 0); info.writeUInt16LE(0x800, 2); info.writeUInt16LE(packed === data ? 0 : 8, 4); info.writeUInt16LE(0x5c21, 8);
  info.writeUInt32LE(zlib.crc32(data), 10); info.writeUInt32LE(packed.length, 14); info.writeUInt32LE(data.length, 18); info.writeUInt16LE(name.length, 22);
  local.push(Buffer.from("PK\x03\x04", "latin1"), info, name, packed);
  const tail = Buffer.alloc(14);
  tail.writeUInt32LE(0o644 * 65536, 6); tail.writeUInt32LE(at, 10);
  central.push(Buffer.from("PK\x01\x02\x14\x03", "latin1"), info, tail, name);
  at += 30 + name.length + packed.length;
});
const list = Buffer.concat(central), end = Buffer.alloc(22);
end.write("PK\x05\x06", 0, "latin1"); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(list.length, 12); end.writeUInt32LE(at, 16);
fs.writeFileSync(ZIP, Buffer.concat([...local, list, end]));

console.log(`${pages.length} pages, ${pages.reduce((sum, page) => sum + page.sections.length, 0)} sections, ${library.length} designs, ${layouts.length} ready pages, ${pieces.length} CSS rules, ${files.length} files, ${(fs.statSync(ZIP).size / 1048576).toFixed(1)} MB`);
console.log(library.map((item) => `${item.group}: ${item.title}`).join("\n"));
