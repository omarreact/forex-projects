#!/usr/bin/env node
/**
 * Build a static site from Markdown copy and a mapped Webflow layout.
 * Usage: node scripts/build-site.js <site-slug>
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const matter = require("gray-matter");

const ROOT = path.resolve(__dirname, "..");
const { getSiteDir } = require("./site-paths");
// Custom home pages. Each returns null when its copy no longer has the expected sections;
// the page then falls back to the template layout.
const fsHome = (f) => (fs.existsSync(path.join(__dirname, "layouts", f + ".js")) ? require("./layouts/" + f) : null);
const HOMES = {
  kovra: { key: "glb", page: fsHome("home-glb") },
  sinora: { key: "glf", page: fsHome("home-glf") },
  introx: { key: "fbt", page: fsHome("home-fbt") },
  fundoro: { key: "fbtc", page: fsHome("home-fbtc") },
};
// Custom inner pages, same rule: null means the template layout is used.
const INNER = { fundoro: fsHome("inner-fbtc") };
const { plan } = require("./layouts/plan");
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
    template: path.join(getSiteDir("greylabelbroker-com"), "refarence", "template", "kovra-site"),
    family: "kovra",
    domain: "greylabelbroker.com",
    tidySeo: true,
    samplePost: "/blog/sample-post/",
    origin: "https://www.greylabelbroker.com",
    publicOrigin: "https://glbroker.vercel.app",
  },
  "greylabelforex-org": {
    template: path.join(getSiteDir("greylabelforex-org"), "refarence", "template", "sinora"),
    family: "sinora",
    domain: "greylabelforex.org",
    origin: "https://www.greylabelforex.org",
    publicOrigin: "https://glforex.vercel.app",
  },
  "forexbrokertech-net": {
    template: path.join(getSiteDir("forexbrokertech-net"), "refarence", "template", "introx1"),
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
    template: path.join(getSiteDir("forexbrokertechnology-com"), "refarence", "template", "fundoro"),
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

/** Menu and footer label: the page title without internal planning notes such as "(index)". */
function menuLabel(title) {
  return String(title).replace(/\s*\((?:index|process|main room|html)\)\s*$/i, "").trim();
}

/** <title>: the page's H1, with the brand when it fits. Never cut in the middle of a phrase. */
function seoTitle(h1, label, brandName, tidy, isHome) {
  const clean = h1.replace(/\s+/g, " ").trim();
  if (tidy) return tidySeoTitle(clean, label, brandName, isHome);
  const withBrand = (t) => (t.toLowerCase().includes(brandName.toLowerCase()) ? t : `${t} | ${brandName}`);
  // Slogan-style H1s that never name the page's subject use the page name instead.
  const key = label.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  const about = key.length === 0 || key.some((w) => clean.toLowerCase().includes(w.replace(/s$/, "")));
  if (!about) return withBrand(label);
  if (withBrand(clean).length <= 65) return withBrand(clean);
  const head = (clean.match(/^(.{18,}?)(?:\s[–—-]\s?|:\s|\?\s)/) || [])[1];
  if (head && withBrand(head).length <= 65) return withBrand(head);
  if (clean.length <= 70) return clean;
  return head || clean;
}

// greylabelbroker.com: titles keep the page subject and stay inside what search results show.
function tidySeoTitle(clean, label, brandName, isHome) {
  const withBrand = (t) => (t.toLowerCase().includes(brandName.toLowerCase()) ? t : `${t} | ${brandName}`);
  if (isHome) return clean.length <= 65 ? withBrand(clean) : brandName;
  const key = label.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  if (key.length && !key.some((w) => clean.toLowerCase().includes(w.replace(/s$/, "")))) return withBrand(label);
  if (withBrand(clean).length <= 65) return withBrand(clean);
  const cuts = [];
  const head = (clean.match(/^(.{8,}?)(?:\s[–—-]\s?|:\s|\?\s)/) || [])[1];
  if (head) cuts.push(head);
  const re = /\s(?:That|Which|While|Without|When|So|With|for|to|on|Built|Chosen|Planned|Done|Keeps?)\s/g;
  let m;
  while ((m = re.exec(clean))) cuts.push(clean.slice(0, m.index));
  if (head && withBrand(head).length <= 65) return withBrand(head);
  const ok = cuts.map((c) => c.replace(/[\s,;:–—-]+$/, "")).filter((c) => c.length >= 14 && !c.includes(": ")).sort((a, b) => b.length - a.length);
  for (const c of ok) if (withBrand(c).length <= 65) return withBrand(c);
  for (const c of ok) if (c.length <= 65) return c;
  return clean.length <= 70 ? clean : clean.slice(0, 64).replace(/\s+\S*$/, "");
}

