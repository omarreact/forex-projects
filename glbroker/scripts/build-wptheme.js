/**
 * Makes the WordPress theme: npm run wptheme  (after npm run build)
 *
 *   html/site/          the finished website: its sections, styles, photos, fonts and scripts
 *   wptheme/theme/      the theme code written by hand (PHP, editor, Site Panel, scripts)
 *        |
 *        v
 *   wptheme/build/greylabelbroker/       the finished theme
 *   wptheme/greylabelbroker-theme.zip    the same, ready to upload in WordPress
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.join(__dirname, "..");
const SITE = path.join(ROOT, "html", "site");
const CODE = path.join(ROOT, "wptheme", "theme");
const SLUG = "greylabelbroker";
const HOME = "https://glbroker.vercel.app"; // photos, films and backgrounds stay there: GLB_MEDIA in functions.php
const OUT = path.join(ROOT, "wptheme", "build", SLUG);
const ZIP = path.join(ROOT, "wptheme", `${SLUG}-theme.zip`);

const read = (...file) => fs.readFileSync(path.join(...file), "utf8").replace(/\r\n/g, "\n");
const write = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  fs.writeFileSync(path.join(OUT, file), text);
};
const need = (value, what) => { if (!value) throw new Error(`Not found: ${what}`); return value; };
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const slugOf = (name) => name.toLowerCase().replace(/&\w+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const find = (source, pattern, what) => need(source.match(pattern), what || pattern)[1];

/* ---------- 1 Files ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(CODE, OUT, { recursive: true });
const BRAND = { "logo-icon-128": "logo-icon-128", "logo-word": "logo-word", "logo-word-light": "logo-word-light", og: "og", "icon-192": "icon-192", "icon-512": "icon-512", "favicon-48": "icon-48", "apple-touch-icon": "icon-180" };
Object.entries(BRAND).forEach(([from, to]) => fs.cpSync(path.join(SITE, "brand", `${from}.webp`), path.join(OUT, "assets", "brand", `${to}.webp`)));
fs.readdirSync(path.join(SITE, "brand", "fonts")).filter((file) => file.endsWith(".woff2")).forEach((file) => fs.cpSync(path.join(SITE, "brand", "fonts", file), path.join(OUT, "assets", "fonts", file)));

/* Icons: the ones of the menu, and a few for the templates */
const icons = Object.fromEntries([...read(ROOT, "scripts", "layouts", "kovra-mega.js").match(/const ICON = \{([\s\S]*?)\n\};/)[1].matchAll(/^ {2}(\w+): '(.*)',$/gm)].map(([, name, inner]) => [name, inner]));
Object.assign(icons, {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', chart: '<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
});
write("content/icons.json", JSON.stringify(icons));
write("assets/icons.svg", `<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(icons).map(([name, inner]) => `<symbol id="${name}" viewBox="0 0 24 24">${inner}</symbol>`).join("")}</svg>`);
const iconIn = (html) => { const inner = (html.match(/<svg[^>]*viewBox="0 0 24 24"[^>]*>([\s\S]*?)<\/svg>/) || [])[1]; return inner ? need(Object.keys(icons).find((name) => icons[name] === inner), `a name for the icon ${inner.slice(0, 60)}`) : ""; };

/* ---------- 2 Pages and sections ---------- */

/** One section of the site as one block. */
const block = ({ name, html }) => {
  const attributes = JSON.stringify({ metadata: { name } })
    .replace(/--/g, "\\u002d\\u002d").replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  return `<!-- wp:glb/section ${attributes} -->\n${html}\n<!-- /wp:glb/section -->`;
};

/** The parts right inside an element, by counting its tags. */
function children(html) {
  const list = [], tags = /<(\/?)(section|div)\b[^>]*>/g;
  let depth = 0, start = 0;
  for (let m; (m = tags.exec(html));) {
    if (m[1]) { if (!--depth) list.push(html.slice(start, tags.lastIndex)); }
    else if (!depth++) start = m.index;
  }
  return list;
}

