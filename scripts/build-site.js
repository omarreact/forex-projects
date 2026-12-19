#!/usr/bin/env node
/**
 * Build a static site from Markdown copy and a mapped Webflow layout.
 * Usage: node scripts/build-site.js <site-slug>
 */
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const ROOT = path.resolve(__dirname, "..");

const SITES = {
  "greylabelbroker-com": {
    template: path.join(ROOT, "sites", "greylabelbroker-com", "template", "kovra-site"),
    family: "kovra",
    domain: "greylabelbroker.com",
    origin: "https://www.greylabelbroker.com",
  },
  "greylabelforex-org": {
    template: path.join(ROOT, "sites", "greylabelforex-org", "template", "sinora"),
    family: "sinora",
    domain: "greylabelforex.org",
    origin: "https://www.greylabelforex.org",
  },
};

const SKIP_COPY = new Set([
  "EXPORT_REPORT.json",
  "README-OFFLINE.txt",
  "offline-map.js",
  "offline-shim.js",
  "review.js",
]);

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell.replace(/\r$/, ""));
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell.replace(/\r$/, ""));
    rows.push(row);
  }
  const header = rows.shift();
  return rows.map((cols) => {
    const obj = {};
    header.forEach((key, idx) => {
      obj[key] = cols[idx] || "";
    });
    return obj;
  });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP_COPY.has(entry.name) || entry.name === "offline-data") continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