/** Meta description: whole sentences from the start of the page, up to about 160 characters. */
function seoDescription(body, tidy) {
  const d = seoDescriptionRaw(body, tidy);
  if (!tidy || d.length <= 165) return d;
  const cut = d.slice(0, 160).match(/^(.*[.!?])\s/) || d.slice(0, 158).match(/^(.*[^,;:–—-])[,;:–—]\s/);
  return cut && cut[1].length >= 70 ? cut[1].replace(/[^.!?]$/, "$&.") : d.slice(0, 157).replace(/[\s,;:–-]+\S*$/, "") + "…";
}
function seoDescriptionRaw(body, tidy) {
  const plain = body
    .split("\n")
    .filter((l) => !/^\s*(#|\||---|!\[)/.test(l) && !/ \| .* \| /.test(l))
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/[#*_`✔]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const sentences = plain.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [plain];
  let out = "";
  for (const one of sentences) {
    const next = (out + " " + one.trim()).trim();
    if (next.length > 160) break;
    out = next;
    if (out.length >= 110) break;
  }
  if (out.length >= 70) return out;
  if (plain.length <= 160) return plain;
  if (tidy) {
    // A short opening sentence plus the next one would pass 160: keep whole sentences, or end the next at a clause.
    const first = (sentences[0] || "").trim();
    const second = (sentences[1] || "").trim();
    const room = 158 - first.length - 1;
    const clause = second.slice(0, room).match(/^(.*[^,;:–—-])[,;:–—]\s/);
    if (clause && clause[1].length >= 30) return `${first} ${clause[1]}.`.replace(/\.\.$/, ".");
    if (first.length >= 40) return first;
  }
  return plain.slice(0, 157).replace(/[\s,;:–-]+\S*$/, "") + "…";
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

const FOOTER_TITLE = {
  "trading-platforms": "Platforms",
  "forex-company-license": "Company and License",
  "branding-marketing": "Branding and Marketing",
  "tools-for-brokers": "Broker Tools",
};

function headerPages(pages, sections) {
  return pages.filter((p) => sections.includes(p.section) && p.href !== "/" && p.href !== "/get-quote/");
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

const SITE_SCRIPT = `<script>
(function () {
  var menuBtn = document.querySelector(".nav-menu-button");
  var nav = menuBtn ? (menuBtn.closest("[role=banner]") || document.querySelector(".navbar")) : null;
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !nav.classList.contains("is-open")) return;
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    });
  }
  // Footer groups fold up on phones and stay open on wider screens.
  var folds = document.querySelectorAll(".ft-col");
  if (folds.length && window.matchMedia) {
    var narrow = matchMedia("(max-width: 767px)");
    var fold = function () { folds.forEach(function (d) { d.open = !narrow.matches; }); };
    fold();
    if (narrow.addEventListener) narrow.addEventListener("change", fold);
  }
  document.querySelectorAll(".nav-drop-toggle").forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      if (document.documentElement.classList.contains("mm-js")) return;
      event.preventDefault();
      event.stopPropagation();
      var drop = btn.closest(".nav-drop");
      var open = drop.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  // FAQ: one handler for every template. It runs in the capture phase so the template's own
  // interaction does not also fire, which used to leave answers stuck open.
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function toggleFaq(q) {
    var item = q.parentElement;
    var a = item.querySelector(".tpl-faq-a,.faq-description-wrapper");
    var open = !item.classList.contains("is-open");
    q.setAttribute("aria-expanded", open ? "true" : "false");
    if (!a) return;
    a.style.height = a.style.opacity = "";
    if (open) item.classList.add("is-open");
    var h = a.scrollHeight;
    if (calm || !a.animate) { item.classList.toggle("is-open", open); return; }
    a.style.overflow = "hidden";
    var run = a.animate(open ? [{ height: "0px" }, { height: h + "px" }] : [{ height: h + "px" }, { height: "0px" }], { duration: 260, easing: "ease-out" });
    run.onfinish = function () { a.style.overflow = ""; if (q.getAttribute("aria-expanded") === "false") item.classList.remove("is-open"); };
  }
  document.addEventListener("click", function (event) {
    var q = event.target.closest && event.target.closest("[data-faq-q]");
    if (q) { event.stopPropagation(); toggleFaq(q); }
  }, true);
  document.addEventListener("keydown", function (event) {
    var q = event.target.closest && event.target.closest("[data-faq-q]");
    if (q && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); event.stopPropagation(); toggleFaq(q); }
  }, true);
})();
</script>`;

const SINORA_FONT_FACES = `@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-cyrillic.woff2") format("woff2");unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-latin-ext.woff2") format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-greek.woff2") format("woff2");unicode-range:U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-vietnamese.woff2") format("woff2");unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-latin.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Inter Tight";font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-tight-latin-ext.woff2") format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:"Inter Tight";font-style:normal;font-weight:400;font-display:swap;src:url("../fonts/inter-tight-latin.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
`;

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

/** Sitemap page: the listed page names become links to those pages. */
function linkSitemap(parsed, pages, items) {
  const norm = (t) => t.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/\band\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
  const byLabel = new Map([["blog", "/blog/"], ["contact us", "/contact/"]]);
  for (const p of pages) for (const l of [p.rawLabel, p.row.content_page.replace(/^\d+\s+-\s+/, "")]) if (!byLabel.has(norm(l))) byLabel.set(norm(l), p.href);
  const link = (name) => {
    const href = byLabel.get(norm(name));
    if (!href) console.warn(`Sitemap: no page called "${name}"`);
    return href ? `[${name}](${href})` : name;
  };
  const linkLine = (line) => {
      const m = line.match(/^(\s*[-*]\s+)([^:*]+?)(\s*:.*)?$/);
      if (m) return m[1] + link(m[2]) + (m[3] || "");
      // One line of names separated by commas.
      if (!line.includes(",") || /[.:?*]\s*$/.test(line.trim())) return line;
      const names = line.split(/,\s*/).map((x) => x.trim());
      const out = [];
      for (let i = 0; i < names.length; i++) {
        // A page name can itself contain a comma, such as "A-Book, B-Book and Hybrid".
        const pair = i + 1 < names.length ? `${names[i]}, ${names[i + 1]}` : "";
        if (!byLabel.has(norm(names[i])) && byLabel.has(norm(pair))) { out.push(link(pair)); i++; }
        else out.push(link(names[i]));
      }
      return out.join(", ");
  };
  for (const s of parsed.sections) {
    s.blocks = s.blocks.map(linkLine);
    // Lists under ### headings too (greylabelforex.org).
    if (items) for (const i of s.items) i.body = i.body.split("\n").map(linkLine).join("\n");
  }
}

/** Breadcrumb, FAQ and article data for search engines, taken only from what the page shows. */
function structuredData({ cfg, page, group, title, description, sections, ctx, brand, parsed }) {
  const out = [];
  const origin = cfg.origin;
  if (page.href !== "/") {
    const trail = [{ name: "Home", item: origin + "/" }];
    if (page.component === "article") trail.push({ name: "Blog", item: origin + cfg.blogIndex });
    else if (group && !group.hubless && group.hub.href !== page.href) trail.push({ name: group.hub.navLabel, item: origin + group.hub.href });
    trail.push({ name: page.navLabel, item: page.url });
    out.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })) });
  }
  const plain = (md) => shared.renderBlocks(shared.parseBlocks(md), { p: (h) => h + " ", ul: (x) => x.join("; ") + " ", ol: (x) => x.join("; ") + " ", table: () => "" })
    .replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  if (ctx.isFaq) {
    const qa = sections.filter((s) => shared.classify(s, ctx).kind === "faq").flatMap((s) => s.items).filter((i) => plain(i.body));
    if (qa.length) out.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map((i) => ({ "@type": "Question", name: i.title, acceptedAnswer: { "@type": "Answer", text: plain(i.body) } })) });
  }
  if (page.component === "article") {
    const org = { "@type": "Organization", name: brand.name, url: origin + "/" };
    out.push({ "@context": "https://schema.org", "@type": "BlogPosting", headline: parsed.h1, description, mainEntityOfPage: page.url, author: org, publisher: org });
  }
  return out;
}

