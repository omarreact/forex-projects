/**
 * Checks the finished website: npm run check  (after npm run build)
 * Links and files, page settings, WebP images, and that no word of the copy in content/pages/ is lost.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = path.join(ROOT, "html", "site");
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : path.join(dir, e.name)));
const read = (file) => fs.readFileSync(file, "utf8");
const problems = [];

const files = walk(SITE);
const pages = files.filter((file) => file.endsWith(".html"));
const allText = files.filter((file) => /\.(html|js|svg)$/.test(file)).map(read).join("\n");

// Every link and file exists
for (const page of pages) {
  const name = path.relative(SITE, page), html = read(page);
  const links = [...html.matchAll(/\s(?:href|src)="(\/[^"#?]*)/g)].map((m) => m[1]);
  const photos = [...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(",").map((part) => part.trim().split(" ")[0]));
  for (const link of new Set([...links, ...photos])) {
    if (!fs.existsSync(path.join(SITE, link.endsWith("/") ? link + "index.html" : link))) problems.push(`${name}: ${link} does not exist`);
  }
  for (const [, icon] of html.matchAll(/icons\.svg#([\w-]+)/g)) {
    if (!allText.includes(`<symbol id="${icon}"`)) problems.push(`${name}: icon "${icon}" is not in icons.svg`);
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${name}: a page needs exactly one <h1>`);
  if (/{{/.test(html)) problems.push(`${name}: a {{value}} is not filled in`);
}

// Titles and descriptions
const titles = pages.map((page) => (read(page).match(/<title>(.*?)<\/title>/) || [])[1]);
titles.forEach((title, i) => { if (!title || titles.indexOf(title) !== i) problems.push(`${path.relative(SITE, pages[i])}: title is empty or used twice`); });
pages.forEach((page) => { if (!/<meta name="description" content="[^"]{40,}">/.test(read(page))) problems.push(`${path.relative(SITE, page)}: description is missing or short`); });

// Media: WebP only (SVG for drawings), and nothing unused
for (const file of files.filter((f) => f.includes(`${path.sep}assets${path.sep}`))) {
  const name = path.basename(file);
  if (/\.(png|jpe?g|gif|avif|ico)$/i.test(name)) problems.push(`${name}: images must be WebP`);
  if (!allText.includes(name)) problems.push(`${name}: not used on any page`);
}

// The copy: every word of content/pages/ is on its page
const words = (text) => text.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').toLowerCase().match(/[a-z0-9]+(?:['’][a-z]+)?/g) || [];
for (const file of walk(path.join(ROOT, "content", "pages")).filter((f) => f.endsWith(".md"))) {
  const [, settings, copy] = read(file).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const url = new URL(settings.match(/^url:\s*["']?([^"'\s]+)/m)[1]).pathname.replace(/\/?$/, "/");
  const page = path.join(SITE, url, "index.html");
  if (!fs.existsSync(page)) { problems.push(`${url}: page is missing`); continue; }
  if (url === "/sitemap/") continue; // its list is made by build.js, not taken from the copy
  const count = {};
  words(read(page).match(/<main>([\s\S]*)<\/main>/)[1].replace(/<[^>]+>/g, " ")).forEach((word) => { count[word] = (count[word] || 0) + 1; });
  // Bold marks sometimes sit inside a word in the source, sometimes between two words: accept either reading
  const isListNumber = (word) => /^(q|faqs)?\d{1,2}$/.test(word); // "1." and "Q2:" are drawn by the design
  const lostWith = (mark) => {
    const left = { ...count };
    return words(copy.replace(/\]\([^)]*\)/g, "]").replace(/\*\*/g, mark)).filter((word) => !(left[word]-- > 0) && !isListNumber(word));
  };
  const lost = lostWith("").filter((word) => lostWith(" ").includes(word));
  if (lost.length) problems.push(`${url}: copy not found on the page: ${lost.slice(0, 12).join(", ")}`);
}

console.log(`${pages.length} pages, ${files.length} files checked`);
problems.forEach((problem) => console.log("  - " + problem));
console.log(problems.length ? `CHECK FAILED: ${problems.length} problems` : "CHECK PASSED");
process.exitCode = problems.length ? 1 : 0;
