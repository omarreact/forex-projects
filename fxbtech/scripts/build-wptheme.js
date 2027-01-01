/**
 * Makes the WordPress theme: npm run wptheme
 *
 *   html/               the website: its sections, drawings, photos, icons, fonts, articles and scripts
 *   wptheme/theme/      the theme code written by hand (PHP, editor, Site Panel)
 *        |
 *        v
 *   wptheme/build/forexbrokertech/       the finished theme
 *   wptheme/forexbrokertech-theme.zip    the same, ready to upload in WordPress
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const HTML = path.join(ROOT, "html");
const CODE = path.join(ROOT, "wptheme", "theme");
const SLUG = "forexbrokertech";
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
// Photos stay on the live website: the theme loads them from FXB_MEDIA (functions.php)
["js", "photos"].forEach((folder) => fs.rmSync(path.join(OUT, "assets", folder), { recursive: true, force: true }));

/* ---------- 2 Pages and sections ---------- */

/** One section of the site as one block. */
const block = ({ name, html }) => {
  const attributes = JSON.stringify({ metadata: { name } })
    .replace(/--/g, "\\u002d\\u002d").replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  return `<!-- wp:fxb/section ${attributes} -->\n${html}\n<!-- /wp:fxb/section -->`;
};

/** {{> drawings/x.svg}} is a drawing of its own file. */
const parts = (html) => html.replace(/{{> ([\w./-]+)}}/g, (_, file) => parts(read(HTML, "parts", file).trim()));