function templatePage(L, opts) {
  const { cfg, page, pages, groups, quote, links, renameMap, brand, scripts, wfAttrs } = opts;
  const parsed = parseBody(shared.tidy(page.body));
  const home = pages.find((p) => p.href === "/") || pages[0];
  const homeParsed = parseBody(shared.tidy(home.body));
  const group = groups.find((g) => g.sections.includes(page.section));
  const firstHub = pages.find((p) => p.href !== "/" && p.href !== "/get-quote/" && String(p.level).toLowerCase() === "main");
  const heroLinks = [];
  if (quote) heroLinks.push({ href: quote.href, label: quote.navLabel });
  if (firstHub) heroLinks.push({ href: firstHub.href, label: firstHub.navLabel });
  const ctx = {
    domain: brand.name,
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
    homeSummary: home.data.summary || seoDescription(home.body),
    isLegal: page.component === "legal",
    groupShort: false,
    heroLinks,
    // The long "More" group is split by subject, so every footer column has its own title.
    footerGroups: groups.flatMap((g) => {
      const cols = [];
      for (const p of g.list) {
        const title = g.hubless && g.sections.length > 1 ? FOOTER_TITLE[p.section.replace(/^\d+-/, "")] || "Resources" : g.label;
        let col = cols.find((c) => c.title === title);
        if (!col) cols.push((col = { title, links: [] }));
        col.links.push({ href: p.href, label: p.navLabel });
      }
      return cols;
    }),
  };
  // Home banners stay short: headline, a short lead and the buttons.
    let intro = shared.splitIntro(parsed.intro, page.href === "/" || INNER[cfg.family] ? { maxWords: 26 } : null);
  // greylabelbroker.com inner banners show only the route, the title and a short subheading:
  // the whole intro opens the page body instead.
  if (cfg.family === "kovra" && page.href !== "/" && page.component !== "article" && intro.lead) intro = { lead: "", rest: [{ t: "p", html: intro.lead }].concat(intro.rest) };
  if (page.href === "/sitemap/") linkSitemap(parsed, pages, cfg.family === "sinora");
  const sections = shared.restructure(parsed.sections, ctx);
  const LEGAL = ["/privacy-policy/", "/terms-and-conditions/", "/risk-disclosure/", "/sitemap/"];
  const privacy = pages.find((p) => p.href === "/privacy-policy/");
  const legal = pages.filter((p) => LEGAL.includes(p.href)).map((p) => ({ href: p.href, label: p.navLabel }));
  ctx.legalLinks = legal;
  const posts = cfg.blogSection ? pages.filter((p) => p.section === cfg.blogSection) : [];
  let main = "";
  let after = "";
  const inner = INNER[cfg.family] && page.href !== "/" && page.component === "sections" ? INNER[cfg.family](ctx, parsed.h1, intro, sections, page.href === "/get-quote/" ? brand.form("quote", privacy && privacy.href) : "") : null;
  if (inner) {
    main = inner;
    ctx.homeAssets = HOMES[cfg.family].key;
  } else if (page.component === "post" && L.post) {
    ctx.blogHref = cfg.blogIndex || "/blog/";
    main = L.post(ctx);
  } else if (page.component === "article") {
    ctx.classify = (sec) => shared.classify(sec, ctx);
    ctx.blogHref = cfg.blogIndex;
    ctx.readMinutes = Math.max(1, Math.round((page.body.match(/\S+/g) || []).length / 220));
    const at = posts.indexOf(page);
    main = L.article(ctx, parsed.h1, intro.lead, intro.rest, sections);
    after = L.moreArticles(ctx, [1, 2, 3].map((k) => posts[(at + k) % posts.length]));
  } else {
    const custom = HOMES[cfg.family];
    const special = page.href === "/" && custom.page ? custom.page(ctx, parsed.h1, intro, sections) : null;
    if (page.href === "/" && !special) console.warn("Home page: the copy no longer matches the custom design, so the template layout is used.");
    // A layout with its own inner pages builds the whole <main> itself.
    const whole = !special && page.href !== "/" && L.page;
    const formKind = { "/get-quote/": "quote", "/contact/": "contact" }[page.href];
    main = special || (whole ? L.page(ctx, parsed.h1, intro, sections, formKind && brand.form(formKind, privacy && privacy.href)) : L.hero(ctx, parsed.h1, intro.lead));
    if (!whole && page.href === "/get-quote/") main += brand.form("quote", privacy && privacy.href);
    if (!whole && page.href === "/contact/") main += brand.form("contact", privacy && privacy.href);
    if (special) { ctx.homeAssets = custom.key; ctx.closed = !!L.page; }
    else if (whole) ctx.wholePage = true;
    else if (page.component === "legal") main += L.legal(ctx, intro.rest, sections);
    else {
      if (intro.rest.length) main += L.introRest(ctx, intro.rest);
      if (page.href === "/sitemap/") sections.forEach((sec, n) => { main += L.section(ctx, sec, shared.classify(sec, ctx), n); });
      else {
        const planned = plan(cfg.family, sections, ctx);
        if (process.env.SHOW_PLAN) console.log(page.href, planned.map((x) => `${x.slot}${x.secs.length > 1 ? "×" + x.secs.length : ""}`).join(" "));
        planned.forEach((x, n) => {
          main += x.slot === "auto" ? L.section(ctx, x.secs[0], shared.classify(x.secs[0], ctx), n) : L.slot(ctx, x.slot, x.secs, n);
        });
      }
    }
    // Layout extras on generated pages: gradient subheadings and icons.
    if (L.decorate && !ctx.homeAssets) main = L.decorate(main, ctx);
    if (posts.length && page.href === cfg.blogIndex && !ctx.wholePage) after = L.blogList(ctx, posts);
  }
  const title = page.seoTitle || page.data.seo_title || (page.component === "article" ? parsed.h1 : seoTitle(parsed.h1, page.navLabel, brand.name, cfg.tidySeo, page.href === "/"));
  const description = page.seoDescription || page.data.description || seoDescription(shared.tidy(page.body), cfg.tidySeo);
  const ld = page.noindex ? [] : structuredData({ cfg, page, group, title, description, sections, ctx, brand, parsed });
  const headLinks = links.map((tag) => rootAsset(tag, renameMap)).join("\n");
  // Template animation runtime (jQuery, GSAP, ScrollTrigger, SplitText, Webflow interactions).
  // The home page with its own script does not use it.
  const bodyScripts = (ctx.homeAssets || L.ownMotion || L.noRuntime ? [] : scripts || []).map((tag) => rootAsset(tag, renameMap)).join("\n");
  // Layouts with their own motion: elements start hidden only when this runs and motion is allowed.
  const motionHead = L.ownMotion ? `<script>(function(d){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("mo");setTimeout(function(){if(!window.__mo)d.classList.remove("mo")},2500)}catch(e){}})(document.documentElement)</script>\n` : "";
  let html = `<!DOCTYPE html>
<html lang="en"${wfAttrs || ""}${page.component === "post" ? " data-template-page" : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(page.url)}">`}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(page.url)}">
<meta property="og:type" content="${page.component === "article" ? "article" : "website"}">
${brand.head(page, cfg.publicOrigin || cfg.origin)}
${ld.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>\n`).join("")}${headLinks}
${motionHead}<link rel="stylesheet" href="/css/custom.css">${ctx.homeAssets ? '\n<link rel="stylesheet" href="/brand/home-' + ctx.homeAssets + '.css">' : ""}
</head>
<body class="tpl-page">
<div class="page-wrapper">
${L.header(ctx)}
<main class="page-content" data-page-content>
${main}
</main>
${after.replace(/<section /, `<section aria-label="Articles" `)}
${(ctx.closed ? "" : L.cta(ctx)).replace(/^<section /, '<section aria-label="Get started" ')}
${L.footer(ctx)}
${L.ownsLegal ? "" : brand.legalBar(legal)}
</div>
${bodyScripts}
<script>try{if(window.gsap&&matchMedia("(prefers-reduced-motion: reduce)").matches){gsap.globalTimeline.timeScale(1000);if(window.ScrollTrigger){ScrollTrigger.getAll().forEach(function(t){t.animation&&t.animation.progress(1)})}}}catch(e){}</script>
${SITE_SCRIPT}
${brand.script}${L.siteJs ? '\n<script src="/brand/glb-site.js" defer></script>' : ""}${ctx.homeAssets ? `\n<script src="/brand/${ctx.homeAssets === "glb" ? "home-glb" : "home"}.js" defer></script>` : ""}
</body>
</html>
`;
  html = brand.postProcess(html, page.href);
  for (const [from, to] of renameMap) html = html.split(from).join(to);
  return html;
}