// The page "Sitemap" holds the categories: name -> addresses. WordPress makes the list itself
const sitemap = [...read(SITE, "sitemap/index.html").matchAll(/<h2 class="sm-h">(.*?)<\/h2><ul class="sm-list">(.*?)<\/ul>/g)].map(([, name, list]) => [text(name), [...list.matchAll(/href="([^"]*)"/g)].map(([, url]) => url)]);
const groupAt = Object.fromEntries(sitemap.flatMap(([name, urls]) => urls.map((url) => [url, name])));
write("content/sitemap.json", JSON.stringify(need(sitemap[0] && sitemap, "the categories of the sitemap").map(([name]) => name)));

const htmlFiles = fs.readdirSync(SITE, { recursive: true }).filter((file) => file.endsWith(".html")).map((file) => file.split(path.sep).join("/"));
const pages = htmlFiles.filter((file) => file !== "blog/sample-post/index.html").map((file) => { // the sample article is one of the example articles: demo/
  const html = read(SITE, file), url = "/" + file.replace(/index\.html$/, "");
  const main = find(html, /<main[^>]*>([\s\S]*)<\/main>/, `<main> in ${file}`).replace(/<!--[\s\S]*?-->/g, "").trim();
  const crumbs = html.match(/"@type":"BreadcrumbList","itemListElement":(\[.*?\])\}/);
  const page = { key: url === "/" ? "home" : file === "404.html" ? "404" : url.replace(/^\/|\/$/g, ""), url, title: text(find(html, /<title>(.*?)<\/title>/)), description: text((html.match(/<meta name="description" content="([^"]*)"/) || ["", ""])[1]), hidden: file === "404.html" };
  page.group = groupAt[url] || "";
  page.menu = url === "/" ? "Home" : crumbs ? JSON.parse(crumbs[1]).at(-1).name : "Page not found";
  const parts = children(url === "/" ? main.replace(/^<div class="gh">|<\/div>$/g, "") : main);
  page.sections = parts.map((part) => {
    const section = part
      .replace(/<form class="bf-form" id="bf-(\w+)"[\s\S]*?<\/form>/, '<div data-glb-form="$1"></div>')
      .replace(/(<div class="sm-grid">)[\s\S]*(<\/div><\/div><\/section>)$/, '$1<div data-glb-sitemap></div>$2')
      .replace(/<div class="gap-fill"/g, '<div class="gap-fill" data-fill')
      .replace(/\/brand\/(logo-icon-128|logo-word|logo-word-light)\.webp/g, "/assets/brand/$1.webp").trim();
    if (!/^<section\b/.test(section) || !section.endsWith("</section>") || (section.match(/<section\b/g) || []).length !== 1) throw new Error(`${file}: a part of the page is not one section: ${section.slice(0, 80)}`);
    const heading = text((section.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/) || ["", ""])[1]);
    return { name: (heading || "Text").split(":")[0].slice(0, 60), html: section };
  });
  return page;
});
const front = need(pages.find((page) => page.url === "/"), "the home page");
const depth = (page) => page.url.split("/").length;
// The home page first, and every page after the page above it
pages.sort((a, b) => (b === front) - (a === front) || depth(a) - depth(b) || (a.key < b.key ? -1 : 1));
pages.forEach((page) => { if (depth(page) > 3 && !pages.some((other) => other.url === page.url.replace(/[^/]+\/$/, ""))) throw new Error(`${page.key}: there is no page above it`); });

write("content/pages.json", JSON.stringify(pages.map((page) => ({
  key: page.key,
  slug: page === front ? "home" : page.key === "404" ? "page-not-found" : page.key,
  title: page.menu,
  seo_title: page.title,
  description: page.description,
  parent: "",
  group: page.group,
  band: page.key !== "sitemap",
  noindex: page.hidden,
  content: page.sections.map(block).join("\n\n"),
}))));

// The library: one example of every design. data-slot of a section, or its own class -> [group, name in the library]
const designs = {
  "tpl-page-header": ["glb-top", "Banner with a photo"], "gh-hero": ["glb-top", "Home banner with films"],
  intro: ["glb-text", "Opening text"], rows: ["glb-text", "Texts and photos, side by side"], split: ["glb-text", "Heading beside text"], "auto-prose": ["glb-text", "Heading, photo and text"], photo: ["glb-text", "Text on a photo"], "auto-faq": ["glb-text", "Questions and answers"], "tpl-legal": ["glb-text", "Long text"], "gh-story": ["glb-text", "Story with photos"], "gh-mean": ["glb-text", "Text beside a trading screen"], "gh-why": ["glb-text", "Reasons"], "gh-after": ["glb-text", "Text on the globe film"], "gh-jar": ["glb-text", "Words explained"],
  grid: ["glb-cards", "Grid of cards"], duo: ["glb-cards", "Two cards"], band: ["glb-cards", "Dark band with cards that slide"], "auto-packages": ["glb-cards", "Packages"], "auto-list": ["glb-cards", "List with checks"], "gh-inc": ["glb-cards", "What is included, with screens"], "gh-who": ["glb-cards", "Photo cards that slide"], "gh-stage": ["glb-cards", "Trading screens"], "gh-last": ["glb-cards", "Cards with costs"],
  sticky: ["glb-data", "Heading beside steps"], "gh-days": ["glb-data", "Steps behind tabs"], "gh-fit": ["glb-data", "Levels to choose from"],
  "bf-form-section": ["glb-action", "Form"], sm: ["glb-cards", "List of all pages"],
};
const library = [], layoutsFrom = (key) => need(pages.find((page) => page.key === key), key);
pages.filter((page) => !["404", "sitemap"].includes(page.key)).concat(pages.find((page) => page.key === "sitemap")).forEach((page) => page.sections.forEach((section) => {
  const slot = (section.html.match(/^<section[^>]*data-slot="([\w-]+)"/) || [])[1], classes = section.html.match(/^<section[^>]*class="([^"]*)"/)[1].split(" ");
  const kind = need(slot || classes.find((name) => designs[name]), `a design for "${classes.join(" ")}" in ${page.key}`), [group, name] = need(designs[kind], `a library name for "${kind}"`);
  // The same design has a few looks: a number in its class, and one with a photo behind it
  const look = (section.html.match(new RegExp(`sv-${kind}-(\\d)`)) || [])[1], photo = classes.includes("sv-phbg");
  const title = `${name}${look && look !== "0" ? `, look ${look}` : ""}${photo ? ", on a photo" : ""}`;
  if (!library.some((other) => other.title === title)) library.push({ slug: slugOf(title), title, group, html: section.html });
}));
const order = ["glb-top", "glb-text", "glb-cards", "glb-data", "glb-action"];
library.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || (a.title < b.title ? -1 : 1));
const layout = (key, title, about) => ({ slug: slugOf(title), title, about, content: layoutsFrom(key).sections.map(block).join("\n\n") });
const pick = (...titles) => titles.map((title) => { const s = need(library.find((item) => item.title.startsWith(title)), title); return block({ name: s.title, html: s.html }); }).join("\n\n");
const layouts = [
  { slug: "short-page", title: "Short page", about: "Banner, opening text and a photo with text", content: pick("Banner with a photo", "Opening text", "Text on a photo") },
  { slug: "info-page", title: "Information page", about: "Banner, texts with photos, cards, steps and questions", content: pick("Banner with a photo", "Opening text", "Texts and photos", "Dark band with cards", "Heading beside steps", "Questions and answers") },
  layout("forex-crm/kyc", "Service page", "A full page about one service, with questions"),
  layout("forex-crm", "Overview page", "A group of services"),
  layout("forex-broker-turnkey/packages", "Packages page", "What is in each package"),
  layout("about-us", "About page", "Who you are and how you work"),
  layout("contact", "Contact page", "Banner and the contact form"),
  layout("privacy-policy", "Legal page", "Plain text with headings"),
];
write("content/library.json", JSON.stringify({ sections: library, layouts }));