function walkMarkdown(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

function urlToFile(buildDir, pageUrl) {
  const u = new URL(pageUrl);
  let pathname = u.pathname || "/";
  if (!pathname.endsWith("/")) pathname += "/";
  if (pathname === "/") return path.join(buildDir, "index.html");
  return path.join(buildDir, pathname.slice(1), "index.html");
}

function urlToHref(pageUrl) {
  const u = new URL(pageUrl);
  let pathname = u.pathname || "/";
  if (!pathname.endsWith("/")) pathname += "/";
  return pathname;
}

function firstSentence(body) {
  const plain = body
    .replace(/^#.*$/gm, "")
    .replace(/[#*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const match = plain.match(/^(.+?[.!?])(\s|$)/);
  return (match ? match[1] : plain).slice(0, 300);
}

function isTableLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (/^\|.+\|$/.test(trimmed)) return true;
  return trimmed.includes(" | ") && trimmed.split(" | ").length >= 3;
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((c) => c.trim());
}

function isDividerRow(cells) {
  return cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function renderInline(text) {
  return marked.parseInline(text, { async: false });
}

function renderBlocks(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim() === "---") {
      i++;
      continue;
    }
    if (isTableLine(line)) {
      const rows = [];
      while (i < lines.length && isTableLine(lines[i])) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const bodyRows = rows.filter((r) => !isDividerRow(r));
      if (!bodyRows.length) continue;
      const head = bodyRows[0];
      const rest = bodyRows.slice(1);
      html.push('<table class="content-table"><thead><tr>' + head.map((c) => `<th>${renderInline(c)}</th>`).join("") + "</tr></thead><tbody>");
      for (const row of rest) {
        html.push("<tr>" + row.map((c) => `<td>${renderInline(c)}</td>`).join("") + "</tr>");
      }
      html.push("</tbody></table>");
      continue;
    }
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]))) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        i++;
      }
      const tag = ordered ? "ol" : "ul";
      html.push(`<${tag}>` + items.map((item) => `<li>${renderInline(item)}</li>`).join("") + `</${tag}>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !isTableLine(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i]) && !/^###\s+/.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    if (para.length) html.push(`<p>${renderInline(para.join(" "))}</p>`);
  }
  return html.join("\n");
}

function parseBody(body) {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  let h1 = "";
  const intro = [];
  const sections = [];
  let current = null;
  let currentH3 = null;

  function flushH3() {
    if (current && currentH3) {
      current.items.push(currentH3);
      currentH3 = null;
    }
  }

  for (const line of lines) {
    if (!h1 && /^#\s+/.test(line)) {
      h1 = line.replace(/^#\s+/, "").trim();
      continue;
    }
    if (/^##\s+/.test(line)) {
      flushH3();
      if (current) sections.push(current);
      current = { title: line.replace(/^##\s+/, "").trim(), blocks: [], items: [] };
      continue;
    }
    if (/^###\s+/.test(line)) {
      flushH3();
      if (!current) current = { title: "", blocks: [], items: [] };
      currentH3 = { title: line.replace(/^###\s+/, "").trim(), body: "" };
      continue;
    }
    if (currentH3) currentH3.body += line + "\n";
    else if (current) current.blocks.push(line);
    else intro.push(line);
  }
  flushH3();
  if (current) sections.push(current);
  return { h1, intro: intro.join("\n"), sections };
}

function sectionHtml(section, family, asFaq) {
  const cardClass = family === "kovra" ? "platform-card" : "features-card";
  const titleClass = family === "kovra" ? "card-title" : "feature-title";
  const textClass = family === "kovra" ? "card-subtext" : "feature-description";
  let inner = "";
  if (section.title) inner += `<h2 class="section-heading">${esc(section.title)}</h2>\n`;
  inner += renderBlocks(section.blocks.join("\n"));
  if (section.items.length) {
    if (asFaq) {
      inner += faqList(section.items, family);
    } else {
      inner += `<div class="grid-3 content-cards">`;
      for (const item of section.items) {
        inner += `<div class="${cardClass}"><h3 class="${titleClass}">${esc(item.title)}</h3><div class="${textClass}">${renderBlocks(item.body)}</div></div>`;
      }
      inner += `</div>`;
    }
  }
  return inner;
}

function faqList(items, family) {
  if (family === "kovra") {
    return (
      `<div class="faq-list">` +
      items
        .map((item, idx) => {
          const first = idx === 0;
          const itemClass = first ? "faq-item-first" : "faq-item";
          const toggle = first ? "faq-toggle-open" : "faq-toggle";
          const bar = first ? "faq-bar-open" : "faq-bar";
          const vert = first ? "faq-bar-vertical-open" : "faq-bar-vertical";
          const answer = first ? "faq-answer-open" : "faq-answer";
          return `<div class="${itemClass}"><div class="faq-question"><h3 class="faq-question-text">${esc(item.title)}</h3><div class="${toggle}"><div class="${bar}"></div><div class="${vert}"></div></div></div><div class="${answer}"><div class="faq-answer-inner">${renderBlocks(item.body)}</div></div></div>`;
        })
        .join("") +
      `</div>`
    );
  }
  const mid = Math.ceil(items.length / 2) || 1;
  const cols = [items.slice(0, mid), items.slice(mid)];
  return (
    `<div class="faq-grid">` +
    cols
      .map(
        (col) =>
          `<div class="faq-column">` +
          col
            .map(
              (item) =>
                `<div class="faq-item"><div class="faq-question"><h3 class="faq-question-title">${esc(item.title)}</h3><div class="faq-icon"><div class="faq-icon-line"></div><div class="faq-icon-line is-vertical"></div></div></div><div class="faq-answer"><div class="faq-answer-inner">${renderBlocks(item.body)}</div></div></div>`
            )
            .join("") +
          `</div>`
      )
      .join("") +
    `</div>`
  );
}

function renderContent(parsed, family, layout, isFaq, decorative) {
  const heroClass =
    family === "kovra"
      ? layout === "index.html"
        ? "section-hero"
        : "page-header"
      : layout === "index.html"
        ? "section home-hero"
        : layout === "about.html"
          ? "section about-hero"
          : layout === "contact.html"
            ? "section contact-hero"
            : layout === "blog.html"
              ? "section blog-hero"
              : layout === "privacy-policy.html"
                ? "section legal-hero"
                : "section features-hero";
  const h1Class =
    family === "kovra"
      ? layout === "index.html"
        ? "heading-h1"
        : "heading-h1 is-page"
      : layout === "index.html"
        ? "home-hero-heading"
        : layout === "about.html"
          ? "about-hero-heading"
          : layout === "contact.html"
            ? "contact-hero-heading"
            : layout === "features.html"
              ? "features-hero-heading"
              : "section-heading";
  let html = `<main class="page-content" data-page-content>`;
  html += `<section class="${heroClass}"><div class="container"><div class="hero-copy"><h1 class="${h1Class}">${esc(parsed.h1)}</h1>`;
  if (decorative) {
    html += `<img class="decorative-image" src="${decorative.src}" alt="" width="${decorative.width}" height="${decorative.height}">`;
  }
  html += `</div></div></section>`;

  const legal = layout === "licenses.html" || layout === "privacy-policy.html";
  const wrapClass = legal ? (family === "sinora" ? "section legal-section" : "section") : "section";
  html += `<section class="${wrapClass}"><div class="container">`;
  if (legal && family === "sinora") html += `<div class="legal-content">`;
  if (parsed.intro.trim()) html += `<div class="intro-copy">${renderBlocks(parsed.intro)}</div>`;

  if (isFaq) {
    for (const section of parsed.sections) {
      html += `<div class="faq-group">`;
      if (section.title) html += `<h2 class="section-heading">${esc(section.title)}</h2>`;
      html += renderBlocks(section.blocks.join("\n"));
      if (section.items.length) html += faqList(section.items, family);
      html += `</div>`;
    }
  } else if (layout === "pricing.html" || layout === "index.html") {
    for (const section of parsed.sections) {
      const planLike = section.items.length >= 2 && section.items.every((item) => item.title.split(" ").length <= 6);
      html += `<div class="content-section">`;
      if (planLike && (layout === "pricing.html" || /pric|package|plan/i.test(section.title))) {
        if (section.title) html += `<h2 class="section-heading">${esc(section.title)}</h2>`;
        html += renderBlocks(section.blocks.join("\n"));
        const planClass = family === "kovra" ? "plan-card" : "pricing-card";
        html += `<div class="grid-3 content-cards">`;
        for (const item of section.items) {
          html += `<div class="${planClass}"><h3 class="${family === "kovra" ? "plan-name" : "pricing-plan-name"}">${esc(item.title)}</h3>${renderBlocks(item.body)}</div>`;
        }
        html += `</div>`;
      } else {
        html += sectionHtml(section, family, false);
      }
      html += `</div>`;
    }
  } else {
    for (const section of parsed.sections) {
      html += `<div class="content-section">${sectionHtml(section, family, false)}</div>`;
    }
  }
  if (legal && family === "sinora") html += `</div>`;
  html += `</div></section></main>`;
  return html;
}

function buildNav(pages, family) {
  const mains = pages.filter((p) => String(p.level).toLowerCase() === "main");
  const subs = pages.filter((p) => String(p.level).toLowerCase() !== "main");
  if (family === "kovra") {
    const links = mains
      .map((p) => `<a href="${p.href}" class="nav-link">${esc(p.navLabel)}</a>`)
      .join("");
    return { top: links, subs };
  }
  const childrenOf = (hub) =>
    subs.filter((sub) => {
      const parent = mains
        .filter((m) => sub.href.startsWith(m.href) && m.href !== sub.href)
        .sort((a, b) => b.href.length - a.href.length)[0];
      return parent && parent.href === hub.href;
    });
  const items = mains
    .map((p) => {
      const children = childrenOf(p);
      if (!children.length) {
        return `<li class="nav-list-item"><a href="${p.href}" class="nav-link w-inline-block"><div class="nav-link-text">${esc(p.navLabel)}</div></a></li>`;
      }
      const drop = children
        .map((c) => `<a href="${c.href}" class="nav-dropdown-link">${esc(c.navLabel)}</a>`)
        .join("");
      return `<li class="nav-list-item"><div class="nav-dropdown w-dropdown"><div class="nav-dropdown-toggle w-dropdown-toggle"><div class="nav-dropdown-icon w-icon-dropdown-toggle"></div><a href="${p.href}" class="nav-link-text">${esc(p.navLabel)}</a></div><nav class="nav-dropdown-navigation w-dropdown-list">${drop}</nav></div></li>`;
    })
    .join("");
  return { top: items, subs };
}

function buildFooter(pages, family, domain) {
  const groups = new Map();
  for (const p of pages) {
    if (!groups.has(p.section)) groups.set(p.section, []);
    groups.get(p.section).push(p);
  }
  const cols = [...groups.entries()]
    .map(([, list]) => {
      const hub = list.find((p) => String(p.level).toLowerCase() === "main") || list[0];
      const links = list.map((p) => `<a href="${p.href}" class="footer-link">${esc(p.navLabel)}</a>`).join("");
      return `<div class="footer-col"><div class="footer-col-title">${esc(hub.navLabel)}</div>${links}</div>`;
    })
    .join("");
  const year = new Date().getFullYear();
  if (family === "kovra") {
    return `<footer class="footer"><div class="container"><div class="footer-top"><div class="footer-brand"><a href="/" class="nav-logo w-inline-block text-logo">${esc(domain)}</a></div><div class="footer-columns">${cols}</div></div><div class="footer-bottom"><div class="footer-small-link">© ${year} ${esc(domain)}</div></div></div></footer>`;
  }
  return `<footer class="footer"><div class="container"><div class="footer-wrapper"><div class="footer-card"><div class="footer-top"><div class="footer-brand"><a href="/" class="text-logo">${esc(domain)}</a></div><div class="footer-links">${cols}</div></div><div class="footer-bottom"><div class="footer-credits">© ${year} ${esc(domain)}</div></div></div></div></div></footer>`;
}

function extractHeadAssets(layoutHtml) {
  const head = layoutHtml.split("</head>")[0];
  const kept = [];
  const linkRe = /<link\b[^>]*>/gi;
  let m;
  while ((m = linkRe.exec(head))) {
    const tag = m[0];
    if (/stylesheet|icon|apple-touch/i.test(tag) && !/fonts.googleapis|fonts.gstatic/i.test(tag)) kept.push(tag);
  }
  const scripts = [];
  const scriptRe = /<script\b[^>]*src="([^"]+)"[^>]*><\/script>/gi;
  while ((m = scriptRe.exec(layoutHtml))) {
    const src = m[1];
    if (/offline-|review\.js|offline-data/.test(src)) continue;
    scripts.push(m[0]);
  }
  return { links: kept, scripts };
}

function rootAsset(tag, renameMap) {
  let out = tag
    .replace(/\sdata-was-(href|src)="[^"]*"/g, "")
    .replace(/(href|src)="(?!https?:|\/|#|mailto:)(css|js|images|fonts)\//g, '$1="/$2/')
    .replace(/(href|src)="\.\.\/(css|js|images|fonts)\//g, '$1="/$2/');
  for (const [from, to] of renameMap) out = out.split(from).join(to);
  return out;
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function neutralizeBuild(buildDir) {
  const renameMap = [];
  for (const file of walkFiles(buildDir)) {
    const base = path.basename(file);
    if (/kovra|sinora|introx|fundoro/i.test(base)) {
      const nextBase = base.replace(/kovra-site|kovra|sinora|introx|fundoro/gi, "site");
      const next = path.join(path.dirname(file), nextBase);
      fs.renameSync(file, next);
      renameMap.push([base, nextBase]);
    }
  }
  for (const file of walkFiles(buildDir)) {
    if (!/\.(css|js|html|svg)$/i.test(file)) continue;
    let text = fs.readFileSync(file, "utf8");
    let changed = false;
    for (const [from, to] of renameMap) {
      if (text.includes(from)) {
        text = text.split(from).join(to);
        changed = true;
      }
    }
    if (changed) fs.writeFileSync(file, text);
  }
  return renameMap;
}

function decorativeFor(family, templateDir) {
  const imagesDir = path.join(templateDir, "images");
  if (!fs.existsSync(imagesDir)) return null;
  const names = fs.readdirSync(imagesDir);
  const pick =
    family === "kovra"
      ? names.find((n) => /page-header-bg|aurora/i.test(n) && !/kovra-logo/i.test(n))
      : names.find((n) => /\.(webp|avif|jpg|png)$/i.test(n) && !/logo|badge|Frame_2147261854/i.test(n));
  if (!pick) return null;
  const renamed = pick.replace(/kovra-site|kovra|sinora|introx|fundoro/gi, "site");
  return { src: "/images/" + renamed, width: 640, height: 360, original: pick };
}

function shellPage(opts) {
  const { family, domain, title, description, canonical, links, scripts, navHtml, footerHtml, contentHtml, renameMap } = opts;
  const nav =
    family === "kovra"
      ? `<div class="navbar"><a href="/" class="nav-logo w-inline-block text-logo">${esc(domain)}</a><nav class="nav-menu">${navHtml}</nav><div class="nav-actions"><a href="/contact/" class="nav-link is-strong">Contact</a></div></div>`
      : `<div class="navbar w-nav" data-collapse="medium" data-animation="default" data-duration="400" role="banner"><div class="container w-container"><div class="navbar-wrapper"><div class="navbar-block"><a href="/" class="brand-logo-wrap w-nav-brand text-logo">${esc(domain)}</a><nav role="navigation" class="navigation w-nav-menu"><ul role="list" class="nav-list">${navHtml}</ul></nav><div class="w-nav-button"><div class="hamburger-wrap"><div class="hamburger-line is-top"></div><div class="hamburger-line is-middle"></div><div class="hamburger-line is-bottom"></div></div></div></div></div></div></div>`;
  const headLinks = links.map((tag) => rootAsset(tag, renameMap)).join("\n");
  const bodyScripts = scripts.map((tag) => rootAsset(tag, renameMap)).join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:type" content="website">
${headLinks}
<link rel="stylesheet" href="/css/custom.css">
</head>
<body>
<div class="page-wrapper">
${nav}
${contentHtml}
${footerHtml}
</div>
${bodyScripts}
</body>
</html>
`;
}