/** 404.html: Vercel serves it for unknown addresses. */
function notFoundPage(pages, buildDir, template) {
  const home = pages.find((p) => p.href === "/");
  const links = ["/", "/get-quote/", "/contact/", "/sitemap/"].map((h) => pages.find((p) => p.href === h)).filter(Boolean);
  return {
    ...home,
    href: "/404.html",
    outFile: path.join(buildDir, "404.html"),
    noindex: true,
    level: "Sub",
    section: "",
    navLabel: "Page not found",
    layout: fs.existsSync(path.join(template, "404.html")) ? "404.html" : home.layout,
    component: "sections",
    seoTitle: "Page not found",
    seoDescription: "The page you are looking for does not exist or has moved.",
    body: `# Page not found\n\nThe page you are looking for does not exist or has moved.\n\nTry one of these pages instead: ${links.map((p) => `[${p.href === "/" ? "Home" : p.navLabel}](${p.href})`).join(", ")}.\n`,
  };
}

/** Sample single blog post: the design for the WordPress post template. Not in the menu or the sitemap. */
function samplePostPage(pages, buildDir, cfg) {
  const blog = pages.find((p) => p.href === (cfg.blogIndex || "/blog/")) || pages[0];
  const href = cfg.samplePost;
  return {
    ...blog,
    href,
    url: cfg.origin + href,
    outFile: path.join(buildDir, href.slice(1), "index.html"),
    noindex: true,
    component: "post",
    navLabel: "Sample post",
    seoTitle: "Grey Label or White Label: How to Choose | Grey Label Broker Blog",
    seoDescription: "A practical way to choose between a grey label and a white label for your first brokerage setup, from first clients to full control.",
    body: "# Grey Label or White Label: How to Choose Your First Brokerage Setup\n",
  };
}

