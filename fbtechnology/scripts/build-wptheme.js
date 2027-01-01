/**
 * Makes the WordPress theme: npm run wptheme
 *
 *   html/               the website: its sections, photos, icons, font and script
 *   wptheme/theme/      the theme code written by hand (PHP, editor, Site Panel)
 *        |
 *        v
 *   wptheme/build/forexbrokertechnology/       the finished theme
 *   wptheme/forexbrokertechnology-theme.zip    the same, ready to upload in WordPress
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const HTML = path.join(ROOT, "html");
const CODE = path.join(ROOT, "wptheme", "theme");
const SLUG = "forexbrokertechnology";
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
// Photos and films stay on the live website: the theme loads them from FBT_MEDIA (functions.php)
["js", "photos", "video"].forEach((folder) => fs.rmSync(path.join(OUT, "assets", folder), { recursive: true, force: true }));

/* ---------- 2 Pages and sections ---------- */

/** One section of the site as one block. */
const block = ({ name, html }) => {
  const attributes = JSON.stringify({ metadata: { name } })
    .replace(/--/g, "\\u002d\\u002d").replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  return `<!-- wp:fbt/section ${attributes} -->\n${html}\n<!-- /wp:fbt/section -->`;
};

function readPage(file) {
  const [, settings, body] = need(read(HTML, "pages", file).match(/^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/), `settings in ${file}`);
  const page = { key: file.replace(".html", "") };
  settings.split("\n").forEach((line) => { const at = line.indexOf(":"); page[line.slice(0, at).trim()] = line.slice(at + 1).trim(); });
  const parts = body.split(/^<!-- ===== (.*?) ===== -->$/m).slice(1);
  page.sections = [];
  for (let i = 0; i < parts.length; i += 2) {
    const [, name, design] = parts[i].match(/^(.*?)(?:\s*\(([^)]*)\))?$/);
    const html = parts[i + 1]
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace("{{sitemap}}", '<div data-fbt-sitemap></div>') // WordPress makes the list itself: inc/sitemap.php
      .replace(/<form[\s\S]*?<\/form>/, '<div data-fbt-form="quote"></div>')
      .replace(/\n\s*\n+/g, "\n").trim();
    if ((html.match(/<section\b/g) || []).length !== 1 || !html.endsWith("</section>")) throw new Error(`${file}: "${name}" is not one section`);
    page.sections.push({ name: name.split(":")[0].trim(), title: name, design, html, home: page.key === "home" });
  }
  return page;
}

const pages = fs.readdirSync(path.join(HTML, "pages")).filter((file) => file.endsWith(".html")).map(readPage);
const front = need(pages.find((page) => page.url === "/"), "the home page");
pages.sort((a, b) => (b === front) - (a === front));

write("content/pages.json", JSON.stringify(pages.map((page) => ({
  key: page.key,
  slug: page === front ? "home" : page.key === "404" ? "page-not-found" : page.url.replace(/^\/|\/$/g, ""),
  title: text(page.menu),
  seo_title: text(page.title),
  description: text(page.description),
  parent: page.parent || "",
  group: text(page.group || ""),
  band: page.band !== "no",
  noindex: page.hidden === "yes",
  content: page.sections.map(block).join("\n\n"),
}))));

write("content/sitemap.json", JSON.stringify(need(pages.find((page) => page.key === "sitemap"), "the sitemap page").groups.split(" | "))); // categories in their order

