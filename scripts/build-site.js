#!/usr/bin/env node
/**
 * Build a static site from Markdown copy and a mapped Webflow layout.
 * Usage: node scripts/build-site.js <site-slug>
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const matter = require("gray-matter");
const { marked } = require("marked");

const ROOT = path.resolve(__dirname, "..");
const shared = require("./layouts/shared");
const brandLayer = require("./brand");
const LAYOUTS = {
  introx: require("./layouts/introx"),
  fundoro: require("./layouts/fundoro"),
  kovra: require("./layouts/kovra"),
  sinora: require("./layouts/sinora"),
};

const SITES = {
  "greylabelbroker-com": {
    template: path.join(ROOT, "sites", "greylabelbroker-com", "template", "kovra-site"),
    family: "kovra",
    domain: "greylabelbroker.com",
    origin: "https://www.greylabelbroker.com",
    publicOrigin: "https://glbroker.vercel.app",
  },
  "greylabelforex-org": {
    template: path.join(ROOT, "sites", "greylabelforex-org", "template", "sinora"),
    family: "sinora",
    domain: "greylabelforex.org",
    origin: "https://www.greylabelforex.org",
    publicOrigin: "https://glforex.vercel.app",
  },
  "forexbrokertech-net": {
    template: path.join(ROOT, "sites", "forexbrokertech-net", "template", "introx1"),
    family: "introx",
    domain: "forexbrokertech.net",
    origin: "https://www.forexbrokertech.net",
    publicOrigin: "https://fxbtech.vercel.app",
    blogSection: "22-blog-topics",
    blogIndex: "/blog/",
    nav: [
      { label: "About", sections: ["02-about-us"] },
      { label: "White Label", sections: ["03-forex-white-label"] },
      { label: "Grey Label", sections: ["04-forex-grey-label"] },
      { label: "Admin License", sections: ["05-mt-admin-license"] },
      { label: "Turnkey", sections: ["06-forex-broker-turnkey"] },
      { label: "Liquidity", sections: ["07-forex-liquidity"] },
      { label: "CRM", sections: ["08-forex-crm"] },
      {
        label: "More",
        hubless: true,
        sections: ["09-trading-platforms", "10-forex-company-license", "11-branding-marketing", "12-tools-for-brokers", "13-blog", "14-pricing", "16-faq", "17-contact"],
      },
    ],
  },
  "forexbrokertechnology-com": {
    template: path.join(ROOT, "sites", "forexbrokertechnology-com", "template", "fundoro"),
    family: "fundoro",
    domain: "forexbrokertechnology.com",
    origin: "https://www.forexbrokertechnology.com",
    publicOrigin: "https://fbtechnology.vercel.app",
    nav: [
      { label: "Company", sections: ["01-main"] },
      { label: "Integrations", sections: ["02-integrations"] },
      { label: "Services", sections: ["03-services"] },
      { label: "Solutions", sections: ["04-our-solution"] },
      { label: "Jurisdictions", hubless: true, sections: ["05-company-formation"] },
    ],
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

function renderBlocks(markdown, family) {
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
      html.push('<div class="table-wrap"><table class="content-table"><thead><tr>' + head.map((c) => `<th>${renderInline(c)}</th>`).join("") + "</tr></thead><tbody>");
      for (const row of rest) {
        html.push("<tr>" + row.map((c) => `<td>${renderInline(c)}</td>`).join("") + "</tr>");
      }
      html.push("</tbody></table></div>");
      continue;
    }
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]))) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        i++;
      }
      if (ordered && family === "kovra") {
        html.push(
          `<div class="step-list">` +
            items
              .map(
                (item, idx) =>
                  `<div class="step-item"><div class="step-number">${idx + 1}</div><div class="step-body"><p>${renderInline(item)}</p></div></div>`
              )
              .join("") +
            `</div>`
        );
      } else if (ordered) {
        html.push(
          `<div class="work-block">` +
            items
              .map(
                (item, idx) =>
                  `<div class="work-card"><div class="work-card-content"><div class="work-number">${idx + 1}</div><div class="work-bottom-content"><p>${renderInline(item)}</p></div></div></div>`
              )
              .join("") +
            `</div>`
        );
      } else {
        html.push(`<ul>` + items.map((item) => `<li>${renderInline(item)}</li>`).join("") + `</ul>`);
      }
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
  inner += renderBlocks(section.blocks.join("\n"), family);
  if (section.items.length) {
    if (asFaq) {
      inner += faqList(section.items, family);
    } else {
      inner += `<div class="grid-3 content-cards">`;
      for (const item of section.items) {
        inner += `<div class="${cardClass}"><h3 class="${titleClass}">${esc(item.title)}</h3><div class="${textClass}">${renderBlocks(item.body, family)}</div></div>`;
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
        .map((item) => {
          return `<div class="faq-item"><div class="faq-question" role="button" tabindex="0" aria-expanded="false"><h3 class="faq-question-text">${esc(item.title)}</h3><div class="faq-toggle"><div class="faq-bar"></div><div class="faq-bar-vertical"></div></div></div><div class="faq-answer"><div class="faq-answer-inner">${renderBlocks(item.body, family)}</div></div></div>`;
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
                `<div class="faq-item"><div class="faq-question" role="button" tabindex="0" aria-expanded="false"><h3 class="faq-question-title">${esc(item.title)}</h3><div class="faq-icon"><div class="faq-icon-line"></div><div class="faq-icon-line is-vertical"></div></div></div><div class="faq-answer"><div class="faq-answer-inner">${renderBlocks(item.body, family)}</div></div></div>`
            )
            .join("") +
          `</div>`
      )
      .join("") +
    `</div>`
  );
}

function heroClassFor(family, layout) {
  if (family === "kovra") return layout === "index.html" ? "section-hero" : "page-header";
  if (layout === "index.html") return "section home-hero";
  if (layout === "about.html") return "section about-hero";
  if (layout === "contact.html") return "section contact-hero";
  if (layout === "blog.html") return "section blog-hero";
  if (layout === "privacy-policy.html" || layout === "licenses.html") return "section legal-hero";
  return "section features-hero";
}

function h1ClassFor(family, layout) {
  if (family === "kovra") return layout === "index.html" ? "heading-h1" : "heading-h1 is-page";
  if (layout === "index.html") return "home-hero-heading";
  if (layout === "about.html") return "about-hero-heading";
  if (layout === "contact.html") return "contact-hero-heading";
  if (layout === "features.html") return "features-hero-heading";
  return "section-heading";
}

function breadcrumbHtml(page, pages, family) {
  const home = pages.find((p) => p.href === "/");
  const homeLabel = home ? home.navLabel : page.navLabel;
  const parts = [`<a href="/" class="breadcrumb-link">${esc(homeLabel)}</a>`];
  if (page.href !== "/") {
    const hub = pages.find(
      (p) =>
        p.section === page.section &&
        String(p.level).toLowerCase() === "main" &&
        p.href !== page.href &&
        p.href !== "/" &&
        page.href.startsWith(p.href)
    );
    if (hub) parts.push(`<a href="${hub.href}" class="breadcrumb-link">${esc(hub.navLabel)}</a>`);
    parts.push(`<span>${esc(page.navLabel)}</span>`);
  }
  if (family === "kovra") {
    return `<nav class="breadcrumb" aria-label="${esc(homeLabel)}"><div class="eyebrow-dot"></div><div class="mono-label is-tracked">${parts.join(" / ")}</div></nav>`;
  }
  return `<nav class="breadcrumb" aria-label="${esc(homeLabel)}">${parts.join(" / ")}</nav>`;
}

function bandHtml(inner, index, family, extraClass) {
  const tone = index % 2 === 0 ? "band-light" : "band-tint";
  const sectionClass = family === "kovra" ? "section-band" : "section";
  return `<section class="${sectionClass} content-band ${tone}${extraClass ? " " + extraClass : ""}"><div class="container">${inner}</div></section>`;
}

function renderSectionBody(section, family, layout, isFaq) {
  const planLike =
    !isFaq &&
    section.items.length >= 2 &&
    section.items.every((item) => item.title.split(" ").length <= 6) &&
    (layout === "pricing.html" || /pric|package|plan/i.test(section.title || ""));
  if (planLike) {
    let inner = "";
    if (section.title) inner += `<h2 class="section-heading">${esc(section.title)}</h2>`;
    inner += renderBlocks(section.blocks.join("\n"), family);
    const planClass = family === "kovra" ? "plan-card" : "pricing-card";
    inner += `<div class="grid-3 content-cards">`;
    for (const item of section.items) {
      inner += `<div class="${planClass}"><h3 class="${family === "kovra" ? "plan-name" : "pricing-plan-name"}">${esc(item.title)}</h3>${renderBlocks(item.body, family)}</div>`;
    }
    inner += `</div>`;
    return inner;
  }
  if (isFaq) {
    let inner = "";
    if (section.title) inner += `<h2 class="section-heading">${esc(section.title)}</h2>`;
    inner += renderBlocks(section.blocks.join("\n"), family);
    if (section.items.length) inner += faqList(section.items, family);
    return inner;
  }
  return sectionHtml(section, family, false);
}

function blogListHtml(posts) {
  const cards = posts
    .map((p) => `<a href="${p.href}" class="features-card post-card"><h3 class="feature-title">${esc(p.navLabel)}</h3><div class="feature-description"><p>${esc(firstSentence(p.body))}</p></div></a>`)
    .join("");
  return `<section class="section content-band band-tint blog-list-band"><div class="container"><div class="grid-3 content-cards">${cards}</div></div></section>`;
}

function renderContent(parsed, family, layout, isFaq, page, pages, quote) {
  const heroClass = heroClassFor(family, layout);
  const h1Class = h1ClassFor(family, layout);
  const homeKovra = family === "kovra" && layout === "index.html";
  let html = breadcrumbHtml(page, pages, family);
  html += `<main class="page-content" data-page-content>`;
  // Home page: short hero (heading, first intro paragraph, two buttons). The rest of the
  // intro text moves into the first band below, unchanged, so no wording is lost.
  const isHome = layout === "index.html";
  let leadIntro = parsed.intro;
  let restIntro = "";
  let heroButtons = "";
  if (isHome) {
    const paras = parsed.intro.replace(/\r\n/g, "\n").split(/\n\s*\n/).filter((p) => p.trim());
    if (paras.length > 1) {
      leadIntro = paras[0];
      restIntro = paras.slice(1).join("\n\n");
    }
    const firstHub = pages.find((p) => p.href !== "/" && p.href !== "/get-quote/" && String(p.level).toLowerCase() === "main");
    const primaryCls = family === "kovra" ? "button-primary w-inline-block" : "primary-button w-inline-block";
    const labelOpen = family === "kovra" ? "<div>" : '<div class="primary-button-text">';
    if (quote) heroButtons += `<a href="${quote.href}" class="${primaryCls} hero-btn">${labelOpen}${esc(quote.navLabel)}</div></a>`;
    if (firstHub) heroButtons += `<a href="${firstHub.href}" class="hero-btn hero-btn-ghost">${esc(firstHub.navLabel)}</a>`;
    if (heroButtons) heroButtons = `<div class="hero-actions">${heroButtons}</div>`;
  }
  if (homeKovra) {
    html += `<section class="${heroClass}"><div class="aurora-panel"><div class="hero-content"><h1 class="${h1Class}">${esc(parsed.h1)}</h1>`;
    if (leadIntro.trim()) html += `<div class="intro-copy hero-text">${renderBlocks(leadIntro, family)}</div>`;
    html += heroButtons;
    html += `</div></div></section>`;
  } else {
    const innerClass = family === "kovra" ? "page-header-content" : "hero-copy";
    html += `<section class="${heroClass}"><div class="container"><div class="${innerClass}"><h1 class="${h1Class}">${esc(parsed.h1)}</h1>`;
    if (leadIntro.trim()) html += `<div class="intro-copy">${renderBlocks(leadIntro, family)}</div>`;
    html += heroButtons;
    html += `</div></div></section>`;
  }
  if (restIntro.trim()) {
    html += bandHtml(`<div class="intro-rest">${renderBlocks(restIntro, family)}</div>`, 1, family, "intro-rest-band");
  }

  const legal = layout === "licenses.html" || layout === "privacy-policy.html";
  parsed.sections.forEach((section, index) => {
    let inner = renderSectionBody(section, family, layout, isFaq);
    if (legal && family === "sinora") inner = `<div class="legal-content">${inner}</div>`;
    html += bandHtml(inner, index, family, legal ? "legal-section" : "");
  });
  html += `</main>`;
  if (quote) {
    if (family === "kovra") {
      html += `<section class="section-band cta-band"><div class="container"><div class="cta-panel"><div class="cta-content"><a href="${quote.href}" class="button-primary w-inline-block"><div>${esc(quote.navLabel)}</div></a></div></div></div></section>`;
    } else {
      html += `<section class="section cta-band"><div class="container"><div class="cta-card"><div class="cta-content"><a href="${quote.href}" class="primary-button w-inline-block"><div class="primary-button-text">${esc(quote.navLabel)}</div></a></div></div></div></section>`;
    }
  }
  return html;
}

// Short menu labels only. Page titles and body copy are untouched.
// `hubless` groups hold several sections, so their label is a plain toggle, not a link to one page.
const NAV_GROUPS = [
  { label: "About", sections: ["01-core"] },
  { label: "White Label", sections: ["02-forex-white-label"] },
  { label: "Grey Label", sections: ["03-forex-grey-label"] },
  { label: "Admin License", sections: ["04-mt-admin-license"] },
  { label: "Turnkey", sections: ["05-forex-broker-turnkey"] },
  { label: "Liquidity", sections: ["06-forex-liquidity"] },
  { label: "CRM", sections: ["07-forex-crm"] },
  {
    label: "More",
    hubless: true,
    sections: ["08-trading-platforms", "09-forex-company-license", "10-branding-marketing", "11-tools-for-brokers", "12-blog-and-resources"],
  },
];

function headerPages(pages, sections) {
  return pages.filter((p) => sections.includes(p.section) && p.href !== "/" && p.href !== "/get-quote/");
}

function buildNav(pages, family, navGroups) {
  const groups = (navGroups || NAV_GROUPS).map((def) => {
    const list = headerPages(pages, def.sections);
    const hub = list.find((p) => String(p.level).toLowerCase() === "main") || list[0];
    return { hub, list, label: def.label, hubless: !!def.hubless };
  }).filter((g) => g.hub);
  if (groups.length > 8) throw new Error("Header has more than 8 items");
  const panelLinks = (list, multi) =>
    list
      .map((p) => {
        const hubMark = multi && String(p.level).toLowerCase() === "main" ? " is-hub" : "";
        return `<a href="${p.href}" class="nav-dropdown-link${hubMark}">${esc(p.navLabel)}</a>`;
      })
      .join("");
  if (family === "kovra") {
    return groups
      .map((g) => {
        const multi = new Set(g.list.map((p) => p.section)).size > 1;
        const head = g.hubless
          ? `<span class="nav-link nav-link-static">${esc(g.label)}</span>`
          : `<a href="${g.hub.href}" class="nav-link">${esc(g.label)}</a>`;
        return `<div class="nav-drop">${head}<button type="button" class="nav-drop-toggle" aria-expanded="false" aria-label="${esc(g.label)}"></button><div class="nav-drop-panel">${panelLinks(g.list, multi)}</div></div>`;
      })
      .join("");
  }
  return groups
    .map((g) => {
      const multi = new Set(g.list.map((p) => p.section)).size > 1;
      const head = g.hubless
        ? `<span class="nav-link-text nav-link-static">${esc(g.label)}</span>`
        : `<a href="${g.hub.href}" class="nav-link-text">${esc(g.label)}</a>`;
      return `<li class="nav-list-item"><div class="nav-dropdown nav-drop"><div class="nav-dropdown-toggle nav-drop-head">${head}<button type="button" class="nav-drop-toggle" aria-expanded="false" aria-label="${esc(g.label)}"></button></div><nav class="nav-dropdown-navigation nav-drop-panel">${panelLinks(g.list, multi)}</nav></div></li>`;
    })
    .join("");
}

function buildFooter(pages, family, domain, skipSection) {
  const groups = new Map();
  for (const p of pages) {
    if (skipSection && p.section === skipSection) continue;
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
    if (/offline-|review\.js|offline-data|webfont\.js/.test(src)) continue;
    scripts.push(m[0]);
  }
  // The template's own <html> data-wf-page / data-wf-site, which Webflow's interaction runtime reads.
  const htmlTag = (layoutHtml.match(/<html\b[^>]*>/i) || [""])[0];
  const wfAttrs = (htmlTag.match(/\sdata-wf-(?:page|site)="[^"]*"/g) || []).join("");
  return { links: kept, scripts, wfAttrs };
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

const SITE_SCRIPT = `<script>
(function () {
  var menuBtn = document.querySelector(".nav-menu-button");
  var nav = menuBtn ? (menuBtn.closest("[role=banner]") || document.querySelector(".navbar")) : null;
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll(".nav-drop-toggle").forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      var drop = btn.closest(".nav-drop");
      var open = drop.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.querySelectorAll(".faq-question,[data-faq-q]").forEach(function (question) {
    function toggle() {
      var item = question.parentElement;
      var answer = item.querySelector(".faq-answer");
      var open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      question.setAttribute("aria-expanded", open ? "true" : "false");
      if (answer && !question.hasAttribute("data-faq-q")) answer.style.height = open ? "auto" : "0px";
    }
    question.addEventListener("click", toggle);
    question.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    });
  });
})();
</script>`;

function shellPage(opts) {
  const { family, domain, title, description, canonical, links, scripts, navHtml, footerHtml, contentHtml, renameMap, quote } = opts;
  const quoteBtn = quote
    ? family === "kovra"
      ? `<a href="${quote.href}" class="button-primary w-inline-block nav-quote"><div>${esc(quote.navLabel)}</div></a>`
      : `<a href="${quote.href}" class="primary-button w-inline-block nav-quote"><div class="primary-button-text">${esc(quote.navLabel)}</div></a>`
    : "";
  const nav =
    family === "kovra"
      ? `<div class="navbar"><a href="/" class="nav-logo w-inline-block text-logo"><span class="logo-mark" aria-hidden="true"></span><span class="logo-text">${esc(domain)}</span></a><button type="button" class="nav-menu-button" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button><nav class="nav-menu">${navHtml}</nav><div class="nav-actions">${quoteBtn}</div></div>`
      : `<div class="navbar w-nav" data-collapse="medium" data-animation="default" data-duration="400" role="banner"><div class="container w-container"><div class="navbar-wrapper"><div class="navbar-block"><a href="/" class="brand-logo-wrap w-nav-brand text-logo"><span class="logo-mark" aria-hidden="true"></span><span class="logo-text">${esc(domain)}</span></a><nav role="navigation" class="navigation w-nav-menu"><ul role="list" class="nav-list">${navHtml}</ul></nav><div class="nav-actions">${quoteBtn}</div><button type="button" class="nav-menu-button" aria-expanded="false" aria-label="Menu"><span class="hamburger-line is-top"></span><span class="hamburger-line is-middle"></span><span class="hamburger-line is-bottom"></span></button></div></div></div></div>`;
  const headLinks = links.map((tag) => rootAsset(tag, renameMap)).join("\n");
  const bodyScripts = scripts.map((tag) => rootAsset(tag, renameMap)).join("\n");
  const fontLink = family !== "kovra" ? `<link rel="stylesheet" href="/css/google-fonts.css">\n` : "";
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
${fontLink}${headLinks}
<link rel="stylesheet" href="/css/custom.css">
</head>
<body>
<div class="page-wrapper">
${nav}
${contentHtml}
${footerHtml}
</div>
${bodyScripts}
${SITE_SCRIPT}
</body>
</html>
`;
}

// Per-template look: fonts, hero gradient, tinted band and table header, built from each template's own CSS variables.
const NEW_FAMILY_BUTTONS = (accent, fontVar) => `body,body *{font-family:${fontVar}}
.nav-list{flex-direction:row;list-style:none;padding-left:0;margin:0}
.nav-list-item{list-style:none;display:block}
.navigation,.brand-logo-wrap{float:none}
.navigation{flex:1 1 auto;display:flex;justify-content:center}
.brand-logo-wrap{flex-direction:row;width:auto!important;min-width:0;padding:0!important;border:0!important;min-height:0}
div.navbar-block{flex-wrap:nowrap}
.navbar .nav-menu-button span{width:1.5rem!important;min-width:1.5rem;flex:0 0 2px}
.navbar a,.footer a,.breadcrumb a,.hero-btn,.primary-button,.post-card{text-decoration:none}
.page-content p,.page-content li,.page-content td{color:#2b2b2b}
section[class*="-hero"] h1,section[class*="-hero"] .section-heading{color:#fff!important}
.features-card{display:flex;flex-direction:column;justify-content:flex-start;gap:.45rem}
.content-cards h3,.post-card h3{font-size:1.1rem!important;line-height:1.35!important;letter-spacing:0}
.primary-button{display:inline-flex;align-items:center;justify-content:center;padding:.75rem 1.35rem;border-radius:999px;background:${accent};color:#fff;text-decoration:none;font-weight:600;line-height:1.2}
.primary-button:hover{opacity:.9}
.primary-button .primary-button-text{color:inherit}
.hero-actions .primary-button,.cta-card .primary-button{background:#fff;color:#111}
.navbar .nav-quote{padding:.55rem 1rem;font-size:13px}
.container{width:min(1120px,92%);margin-left:auto;margin-right:auto;max-width:none}
.footer{background:#111;color:#ddd;padding:3rem 0 2rem}
.footer a,.footer .text-logo{color:#fff!important;text-decoration:none}
.footer-col-title{font-weight:700;color:#fff;margin-bottom:.4rem}
.footer-bottom{margin-top:2rem;font-size:13px;opacity:.75}
.footer-top{display:grid;gap:1.5rem}
.page-content h2.section-heading{font-size:clamp(1.6rem,2.6vw,2.2rem);line-height:1.2;font-weight:600}
.page-content h3{font-size:1.15rem;line-height:1.35;font-weight:600}
.heading-h1,.home-hero-heading,.features-hero-heading,.about-hero-heading,.contact-hero-heading,.section-hero h1,.page-header h1,section[class*="-hero"] h1{font-size:clamp(2rem,4.2vw,3.3rem);line-height:1.1;font-weight:600}
`;
const FAMILY_THEME = {
  kovra: {
    fonts: `body,button,input,textarea{font-family:var(--_typography---font-body)}
h1,h2,h3,h4,.heading-h1,.section-heading,.nav-link,.text-logo{font-family:var(--_typography---font-display)}
`,
    gradient: "linear-gradient(160deg, var(--_colors---night-950) 0%, var(--_colors---night-800) 55%, var(--_colors---ink-900) 100%)",
    tint: "var(--_colors---paper-50)",
    tableHead: "var(--_colors---night-950)",
  },
  sinora: {
    fonts: `body,button,input,textarea{font-family:var(--_font-family---primary-font)}
h1,h2,h3,h4,.home-hero-heading,.section-heading,.nav-link-text,.text-logo{font-family:var(--_font-family---secondary-font)}
`,
    gradient: "linear-gradient(160deg, var(--text-dark) 0%, var(--psychedelic-blue) 100%)",
    tint: "color-mix(in srgb, var(--brand-light) 28%, white)",
    tableHead: "var(--text-dark)",
  },
  introx: {
    fonts: `body,button,input,textarea,h1,h2,h3,h4,.section-heading,.nav-link-text,.text-logo{font-family:var(--fonts-family--primary-font)}
body{color:var(--_color---black);background:#fff}
`,
    gradient: "linear-gradient(160deg, var(--_color---black) 0%, #2c2c2c 60%, var(--_color---dark-grey) 100%)",
    tint: "#f4f4f4",
    tableHead: "var(--_color---black)",
    extra: NEW_FAMILY_BUTTONS("var(--_color---black)", "var(--fonts-family--primary-font)"),
  },
  fundoro: {
    fonts: `body,button,input,textarea,h1,h2,h3,h4,.section-heading,.nav-link-text,.text-logo{font-family:var(--font-family--primary)}
body{color:var(--color--neutral-04);background:#fff}
`,
    gradient: "linear-gradient(150deg, var(--color--neutral-04) 0%, #14306b 55%, var(--color--color-01) 100%)",
    tint: "var(--color--bg)",
    tableHead: "var(--color--neutral-04)",
    extra: NEW_FAMILY_BUTTONS("var(--color--color-01)", "var(--font-family--primary)"),
  },
};

const SINORA_FONT_FACES = `@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-cyrillic.woff2") format("woff2");unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-latin-ext.woff2") format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-greek.woff2") format("woff2");unicode-range:U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-vietnamese.woff2") format("woff2");unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-latin.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Inter Tight";font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-tight-latin-ext.woff2") format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:"Inter Tight";font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-tight-latin.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
`;

function writeCustomCss(buildDir, family) {
  const fontFaces = family === "sinora" ? SINORA_FONT_FACES : "";
  const theme = FAMILY_THEME[family];
  const fonts = theme.fonts;
  const gradient = theme.gradient;
  const css = `${fontFaces}/* Extra styles for generated content that the template has no class for. */