function main() {
  const site = process.argv[2];
  const cfg = SITES[site];
  if (!cfg) {
    console.error("Unknown site. Use one of: " + Object.keys(SITES).join(", "));
    process.exit(1);
  }
  const siteDir = getSiteDir(site);
  const buildDir = path.join(siteDir, "html", "site");
  fs.rmSync(buildDir, { recursive: true, force: true });
  fs.mkdirSync(buildDir, { recursive: true });
  for (const dir of ["css", "js", "images", "fonts"]) {
    copyDir(path.join(cfg.template, dir), path.join(buildDir, dir));
  }
  const renameMap = neutralizeBuild(buildDir);
  if (cfg.family === "sinora") installSinoraFonts(buildDir);
  const brand = brandLayer.load(site, cfg);
  const L = LAYOUTS[cfg.family](cfg.template, brand);
  fs.writeFileSync(path.join(buildDir, "css", "custom.css"), `${cfg.family === "sinora" ? SINORA_FONT_FACES : ""}/* Layout fixes and extra styles for the generated pages. */\n${L.css}${brand.css}`);
  brand.writeAssets(buildDir);
  if (L.siteJs) fs.writeFileSync(path.join(buildDir, "brand", "glb-site.js"), L.siteJs);

  const mapRows = parseCsv(fs.readFileSync(path.join(siteDir, "content", "mapping", "page-map.csv"), "utf8"));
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
    const rawLabel = String(parsed.data.title || row.content_page.replace(/^\d+\s+-\s+/, ""));
    return {
      row,
      file,
      data: parsed.data,
      body: parsed.content,
      order,
      level: parsed.data.level || "Sub",
      section: parsed.data.section || row.section,
      rawLabel,
      navLabel: menuLabel(rawLabel),
      // Which page layout to use: sections (default), legal or article. Set in page-map.csv.
      component: row.component || "sections",
      href: urlToHref(parsed.data.url || row.content_url),
      url: parsed.data.url || row.content_url,
      layout: row.template_page,
    };
  });

  if (pages.length !== mapRows.length || mdFiles.length !== mapRows.length) {
    throw new Error(`Expected ${mapRows.length} pages, found ${pages.length} mapped and ${mdFiles.length} markdown files`);
  }

  const quote = pages.find((p) => p.href === "/get-quote/");
  const layoutCache = new Map();

  for (const page of [...pages, notFoundPage(pages, buildDir, cfg.template)].concat(cfg.samplePost ? [samplePostPage(pages, buildDir, cfg)] : [])) {
    const layoutPath = path.join(cfg.template, page.layout);
    if (!layoutCache.has(page.layout)) {
      layoutCache.set(page.layout, fs.readFileSync(layoutPath, "utf8"));
    }
    const layoutHtml = layoutCache.get(page.layout);
    const assets = extractHeadAssets(layoutHtml);
    const outFile = page.outFile || urlToFile(buildDir, page.url);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, templatePage(L, { cfg, page, pages, groups: navGroupsFor(pages, cfg.nav), quote, links: assets.links, renameMap, brand, scripts: assets.scripts, wfAttrs: assets.wfAttrs }));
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