/* ---------- 3 Header, footer and green band: what the Site Panel starts with ---------- */
const plain = read(SITE, "404.html"); // a page that is not in the menu, so nothing is marked as current
const label = (html) => ({ label: text(html) });
const header = plain.slice(plain.indexOf('<div class="navbar'), plain.indexOf('<div class="mm-scrim'));
const band = plain.slice(plain.lastIndexOf("<section", plain.indexOf("tpl-cta")), plain.indexOf("<footer"));
const footer = plain.slice(plain.indexOf("<footer"), plain.indexOf("</footer>"));
const linksIn = (html, name) => [...html.matchAll(new RegExp(`<a (?:class="[^"]*" )?href="([^"]*)"[^>]*class="${name}[ a-z-]*"[^>]*>([\\s\\S]*?)</a>|<a class="${name}[^"]*" href="([^"]*)"[^>]*>([\\s\\S]*?)</a>`, "g"))].map((m) => ({ ...label(m[2] || m[4]), url: m[1] || m[3], ...(/<svg/.test(m[2] || m[4]) ? { icon: iconIn(m[2] || m[4]) } : {}) }));
const attribute = (tag, name) => text((tag.match(new RegExp(` ${name}="([^"]*)"`)) || ["", ""])[1]);
const panelLink = (tag, inner, column) => ({ label: text(find(inner, /<b>(.*?)<\/b>/)), url: attribute(tag, "href"), icon: iconIn(inner), text: text((inner.match(/<small>(.*?)<\/small>/) || ["", ""])[1]), image: attribute(tag, "data-mm-img"), alt: attribute(tag, "data-mm-alt"), about: attribute(tag, "data-mm-desc"), column, hide: [] });
const menu = header.split('<div class="nav-drop mm-item').slice(1).map((part) => {
  const feat = find(part, /(<a class="mm-feat"[\s\S]*?<\/a>)/), links = [];
  let column = "";
  for (const [, title, tag, inner] of part.slice(part.indexOf('<div class="mm-links')).matchAll(/<p class="mm-h">(.*?)<\/p>|(<a [^>]*class="nav-dropdown-link mm-link[^>]*>)([\s\S]*?)<\/a>/g)) {
    if (title !== undefined) { column = text(title); continue; }
    links.push(panelLink(tag, inner, column));
    column = "";
  }
  return {
    label: text(find(part, /class="nav-link mm-trigger"[^>]*>(.*?)</)), url: (part.match(/<a href="([^"]*)" class="nav-link mm-trigger"/) || ["", ""])[1], help: part.includes('class="mm-cta"'), links, hide: [],
    card: { show: true, url: attribute(feat, "href"), image: attribute(feat, "src"), width: +attribute(feat, "width"), height: +attribute(feat, "height"), alt: attribute(feat, "alt"), title: text(find(feat, /data-mm-ft>(.*?)<\/b>/)), text: text(find(feat, /data-mm-fd>(.*?)<\/span>/)) },
  };
});
const help = find(header, /<div class="mm-cta">([\s\S]*?)<\/div>/);
const defaults = {
  chat: { whatsapp: "+" + find(header, /wa\.me\/(\d+)/), telegram: find(header, /t\.me\/(\w+)/) },
  header: {
    menu, explore: text(find(header, /<em>(.*?)<svg/)),
    help: { title: text(find(help, /<p class="mm-h">(.*?)<\/p>/)), text: text(find(help, /<\/p><p>(.*?)<\/p>/)), label: text(find(help, /class="mm-btn">(.*?)<svg/)), url: find(help, /<a href="([^"]*)" class="mm-btn"/), points: [...help.matchAll(/<li>(.*?)<\/li>/g)].map(([, point]) => label(point)) },
    button: { label: text(find(header, /class="mm-quote[^>]*>(.*?)<svg/)), url: find(header, /<a href="([^"]*)" class="mm-quote/) },
  },
  footer: {
    blurb: text(find(footer, /<\/a><p>(.*?)<\/p>/)),
    buttons: linksIn(footer, "ft-btn"),
    copyright: text(find(footer, /<span>(©.*?)<\/span>/)).replace(/\b20\d\d\b/, "{year}"),
    groups: footer.split("<details").slice(1).map((part) => ({ label: text(find(part, /<\/i>([^<]+)<\/summary>/)), icon: iconIn(part), links: linksIn(part, "ft-link").map((item) => ({ ...item, hide: [] })), hide: [] })),
    links: linksIn(footer, "ft-legal").map((item) => ({ ...item, hide: [] })),
  },
  band: {
    title: text(find(band, /<h2[^>]*>(.*?)<\/h2>/)),
    buttons: [...band.matchAll(/<a href="([^"]*)" class="button-primary tpl-btn-(\w+)[^"]*"[^>]*><div>(.*?)<\/div>/g)].map(([, url, style, name]) => ({ ...label(name), url, style })),
    chips: [...band.matchAll(/<span class="cta-chip[^>]*>([\s\S]*?)<\/span>/g)].map(([, inner]) => ({ ...label(inner), icon: iconIn(inner) })),
    pills: linksIn(find(band, /<div class="cta-marq-set">([\s\S]*?)<\/div>/), "cta-pill"),
  },
};
if (menu.length !== 8 || menu.some((group) => !group.links.length) || defaults.footer.buttons.length !== 2 || defaults.footer.groups.length !== 4 || defaults.footer.groups.some((group) => !group.links.length) || !defaults.footer.links.length || defaults.band.buttons.length !== 2 || defaults.band.chips.length !== 4 || defaults.band.pills.length < 5) throw new Error("The menu, footer or green band changed: update build-wptheme.js");
write("content/defaults.json", JSON.stringify(defaults));
// The banner of the blog starts with the photo of the page Blog
const hero = find(pages.find((page) => page.key === "blog").sections[0].html, /--bf-hdr:url\('\/brand\/photos\/([\w-]+)-1920x1080/);
write("inc/settings.php", read(CODE, "inc", "settings.php").replaceAll("{{HERO}}", `/brand/photos/${hero}`));
// Photos of the example articles, with their sizes
const catalog = JSON.parse(read(ROOT, "refarence", "photos", "catalog.json"));
write("content/photos.json", JSON.stringify(Object.fromEntries([...new Set(fs.readdirSync(path.join(CODE, "demo")).flatMap((file) => [...read(CODE, "demo", file).matchAll(/^photo: (.+)$|\{\{(?:id|url):([\w-]+)/gm)].map((m) => m[1] || m[2])))].map((name) => {
  const { alt } = need(catalog[name], `photo ${name}`), sizes = ["1920x1080", "1000x750", "500x375"].filter((size) => fs.existsSync(path.join(SITE, "brand", "photos", `${name}-${size}.webp`)));
  need(sizes[0], `the photo ${name} of an example article on the website`); // the website keeps only the photos its pages show
  const wide = sizes[0] === "1920x1080" ? [sizes[0]] : sizes; // sizes of one shape
  return [name, { alt, sizes: wide.map((size) => size.split("x").map(Number)) }];
}))));

/* ---------- 4 Scripts ---------- */
const small = (code) => code.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, "").replace(/^\s*\/\/.*$/gm, "").replace(/^\s+/gm, "").replace(/\n+/g, "\n");
const change = (what, code, swaps) => swaps.reduce((now, [from, to]) => { if (!now.includes(from)) throw new Error(`${what} changed, update build-wptheme.js: ${from.slice(0, 60)}`); return now.split(from).join(to); }, code);
const alone = (code) => `(() => {\n${code}\n})();`; // a piece of an older script, with its names to itself
const site = read(SITE, "brand", "glb-site.js"), home = read(SITE, "brand", "home-glb.js");
/** The piece of a script between two of its headings. */
const piece = (code, from, to) => { const start = code.indexOf(from), end = to ? code.indexOf(to, start) : code.lastIndexOf("})();"); if (start < 0 || end < 0) throw new Error(`"${from}" is not in the script any more: update build-wptheme.js`); return code.slice(code.indexOf("*/", start) + 2, end); };
const query = [['window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches', "calm"]];
const OLD = {
  menu: alone(piece(site, "/* ---------- megamenu", "/* ---------- single blog post")) + "\n" + alone(piece(site, "/* ---------- header shadow", "/* ---------- scroll animations")),
  fill: piece(site, "/* ---------- two-column sections", "/* ---------- interactive cards"),
  cards: change("The cards", piece(site, "/* ---------- interactive cards", "/* ---------- carousels"), query),
  sliders: change("The sliders", piece(site, "/* ---------- carousels", "/* ---------- call-to-action"), query),
  band: change("The band", piece(site, "/* ---------- call-to-action", "/* ---------- header shadow"), query),
  motion: (() => {
    // Every selector ends with the same long list of exceptions: written once
    const list = site.match(/var MOTION = (\{.*\});/)[1], except = list.match(/:not\([^"]*\)/)[0];
    return `const EXCEPT = ${JSON.stringify(except)};\n` + alone(`const MOTION = ${list.split(except).join("~")};\n` + change("The movement", piece(site, "/* ---------- scroll animations"), [["document.querySelectorAll(sel)", 'document.querySelectorAll(sel.replace("~", EXCEPT))']]));
  })(),
  charts: alone('const root = document.querySelector(".gh");\nif (!root) return;\ndocument.querySelectorAll(".gh").forEach((box) => box.classList.add("js"));\n' + (piece(home, "/* ---- your brand", "/* ---- banner background") + piece(home, "/* ---- run only")).replace(/root\.querySelectorAll/g, "document.querySelectorAll")),
  film: piece(home, "/* ---- banner background", "/* ---- tab widgets"),
  tabs: alone(piece(home, "/* ---- tab widgets", "/* ---- run only")),
  globe: (() => {
    const code = read(SITE, "brand", "hero-motion.js"), data = find(read(SITE, "index.html"), /<script type="application\/json" id="bf-motion-data">([\s\S]*?)<\/script>/);
    const start = code.indexOf("/* ================================================================ Grey Label Forex"), end = code.indexOf("  function roundRect"); // the scene of another website
    if (start < 0 || end < 0) throw new Error("hero-motion.js changed: update build-wptheme.js");
    return change("The globe", code.slice(0, start) + "var glf = null;\n" + code.slice(end), [['document.getElementById("bf-motion-data")', "true"], ["JSON.parse(dataEl.textContent)", data.trim()], ['if (mq("(prefers-reduced-motion: reduce)")) return; // poster only', "if (calm) return;"]]);
  })(),
};
// Every part is a file of its own: a piece of the scripts of the website (OLD), or a file in theme/scripts/. loader.js explains the settings.
const PARTS = {
  motion: { from: "OLD", attrs: ["data-header"], moving: true },
  cards: { from: "OLD", attrs: ["data-header"] },
  fill: { from: "OLD", attrs: ["data-fill"] },
  sliders: { from: "OLD", attrs: ["data-cr"], near: true },
  band: { from: "OLD", attrs: ["data-cta"], near: true, moving: true },
  charts: { from: "OLD", attrs: ["data-candles", "data-spark", "data-feed", "data-q", "data-bn"], near: true },
  film: { from: "OLD", attrs: ["data-src"], moving: true },
  tabs: { from: "OLD", attrs: ["data-jr", "data-lv"], near: true },
  globe: { from: "OLD", attrs: ["data-sources"], near: true, moving: true },
  questions: { attrs: ["data-faq-q"], near: true },
  forms: { attrs: ["data-form"], near: true },
  article: { attrs: ["data-article"] },
  guard: { attrs: ["data-guard"] },
  social: { attrs: ["data-social"] },
};
// The version of the theme stays 1. This mark changes when something in it changes, so browsers take the new files
const VERSION = (() => {
  const hash = require("crypto").createHash("sha1"), add = (dir) => fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((entry) => (entry.isDirectory() ? add(path.join(dir, entry.name)) : hash.update(fs.readFileSync(path.join(dir, entry.name)))));
  [CODE, path.join(OUT, "content")].forEach(add);
  [__filename, ...[path.join(SITE, "css", "custom.css")]].forEach((file) => hash.update(fs.readFileSync(file)));
  return hash.digest("hex").slice(0, 8);
})();
write("content/build.txt", VERSION);
// Words that Site Panel > Words can change: in the scripts they go through word()
const SPOKEN = JSON.parse(read(CODE, "content", "words.json")).flatMap(({ scripts }) => scripts), MIXED = [];
const spoken = (code, part) => {
  MIXED.filter(([name]) => name === part).forEach(([, before, after]) => { if (!code.includes(before)) throw new Error(`Script "${part}" changed: ${before}`); code = code.replace(before, () => after); });
  // A name in front of a colon, as in { "London": 1 }, is not a text
  return SPOKEN.reduce((all, text) => all.split(`"${text}"`).reduce((done, rest) => done + (/word\($/.test(done) || (/[{,]\s*$/.test(done) && /^\s*:/.test(rest)) ? `"${text}"` : `word("${text}")`) + rest), code);
};
const names = (code) => [...code.matchAll(/^const (\w+)/gm)].map(([, name]) => name);
const core = read(CODE, "scripts", "words.js") + spoken(read(CODE, "scripts", "core.js") + OLD.menu, "core"), shared = names(core);
const own = Object.fromEntries(Object.entries(PARTS).map(([part, { from }]) => [part, spoken(from ? OLD[part] : read(CODE, "scripts", `${part}.js`), part)]));
Object.entries(own).forEach(([part, code]) => {
  const needs = shared.filter((name) => !names(code).includes(name) && new RegExp(`(?<![\\w.-])${name}\\b`).test(small(code)));
  write(`assets/js/${part}.js`, small(`${needs.length ? `import { ${needs.join(", ")} } from "./core.js?v=${VERSION}";\n` : ""}${code}`));
});
const forLoader = Object.fromEntries(Object.entries(PARTS).map(([part, { from, ...rest }]) => [part, rest]));
write("assets/js/core.js", small(`${core}\n${read(CODE, "scripts", "loader.js").replace('"{{PARTS}}"', JSON.stringify(forLoader)).replace("{{VERSION}}", VERSION)}\nexport { ${shared.join(", ")} };\n`));
fs.rmSync(path.join(OUT, "scripts"), { recursive: true });

/* ---------- 5 CSS: the styles of the website, made to follow the Site Panel ---------- */
const colors = Object.fromEntries([...read(CODE, "inc", "settings.php").match(/const GLB_COLORS = \[([\s\S]*?)\n\];/)[1].matchAll(/'([\w-]+)' => \['[^']*', '(#\w{6})'\]/g)].map(([, name, value]) => [name, value]));
const tidy = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/ ?([{};]) ?/g, "$1").replace(/, /g, ",").replace(/: /g, ":").replace(/;}/g, "}").trim();
/** The styles of one file: addresses from the folder it is in, colors and fonts by name. */
const design = (file) => tidy(read(SITE, file))
  .replace(/@font-face\{[^}]*\}/g, "")
  .replace(/url\((["']?)(?!data:|https?:|#)([^"')]+)/g, (_, quote, url) => `url(${quote}${HOME}${path.posix.resolve("/", path.posix.dirname(file), url)}`)
  // Colors by name. Drawings inside url() write "#" in another way, so they stay as they are
  .replace(new RegExp(`(${Object.values(colors).join("|")})(?![0-9a-f])`, "gi"), (hex) => `var(--c-${Object.keys(colors).find((name) => colors[name].toLowerCase() === hex.toLowerCase())})`)
  // Fonts by use
  .replace(/'Roboto','Poppins',Arial,sans-serif/g, "var(--font-text)").replace(/'Poppins',Arial,sans-serif/g, "var(--font-head)");
const root = `:root{${Object.entries(colors).map(([name, value]) => `--c-${name}:${value}`).join(";")};--font-text:'Roboto','Poppins',Arial,sans-serif;--font-head:'Poppins',Arial,sans-serif}`;
/** Sizes follow --hs (headings), --ts (text) and --ss (space between sections), which are 1 unless the Site Panel says otherwise. */
const HEADING = /(^|[\s,>(])h[1-6]\b|heading-h|faq-question-text|step-title|plan-name|gh-story-h/, TEXT = /\.(text-large|tpl-p|text-medium|tpl-h1-note|tpl-sub|tpl-ilist|entry-content)\b|(^|[\s,>(])(p|li)\b/;
const SPACE = /^(html body )?\.(section(:not\(#_\))?|gh-(stage|story|mean|inc|days|fit|why|who|after|jar|last))$/;
const times = (value, name) => value.match(/(?:[^\s(]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g).map((one) => (/^(0|auto|inherit)/.test(one) && !/^0?\./.test(one) ? one : `calc(${one}*var(${name},1))`)).join(" ");
const sized = (head, body) => {
  const bare = head.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, ""), name = HEADING.test(bare) ? "--hs" : TEXT.test(bare) ? "--ts" : "";
  if (name) body = body.replace(/(^|;)font-size:([^;!}]+)/g, (all, start, value) => (/inherit|unset|[\d.]em/.test(value) ? all : `${start}font-size:${times(value, name)}`));
  if (head.split(",").every((one) => SPACE.test(one.trim()))) body = body.replace(/(^|;)(padding(?:-top|-bottom)?):([^;!}]+)/g, (_, start, what, value) => `${start}${what}:${times(value, "--ss")}`);
  return body;
};
/** The class that must be on the page for this selector: not one that only tells a state, not one inside :not() or :is(). */
const STATE = /^(mo|mo-\w+|js|in|up|dn|mm-js|mm-open|mm-scrolled|gh-hb-live|is-[\w-]+|w--[\w-]+|w-mod[\w-]*|ix-flat|card-wm)$/;
const classOf = (one) => {
  let bare = one, before;
  do { before = bare; bare = bare.replace(/:(not|is|where|has|nth-[\w-]+|lang)\((?:[^()]|\([^()]*\))*\)/g, ""); } while (bare !== before);
  return ([...bare.matchAll(/\.((?:\\.|[\w-])+)/g)].map(([, name]) => name.replace(/\\(.)/g, "$1")).find((name) => !STATE.test(name))) || null;
};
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
      if (/^@font-face/.test(head)) pieces.push([wrapper, 0, rule]);
      else if (/^@(property|keyframes) /.test(head)) pieces.push([wrapper, [head.split(" ")[1]], rule]);
      else if (/^@(layer|media|supports|container)/.test(head)) cut(body, `${wrapper}${head}{`);
      else {
        const classes = head.split(/(?<!\\),(?![^(\[]*[)\]])/).map(classOf);
        pieces.push([wrapper, classes.includes(null) || classes.includes(undefined) ? 0 : [...new Set(classes)], rule]);
      }
    }
  }
};
cut(root + design("css/" + need(fs.readdirSync(path.join(SITE, "css")).find((file) => file.startsWith("site.")), "the styles of the template")) + design("css/custom.css"), "");
const before = pieces.length;
cut(design("brand/home-glb.css"), "");
// The website loads this file on the home page only: its rules for shared parts wait for the box "gh" as well
pieces.slice(before).forEach((item) => { if (!/^@/.test(item[2]) && (!item[1] || !item[1].every((name) => /^gh/.test(name)))) item[1] = ["gh"]; });
pieces.forEach((item) => { if (!/^@/.test(item[2])) { const open = item[2].indexOf("{"); if (open > 0) item[2] = item[2].slice(0, open + 1) + sized(item[2].slice(0, open), item[2].slice(open + 1, -1)) + "}"; } });
const designed = pieces.length;
cut(tidy(read(CODE, "editor", "article.css")), "");

// The template brings styles for parts this website does not have: only rules for classes that occur somewhere are kept
const walk = (folder) => fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile() && /\.(php|js|json|html)$/.test(entry.name)).map((entry) => read(entry.parentPath, entry.name)).join("\n");
const everything = new Set(walk(OUT).replace(/\\u[0-9a-f]{4}|\\[nt"]/g, " ").match(/[\w-]+/g));
for (let i = designed - 1; i >= 0; i--) { const [, classes, rule] = pieces[i]; if (classes && !/^@(keyframes|property)/.test(rule) && !classes.some((name) => everything.has(name))) pieces.splice(i, 1); }
// All rules in one file: there the rules of the home page for the closing band look for the box "gh" themselves
const inHome = (needs, rule) => (needs && needs[0] === "gh" && /^\.tpl-cta/.test(rule) ? "body:has(.gh) " + rule : rule);
const whole = pieces.map(([wrapper, needs, rule]) => wrapper + inHome(needs, rule) + "}".repeat((wrapper.match(/\{/g) || []).length)).join("\n");
write("assets/site.css", whole);
fs.rmSync(path.join(OUT, "editor", "article.css"));
// In the editor the text of an article has no box "entry-content": the same rules for the box it does have
write("assets/article-editor.css", pieces.filter(([, , rule]) => rule.includes(".entry-content") || rule.includes(".prose")).map(([wrapper, , rule]) => wrapper + rule.replace(/\.(entry-content|prose)(?![\w-])/g, ".post-type-post .is-root-container") + "}".repeat((wrapper.match(/\{/g) || []).length)).join("\n"));

const known = new Set(pieces.flatMap(([, classes]) => classes || []));
const classesIn = (code) => [...new Set(code.match(/[\w-]+/g))].filter((word) => word !== "gh" && known.has(word));
const php = (value) => (Array.isArray(value) ? `[${value.map(php).join(",")}]` : value && typeof value === "object" ? `[${Object.entries(value).map(([key, item]) => `${php(key)}=>${php(item)}`).join(",")}]` : typeof value === "string" ? `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'` : String(value));
/* ---------- 6 What the pages need: inc/speed.php ---------- */
write("assets/css-pieces.php", `<?php // Made by build-wptheme.js: the rules of site.css, one by one\nreturn ['always' => ${php(classesIn(core))}, 'pieces' => ${php(pieces)}];\n`);
write("assets/parts.php", `<?php // Made by build-wptheme.js: the scripts of the site, what calls for them, and the classes they add\nreturn ${php(Object.fromEntries(Object.entries(PARTS).map(([part, { attrs, near }]) => [part, { attrs, now: !near, classes: classesIn(own[part]) }])))};\n`);

/* ---------- 7 ZIP ---------- */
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