${fonts}
.text-logo{font-weight:700;text-decoration:none;color:inherit;display:inline-flex;align-items:center}
.navbar,.navbar-block,.nav-menu,.navigation,.w-nav-menu{opacity:1!important;visibility:visible!important;transform:none!important}
.navbar{background:#fff!important;position:relative;z-index:50}
.navbar .nav-link,.navbar .nav-link-text,.navbar .nav-dropdown-link,.navbar .text-logo,.text-logo{color:#111!important;font-size:13px;line-height:1.25}
.navbar{height:auto!important;min-height:4.25rem;padding-top:.65rem;padding-bottom:.65rem;column-gap:1rem}
.navbar .nav-link,.navbar .nav-link-text{max-width:none;white-space:normal}
.navbar-block{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
.nav-menu,.nav-list{display:flex;align-items:center;gap:.45rem .7rem;flex-wrap:wrap;justify-content:flex-end}
.nav-drop{flex:0 0 auto}
.nav-drop{position:relative}
.nav-drop-head,.nav-drop{display:flex;align-items:center;gap:.15rem}
.nav-drop-toggle{width:1.1rem;height:1.1rem;border:0;background:transparent;padding:0;cursor:pointer;position:relative}
.nav-drop-toggle:after{content:"";position:absolute;left:50%;top:45%;width:.4rem;height:.4rem;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translate(-50%,-50%) rotate(45deg)}
.nav-drop-panel{display:none;position:absolute;top:100%;left:0;min-width:16rem;max-height:70vh;overflow:auto;background:#fff;border:1px solid rgba(0,0,0,.08);box-shadow:0 12px 30px rgba(0,0,0,.12);padding:.5rem;z-index:60}
.nav-drop:hover .nav-drop-panel,.nav-drop:focus-within .nav-drop-panel,.nav-drop.is-open .nav-drop-panel{display:flex;flex-direction:column}
.nav-dropdown-link{display:block;padding:.4rem .55rem;text-decoration:none;color:#111}
.nav-dropdown-link.is-hub{font-weight:700}
.nav-menu-button{display:none;width:2.5rem;height:2.5rem;border:0;background:transparent;padding:.4rem;flex-direction:column;justify-content:center;gap:.28rem;cursor:pointer}
.nav-menu-button span,.nav-menu-button .hamburger-line{display:block;height:2px;background:#111;width:100%}
.nav-actions{display:flex;align-items:center;margin-left:auto}
.nav-quote{white-space:nowrap}
.breadcrumb{width:min(1120px,92%);margin:0 auto;padding:1rem 0 0;display:flex;flex-wrap:wrap;gap:.35rem;color:#fff;position:relative;z-index:3}
.breadcrumb a,.breadcrumb span,.breadcrumb .mono-label{color:#fff}
.breadcrumb + .page-content > section:first-child{margin-top:-2.6rem}
.section-hero,.page-header,.section.home-hero,.section.about-hero,.section.features-hero,.section.contact-hero,.section.legal-hero,.section.blog-hero{background-image:${gradient}!important;background-color:transparent;background-size:cover;background-position:center;min-height:0!important;height:auto;overflow:visible}
.section-hero{padding-top:2.4rem;padding-bottom:1.4rem}
.page-header{margin-top:0;padding-top:3.2rem;padding-bottom:1.8rem}
.section.home-hero,.section.about-hero,.section.features-hero,.section.contact-hero,.section.legal-hero,.section.blog-hero{padding-top:3.2rem;padding-bottom:1.8rem}
.aurora-panel{min-height:0!important;height:auto;background-image:${gradient}!important;background-color:transparent;display:flex;align-items:center;justify-content:center;padding:1.2rem 1.5rem 1.6rem}
.hero-content{padding-top:0.4rem!important;padding-bottom:0.4rem!important}
.hero-content,.page-header-content,.hero-copy{max-width:52rem}
.page-header .hero-copy,.section.home-hero .hero-copy,.section.about-hero .hero-copy,.section.features-hero .hero-copy,.section.contact-hero .hero-copy,.section.legal-hero .hero-copy,.section.blog-hero .hero-copy{width:min(1120px,92%);margin:0 auto}
.heading-h1,.heading-h1.is-page,.home-hero-heading,.about-hero-heading,.features-hero-heading,.contact-hero-heading,.page-header .section-heading,.legal-hero .section-heading,.blog-hero .section-heading{color:#fff!important;opacity:1!important;visibility:visible!important;transform:none!important;margin:0 0 .8rem}
.page-header .intro-copy,.section-hero .intro-copy,.home-hero .intro-copy,.about-hero .intro-copy,.features-hero .intro-copy,.contact-hero .intro-copy,.legal-hero .intro-copy,.blog-hero .intro-copy,.page-header .intro-copy p,.home-hero .intro-copy p,.about-hero .intro-copy p,.features-hero .intro-copy p,.contact-hero .intro-copy p,.legal-hero .intro-copy p,.blog-hero .intro-copy p,.section-hero .intro-copy p{color:#fff}
.page-content h1,.page-content h2,.page-content h3{opacity:1;visibility:visible;transform:none}
.page-content .content-band .section-heading{color:inherit;margin:0 0 .85rem}
.page-content p,.page-content li{margin:0 0 .75rem}
.content-band{padding-top:3rem;padding-bottom:3rem}
.band-light{background:#fff}
.band-tint{background:${theme.tint}}
.content-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;margin-top:1rem}
.platform-card,.features-card,.plan-card,.pricing-card{background:#fff!important;color:#111!important;border:1px solid rgba(0,0,0,.08);border-radius:1rem;padding:1.1rem 1.15rem;height:auto;min-height:0!important;visibility:visible!important;opacity:1!important}
.platform-card *,.features-card *,.plan-card *,.pricing-card *{color:#1b1b1b!important;visibility:visible!important;opacity:1!important}
.table-wrap{overflow:auto;margin:1rem 0}
.content-table{width:100%;border-collapse:collapse}
.content-table th,.content-table td{border:1px solid rgba(0,0,0,.12);padding:.65rem .75rem;text-align:left;vertical-align:top}
.content-table th{background:${theme.tableHead};color:#fff}
.content-table tr:nth-child(even) td{background:rgba(0,0,0,.03)}
.faq-question{cursor:pointer}
.faq-item.is-open .faq-answer,.faq-answer.is-open{height:auto;overflow:visible}
.faq-item.is-open .faq-bar-vertical{transform:scaleY(0)}
.cta-band{padding:2rem 0 3rem}
.cta-panel,.cta-card{min-height:0!important;height:auto;background-image:${gradient}!important;background-color:transparent;padding:2.4rem 1.5rem}
.cta-content{display:flex;justify-content:center}
.footer-columns,.footer-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem}
.footer-link{display:block;margin:.2rem 0}
.step-list,.work-block{display:grid;gap:.85rem;margin-top:1rem}
.text-logo{gap:.55rem;flex:0 0 auto;white-space:nowrap}
.logo-mark{width:1.5rem;height:1.5rem;border-radius:.4rem;background:${gradient};position:relative;flex:0 0 auto}
.logo-mark:after{content:"";position:absolute;left:.42rem;top:.3rem;width:.35rem;height:.75rem;border-right:2px solid #fff;border-bottom:2px solid #fff;transform:skewX(-12deg)}
.navbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap}
.navbar-block{flex-wrap:nowrap;width:100%}
.nav-menu,.nav-list{flex-wrap:nowrap;gap:.2rem .55rem;justify-content:center;flex:1 1 auto}
.navbar .nav-link,.navbar .nav-link-text{white-space:nowrap;font-size:13px}
.nav-link-static{cursor:default;color:#111}
.nav-quote{flex:0 0 auto;white-space:nowrap;margin-left:.5rem}
.nav-actions .nav-quote,.nav-actions .nav-quote *{white-space:nowrap}
.hero-actions{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:1.1rem}
.hero-btn{display:inline-flex;align-items:center;white-space:nowrap}
.hero-btn-ghost{padding:.7rem 1.2rem;border:1px solid rgba(255,255,255,.55);border-radius:999px;color:#fff;text-decoration:none}
.section-hero .intro-copy p,.home-hero .intro-copy p{max-width:44rem}
.section-hero,.section.home-hero{padding-top:2.4rem;padding-bottom:2rem}
.aurora-panel{justify-content:flex-start}
.hero-content,.page-header-content,.hero-copy{text-align:left;margin-left:0;margin-right:auto}
.section.home-hero .container,.section.about-hero .container,.section.features-hero .container,.section.contact-hero .container,.section.legal-hero .container,.section.blog-hero .container{width:min(1120px,92%);margin:0 auto}
.section.home-hero .hero-copy,.section.about-hero .hero-copy,.section.features-hero .hero-copy,.section.contact-hero .hero-copy,.section.legal-hero .hero-copy,.section.blog-hero .hero-copy{width:100%;margin:0}
.content-cards{align-items:stretch;grid-auto-rows:1fr}
.content-cards>*{height:100%;display:flex;flex-direction:column}
.intro-rest-band{padding-top:2rem;padding-bottom:1rem}
.post-card{text-decoration:none;display:flex;flex-direction:column}
.post-card:hover{box-shadow:0 10px 24px rgba(0,0,0,.08)}
${theme.extra || ""}
@media (max-width:1200px){.navbar .nav-link,.navbar .nav-link-text{font-size:12px}.nav-menu,.nav-list{gap:.2rem .4rem}}
@media (max-width:479px){div.navbar{column-gap:.5rem}.navbar .text-logo .logo-text{font-size:.95rem}.navbar .text-logo{gap:.4rem}.navbar .nav-quote{padding:.45rem .75rem;font-size:12px}.navbar>button.nav-menu-button{margin-left:.35rem}}
@media (max-width: 1199px){
  .nav-menu-button{display:flex}
  .navbar>.nav-actions{margin-left:auto;order:2}
  .navbar>.nav-menu-button{order:3;margin-left:.75rem}
  .nav-menu>.nav-drop,.nav-list>.nav-list-item{padding:.55rem 0;border-bottom:1px solid rgba(0,0,0,.08)}
  .navbar .nav-menu,.navbar .w-nav-menu,.navbar .navigation{display:none!important;position:absolute;left:0;right:0;top:100%;background:#fff;padding:1rem;flex-direction:column;align-items:stretch;box-shadow:0 12px 24px rgba(0,0,0,.08)}
  .navbar.is-open .nav-menu,.navbar.is-open .w-nav-menu,.navbar.is-open .navigation{display:flex!important}
  .nav-list{flex-direction:column;align-items:stretch}
  .nav-drop-panel{position:static;box-shadow:none;border:0;max-height:none}
  .navbar{position:relative;z-index:1000}
  .navbar-block,.navbar{flex-wrap:wrap}
  .nav-menu,.nav-list{flex-wrap:wrap;flex-direction:column;align-items:stretch}
  .navbar .nav-link,.navbar .nav-link-text{white-space:normal;font-size:14px}
}
`;
  fs.writeFileSync(path.join(buildDir, "css", "custom.css"), css);
}

const SINORA_FONT_FILES = [
  ["inter-cyrillic.woff2", "https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdJD2MHsQ&skey=c491285d6722e4fa&v=v21"],
  ["inter-greek.woff2", "https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdOD2MHsQ&skey=c491285d6722e4fa&v=v21"],
  ["inter-vietnamese.woff2", "https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdCD2MHsQ&skey=c491285d6722e4fa&v=v21"],
  ["inter-latin-ext.woff2", "https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdDD2MHsQ&skey=c491285d6722e4fa&v=v21"],
  ["inter-latin.woff2", "https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdND2M&skey=c491285d6722e4fa&v=v21"],
  ["inter-tight-latin-ext.woff2", "https://fonts.gstatic.com/l/font?kit=NGSav5HMAFg6IuGlBNMjxJEL2VmU3NS7Z2mjDw_IVwajeDOnOPW4KvpxA-Lexv0x&skey=68e231d243ba982&v=v9"],
  ["inter-tight-latin.woff2", "https://fonts.gstatic.com/l/font?kit=NGSav5HMAFg6IuGlBNMjxJEL2VmU3NS7Z2mjDw_IVwajeDOnOPW4KvpxA-zexg&skey=68e231d243ba982&v=v9"],
];

function installSinoraFonts(buildDir) {
  fs.mkdirSync(path.join(buildDir, "fonts"), { recursive: true });
  for (const [name, url] of SINORA_FONT_FILES) {
    const dest = path.join(buildDir, "fonts", name);
    execFileSync(process.platform === "win32" ? "curl.exe" : "curl", ["-fsSL", "-o", dest, url], { stdio: "inherit" });
    if (!fs.existsSync(dest) || fs.statSync(dest).size < 1000) throw new Error("Missing font file " + name);
  }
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

function navGroupsFor(pages, navDefs) {
  const groups = (navDefs || NAV_GROUPS)
    .map((def) => {
      const list = headerPages(pages, def.sections);
      const hub = list.find((p) => String(p.level).toLowerCase() === "main") || list[0];
      return { hub, list, label: def.label, hubless: !!def.hubless, sections: def.sections };
    })
    .filter((g) => g.hub);
  if (groups.length > 8) throw new Error("Header has more than 8 items");
  return groups;
}

function panelLinks(g) {
  const multi = new Set(g.list.map((p) => p.section)).size > 1;
  return g.list
    .map((p) => {
      const hubMark = multi && String(p.level).toLowerCase() === "main" ? " is-hub" : "";
      return `<a href="${p.href}" class="nav-dropdown-link${hubMark}">${esc(p.navLabel)}</a>`;
    })
    .join("");
}

function templatePage(L, opts) {
  const { cfg, page, pages, groups, quote, links, renameMap, brand, scripts, wfAttrs } = opts;
  const parsed = parseBody(page.body);
  const home = pages.find((p) => p.href === "/") || pages[0];
  const homeParsed = parseBody(home.body);
  const group = groups.find((g) => g.sections.includes(page.section));
  const firstHub = pages.find((p) => p.href !== "/" && p.href !== "/get-quote/" && String(p.level).toLowerCase() === "main");
  const heroLinks = [];
  if (quote) heroLinks.push({ href: quote.href, label: quote.navLabel });
  if (firstHub) heroLinks.push({ href: firstHub.href, label: firstHub.navLabel });
  const ctx = {
    domain: brand ? brand.name : cfg.domain,
    brand,
    page,
    pages,
    navGroups: groups,
    panelLinks,
    quote,
    isHome: page.href === "/",
    isHub: String(page.level).toLowerCase() === "main",
    isFaq: /faq/i.test(page.row.content_page) || page.href.includes("/faq/"),
    layout: page.layout,
    parentLabel: group ? group.label : page.href === "/" ? cfg.domain : page.navLabel,
    homeH1: homeParsed.h1,
    homeSummary: firstSentence(home.body),
    heroLinks,
    // Long groups are split over several footer columns; only the first column carries the title.
    footerGroups: groups.flatMap((g) => {
      const links = g.list.map((p) => ({ href: p.href, label: p.navLabel }));
      const cols = [];
      for (let k = 0; k < links.length; k += 10) cols.push({ title: k === 0 ? g.label : "", links: links.slice(k, k + 10) });
      return cols;
    }),
  };
  // Home banners stay short: headline, a short lead and the buttons.
  const intro = shared.splitIntro(parsed.intro, page.href === "/" ? { maxWords: 26 } : null);
  let main = L.hero(ctx, parsed.h1, intro.lead);
  const LEGAL = ["/privacy-policy/", "/terms-and-conditions/", "/risk-disclosure/", "/sitemap/"];
  const privacy = pages.find((p) => p.href === "/privacy-policy/");
  if (brand && page.href === "/get-quote/") main += brand.form("quote", privacy && privacy.href);
  if (brand && page.href === "/contact/") main += brand.form("contact", privacy && privacy.href);
  const legal = pages.filter((p) => LEGAL.includes(p.href)).map((p) => ({ href: p.href, label: p.navLabel.replace(/\s*\(HTML\)\s*$/i, "") }));
  if (intro.rest.length) main += L.introRest(ctx, intro.rest);
  parsed.sections.forEach((sec, n) => {
    main += L.section(ctx, sec, shared.classify(sec, ctx), n);
  });
  let after = "";
  if (cfg.blogSection && page.href === cfg.blogIndex) after += L.blogList(ctx, pages.filter((p) => p.section === cfg.blogSection));
  const title = String(page.data.title || parsed.h1);
  const description = firstSentence(page.body);
  const headLinks = links.map((tag) => rootAsset(tag, renameMap)).join("\n");
  // Template animation runtime (jQuery, GSAP, ScrollTrigger, SplitText, Webflow interactions).
  const bodyScripts = (scripts || []).map((tag) => rootAsset(tag, renameMap)).join("\n");
  let html = `<!DOCTYPE html>
<html lang="en"${wfAttrs || ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(page.url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(page.url)}">
<meta property="og:type" content="website">
${brand ? brand.head(page, cfg.publicOrigin || cfg.origin) + "\n" : cfg.family !== "kovra" ? '<link rel="stylesheet" href="/css/google-fonts.css">\n' : ""}${headLinks}
<link rel="stylesheet" href="/css/custom.css">
</head>
<body class="tpl-page">
<div class="page-wrapper">
${L.header(ctx)}
<main class="page-content" data-page-content>
${main}
</main>
${after}
${L.cta(ctx)}
${L.footer(ctx)}
${brand ? brand.legalBar(legal) : ""}
</div>
${bodyScripts}
<script>try{if(window.gsap&&matchMedia("(prefers-reduced-motion: reduce)").matches){gsap.globalTimeline.timeScale(1000);if(window.ScrollTrigger){ScrollTrigger.getAll().forEach(function(t){t.animation&&t.animation.progress(1)})}}}catch(e){}</script>
${SITE_SCRIPT}
${brand ? brand.script : ""}
</body>
</html>
`;
  if (brand) html = brand.postProcess(html);
  for (const [from, to] of renameMap) html = html.split(from).join(to);
  return html;
}

function main() {
  const site = process.argv[2];
  const cfg = SITES[site];
  if (!cfg) {
    console.error("Unknown site. Use one of: " + Object.keys(SITES).join(", "));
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
  if (cfg.family === "sinora") installSinoraFonts(buildDir);
  const brand = brandLayer.load(site, cfg);
  const L = LAYOUTS[cfg.family] ? LAYOUTS[cfg.family](cfg.template, brand) : null;
  if (L) fs.writeFileSync(path.join(buildDir, "css", "custom.css"), `${cfg.family === "sinora" ? SINORA_FONT_FACES : ""}/* Layout fixes and extra styles for the generated pages. */\n${L.css}${brand ? brand.css : ""}`);
  if (brand) brand.writeAssets(buildDir);
  else writeCustomCss(buildDir, cfg.family);

  const mapRows = parseCsv(fs.readFileSync(path.join(siteDir, "mapping", "page-map.csv"), "utf8"));
  const mdFiles = walkMarkdown(path.join(siteDir, "content", "pages"));
  const byOrder = new Map();
  for (const file of mdFiles) {
    const order = path.basename(file).split("_")[0];
    byOrder.set(order, file);
  }

  const pages = mapRows.map((row, index) => {
    const prefix = row.content_page.split(" - ")[0];
    const order = /^\d+$/.test(prefix) ? prefix : String(index + 1).padStart(2, "0");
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

  if (pages.length !== mapRows.length || mdFiles.length !== mapRows.length) {
    throw new Error(`Expected ${mapRows.length} pages, found ${pages.length} mapped and ${mdFiles.length} markdown files`);
  }

  const navHtml = buildNav(pages, cfg.family, cfg.nav);
  const quote = pages.find((p) => p.href === "/get-quote/");
  const footerHtml = buildFooter(pages, cfg.family, cfg.domain, cfg.blogSection);
  const layoutCache = new Map();

  for (const page of pages) {
    const layoutPath = path.join(cfg.template, page.layout);
    if (!layoutCache.has(page.layout)) {
      layoutCache.set(page.layout, fs.readFileSync(layoutPath, "utf8"));
    }
    const layoutHtml = layoutCache.get(page.layout);
    const assets = extractHeadAssets(layoutHtml);
    if (L) {
      const outFile = urlToFile(buildDir, page.url);
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, templatePage(L, { cfg, page, pages, groups: navGroupsFor(pages, cfg.nav), quote, links: assets.links, renameMap, brand, scripts: assets.scripts, wfAttrs: assets.wfAttrs }));
      continue;
    }
    const parsed = parseBody(page.body);
    const isFaq = /faq/i.test(page.row.content_page) || page.href.includes("/faq/");
    let contentHtml = renderContent(parsed, cfg.family, page.layout, isFaq, page, pages, quote);
    if (cfg.blogSection && page.href === cfg.blogIndex) {
      contentHtml = contentHtml.replace("</main>", "</main>" + blogListHtml(pages.filter((p) => p.section === cfg.blogSection)));
    }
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
      navHtml,
      footerHtml,
      contentHtml,
      renameMap,
      quote,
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
}

main();