function readPage(file) {
  const [, settings, body] = need(read(HTML, "pages", file).match(/^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/), `settings in ${file}`);
  const page = { key: file.replace(".html", "").split(path.sep).join("/") };
  settings.split("\n").forEach((line) => { const at = line.indexOf(":"); page[line.slice(0, at).trim()] = line.slice(at + 1).trim(); });
  const found = body.split(/^<!-- ===== (.*?) ===== -->$/m).slice(1);
  page.sections = [];
  for (let i = 0; i < found.length; i += 2) {
    const [, name, design] = found[i].match(/^(.*?)(?:\s*\(([^)]*)\))?$/);
    // The main drawing of a banner is the last and largest one
    const drawing = (found[i + 1].match(/scale\(1\.3\)[\s\S]*?class="m">\s*{{> drawings\/([\w-]+)/) || [])[1];
    const html = parts(found[i + 1])
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace("{{sitemap}}", '<div data-fxb-sitemap></div>') // WordPress makes the list itself: inc/sitemap.php
      .replace(/<form id="bf-(\w+)"[\s\S]*?<\/form>/, '<div data-fxb-form="$1"></div>')
      .replace(/\n\s*\n+/g, "\n").trim();
    if ((html.match(/<section\b/g) || []).length !== (design === "form" ? 2 : 1) || !html.startsWith("<section") || !html.endsWith("</section>")) throw new Error(`${file}: "${name}" is not one section`);
    page.sections.push({ name: name.split(":")[0].trim(), title: name, design, html, drawing });
  }
  return page;
}

const all = fs.readdirSync(path.join(HTML, "pages"), { recursive: true }).filter((file) => file.endsWith(".html")).map(readPage);
const articles = all.filter((page) => page.type === "article"), pages = all.filter((page) => page.type !== "article");
const blogPage = need(pages.find((page) => page.key === "blog"), "the blog page");
const inList = [...need(blogPage.sections.find((section) => section.design === "article cards"), "the list of articles").html.matchAll(/<a href="([^"]*)"/g)].map(([, url]) => url);
blogPage.sections = blogPage.sections.filter((section) => section.design !== "article cards"); // WordPress makes the list of articles itself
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

/* Articles: ordinary WordPress blocks, in the order of the list on the blog page. inc/setup.php puts them in WordPress */
const GUIDES = "Forex Broker Guides", TECH = "Technology Breakdowns"; // the groups named on the blog page
const SORTED = {
  "what-is-forex-brokerage-technology-key-components-explained": [TECH, "Trading platforms, Forex CRM, Liquidity"], "best-forex-brokerage-technology-providers-in-2026-what-to-compare": [GUIDES, "Providers, Comparison"],
  "mt4-vs-mt5-vs-ctrader-choosing-the-right-trading-platform": [TECH, "MT4, MT5, Trading platforms"], "forex-crm-features-that-improve-client-retention": [TECH, "Forex CRM, Client retention"],
  "back-office-automation-for-forex-brokers": [TECH, "Back office, Automation"], "risk-management-systems-every-broker-needs": [TECH, "Risk management"],
  "traders-room-design-what-traders-expect-from-your-portal": [TECH, "Trader's room, Forex CRM"], "white-label-vs-grey-label-the-technology-differences": [TECH, "White label, Grey label"],
  "mobile-trading-apps-for-brokers-build-or-buy": [TECH, "Mobile apps, Trading platforms"], "cloud-vs-on-premise-servers-for-forex-brokerages": [TECH, "Servers, Hosting"],
  "custom-plugins-and-api-tools-for-mt5-brokers": [TECH, "MT5, Plugins, API"], "how-much-does-forex-brokerage-technology-cost-pricing-models-explained": [GUIDES, "Costs, Pricing"],
  "launching-a-brokerage-fast-the-technology-checklist": [GUIDES, "Launch planning, Checklist"], "scalability-preparing-your-platform-for-10-000-traders": [GUIDES, "Scaling, Servers"],
  "choosing-a-technology-partner-for-your-forex-business": [GUIDES, "Providers, Launch planning"],
};
const photos = {};
/** Notes a photo with its sizes and gives its name. */
const photo = (html) => {
  const [, name] = need(html.match(/<img src="\/assets\/photos\/([\w-]+?)-\d+\.webp"/), "a photo");
  const [, width, height, alt] = need(html.match(/width="(\d+)" height="(\d+)" alt="([^"]*)"/), `sizes of ${name}`);
  const widths = [...html.match(/srcset="([^"]*)"/)[1].matchAll(/ (\d+)w/g)].map(([, w]) => +w).sort((a, b) => b - a);
  photos[name] = { alt: alt.replace(/&#39;/g, "'").replace(/&amp;/g, "&") || (photos[name] || {}).alt || "", sizes: widths.map((w) => [w, Math.round(w * height / width)]) };
  return name;
};
const wp = (name, html, settings) => `<!-- wp:${name}${settings ? ` ${JSON.stringify(settings)}` : ""} -->\n${html}\n<!-- /wp:${name} -->`;
/** The HTML of an article -> blocks. Stops when it meets something it does not know. */
function articleBlocks(html, key) {
  const clean = (inner) => inner.replace(/<strong[^>]*>/g, "<strong>").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<a ([^>]*)>/g, (_, a) => `<a href="${a.match(/href="([^"]*)"/)[1]}">`).trim();
  const out = [];
  let rest = html.trim();
  const take = (pattern, make) => { const m = rest.match(pattern); if (!m) return false; rest = rest.slice(m[0].length).trim(); const made = make(m); if (made) out.push(made); return true; };
  while (rest) {
    if (take(/^<p[^>]*>([\s\S]*?)<\/p>/, (m) => wp("paragraph", `<p>${clean(m[1])}</p>`))) continue;
    if (take(/^<h2 id="([^"]*)"[^>]*>([\s\S]*?)<\/h2>/, (m) => wp("heading", `<h2 class="wp-block-heading" id="${m[1]}">${clean(m[2])}</h2>`))) continue;
    if (take(/^<h3[^>]*>([\s\S]*?)<\/h3>/, (m) => wp("heading", `<h3 class="wp-block-heading">${clean(m[1])}</h3>`, { level: 3 }))) continue;
    if (take(/^<div class="frame[^>]*>\s*(<img [^>]*>)\s*<\/div>/, (m) => { const name = photo(m[1]); return wp("image", `<figure class="wp-block-image size-full"><img src="{{url:${name}@${photos[name].sizes[0][0]}}}" alt="${photos[name].alt}" class="wp-image-{{id:${name}}}"/></figure>`, { id: `{{id:${name}}}`, sizeSlug: "full", linkDestination: "none" }).replace(/"(\{\{id:[^"]*)"/, "$1"); })) continue;
    // Questions at the end: each one folds open
    if (take(/^<div class="grid">((?:\s*<div class="border-[^"]*">[\s\S]*?<\/div>)+)\s*<\/div>/, (m) => [...m[1].matchAll(/<div class="border-[^"]*">\s*<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/div>/g)].map(([, question, answer]) => wp("details", `<details class="wp-block-details"><summary>${clean(question)}</summary>${wp("paragraph", `<p>${clean(answer)}</p>`)}</details>`)).join("\n\n"))) continue;
    throw new Error(`${key}: no block for ${rest.slice(0, 120)}`);
  }
  return out.join("\n\n");
}
articles.sort((a, b) => inList.indexOf(a.url) - inList.indexOf(b.url));
articles.forEach((page, i) => {
  const slug = page.url.split("/")[2], [category, tags] = need(SORTED[slug], `a category for ${slug}`);
  const [banner, body] = page.sections;
  const text2 = need(body.html.match(/<div class="text-lg[^>]*>([\s\S]*)<\/div>\s*<\/div>\s*<\/div>\s*<\/section>$/), `the text of ${slug}`)[1];
  const intro = need(banner.html.match(/<\/h1>\s*<p[^>]*>([\s\S]*?)<\/p>/), `the intro of ${slug}`)[1];
  write(`demo/${String(i + 1).padStart(2, "0")}-${slug}.html`, `<!--\ntitle: ${text(page.menu)}\nslug: ${slug}\ncategory: ${category}\ntags: ${tags}\nphoto: ${photo(banner.html)}\nexcerpt: ${text(intro)}\ndescription: ${text(page.description)}\nseo: ${text(page.title)}\n-->\n${articleBlocks(text2, slug)}\n`);
});
write("content/photos.json", JSON.stringify(photos));

write("content/sitemap.json", JSON.stringify(need(pages.find((page) => page.key === "sitemap"), "the sitemap page").groups.split(" | "))); // categories in their order

// The library: one example of every design. Name in the comments of the pages -> [group, name in the library]
const designs = {
  "page banner": ["fxb-top", "Banner, short"], "banner slider": ["fxb-top", "Home banner with slides"],
  "Statement": ["fxb-text", "Statement"], "statement": ["fxb-text", "Statement"], "Photo and statement": ["fxb-text", "Statement beside a photo"], "photo beside text": ["fxb-text", "Photo beside text"], "heading beside rows": ["fxb-text", "Heading beside rows"],
  "long text with contents list": ["fxb-text", "Long text with a contents list"], "questions and answers": ["fxb-text", "Questions and answers"],
  "two cards": ["fxb-cards", "Two cards"], "related pages": ["fxb-cards", "Links to related pages"], "photo cards": ["fxb-cards", "Photo cards"], "feature cards with drawings": ["fxb-cards", "Cards with drawings"], "photo cards on a wide photo": ["fxb-cards", "Photo cards on a wide photo"],
  "packages": ["fxb-cards", "Packages"], "all pages": ["fxb-cards", "List of all pages"], "checklist panel": ["fxb-cards", "Checklist on blue"],
  "steps on a wire": ["fxb-data", "Steps on a wire"], "two-day timeline": ["fxb-data", "Timeline with a player"], "comparison columns": ["fxb-data", "Columns to compare"], "model finder": ["fxb-data", "Model finder"], "equipment rack": ["fxb-data", "Equipment rack with a switch"], "order path demo": ["fxb-data", "Path of an order"],
  "closing band": ["fxb-action", "Closing band"], "steps and button": ["fxb-action", "Steps and a button"], "form": ["fxb-action", "Form"],
};
// Banners differ in their drawing
const drawings = { terminal: "trading platform", crm: "client portal", coins: "coins", server: "server", liq: "liquidity", risk: "risk", id: "identity check", web: "web trader", bank: "bank", stack: "layers", steps: "steps", chat: "chat", doc: "documents", mini: "phone" };
const library = [];
const first = ["forex-crm", "forex-white-label", "about-us"].map((key) => need(pages.find((page) => page.key === key), key));
[...first, ...pages.filter((page) => page !== front && !first.includes(page) && !["sitemap", "404"].includes(page.key)), front, ...pages.filter((page) => ["sitemap", "404"].includes(page.key))].forEach((page) => page.sections.forEach((section) => {
  const [group, name] = need(designs[section.design || section.title], `a library name for "${section.design || section.title}" in ${page.key}`);
  if (section.drawing && !drawings[section.drawing]) return;
  const title = section.drawing ? `Banner with drawing: ${drawings[section.drawing]}` : name;
  if (!library.some((other) => other.title === title)) library.push({ slug: slugOf(title), title, group, html: section.html });
}));
const order = ["fxb-top", "fxb-text", "fxb-cards", "fxb-data", "fxb-action"];
library.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));

// Ready pages: the client starts from one of these and changes the words
const layout = (key, title, about) => ({ slug: slugOf(title), title, about, content: need(pages.find((page) => page.key === key), key).sections.map(block).join("\n\n") });
const pick = (...titles) => titles.map((title) => { const s = need(library.find((item) => item.title === title), title); return block({ name: s.title, html: s.html }); }).join("\n\n");
const layouts = [
  { slug: "short-page", title: "Short page", about: "Banner, a photo with text and a next step", content: pick("Banner, short", "Photo beside text", "Closing band") },
  { slug: "info-page", title: "Information page", about: "Banner, text, steps, cards and questions", content: pick("Banner with drawing: layers", "Photo beside text", "Steps on a wire", "Heading beside rows", "Two cards", "Closing band") },
  layout("forex-crm/kyc", "Service page", "A full page about one service"),
  layout("forex-crm", "Overview page", "A group of services, with links to their pages"),
  layout("forex-broker-turnkey/packages", "Packages page", "What is in each package"),
  layout("about-us", "About page", "Who you are and how you work"),
  layout("contact", "Contact page", "Banner and the contact form"),
  layout("privacy-policy", "Legal page", "Plain text with a contents list"),
];
write("content/library.json", JSON.stringify({ sections: library, layouts }));

/* Text sizes of headings: "Heading size" in the Site Panel makes them larger or smaller */
const theme = read(HTML, "parts", "theme.css");
const headings = {};
pages.forEach((page) => page.sections.forEach(({ html }) => [...html.matchAll(/<h[1-4][^>]*class="([^"]*)"/g)].forEach(([, classes]) => classes.split(" ").forEach((name) => {
  const [, token] = name.match(/^text-(\[(?!color)[\d.]+rem\]|\[clamp\(.*\)\]|h[1-3](?:-\w+)?|xl|2xl|lg)$/) || [];
  if (token) headings[name] = token[0] === "[" ? token.slice(1, -1).replace(/_/g, " ") : need(theme.match(new RegExp(`--text-${token}: ([^;]+);`)), `size ${token}`)[1];
}))));
write("content/headings.json", JSON.stringify(headings));

/* ---------- 3 Header, footer and closing band: what the Site Panel starts with ---------- */
const header = read(HTML, "parts", "header.html");
const footer = read(HTML, "parts", "footer.html");
const bandHtml = need(need(blogPage.sections.find((section) => section.design === "closing band"), "the closing band of the blog page").html, "the band");
write("content/band.svg", need(bandHtml.match(/<svg class="drawing[\s\S]*<\/svg>/), "the drawing of the closing band")[0].replace(/>\s+</g, "><"));
const find = (source, pattern, what) => need(source.match(pattern), what || pattern)[1];
const label = (html) => ({ label: text(html) });
const linksIn = (source) => [...source.matchAll(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, url, inner]) => ({ ...label(inner), url, ...(/icons\.svg#/.test(inner) ? { icon: find(inner, /icons\.svg#([\w-]+)/) } : {}), hide: [] }));

const menu = header.split("<div data-menu-group").slice(1).map((part) => {
  const [services, line = ""] = part.split("<div data-extra");
  const extra = line && { text: text(find(line, /<span [^>]*>([\s\S]*?)<\/span>/)), icon: find(line, /icons\.svg#([\w-]+)/) };
  const links = line ? linksIn(line.slice(0, line.indexOf("</div>"))) : [];
  const plain = links.length > 1 ? links[0] : null, button = links.at(-1);
  return {
    ...label(find(part, /<span class="font-sans[^>]*>(.*?)<\/span>/)), url: "", icon: find(part, /icons\.svg#([\w-]+)/),
    side: /group\/days/.test(part) ? "card" : /From the blog/.test(part) ? "blog" : "",
    services: services.split('<div class="menu-column').slice(1).map((service) => ({
      ...label(find(service, /<b [^>]*>(.*?)<\/b>/)), url: find(service, /<a href="([^"]*)" class="group\/service/), icon: find(service, /icons\.svg#([\w-]+)/), text: text(find(service, /<small [^>]*>(.*?)<\/small>/)),
      links: /<ul/.test(service) ? linksIn(service.slice(service.indexOf("<ul"), service.indexOf("</ul>"))) : [], hide: [],
    })),
    foot: { show: Boolean(line), text: extra ? extra.text : "", icon: extra ? extra.icon : "", link: plain ? plain.label : "", link_url: plain ? plain.url : "/", label: button ? button.label : "", url: button ? button.url : "/" },
    hide: [],
  };
});
const card = header.slice(header.indexOf("group/days") - 120, header.indexOf("See the process") + 400);
const phone = linksIn(header.slice(header.indexOf('<div class="hidden max-xl:grid'), header.indexOf("</nav>")));
const defaults = {
  chat: { whatsapp: "+" + find(header, /wa\.me\/(\d+)/), telegram: find(header, /t\.me\/(\w+)/) },
  header: {
    menu,
    card: {
      url: find(card, /<a href="([^"]*)"/), title: text(find(card, /<b [^>]*>(.*?)<\/b>/)), text: text(find(card, /<small [^>]*>(.*?)<\/small>/)), link: text(find(card, /<em [^>]*>(.*?)<svg/)),
      steps: [...card.matchAll(/icons\.svg#([\w-]+)"\/><\/svg>\s*<\/i>([^<]+)<small [^>]*>(.*?)<\/small>/g)].map(([, icon, name, about]) => ({ icon, ...label(name), text: text(about) })),
    },
    news: "From the blog",
    button: phone[0], second: phone[1],
  },
  footer: {
    blurb: text(find(footer, /<p class="mt-\[1\.1rem\][^>]*>(.*?)<\/p>/)),
    copyright: text(find(footer, /<span>(©.*?)<\/span>/)).replace(/\b20\d\d\b/, "{year}"),
    groups: footer.split("<nav").slice(1, -1).map((part) => ({ ...label(find(part, /<b [^>]*>(.*?)<\/b>/)), links: linksIn(part), hide: [] })),
    links: linksIn(footer.slice(footer.indexOf('aria-label="Legal"'))),
  },
  band: {
    title: text(find(bandHtml, /<h2[^>]*>(.*?)<\/h2>/)), text: text(find(bandHtml, /<\/h2>\s*<p[^>]*>(.*?)<\/p>/)), drawing: true,
    buttons: [...bandHtml.matchAll(/<a href="([^"]*)" class="btn ([^"]*)">[\s\S]*?icons\.svg#([\w-]+)"\/><\/svg>(.*?)<\/a>/g)].map(([, url, style, icon, name]) => ({ ...label(name), url, icon, style: /bg-white(\s|$)/.test(style) ? "white" : "outline" })),
  },
};
if (menu.length !== 5 || menu.some((group) => !group.services.length) || menu[0].services.some((service) => !service.links.length) || defaults.header.card.steps.length !== 2 || phone.length !== 2 || defaults.footer.groups.length !== 3 || defaults.footer.groups.some((group) => !group.links.length) || !defaults.footer.links.length || defaults.band.buttons.length !== 2) throw new Error("The menu, footer or closing band changed: update build-wptheme.js");
write("content/defaults.json", JSON.stringify(defaults));
write("content/icons.json", JSON.stringify([...read(HTML, "assets", "icons.svg").matchAll(/<symbol id="([\w-]+)"/g)].map(([, id]) => id).filter((id) => !/^(whatsapp|telegram)$/.test(id))));

/* ---------- 4 Scripts: the ones of the website, with the forms sent to this WordPress ---------- */
const small = (code) => code.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, "").replace(/^\s*\/\/.*$/gm, "").replace(/^\s+/gm, "").replace(/\n+/g, "\n");
const change = (file, swaps) => swaps.reduce((code, [from, to]) => { if (!code.includes(from)) throw new Error(`${file} changed, update build-wptheme.js: ${from.slice(0, 60)}`); return code.split(from).join(to); }, read(HTML, "assets", "js", file));
const script = change("site.js", [
  ['matchMedia("(prefers-reduced-motion: reduce)").matches;', 'matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-calm");'],
  // Measure all headings first, then change them: one layout instead of one per heading
  ['all("main section h2").forEach((heading) => {', 'all("main section h2").filter((h) => h.getBoundingClientRect().top >= innerHeight * 0.95).forEach((heading) => {'],
  ['    if (heading.getBoundingClientRect().top < innerHeight * 0.95) return;\n', ''],
  ['  setPaused(calm);\n', '  setPaused(calm || slider.hasAttribute("data-hold"));\n'], // Site Panel > Speed
  // Words the script writes itself can be changed in the editor
  ['? "Tap what you need and the matching models light up."', '? finder.dataset.start ?? "Tap what you need and the matching models light up."'],
  [': "No single model lists all of these. Ask us about a custom setup."', ': finder.dataset.none ?? "No single model lists all of these. Ask us about a custom setup."'],
  ['!state ? "Powered off. Switch on"', '!state ? button.dataset.off ?? "Powered off. Switch on"'],
  [': "All systems online"', ': button.dataset.on ?? "All systems online"'],
  ['`Hour ${Math.round(hour)}${now ? `: ${now}` : t >= 1 ? ": ready" : ""}`', '`${days.dataset.hour ?? "Hour"} ${Math.round(hour)}${now ? `: ${now}` : t >= 1 ? `: ${days.dataset.ready ?? "ready"}` : ""}`'],
  ['if (wanted.get("region") && !form.message.value)', 'if (wanted.get("region") && form.message && !form.message.value)'],
  ['    if (!form.dataset.key) return say("bad", "Online sending is not switched on yet. Please try again later.");\n', ''],
  ['{ access_key: form.dataset.key, subject: form.dataset.subject, from_name: form.dataset.from, page: location.pathname }', '{ form: form.dataset.form, page: location.pathname, wait: Math.round(performance.now()) }'],
  ['data[field.name] = field.value.trim(); });', 'data[field.name] = field.value.trim(); else if (field.checked) data[field.name] = "Yes"; });'],
  ['fetch("https://api.web3forms.com/submit"', 'fetch(form.action'],
  ['!(await response.json()).success', '!(await response.json()).sent'],
  ['"Thank you. Your message has been sent and we will reply soon."', 'form.dataset.ok'],
  ['"Sorry, the message could not be sent. Please try again in a few minutes."', 'form.dataset.bad'],
]);

// Every part is a file of its own: the numbered blocks of site.js, or a file in theme/scripts/. loader.js explains the settings.
const PARTS = {
  effects: { from: [5], attrs: ["data-header"], moving: true },
  scenes: { from: [6], attrs: ["data-scene", "data-reveal", "data-replay"] },
  slider: { from: [7], attrs: ["data-slides"] },
  statement: { from: [8], attrs: ["data-read"], near: true, moving: true },
  finder: { from: [9], attrs: ["data-find", "data-has"], near: true },
  rack: { from: [10], attrs: ["data-rack"], near: true },
  plan: { from: [11], attrs: ["data-run"], near: true },
  contents: { from: [12], attrs: ["data-contents"] },
  order: { from: [13], attrs: ["data-order"], near: true },
  forms: { from: [14], attrs: ["data-form"], near: true },
  article: { from: ["article"], attrs: ["data-copy"] },
  guard: { from: ["guard"], attrs: ["data-guard"] },
  social: { from: ["social"], attrs: ["data-social"] },
};
const CORE = [1, 2, 3, 4]; // helpers, menu, scroll loop, icons and headings: on every page
// The version of the theme stays 1. This mark changes when something in it changes, so browsers take the new files
const VERSION = (() => {
  const hash = require("crypto").createHash("sha1"), add = (dir) => fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach((entry) => (entry.isDirectory() ? add(path.join(dir, entry.name)) : hash.update(fs.readFileSync(path.join(dir, entry.name)))));
  [CODE, path.join(OUT, "content")].forEach(add);
  [__filename, ...[path.join(HTML, "assets", "js", "site.js"), path.join(HTML, "parts", "theme.css")]].forEach((file) => hash.update(fs.readFileSync(file)));
  return hash.digest("hex").slice(0, 8);
})();
write("content/build.txt", VERSION);
// Words that Site Panel > Words can change: in the scripts they go through word()
const SPOKEN = JSON.parse(read(CODE, "content", "words.json")).flatMap(({ scripts }) => scripts), MIXED = [["rack", "`${i + 1} of ${units.length} online`", "`${i + 1} ${word(\"of\")} ${units.length} ${word(\"online\")}`"], ["forms", "`Where I want to operate: $", "`${word(\"Where I want to operate\")}: $"]];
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