// The library: one example of every design
const groups = {
  "fbt-top": ["Banner", "Introduction"],
  "fbt-text": ["photo beside text", "heading beside text", "one statement", "photo band", "named points", "questions", "A Technology Partnership", "Forex Broker Technology", "Where Innovation"],
  "fbt-cards": ["two cards", "features to choose from", "feature directory", "features on navy", "grid of points", "ruled columns", "list of all pages", "Our Solutions", "Our Core Strength", "Why Brokers", "Client Results", "By Choosing", "Pricing"],
  "fbt-data": ["steps", "comparison table", "figures", "interactive example", "What Makes Us", "How We Help", "Performance", "We Deliver"],
  "fbt-action": ["next step", "Quote form", "Ready to Build"],
};
// Names for the sections that only the home page has: what they are, not what they say
const homeNames = {
  "Banner": "Banner with slides", "Where Innovation": "Text with a wide photo", "Why Brokers": "Reasons in columns", "Our Core Strength": "Before and after, with a switch",
  "Our Solutions": "Services with a filter", "We Deliver": "Results that light up", "Performance": "Table of figures", "A Technology Partnership": "Photo with a list of points",
  "What Makes Us": "Comparison table, two sides", "How We Help": "Rising steps", "Client Results": "Results next to each other", "Pricing": "Pricing plans",
  "By Choosing": "Text with a grid of benefits", "Ready to Build": "Three ways to go on", "Forex Broker Technology": "Photo band with text",
};
const groupOf = (label) => Object.keys(groups).find((key) => groups[key].some((name) => label.startsWith(name))) || "fbt-text";
const library = [];
const seen = new Set();
const simple = pages.find((page) => page.key === "bridge");
[simple, ...pages.filter((page) => page !== front && page !== simple), front].forEach((page) => page.sections.forEach((section) => {
  const isForm = section.html.includes("data-fbt-form");
  const plain = /^(Banner|Introduction)$/.test(section.name) && !section.home;
  const label = section.design && !section.home && !isForm ? section.design : isForm ? "Quote form" : plain ? section.name : section.home ? section.name : null;
  if (!label || page.key === "404" || /key is set in/i.test(label)) return;
  const title = page === front ? need(homeNames[Object.keys(homeNames).find((start) => label.startsWith(start))], `a library name for "${label}"`) : label[0].toUpperCase() + label.slice(1);
  if (seen.has(title)) return;
  seen.add(title);
  library.push({ slug: slugOf(title), title, group: groupOf(label), html: section.html });
}));

// Ready pages: the client starts from one of these and changes the words
const layout = (key, title, about) => ({ slug: slugOf(title), title, about, content: need(pages.find((page) => page.key === key), key).sections.map(block).join("\n\n") });
const pick = (...titles) => titles.map((title) => { const s = need(library.find((item) => item.title === title), title); return block({ name: s.title, html: s.html }); }).join("\n\n");
const layouts = [
  { slug: "short-page", title: "Short page", about: "Banner, introduction, text with a photo and a next step", content: pick("Banner", "Introduction", "Photo beside text", "Next step") },
  { slug: "info-page", title: "Information page", about: "Banner, text, points, steps and questions", content: pick("Banner", "Heading beside text", "Named points", "Steps", "Questions", "Next step") },
  layout("bridge", "Service page", "A full service page with features and questions"),
  layout("comoros-company-formation", "Company formation page", "Points, steps, figures and questions"),
  layout("about-us", "About page", "Who you are, cards and a comparison"),
  layout("get-quote", "Contact page", "Banner and the enquiry form"),
];
write("content/library.json", JSON.stringify({ sections: library, layouts }));

/* ---------- 3 Header, footer and band: what the Site Panel starts with ---------- */
const header = read(HTML, "parts", "header.html");
const footer = read(HTML, "parts", "footer.html");
const band = read(HTML, "parts", "call-to-action.html");
const find = (source, pattern, what) => need(source.match(pattern), what || pattern)[1];