function writeCustomCss(buildDir) {
  const css = `/* Extra styles for generated content that the template has no class for. */
.text-logo{font-weight:700;text-decoration:none;color:inherit;display:inline-flex;align-items:center}
.page-content .container{width:min(1120px,92%);margin:0 auto}
.page-content .content-section,.page-content .faq-group,.page-content .intro-copy{margin:0 0 2rem}
.page-content h1,.page-content h2,.page-content h3{margin:0 0 .75rem;opacity:1;visibility:visible;transform:none;color:#111}
.page-content p,.page-content li{margin:0 0 .75rem}
.navbar{background:#fff!important;position:relative;z-index:40}
.navbar .nav-link,.navbar .nav-link-text,.navbar .nav-dropdown-link,.navbar .text-logo,.text-logo{color:#111!important}
.w-nav-menu{display:block}
.navbar-block{flex-wrap:wrap;column-gap:1rem;row-gap:.35rem}
.nav-list{flex-wrap:wrap;column-gap:.85rem;row-gap:.35rem}
.navigation{max-width:100%}
.page-header{margin-top:0;padding-top:2rem}
.home-hero,.features-hero,.about-hero,.contact-hero,.legal-hero,.blog-hero{overflow:visible}
.home-hero-heading,.contact-hero-heading,.about-hero-heading,.features-hero-heading,.section-heading{color:#111;position:relative;z-index:2}
.content-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;margin-top:1rem}
.content-table{width:100%;border-collapse:collapse;margin:1rem 0}
.content-table th,.content-table td{border:1px solid rgba(0,0,0,.15);padding:.5rem .65rem;text-align:left;vertical-align:top}
.navbar .nav-menu{display:flex;flex-wrap:wrap;gap:.35rem .8rem;align-items:center}
.footer-columns,.footer-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem}
.footer-link{display:block;margin:.2rem 0}
.faq-answer,.faq-answer-open{display:block}
`;
  fs.writeFileSync(path.join(buildDir, "css", "custom.css"), css);
}

