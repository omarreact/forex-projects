#!/usr/bin/env node
/**
 * Check a built static site.
 * Usage: node scripts/check-build.js <site-slug>
 */
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");

const ROOT = path.resolve(__dirname, "..");
const { getSiteDir } = require("./site-paths");
const BRANDS = ["kovra", "sinora", "introx", "fundoro"];
const DEMO_WORDS = ["agent", "logistics"];

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function walkMarkdown(dir) {
  return walk(dir).filter((f) => f.endsWith(".md"));
}

function decode(text) {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function words(text) {
  return decode(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>|]/g, " ")
    .replace(/---+/g, " ")
    .toLowerCase()
    .match(/[a-z0-9]+(?:'[a-z0-9]+)?/g) || [];
}

function urlToFile(buildDir, pageUrl) {
  const u = new URL(pageUrl);
  let pathname = u.pathname || "/";
  if (!pathname.endsWith("/")) pathname += "/";
  if (pathname === "/") return path.join(buildDir, "index.html");
  return path.join(buildDir, pathname.slice(1), "index.html");
}

function resolveRef(buildDir, fromFile, ref) {
  if (!ref || ref.startsWith("data:") || ref.startsWith("mailto:") || ref.startsWith("tel:") || ref.startsWith("javascript:")) return null;
  if (/^https?:\/\//i.test(ref) || ref.startsWith("//")) return { external: true, ref };
  const clean = ref.split("#")[0].split("?")[0];
  if (!clean) return null;
  let target;
  if (clean.startsWith("/")) target = path.join(buildDir, clean.slice(1));
  else target = path.resolve(path.dirname(fromFile), clean);
  if (clean.endsWith("/")) target = path.join(target, "index.html");
  else if (!path.extname(target) && fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, "index.html");
  } else if (!path.extname(target) && !fs.existsSync(target) && fs.existsSync(target + "/index.html")) {
    target = path.join(target, "index.html");
  }
  return { external: false, target, ref };
}

function collectRefs(file, text) {
  const refs = [];
  const attr = /(?:href|src)=["']([^"']+)["']/gi;
  let m;
  while ((m = attr.exec(text))) refs.push(m[1]);
  if (file.endsWith(".css")) {
    const urls = /url\((['"]?)([^'")]+)\1\)/gi;
    while ((m = urls.exec(text))) refs.push(m[2]);
  }
  return refs;
}

function main() {
  const site = process.argv[2];
  if (!site) {
    console.error("Usage: node scripts/check-build.js <site-slug>");
    process.exit(1);
  }
  const siteDir = getSiteDir(site);
  const buildDir = path.join(siteDir, "html", "site");
  const mdFiles = walkMarkdown(path.join(siteDir, "content", "pages"));
  const pages = mdFiles.map((file) => {
    const parsed = matter(fs.readFileSync(file, "utf8"));
    return { file, data: parsed.data, body: parsed.content, url: parsed.data.url };
  });

  let failures = 0;
  // 404 and the sample blog post (a design template, marked data-template-page) are not content pages.
  const htmlFiles = walk(buildDir).filter((f) => f.endsWith(".html") && path.basename(f) !== "404.html" && !/data-template-page/.test(fs.readFileSync(f, "utf8").slice(0, 4000)));
  let produced = 0;
  const missing = [];
  for (const page of pages) {
    const out = urlToFile(buildDir, page.url);
    if (fs.existsSync(out)) produced++;
    else missing.push(page.url);
  }
  console.log(`Pages: ${produced} of ${pages.length} content pages produced an HTML file`);
  console.log(`HTML files in build: ${htmlFiles.length}`);
  if (produced !== pages.length || htmlFiles.length !== pages.length) {
    failures++;
    if (missing.length) console.log("Missing:", missing.join(", "));
  }

  const broken = [];
  const files = walk(buildDir);
  for (const file of files) {
    if (!/\.(html|css)$/i.test(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const ref of collectRefs(file, text)) {
      const resolved = resolveRef(buildDir, file, ref);
      if (!resolved || resolved.external) continue;
      if (!fs.existsSync(resolved.target)) {
        broken.push(`${path.relative(buildDir, file)} -> ${ref}`);
      }
    }
  }
  console.log(`Broken internal links or assets: ${broken.length}`);
  for (const item of broken.slice(0, 40)) console.log("  " + item);
  if (broken.length) failures++;

  const brandHits = [];
  const demoHits = [];
  for (const file of files) {
    if (!/\.(html|css|js|xml|txt|svg)$/i.test(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    const lower = text.toLowerCase();
    for (const brand of BRANDS) {
      if (lower.includes(brand)) brandHits.push(`${path.relative(buildDir, file)}: ${brand}`);
    }
    if (file.endsWith(".html")) {
      const visible = decode(text.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "));
      const page = pages.find((p) => urlToFile(buildDir, p.url) === file);
      const source = ((page && page.body) || "").toLowerCase();
      for (const word of DEMO_WORDS) {
        const re = new RegExp(`\\b${word}\\b`, "i");
        if (re.test(visible) && !re.test(source)) {
          demoHits.push(`${path.relative(buildDir, file)}: ${word}`);
        }
      }
    } else if (/\.(css|js)$/i.test(file)) {
      for (const word of DEMO_WORDS) {
        const re = new RegExp(word, "i");
        if (re.test(text)) demoHits.push(`${path.relative(buildDir, file)}: ${word} (non-HTML)`);
      }
    }
  }
  console.log(`Template brand hits: ${brandHits.length}`);
  for (const item of brandHits.slice(0, 20)) console.log("  " + item);
  console.log(`Demo phrase hits: ${demoHits.length}`);
  for (const item of demoHits.slice(0, 30)) console.log("  " + item);
  if (brandHits.length) failures++;
  // CSS class tokens such as .agent-item are template selectors, not page copy.
  const copyDemoHits = demoHits.filter((h) => !h.includes("(non-HTML)"));
  if (copyDemoHits.length) failures++;

  const diffs = [];
  for (const page of pages) {
    const out = urlToFile(buildDir, page.url);
    if (!fs.existsSync(out)) continue;
    const html = fs.readFileSync(out, "utf8");
    // Hero buttons are links to other pages, not page copy.
    const main = (html.match(/<main[\s\S]*?<\/main>/i) || [""])[0].replace(/<div class="hero-actions">[\s\S]*?<\/div><\/section>/i, "</section>")
      // Badges and button labels are marked as decoration by the layouts; they are not page copy.
      .replace(/<!--d-->[\s\S]*?<!--\/d-->/g, " ");
    const visibleWords = words(main);
    // "Q1:" is a list label in the copy; the FAQ component does not print it. forexbrokertechnology.com
    // prints no list numbers at all: its lists have icons, and steps get theirs from the layout.
    const sourceWords = words((site === "forexbrokertechnology-com" ? page.body.replace(/^1\.\s.* 2\.\s.*$/gm, (l) => l.replace(/(^|\s)\d+\.\s+/g, " ")).replace(/^(#+\s+|\*\*)Q?\d+[.:)]\s*/gm, "$1").replace(/^\d+\.\s+/gm, "").replace(/(FAQs\s*\*\*)1\./g, "$1") : page.body).replace(/^(\*\*)Q\d+:/gm, "$1").replace(/\]\([^)\s]*\)/g, "]"));
    const base = Math.max(sourceWords.length, 1);
    const delta = Math.abs(visibleWords.length - sourceWords.length) / base;
    if (delta > 0.01) {
      diffs.push(`${page.url} source=${sourceWords.length} visible=${visibleWords.length} delta=${(delta * 100).toFixed(2)}%`);
    }
  }
  console.log(`Pages differing by more than 1% in word count: ${diffs.length}`);
  for (const item of diffs) console.log("  " + item);
  if (diffs.length) failures++;

  const titles = new Map();
  const empty = [];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const m = html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = m ? m[1].trim() : "";
    if (!title) empty.push(path.relative(buildDir, file));
    if (!titles.has(title)) titles.set(title, []);
    titles.get(title).push(path.relative(buildDir, file));
  }
  const dupes = [...titles.entries()].filter(([title, list]) => title && list.length > 1);
  console.log(`Empty titles: ${empty.length}`);
  console.log(`Duplicate titles: ${dupes.length}`);
  for (const [title, list] of dupes) console.log(`  "${title}" -> ${list.join(", ")}`);
  if (empty.length || dupes.length) failures++;

  if (failures) {
    console.log(`CHECK FAILED (${failures} problem groups)`);
    process.exit(1);
  }
  console.log("CHECK PASSED");
}

main();