const menu = header.split("data-group>").slice(1).map((part) => {
  const card = part.match(/<a href="([^"]*)" class="group\/card[\s\S]*?<img src="([^"]*)" width="(\d+)" height="(\d+)" alt="([^"]*)"[\s\S]*?<strong[^>]*>(.*?)<\/strong>(.*?)<\/span>/);
  const list = part.slice(part.indexOf("data-links"));
  return {
    label: find(part, /aria-label="Show (.*?) pages"/),
    url: (part.match(/^\s*<a href="([^"]*)"/) || [, ""])[1],
    columns: /content-start gap-x-2 gap-y-1 lg:grid-cols-2/.test(part) ? 2 : 1,
    card: { show: true, url: card[1], image: card[2], width: +card[3], height: +card[4], alt: text(card[5]), title: text(card[6]), text: text(card[7]) },
    help: /Not sure what you need/.test(part),
    links: [...list.matchAll(/<a href="([^"]*)" class="group\/link[\s\S]*?icons\.svg#([\w-]+)[\s\S]*?<strong[^>]*>(.*?)<\/strong><span[^>]*>(.*?)<\/span>/g)]
      .map(([, url, icon, label, about]) => ({ label: text(label), url, icon, text: text(about), hide: [] })),
    hide: [],
  };
});
const defaults = {
  chat: { whatsapp: "+" + find(header, /wa\.me\/(\d+)/), telegram: find(header, /t\.me\/(\w+)/) },
  header: {
    menu,
    help: {
      title: text(find(header, /<strong class="text-lead[^>]*>(.*?)<\/strong>/)),
      text: text(find(header, /<strong class="text-lead[\s\S]*?<p>(.*?)<\/p>/)),
      label: text(find(header, /<a href="[^"]*" class="btn mt-auto[^>]*>(.*?)<svg/)),
      url: find(header, /<a href="([^"]*)" class="btn mt-auto/),
    },
    button: { label: text(find(header, /class="btn hidden[^>]*>(.*?)<\/a>/)), url: find(header, /<a href="([^"]*)" class="btn hidden/) },
  },
  footer: {
    blurb: text(find(footer, /<p>(.*?)<\/p>/)),
    copyright: text(find(footer, /<p class="py-2">(.*?)<\/p>/)).replace(/\b20\d\d\b/, "{year}"),
    groups: footer.split("<details").slice(1).map((part) => ({
      label: text(find(part, /<\/svg>([^<]+)<svg/)),
      icon: find(part, /icons\.svg#([\w-]+)/),
      links: [...part.matchAll(/<li><a href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map(([, url, label]) => ({ label: text(label), url, hide: [] })),
      hide: [],
    })),
    links: [...footer.slice(footer.indexOf('<p class="py-2">')).matchAll(/<a href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map(([, url, label]) => ({ label: text(label), url, hide: [] })),
  },
  band: {
    title: text(find(band, /<h2[^>]*>(.*?)<\/h2>/)),
    buttons: [...band.matchAll(/<a href="([^"]*)" class="btn ([^"]*)">(.*?)<\/a>/g)].map(([, url, style, label]) => ({ label: text(label), url, style: style.includes("btn-line") ? "white" : "outline" })),
  },
};
if (defaults.header.menu.some((group) => !group.links.length) || defaults.footer.groups.some((group) => !group.links.length)) throw new Error("A menu group has no links");
write("content/defaults.json", JSON.stringify(defaults));
write("content/icons.json", JSON.stringify([...read(HTML, "assets", "icons.svg").matchAll(/<symbol id="([\w-]+)"/g)].map(([, id]) => id).filter((id) => !/^(whatsapp|telegram)$/.test(id))));

/* ---------- 4 Script: the one of the website, with the form sent to this WordPress ---------- */
let script = read(HTML, "assets", "js", "site.js");
const swap = (from, to) => { if (!script.includes(from)) throw new Error(`site.js changed, update build-wptheme.js: ${from.slice(0, 60)}`); script = script.replace(from, () => to); };
swap('matchMedia("(prefers-reduced-motion: reduce)").matches;', 'matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-calm");');
swap('if (wanted.get("region") && !form.message.value)', 'if (wanted.get("region") && form.message && !form.message.value)');
swap('    if (!form.dataset.key) return say("bad", "Online sending is not switched on yet. Please try again later.");\n', "");
swap('{ access_key: form.dataset.key, subject: form.dataset.subject, from_name: "Forex Broker Technology website", page: location.pathname }', "{ form: form.dataset.form, page: location.pathname, wait: Math.round(performance.now()) }");
swap('data[field.name] = field.value.trim(); });', 'data[field.name] = field.value.trim(); else if (field.checked) data[field.name] = "Yes"; });');
swap("https://api.web3forms.com/submit", "\0");
swap('fetch("\0"', "fetch(form.action");
swap("!(await response.json()).success", "!(await response.json()).sent");
swap('"Thank you. Your message has been sent and we will reply soon."', "form.dataset.ok");
swap('"Sorry, the message could not be sent. Please try again in a few minutes."', "form.dataset.bad");
swap("const move = +slider.value, { alert, control } = limits[group];", "const move = +slider.value, own = buttons[group].dataset, alert = +own.alert || (limits[group] || limits[0]).alert, control = +own.control || (limits[group] || limits[0]).control;");
swap("if (status.textContent !== stages[stage].text) status.textContent = stages[stage].text;", "const say = cards[stage].dataset.say || stages[stage].text; if (status.textContent !== say) status.textContent = say;");
// Measure all headings first, then change them: one layout instead of one per heading
swap('all("main h1, main section h2").forEach((heading) => {', 'all("main h1, main section h2").filter((h) => h.tagName === "H1" || h.getBoundingClientRect().top >= innerHeight * 0.95).forEach((heading) => {');
swap("    if (!isBanner && heading.getBoundingClientRect().top < innerHeight * 0.95) return;\n", "");
const small = (code) => code.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, "").replace(/^\s*\/\/.*$/gm, "").replace(/^\s+/gm, "").replace(/\n+/g, "\n");

// Every part is a file of its own: the numbered blocks of site.js, or a file in theme/scripts/. loader.js explains the settings.
const PARTS = {
  effects: { from: [5, 7], attrs: ["data-page"], moving: true },
  reveal: { from: [6], attrs: ["data-reveal", "data-drift", "data-open-up", "data-count", "data-compare"] },
  waves: { from: [8], attrs: ["data-waves"], moving: true },
  drawings: { from: [9], attrs: ["data-stack", "data-hub", "data-route", "data-places", "data-drawing"] },
  slides: { from: [10], attrs: ["data-slides", "data-tabs"] },
  steps: { from: [11], attrs: ["data-steps"], near: true },
  home: { from: [12], attrs: ["data-vendors", "data-filter", "data-plans"], near: true },
  risk: { from: [13], attrs: ["data-risk"], near: true },
  forms: { from: [14], attrs: ["data-form"], near: true },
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
const SPOKEN = JSON.parse(read(CODE, "content", "words.json")).flatMap(({ scripts }) => scripts), MIXED = [["risk", "`From ${n === 8 ? \"an\" : \"a\"} ${n}% move`", "`${n === 8 ? word(\"From an\") : word(\"From a\")} ${n}% ${word(\"move\")}`"], ["slides", "`Slide ${current + 1} of ${tabs.length}:", "`${word(\"Slide\")} ${current + 1} ${word(\"of\")} ${tabs.length}:"], ["forms", "`Where I want to operate: $", "`${word(\"Where I want to operate\")}: $"]];
const spoken = (code, part) => {
  MIXED.filter(([name]) => name === part).forEach(([, before, after]) => { if (!code.includes(before)) throw new Error(`Script "${part}" changed: ${before}`); code = code.replace(before, () => after); });
  // A name in front of a colon, as in { "London": 1 }, is not a text
  return SPOKEN.reduce((all, text) => all.split(`"${text}"`).reduce((done, rest) => done + (/word\($/.test(done) || (/[{,]\s*$/.test(done) && /^\s*:/.test(rest)) ? `"${text}"` : `word("${text}")`) + rest), code);
};
const blocks = Object.fromEntries(script.split(/^(?=\/\* -{10} \d+ )/m).slice(1).map((code) => [code.match(/\d+/)[0], code]));
const names = (code) => [...code.matchAll(/^const (\w+)/gm)].map(([, name]) => name);
const core = read(CODE, "scripts", "words.js") + spoken(CORE.map((n) => blocks[n]).join("\n"), "core"), shared = names(core);
const codeOf = ({ from }) => from.map((source) => (typeof source === "number" ? need(blocks[source], `block ${source} of site.js`) : read(CODE, "scripts", `${source}.js`))).join("\n");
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
        const classes = head.split(/,(?![^(\[]*[)\]])/).map((one) => {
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
  const packed = /\.(webp|woff2|png)$/.test(file) ? data : zlib.deflateRawSync(data, { level: 9 });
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