function pruneUnreferenced(buildDir) {
  const removed = [];
  let changed = true;
  while (changed) {
    changed = false;
    const files = walkFiles(buildDir);
    const texts = files
      .filter((file) => /\.(html|css|js)$/i.test(file))
      .map((file) => fs.readFileSync(file, "utf8"));
    const haystack = texts.join("\n");
    for (const file of files) {
      const base = path.basename(file);
      if (/\.html$/i.test(base) || base === "sitemap.xml" || base === "robots.txt") continue;
      if (haystack.includes(base)) continue;
      fs.unlinkSync(file);
      removed.push(path.relative(buildDir, file).replace(/\\/g, "/"));
      changed = true;
    }
  }
  return removed;
}

function main() {
  const site = process.argv[2];
  const cfg = SITES[site];
  if (!cfg) {
    console.error("Unknown site. Use greylabelbroker-com or greylabelforex-org.");
    process.exit(1);
  }
  const siteDir = path.join(ROOT, "sites", site);
  const buildDir = path.join(siteDir, "build");
  fs.rmSync(buildDir, { recursive: true, force: true });
  fs.mkdirSync(buildDir, { recursive: true });
  for (const dir of ["css", "js", "images", "fonts"]) {
    copyDir(path.join(cfg.template, dir), path.join(buildDir, dir));
  }
  const renameMap = neutralizeBuild(buildDir);
  writeCustomCss(buildDir);

  const mapRows = parseCsv(fs.readFileSync(path.join(siteDir, "mapping", "page-map.csv"), "utf8"));
  const mdFiles = walkMarkdown(path.join(siteDir, "content", "pages"));
  const byOrder = new Map();
  for (const file of mdFiles) {
    const order = path.basename(file).split("_")[0];
    byOrder.set(order, file);
  }

  const pages = mapRows.map((row) => {
    const order = row.content_page.split(" - ")[0];
    const file = byOrder.get(order);
    if (!file) throw new Error("Missing markdown for " + row.content_page);
    const raw = fs.readFileSync(file, "utf8");
    const parsed = matter(raw);
    const navLabel = String(parsed.data.title || row.content_page.replace(/^\d+\s+-\s+/, ""));
    return {
      row,
      file,
      data: parsed.data,
      body: parsed.content,
      order,
      level: parsed.data.level || "Sub",
      section: parsed.data.section || row.section,
      navLabel,
      href: urlToHref(parsed.data.url || row.content_url),
      url: parsed.data.url || row.content_url,
      layout: row.template_page,
    };
  });

  if (pages.length !== 58) throw new Error("Expected 58 pages, found " + pages.length);

  const nav = buildNav(pages, cfg.family);
  const footerHtml = buildFooter(pages, cfg.family, cfg.domain);
  const decorative = decorativeFor(cfg.family, cfg.template);
  const layoutCache = new Map();

  for (const page of pages) {
    const layoutPath = path.join(cfg.template, page.layout);
    if (!layoutCache.has(page.layout)) {
      layoutCache.set(page.layout, fs.readFileSync(layoutPath, "utf8"));
    }
    const layoutHtml = layoutCache.get(page.layout);
    const assets = extractHeadAssets(layoutHtml);
    const parsed = parseBody(page.body);
    const isFaq = /faq/i.test(page.row.content_page) || page.href.includes("/faq/");
    const contentHtml = renderContent(parsed, cfg.family, page.layout, isFaq, null);
    const title = String(page.data.title || parsed.h1);
    const description = firstSentence(page.body);
    const html = shellPage({
      family: cfg.family,
      domain: cfg.domain,
      title,
      description,
      canonical: page.url,
      links: assets.links,
      scripts: assets.scripts,
      navHtml: nav.top,
      footerHtml,
      contentHtml,
      renameMap,
    });
    const outFile = urlToFile(buildDir, page.url);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html);
  }

  const urls = pages.map((p) => p.url);
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") +
    `\n</urlset>\n`;
  fs.writeFileSync(path.join(buildDir, "sitemap.xml"), sitemap);
  fs.writeFileSync(path.join(buildDir, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${cfg.origin}/sitemap.xml\n`);
  const removed = pruneUnreferenced(buildDir);
  console.log(`Removed ${removed.length} unreferenced files`);
  for (const file of removed) console.log("  " + file);

  console.log(`Built ${pages.length} pages for ${site} -> ${buildDir}`);
  if (decorative) console.log(`Decorative demo image kept: ${decorative.original}`);
}

main();
