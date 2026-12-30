/**
 * Builds the website: npm run build
 *
 *   html/layout.html   the frame of every page (<head>, header, footer)
 *   html/parts/        header, footer, drawings and the design system
 *   html/pages/        one file per page: a few settings, then the sections
 *   html/assets/       photos, icons, fonts, script
 *        |
 *        v
 *   html/site/         the finished website, ready to publish
 */
const fs = require("fs");
const path = require("path");

const HTML = path.join(__dirname, "..", "html");
const SITE = path.join(HTML, "site");
const DOMAIN = "https://www.greylabelforex.org";
const BRAND = "Grey Label Forex";

const read = (...file) => fs.readFileSync(path.join(HTML, ...file), "utf8").replace(/\r\n/g, "\n");
const write = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(SITE, file)), { recursive: true });
  fs.writeFileSync(path.join(SITE, file), text);
};

/** Splits a page file into its settings (the comment at the top) and its sections. */
function readPage(name) {
  const [, settings, content] = read("pages", name).match(/^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/);
  const page = { name, content: content.trim() };
  settings.split("\n").forEach((line) => {
    const at = line.indexOf(":");
    page[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  });
  return page;
}

const data = (value) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...value })}</script>`;
const plain = (text) => text.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');

/** Blog articles tell search engines who wrote them. */
function article(page) {
  if (page.type !== "article") return "";
  const author = { "@type": "Organization", name: BRAND, url: DOMAIN + "/" };
  return data({ "@type": "BlogPosting", headline: plain(page.menu), description: plain(page.description), mainEntityOfPage: DOMAIN + page.url, author, publisher: author });
}

/** The path "Home > Parent > Page" for search engines. */
function breadcrumbs(page) {
  if (page.url === "/" || page.hidden) return "";
  const trail = [["Home", "/"]];
  if (page.parent) trail.push(page.parent.split(" > "));
  trail.push([page.menu, page.url]);
  return data({ "@type": "BreadcrumbList", itemListElement: trail.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name: plain(name), item: DOMAIN + url })) });
}

/**
 * The page "Sitemap": every page under its category, made new on each build.
 * "group: Name" in the settings of a page is its category. Without it, a page goes with the page above it.
 */
function sitemap(pages) {
  const parts = Object.fromEntries(["group", "link"].map((name) => [name, read("parts", `sitemap-${name}.html`).trim()]));
  const fill = (html, values) => html.replace(/{{(\w+)}}/g, (_, name) => values[name]);
  const above = (page) => pages.find((other) => other.url !== "/" && other.url === page.url.replace(/[^/]+\/$/, ""));
  const groupOf = (page) => page.group || (above(page) ? groupOf(above(page)) : "More Pages");
  const depth = (page) => page.url.split("/").length;
  const listed = pages.filter((page) => !page.hidden && page.type !== "article" && page.name !== "sitemap.html").sort((a, b) => depth(a) - depth(b) || a.menu.localeCompare(b.menu));
  const order = pages.find((page) => page.name === "sitemap.html").groups.split(" | ");
  return [...new Set([...order, ...listed.map(groupOf)])]
    .map((group) => ({ group, links: listed.filter((page) => groupOf(page) === group).map((page) => fill(parts.link, page)).join("\n    ") }))
    .filter(({ links }) => links)
    .map((values) => fill(parts.group, values)).join("\n");
}

/** Fills the layout: {{> file}} is a part, {{name}} is a value. */
function render(page) {
  const values = {
    ...page,
    address: DOMAIN + page.url,
    robots: page.hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${DOMAIN + page.url}">`,
    breadcrumbs: breadcrumbs(page),
    article: article(page),
    type: page.type || "website",
    WEB3FORMS_KEY: process.env.WEB3FORMS_KEY || "",
  };
  const parts = (html) => html.replace(/{{> ([\w./-]+)}}/g, (_, part) => parts(read("parts", part).trim()));
  return parts(read("layout.html").replace("{{content}}", () => page.content)).replace(/{{(\w+)}}/g, (_, name) => values[name] ?? "");
}

fs.rmSync(SITE, { recursive: true, force: true });
fs.cpSync(path.join(HTML, "assets"), path.join(SITE, "assets"), { recursive: true });

const pages = fs.readdirSync(path.join(HTML, "pages"), { recursive: true }).filter((name) => name.endsWith(".html")).sort().map(readPage);
const list = sitemap(pages);
pages.forEach((page) => { page.content = page.content.replace("{{sitemap}}", () => list); });
pages.forEach((page) => write(page.url.endsWith("/") ? page.url + "index.html" : page.url, render(page)));

const listed = pages.filter((page) => !page.hidden).map((page) => `  <url><loc>${DOMAIN + page.url}</loc></url>`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${DOMAIN}/sitemap.xml\n`);

console.log(`Built ${pages.length} pages in html/site/`);
