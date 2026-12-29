/**
 * Brand layer used by scripts/build-site.js.
 * Writes each brand's assets into build/brand/, swaps template logos and demo images,
 * adds the quote and contact forms, the legal footer row and the head tags.
 */
const fs = require("fs");
const path = require("path");
const art = require("./art");
const photos = require("./photos");
const HERO_PHOTO = { glb: "1768055104895-e6185762f2a9", glf: "1629339942248-45d4b10c8c2f", fbt: "1558494949-ef010cbdcc31", fbtc: "1449157291145-7efd050a4d0e" };
const { BRANDS, SYMBOL } = require("./brands");
const finish = require("./finish");
// Sites that already have the motion layer. They go live one at a time.
const MOTION_SITES = ["glf", "fbt", "fbtc"];

// Example rules a visitor can try on forexbrokertechnology.com's risk management page.
const riskTester = () => `<!--d--><section class="fbtc-rrt" aria-labelledby="fbtc-rrt-t"><h2 class="fbtc-rrt-title" id="fbtc-rrt-t">Try a risk rule</h2><p class="fbtc-rrt-intro">Pick a client group and move the market. Each group has its own limits, so the same move can trigger a different response.</p><div data-live><div class="fbtc-rrt-groups" role="group" aria-label="Client group">${["Standard", "Pro", "VIP"].map((g, i) => `<button type="button" class="fbtc-rrt-group" data-group="${g}" aria-pressed="${i === 0}">${g}</button>`).join("")}</div><label class="fbtc-rrt-label" for="fbtc-rrt-move"><span>Market move</span><output for="fbtc-rrt-move">0.0%</output></label><input type="range" class="fbtc-rrt-slider" id="fbtc-rrt-move" min="0" max="10" step="0.1" value="0"></div><ul class="fbtc-rrt-stages"><li><b>Normal</b><span>Monitored in real time</span></li><li><b>Alert sent</b><span data-alert>When a threshold is crossed</span></li><li><b>Automatic control</b><span data-control>When the limit is reached</span></li></ul><div data-live><p class="fbtc-rrt-bar-label">Margin level</p><div class="fbtc-rrt-bar" aria-hidden="true"><i style="width:100%"></i></div><p class="fbtc-rrt-status" aria-live="polite"></p></div><p class="fbtc-rrt-note">Illustrative example, not real client data or trading advice.</p></section><!--/d-->`;

// The path of one order, shown on forexbrokertech.net's liquidity bridge page.
const ORDER_PATH = [
  ["Order from client", "A trader places an order on your MT4 or MT5 platform, and it reaches your trading server."],
  ["Bridge routing", "The bridge applies your routing rules by group, size, symbol or trader behavior, then sends the order on."],
  ["Provider fill", "Feeds from several providers are aggregated for the best bid and ask, and the order is filled."],
  ["Back to the platform", "The fill and price flow back through the bridge to your server, and the trader sees the result."],
];
const orderPath = () => `<!--d--><section class="fbt-lbf" aria-label="Path of an order"><h2 class="fbt-lbf-title">Follow one order through the bridge</h2><p class="fbt-lbf-intro">Tap a step, or play the whole path.</p><div class="fbt-lbf-steps" role="group" aria-label="Steps">${ORDER_PATH.map(([t], i) => `<button type="button" class="fbt-lbf-step" aria-pressed="false"><span class="fbt-lbf-num">${i + 1}</span><span>${t}</span></button>`).join("")}</div><div class="fbt-lbf-track" aria-hidden="true"><i></i></div><div class="fbt-lbf-detail" aria-live="polite">${ORDER_PATH.map(([t, d]) => `<div data-note><strong>${t}</strong><p>${d}</p></div>`).join("")}</div><button type="button" class="fbt-lbf-play" hidden>Play the order</button></section><!--/d-->`;

const ROOT = path.resolve(__dirname, "..", "..");
const { getSiteDir } = require("../site-paths");
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const SERVICES = {
  glb: ["Grey label", "White label", "MT4/MT5 admin licence", "Turnkey brokerage", "Liquidity and bridge", "CRM and client portal", "Company and licence", "Other"],
  glf: ["Grey label", "White label", "MT4/MT5 admin licence", "Turnkey brokerage", "Liquidity and bridge", "CRM and client portal", "Company and licence", "Other"],
  fbt: ["Grey label", "White label", "MT4/MT5 admin licence", "Turnkey brokerage", "Liquidity and bridge", "CRM and client portal", "Company and licence", "Other"],
  fbtc: ["MT4/MT5 integrations", "Data feeds", "Liquidity and bridge", "Risk management", "Forex CRM and payments", "Dedicated servers", "Web, logo and marketing", "Company formation", "Other"],
};

const VISUAL_ORDER = ["terminal", "crm", "flow", "payments", "risk", "servers", "launch"];
// Pick the illustration that matches a section's topic; fall back to a rotation.
const TOPICS = [
  [/liquidit|bridge|a-book|b-book|hybrid|prime of prime|pop\b|execution|aggregat/i, 2],
  [/payment|deposit|withdraw|psp|gateway|bank|merchant/i, 3],
  [/risk|exposure|margin|compliance|kyc|security|secure/i, 4],
  [/crm|client|portal|back.?office|admin|ib\b|affiliate|report|analytic|account/i, 1],
  [/server|hosting|infrastructure|uptime|data.?feed|latency|cloud|scal/i, 5],
  [/launch|day|week|step|process|setup|start|timeline|onboard|how it works|get started/i, 6],
  [/platform|mt4|mt5|terminal|trader|trading|white label|grey label|plugin|api|app\b|web trader/i, 0],
];
const COVER_LABELS = ["Guides", "Breakdowns", "Platforms", "CRM", "Operations", "Risk", "Portals", "Labels", "Mobile"];

// Reveal timings copied from each template's Webflow interactions.
const MOTION_BASE = {
  single: "main h2, main .tpl-h2, main .tpl-split-title, main .section-subtitle, main .subtitle-wrapper, main .eyebrow, main .bf-photo, main .tpl-prose > p:first-of-type, main .bf-form-section",
  group: "main .tpl-cards, main .tpl-card-grid, main .tpl-list, main .grid-3, main .grid-2, main .grid-4, footer .footer-col-wrapper, footer .footer-grid",
  panel: "main .cta-panel, main .aurora-panel, main .cta-content-wrap, main .tpl-cta",
  skip: "header, nav, .w-nav",
  y: 32, dur: 0.8, ease: "power2.out", stagger: 0.12, start: "top 90%",
};
const MOTION = {
  default: MOTION_BASE,
  glb: { ...MOTION_BASE, y: 24, dur: 0.8, start: "top 90%", stagger: 0.1 },
  glf: { ...MOTION_BASE, y: 40, dur: 0.9, start: "top 88%", stagger: 0.12 },
  fbt: { ...MOTION_BASE, y: 40, dur: 0.7, start: "top 95%", stagger: 0.08, ease: "power3.out" },
  fbtc: { ...MOTION_BASE, y: 30, dur: 0.8, start: "top 90%", stagger: 0.1 },
};

function load(site, cfg) {
  const b = BRANDS[site];
  if (!b) return null;
  const p = b.palette;
  const symbol = (s) => SYMBOL[b.key](s);
  const brandDir = path.join(getSiteDir(site), "refarence", "brand");

  function writeAssets(buildDir) {
    const out = path.join(buildDir, "brand");
    const artDir = path.join(out, "art");
    fs.mkdirSync(artDir, { recursive: true });
    // Committed assets: fonts and raster icons.
    if (fs.existsSync(brandDir)) copyDir(brandDir, out);
    // A site icon at the root, where browsers and search engines ask for it first.
    if (fs.existsSync(path.join(brandDir, "favicon.ico"))) fs.copyFileSync(path.join(brandDir, "favicon.ico"), path.join(buildDir, "favicon.ico"));
    // Shared photo library (unreferenced files are pruned after the build).
    const lib = path.join(ROOT, "shared", "photos");
    fs.mkdirSync(path.join(out, "photos"), { recursive: true });
    for (const f of fs.readdirSync(lib)) if (f.endsWith(".webp")) fs.copyFileSync(path.join(lib, f), path.join(out, "photos", f));
    // Interactive banner layer (shared by every site that has a hero video).
    if (b.key === "glb") for (const f of ["home-glb.css", "home-glb.js"]) fs.copyFileSync(path.join(__dirname, f), path.join(out, f));
    else for (const [from, to] of [[`home-${b.key}.css`], ...(MOTION_SITES.includes(b.key) ? [["home.js"], ["motion.js"], [`home-${b.key}.js`]] : [["home-before.js", "home.js"]])]) if (fs.existsSync(path.join(__dirname, from))) fs.copyFileSync(path.join(__dirname, from), path.join(out, to || from));
    // forexbrokertechnology.com: all pages share one stylesheet and one script.
    if (b.key === "fbtc") for (const x of ["css", "js"]) fs.appendFileSync(path.join(out, `home-fbtc.${x}`), "\n" + fs.readFileSync(path.join(__dirname, `inner-fbtc.${x}`), "utf8"));
    for (const f of { glf: ["nav-glf.js", "mega-menu.js", "inner-glf.css", "inner-glf.js"], fbt: ["flow-fbt.js", "mega-fbt.js"], fbtc: ["risk-fbtc.js", "mega-menu.js"] }[b.key] || []) fs.copyFileSync(path.join(__dirname, f), path.join(out, f));
    if (hasVideo) fs.copyFileSync(path.join(__dirname, "hero-motion.js"), path.join(out, "hero-motion.js"));
    const heroSvg = b.hero === "launch" ? art.launch(p) : b.hero === "sessions" ? art.sessions(p) : b.hero === "architecture" ? art.architecture(p) : art.stack(p);
    fs.writeFileSync(path.join(artDir, "hero.svg"), heroSvg);
    VISUAL_ORDER.forEach((name, i) => fs.writeFileSync(path.join(artDir, `v${i}.svg`), art[name]({ ...p, motion: false })));
    for (let i = 0; i < 4; i++) fs.writeFileSync(path.join(artDir, `chip${i}.svg`), art.chip(p, i));
    COVER_LABELS.forEach((l, i) => fs.writeFileSync(path.join(artDir, `cover${i}.svg`), art.cover(p, i, l)));
    if (b.key === "fbtc") fs.writeFileSync(path.join(artDir, "jurisdictions.svg"), art.jurisdictions(p));
    fs.writeFileSync(path.join(artDir, "blank.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/>`);
    // Named diagrams that fill empty columns on greylabelbroker.com pages.
    if (b.key === "glb") for (const n of ["terminal", "crm", "flow", "payments", "risk", "servers", "launch", "sessions", "architecture", "stack"]) fs.writeFileSync(path.join(artDir, `d-${n}.svg`), art[n]({ ...p, motion: false }));
    fs.writeFileSync(path.join(artDir, "symbol.svg"), symbol(64).replace(/currentColor/g, p.text === "#E8EDF3" || p.text === "#E6EDF5" ? "#E6EDF5" : p.text));
  }

  // Sites with a supplied logo (brand/logo-icon-128.png and logo-word.webp) use it as images:
  // the dark wordmark on light backgrounds and the light one in the footer.
  const hasLogoArt = fs.existsSync(path.join(brandDir, "logo-icon-128.png")) && fs.existsSync(path.join(brandDir, "logo-word.webp"));
  function logo() {
    if (hasLogoArt)
      return `<span class="bf-logo-mark is-art"><img src="/brand/logo-icon-128.png" width="40" height="40" alt=""></span><span class="bf-logo-word is-art"><img class="bf-wm-dark" src="/brand/logo-word.webp" width="836" height="96" alt=""><img class="bf-wm-light" src="/brand/logo-word-light.webp" width="836" height="96" alt=""></span>`;
    return `<span class="bf-logo-mark">${symbol(30)}</span><span class="bf-logo-word">${b.word}</span>`;
  }

  function heroArt() {
    // A real photo, with the brand's own diagram as a floating card (the ForexGreyLabel.io approach).
    const id = HERO_PHOTO[b.key];
    const card = b.hero === "architecture"
      ? `<div class="bf-hero-card bf-hero-card-wide bf-hero-inline">${art.architecture(p)}</div>`
      : `<div class="bf-hero-card"><img src="/brand/art/hero.svg" width="800" height="600" alt=""></div>`;
    return `<div class="bf-hero-art bf-hero-photo" data-bf-used="${id}"><img src="/brand/photos/${id}-1000x750.webp" srcset="/brand/photos/${id}-1000x750.webp 1000w, /brand/photos/${id}-1920x1080.webp 1920w" sizes="(max-width: 991px) 92vw, 640px" width="1000" height="750" alt="${esc(photos.alt(id))}" class="bf-hero-img" fetchpriority="high">${card}</div>`;
  }

  function visual(n, topic, cls) {
    // Placeholder resolved to a topic-matched photo in postProcess.
    return `<img src="/brand/art/v0.svg" data-bf-topic="${esc(String(topic || "").replace(/<[^>]+>/g, " ").slice(0, 240))}" data-bf-n="${n}" alt="" class="${cls || "bf-visual"}">`;
  }

  function placePhotos(html, href) {
    const used = new Set();
    const start = photos.seed(href);
    html.replace(/data-bf-used="([^"]+)"/g, (m, id) => used.add(id));
    // A photo already used as a section background is not repeated as a picture on the same page.
    html.replace(/--(?:sv-bg|bf-hdr):url\('\/brand\/photos\/([0-9a-z]+-[0-9a-z]+)-\d+x\d+\.webp'\)/g, (m, id) => used.add(id));
    let lastHeading = "";
    let n = start;
    // The photo strip is shown twice so it can loop; the second half must match the first.
    const strip = [];
    let clone = 0;
    const cloneAt = html.indexOf("data-bf-clone");
    return html.replace(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>|<img\b[^>]*src="\/brand\/art\/(?:v\d|cover\d)\.svg"[^>]*>/g, (tag, heading, offset) => {
      if (heading !== undefined) { lastHeading = heading.replace(/<[^>]+>/g, " "); return tag; }
      const cls = (tag.match(/class="([^"]*)"/) || [, ""])[1];
      const inStrip = cloneAt >= 0 && /features-tiecler-card/.test(tag);
      if (inStrip && offset > cloneAt) return photos.img(strip[clone++ % strip.length], `${cls} bf-photo`.trim());
      const t = (tag.match(/data-bf-topic="([^"]*)"/) || [])[1];
      const after = /cover\d/.test(tag) ? html.slice(offset, offset + 600).replace(/<[^>]+>/g, " ") : "";
      const id = photos.pick(t || after || lastHeading, b.key, used, n++);
      used.add(id);
      if (inStrip) strip.push(id);
      return photos.img(id, `${cls} bf-photo`.trim(), /data-bf-lead/.test(tag));
    });
  }

  function headerPhoto(html, href) {
    if (!["glb", "fbt"].includes(b.key) || /tpl-legal/.test(html)) return html;
    const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, ""])[1].replace(/<[^>]+>/g, " ");
    const id = photos.isUnique(b.key) ? photos.pickWide(b.key, photos.seed(href)) : photos.pick(h1, b.key, new Set(), photos.seed(href));
    const file = ["1920x1080", "960x540", "1000x750"].map((sz) => `${id}-${sz}.webp`).find((f) => fs.existsSync(path.join(ROOT, "shared", "photos", f)));
    return html.replace(/<section class="([^"]*(?:tpl-page-header|tpl-inner-hero)[^"]*)"/, (m, cls) => `<section class="${cls} bf-photo-header" style="--bf-hdr:url('/brand/photos/${file}')"`);
  }

  function form(kind, privacyHref) {
    const quote = kind === "quote";
    const key = process.env.WEB3FORMS_KEY || cfg.web3formsKey || "";
    const id = `bf-${kind}`;
    const field = (name, label, type, req, extra) =>
      `<div class="bf-field${extra && extra.wide ? " bf-wide" : ""}"><label for="${id}-${name}">${label}${req ? ' <span class="bf-req" aria-hidden="true">*</span>' : ' <span class="bf-opt">(optional)</span>'}</label>` +
      (type === "textarea"
        ? `<textarea id="${id}-${name}" name="${name}" rows="5"${req ? " required" : ""} aria-describedby="${id}-${name}-err"></textarea>`
        : type === "select"
        ? `<select id="${id}-${name}" name="${name}"${req ? " required" : ""} aria-describedby="${id}-${name}-err"><option value="">Choose one</option>${extra.options.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
        : `<input id="${id}-${name}" name="${name}" type="${type}"${req ? " required" : ""}${extra && extra.auto ? ` autocomplete="${extra.auto}"` : ""} aria-describedby="${id}-${name}-err">`) +
      `<p class="bf-err" id="${id}-${name}-err" aria-live="polite"></p></div>`;
    const consent = privacyHref
      ? `I agree that ${esc(b.name)} may use these details to reply to this enquiry, as set out in the <a href="${privacyHref}">privacy policy</a>.`
      : `I agree that ${esc(b.name)} may use these details to reply to this enquiry.`;
    return `<!--d--><section class="bf-form-section" aria-labelledby="${id}-title"><div class="bf-form-wrap">` +
      `<div class="bf-form-intro"><h2 id="${id}-title" class="bf-form-title">${quote ? "Request your quote" : "Send us a message"}</h2>` +
      `<p>${quote ? "Tell us about your plans. Fields marked * are required." : "We read every message. Fields marked * are required."}</p></div>` +
      `<form class="bf-form" id="${id}" novalidate data-key="${esc(key)}" data-subject="${esc((quote ? "Quote request" : "Contact message") + " from " + b.name + " website")}" data-from="${esc(b.name)} website">` +
      `<div class="bf-grid">` +
      field("name", "Full name", "text", true, { auto: "name" }) +
      field("email", "Work email", "email", true, { auto: "email" }) +
      field("company", "Company", "text", false, { auto: "organization" }) +
      field("phone", "Phone or WhatsApp", "tel", false, { auto: "tel" }) +
      (quote
        ? field("service", "What do you need?", "select", true, { options: SERVICES[b.key] }) +
          field("platform", "Platform", "select", false, { options: ["MT4", "MT5", "Both", "Not sure yet"] }) +
          field("timeline", "When do you want to launch?", "select", false, { options: ["Within 1 month", "1 to 3 months", "3 to 6 months", "Just researching"], wide: true })
        : "") +
      field("message", quote ? "Your plans" : "Message", "textarea", true, { wide: true }) +
      `</div>` +
      `<input type="checkbox" name="botcheck" class="bf-hp" tabindex="-1" autocomplete="off" aria-hidden="true">` +
      `<div class="bf-consent"><input type="checkbox" id="${id}-consent" name="consent" required aria-describedby="${id}-consent-err"><label for="${id}-consent">${consent}</label></div>` +
      `<p class="bf-err" id="${id}-consent-err" aria-live="polite"></p>` +
      `<button type="submit" class="bf-submit">${quote ? "Send quote request" : "Send message"}</button>` +
      `<p class="bf-status" role="status" aria-live="polite"></p>` +
      `</form></div></section><!--/d-->`;
  }

  function legalBar(legal) {
    if (!legal.length) return "";
    return `<div class="bf-legal" role="region" aria-label="Legal links"><div class="bf-legal-in"><span>Legal</span><nav aria-label="Legal">${legal.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join("")}</nav></div></div>`;
  }

  function head(page, origin) {
    const img = `${origin}/brand/og.png`;
    const ld = { "@context": "https://schema.org", "@type": "Organization", name: b.name, url: origin + "/", logo: `${origin}/brand/icon-512.png` };
    return [
      `<link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon-32.png">`,
      `<link rel="icon" type="image/png" sizes="48x48" href="/brand/favicon-48.png">`,
      `<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png">`,
      ...(fs.existsSync(path.join(brandDir, "favicon.ico")) ? [`<link rel="icon" href="/favicon.ico" sizes="any">`, `<link rel="icon" type="image/png" sizes="192x192" href="/brand/icon-192.png">`] : []),
      `<meta name="theme-color" content="${b.theme}">`,
      `<meta property="og:site_name" content="${esc(b.name)}">`,
      `<meta property="og:image" content="${img}">`,
      `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:image" content="${img}">`,
      page.href === "/" ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : "",
      `<link rel="preload" href="/brand/fonts/${firstFont()}" as="font" type="font/woff2" crossorigin>`,
      `<link rel="stylesheet" href="/brand/fonts/fonts.css">`,
    ].filter(Boolean).join("\n");
  }

  function firstFont() {
    const d = path.join(brandDir, "fonts");
    if (!fs.existsSync(d)) return "";
    // Preload the body text face (a regular 400 file when there is one).
    const list = fs.readdirSync(d).filter((f) => f.endsWith(".woff2")).sort();
    return list.find((f) => /-400\.woff2$/.test(f)) || list[0];
  }

  // Looping background video behind the home banner, with an interactive canvas
  // layer on top (scripts/brand/hero-motion.js). Sites opt in by having
  // brand/hero-video.mp4 and brand/hero-motion.json (made by render-hero-video.py).
  const hasVideo = fs.existsSync(path.join(brandDir, "hero-video.mp4")) && fs.existsSync(path.join(brandDir, "hero-motion.json"));
  function heroVideo(html) {
    if (!hasVideo) return html;
    const motion = fs.readFileSync(path.join(brandDir, "hero-motion.json"), "utf8").replace(/</g, "\\u003c");
    const sources = JSON.stringify({
      desktop: ["/brand/hero-video.webm", "/brand/hero-video.mp4"],
      mobile: ["/brand/hero-video-m.webm", "/brand/hero-video-m.mp4"],
    }).replace(/"/g, "&quot;");
    let done = false;
    // A layout can host the video in another section by giving it the class "bf-globe-host";
    // otherwise it goes behind the home banner.
    const elsewhere = /<section class="[^"]*\bbf-globe-host\b/.test(html);
    const host = elsewhere ? /<section class="([^"]*\bbf-globe-host\b[^"]*)">/ : /<section class="([^"]*tpl-home-hero[^"]*)">/;
    html = html.replace(host, (m, cls) => {
      done = true;
      return `<section class="${cls} bf-video-hero"><!--d--><div class="bf-hero-video" aria-hidden="true" data-sources="${sources}"><div class="bf-hv-stage"><video autoplay muted loop playsinline preload="none" disablepictureinpicture disableremoteplayback tabindex="-1"></video><canvas class="bf-hv-canvas"></canvas></div><div class="bf-hv-shade"></div></div><!--/d-->`;
    });
    if (!done) return html;
    // Fetch the poster early when it is the first thing painted in the banner.
    // greylabelforex.org has its own photo there, already marked as urgent.
    if (!elsewhere && b.key !== "glf") html = html.replace("</head>", `<link rel="preload" as="image" href="/brand/hero-video-poster-m.webp" type="image/webp" media="(max-width: 900px)" fetchpriority="high">\n<link rel="preload" as="image" href="/brand/hero-video-poster.webp" type="image/webp" media="(min-width: 901px)" fetchpriority="high">\n</head>`);
    return html.replace("</body>", `<script type="application/json" id="bf-motion-data">${motion}</script>\n<script src="/brand/hero-motion.js" defer></script>\n</body>`);
  }

  function postProcess(html, href) {
    if (b.key !== "glb") {
      // motion.js first: the home page scripts use its helpers.
      const motion = `<script src="/brand/motion.js" data-site="${b.key}" defer></script>\n`, homeJs = '<script src="/brand/home.js" defer></script>';
      html = finish(html);
      // "More" is a menu name, not a topic, so it says nothing above a page title.
      if (MOTION_SITES.includes(b.key)) html = html.replace(/<!--d-->((?:(?!<!--\/?d-->)[\s\S])*?)<!--\/d-->/g, (m, inner) => (inner.replace(/<[^>]+>/g, "").trim() === "More" ? "" : m));
      if (MOTION_SITES.includes(b.key)) html = html.includes(homeJs) ? html.replace(homeJs, `${motion}${homeJs}\n<script src="/brand/home-${b.key}.js" defer></script>`) : html.replace("</body>", `${motion}</body>`);
    }
    if (b.key === "fbt" && href === "/forex-liquidity/liquidity-bridge/") html = html.replace('<section class="in-sec is-alt"', (m) => orderPath() + m).replace("</body>", () => '<script src="/brand/flow-fbt.js" defer></script>\n</body>');
    if (b.key === "glf" && href !== "/") html = html.replace("</head>", () => '<link rel="stylesheet" href="/brand/inner-glf.css">\n</head>').replace("</body>", () => '<script src="/brand/inner-glf.js" defer></script>\n</body>');
    if (b.key === "glf") html = html.replace("</body>", () => '<script src="/brand/nav-glf.js" defer></script>\n<script src="/brand/mega-menu.js" defer></script>\n</body>');
    if (b.key === "fbt") html = html.replace("</body>", () => '<script src="/brand/mega-fbt.js" defer></script>\n</body>');
    if (b.key === "fbtc") html = html.replace("</body>", () => '<script src="/brand/mega-menu.js" defer></script>\n</body>');
    if (b.key === "fbtc" && href === "/risk-management/") {
      const at = html.indexOf("<section", html.indexOf("Core Features of Our Risk Management Platform"));
      if (at > 0) html = html.slice(0, at) + riskTester() + html.slice(at);
      html = html.replace("</body>", () => '<script src="/brand/risk-fbtc.js" defer></script>\n</body>');
    }
    for (const [from, to] of Object.entries(b.imageMap)) html = html.split(`/images/${from}`).join(`/brand/art/${to}`);
    html = placePhotos(headerPhoto(html, href), href);
    // Menus with many links open in two columns.
    html = html.replace(/<div class="nav-drop-panel">((?:<a [^>]*class="nav-dropdown-link[^>]*>[^<]*<\/a>)+)<\/div>/g, (m, links) => (links.split("<a ").length - 1 > 12 ? `<div class="nav-drop-panel bf-wide-panel">${links}</div>` : m));
    html = heroVideo(html);
    // Template favicons and web-clips give way to the brand set.
    // Attributes can come in any order (Webflow writes href first).
    html = html.replace(/<link\b(?=[^>]*\brel="(?:shortcut icon|icon|apple-touch-icon)")(?=[^>]*\bhref="\/images\/)[^>]*>\n?/g, "");
    // Logo anchors in header and footer: keep the anchor and its classes, swap its content.
    html = html.replace(/<a href="\/" class="([^"]*(?:tpl-brand|nav-logo)[^"]*)">[\s\S]*?<\/a>/g, (m, cls) => `<a href="/" class="${cls} bf-logo" aria-label="${esc(b.name)} home">${logo()}</a>`);
    return html;
  }

  const css = `
/* Brand layer: ${b.name} */
.bf-logo{display:inline-flex!important;align-items:center;gap:.55rem;text-decoration:none;color:inherit;white-space:nowrap}
.bf-logo-mark{display:inline-flex;flex:0 0 auto}
footer .bf-logo,.footer .bf-logo,.footer-section .bf-logo{color:#fff!important}
footer .bf-soft,.footer .bf-soft,.footer-section .bf-soft{color:#B8C0CC}
.tpl-footer-card .bf-logo{color:#0A1033!important}
.bf-logo-word{font-weight:600;font-size:1.05rem;letter-spacing:-.01em;line-height:1}
.bf-visual{display:block;width:100%;height:auto;border-radius:16px}
.bf-hero-art{width:100%}
.bf-hero-inline svg{display:block;width:100%;height:auto}
.bf-hero-photo{position:relative;padding:0 0 2.5rem 2.5rem;box-sizing:border-box}
.bf-hero-photo .bf-hero-img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:20px}
.bf-hero-card{position:absolute;left:0;bottom:0;width:52%;border-radius:14px;overflow:hidden;box-shadow:0 18px 40px rgba(10,16,30,.28);background:#fff}
.bf-hero-card img{display:block;width:100%;height:auto}
.bf-hero-card-wide{width:68%}
.bf-photo{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:16px}
@media (max-width:767px){.bf-hero-photo{padding:0 0 1.5rem 1rem}.bf-hero-card{width:62%}.bf-hero-card-wide{width:86%}}
:focus-visible{outline:3px solid var(--bf-focus);outline-offset:2px}
.nav-drop-toggle{min-width:24px;min-height:24px}
.tpl-tail{margin-top:1.5rem}
.tpl-steps .tpl-tail,.tpl-checks .tpl-tail,.features-content-wrapper .tpl-tail{max-width:50rem;margin-left:auto;margin-right:auto;text-align:center}
.bf-g{display:flex!important;flex-wrap:wrap;gap:var(--bf-gap,1.25rem)!important}
.bf-g>*{flex:1 1 max(250px,calc(25% - var(--bf-gap,1.25rem)));min-width:0;max-width:100%;box-sizing:border-box}
.bf-g3>*{flex-basis:max(260px,calc(33.333% - var(--bf-gap,1.25rem)))}
.bf-g2>*{flex-basis:max(280px,calc(50% - var(--bf-gap,1.25rem)))}
@media (min-width:1280px){.nav-drop:hover .bf-wide-panel,.nav-drop:focus-within .bf-wide-panel,.nav-drop.is-open .bf-wide-panel{display:block;columns:2;column-gap:.5rem;width:36rem;left:auto;right:-1rem;max-height:80vh}.bf-wide-panel .nav-dropdown-link{break-inside:avoid}}
.bf-form-section{background:var(--bf-bg);padding:4rem 1.25rem}
.bf-form-wrap{max-width:60rem;margin:0 auto;display:grid;gap:2rem}
.bf-form-title{margin:0 0 .4rem;color:var(--bf-ink);font-size:clamp(1.6rem,2.6vw,2.2rem);line-height:1.15}
.bf-form-intro p{margin:0;color:var(--bf-muted)}
.bf-form{background:var(--bf-surface);border:1px solid var(--bf-line);border-radius:calc(var(--bf-radius) * 2);padding:clamp(1.25rem,3vw,2.25rem)}
.bf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem 1.25rem}
.bf-field{display:flex;flex-direction:column;gap:.35rem}
.bf-wide{grid-column:1/-1}
.bf-field label,.bf-consent label{font-size:15px;font-weight:600;color:var(--bf-ink)}
.bf-req{color:var(--bf-primary)}
.bf-opt{font-weight:400;color:var(--bf-muted);font-size:13px}
.bf-field input,.bf-field select,.bf-field textarea{font:inherit;font-size:16px;min-height:48px;padding:.7rem .85rem;border:1px solid var(--bf-line);border-radius:var(--bf-radius);background:var(--bf-bg);color:var(--bf-ink);width:100%;box-sizing:border-box}
.bf-field textarea{min-height:140px;resize:vertical}
.bf-field [aria-invalid="true"]{border-color:#C9302C;box-shadow:0 0 0 1px #C9302C}
.bf-err{margin:0;min-height:1.1em;font-size:13px;color:#C9302C}
.bf-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}
.bf-consent{display:flex;gap:.6rem;align-items:flex-start;margin-top:1.25rem}
.bf-consent input{width:20px;height:20px;margin-top:.15rem;flex:0 0 auto;accent-color:var(--bf-primary)}
.bf-consent label{font-weight:400;font-size:14px;color:var(--bf-muted);line-height:1.5}
.bf-consent a{color:inherit;text-decoration:underline}
.bf-submit{margin-top:.75rem;min-height:48px;padding:.8rem 1.5rem;border:0;border-radius:var(--bf-radius);background:var(--bf-primary);color:var(--bf-primary-text);font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.bf-submit:hover{filter:brightness(1.07)}
.bf-submit[disabled]{opacity:.7;cursor:progress}
.bf-status{margin:.9rem 0 0;font-size:15px;color:var(--bf-ink)}
.bf-status.is-ok{color:#0B7A4B;font-weight:600}
.bf-status.is-bad{color:#C9302C}
.bf-legal{background:var(--bf-legal-bg,#0B1016);color:#C9D2DC;font-size:14px}
.bf-legal-in{max-width:75rem;margin:0 auto;padding:1rem 1.25rem;display:flex;flex-wrap:wrap;gap:.6rem 1.5rem;justify-content:space-between;align-items:center}
.bf-legal nav{display:flex;flex-wrap:wrap;gap:.4rem 1.25rem}
.bf-legal a{color:#fff;text-decoration:none;min-height:24px;display:inline-flex;align-items:center}
.bf-legal a:hover{text-decoration:underline}
@media (max-width:640px){.bf-grid{grid-template-columns:1fr}.bf-form-section{padding:2.5rem 1rem}}
@media (prefers-reduced-motion:reduce){.page-content .content-wrapper,.cta-section .content-wrapper,.page-content [data-w-id]{opacity:1!important;transform:none!important}}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
${hasVideo ? `.bf-video-hero{position:relative;isolation:isolate;overflow:hidden;background:var(--bf-video-bg,#071426)}
.bf-hero-video{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:var(--bf-video-bg,#071426) url(/brand/hero-video-poster.webp) 70% 50%/cover no-repeat}
.bf-hv-stage{position:absolute;inset:-3%;will-change:transform;transform-style:preserve-3d}
.bf-hero-video video,.bf-hv-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.bf-hero-video video{object-fit:cover;object-position:70% 50%;opacity:0;transition:opacity .8s ease}
.bf-hero-video.is-playing video{opacity:1}
.bf-hv-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,8,20,.84) 0%,rgba(3,8,20,.58) 44%,rgba(3,8,20,0) 72%),linear-gradient(0deg,rgba(3,8,20,.35) 0%,rgba(3,8,20,0) 22%)}
@media (max-width:900px){.bf-hero-video{background-image:url(/brand/hero-video-poster-m.webp);background-position:50% 100%}.bf-hero-video video{object-position:50% 100%}
.bf-hv-shade{background:linear-gradient(180deg,rgba(3,8,20,.84) 0%,rgba(3,8,20,.66) 48%,rgba(3,8,20,.18) 78%,rgba(3,8,20,.30) 100%)}}
.bf-video-hero h1,.bf-video-hero .heading-h1,.bf-video-hero .hero-heading{text-shadow:0 2px 28px rgba(0,0,0,.45)}
.bf-video-hero{--bf-video-bg:${b.key === "glf" ? "#080D24" : "#061A13"};--bf-cta-glow:${b.key === "glf" ? "rgba(40,107,255,.55)" : "rgba(17,122,69,.55)"}}
.bf-video-hero a.button-primary:not(.tpl-btn-light),.bf-video-hero a.secondary-button:not(.tpl-btn-light){box-shadow:0 12px 36px var(--bf-cta-glow)}
.bf-video-hero a.tpl-btn-light{box-shadow:0 10px 30px rgba(0,0,0,.25)}
.bf-video-hero h1,.bf-video-hero .heading-h1,.bf-video-hero p,.bf-video-hero .hero-text,.bf-video-hero .section-short-title,.bf-video-hero .mono-label{color:#fff!important}
.bf-video-hero p,.bf-video-hero .hero-text{color:rgba(255,255,255,.86)!important}
.tpl-home-hero.bf-video-hero .hero-heading,.tpl-home-hero.bf-video-hero .section-short-title,.tpl-home-hero.bf-video-hero h1{color:#fff!important}
.tpl-home-hero.bf-video-hero .home-hero-subheading,.tpl-home-hero.bf-video-hero .tpl-hero-lead{color:rgba(255,255,255,.86)!important}
.bf-video-hero{border-radius:0}
.bf-video-hero .eyebrow{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22)}
.bf-video-hero .section-title-icon{color:#FFB547}
.bf-video-hero .bf-hero-photo .bf-hero-img{display:none}
.bf-video-hero .bf-hero-photo{padding:0;display:flex;justify-content:center}
.bf-video-hero .bf-hero-card{position:relative;left:auto;bottom:auto;width:78%;max-width:470px;box-shadow:0 30px 70px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.14)}
@media (max-width:767px){.bf-video-hero .bf-hero-card{width:100%}}
` : ""}:root{--bf-legal-bg:${b.theme === "#1438F5" ? "#0A1033" : b.theme}}
${b.css}${b.key === "glb" ? "" : fs.readFileSync(path.join(__dirname, "finish.css"), "utf8") + (MOTION_SITES.includes(b.key) ? fs.readFileSync(path.join(__dirname, "motion.css"), "utf8") : "") + (["glf", "fbt", "fbtc"].includes(b.key) ? fs.readFileSync(path.join(__dirname, `extra-${b.key}.css`), "utf8") + (b.key === "fbt" ? fs.readFileSync(path.join(__dirname, "inner-fbt.css"), "utf8") : "") : "")}`;

  const script = `<script>
(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce)document.querySelectorAll('.bf-hero-video video').forEach(function(v){v.removeAttribute('autoplay');v.pause();});
if(reduce)document.querySelectorAll('.bf-hero-inline svg').forEach(function(s){if(s.pauseAnimations)s.pauseAnimations();});
document.querySelectorAll('form.bf-form').forEach(function(f){
${b.key === "glb" ? "" : `var from=new URLSearchParams(location.search);['service','platform','timeline'].forEach(function(n){var s=f.elements[n],v=from.get(n);if(s&&v&&[].some.call(s.options,function(o){return o.value===v;}))s.value=v;});
if(from.get('region')&&f.elements.message&&!f.elements.message.value)f.elements.message.value='Where I want to operate: '+from.get('region').slice(0,80);
`}var status=f.querySelector('.bf-status'),btn=f.querySelector('.bf-submit');
function setErr(el,msg){var e=document.getElementById(el.getAttribute('aria-describedby'));if(e)e.textContent=msg||'';if(msg)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');}
function check(el){var v=(el.value||'').trim();if(el.type==='checkbox'){if(el.required&&!el.checked){setErr(el,'Please tick this box to continue.');return false;}setErr(el,'');return true;}
if(el.required&&!v){setErr(el,'This field is required.');return false;}
if(el.type==='email'&&v&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(v)){setErr(el,'Enter a valid email address, like name@company.com.');return false;}
if(el.type==='tel'&&v&&!/^[+()\\d\\s.-]{6,20}$/.test(v)){setErr(el,'Enter a valid phone number.');return false;}
setErr(el,'');return true;}
var fields=[].slice.call(f.querySelectorAll('input:not(.bf-hp),select,textarea'));
fields.forEach(function(el){el.addEventListener(el.type==='checkbox'||el.tagName==='SELECT'?'change':'blur',function(){check(el);});el.addEventListener('input',function(){if(el.getAttribute('aria-invalid'))check(el);});});
f.addEventListener('submit',function(ev){ev.preventDefault();status.className='bf-status';status.textContent='';
var ok=true,first=null;fields.forEach(function(el){if(!check(el)){ok=false;if(!first)first=el;}});
if(!ok){first.focus();status.className='bf-status is-bad';status.textContent='Please fix the highlighted fields.';return;}
if(f.querySelector('.bf-hp').checked)return;
var key=f.getAttribute('data-key');
if(!key){status.className='bf-status is-bad';status.textContent='Online sending is not switched on yet. Please try again later.';return;}
var data={access_key:key,subject:f.getAttribute('data-subject'),from_name:f.getAttribute('data-from'),page:location.pathname};
fields.forEach(function(el){if(el.type!=='checkbox')data[el.name]=el.value.trim();});
btn.disabled=true;btn.textContent='Sending...';
fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
.then(function(r){return r.json().then(function(j){return {ok:r.ok&&j.success,j:j};});})
.then(function(res){if(res.ok){f.reset();status.className='bf-status is-ok';status.textContent='Thank you. Your message has been sent and we will reply soon.';}else{throw new Error();}})
.catch(function(){status.className='bf-status is-bad';status.textContent='Sorry, the message could not be sent. Please try again in a few minutes.';})
.then(function(){btn.disabled=false;btn.textContent=f.id==='bf-quote'?'Send quote request':'Send message';});});
});
})();
</script>
<script>
/* Motion: the template's own Webflow interactions run first. This adds the same
   scroll reveal to the sections of ours that those interactions do not reach. */
(function(){
var M=${JSON.stringify(MOTION[b.key] || MOTION.default)};
function go(){
if(!window.gsap||!window.ScrollTrigger)return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
gsap.registerPlugin(ScrollTrigger);
function busy(el){for(var x=el;x&&x!==document.body;x=x.parentElement){if(gsap.getTweensOf(x).length||(x.style&&(x.style.opacity!==''||x.style.transform!=='')))return true;}return false;}
function low(el){return el.getBoundingClientRect().top>innerHeight*0.85;}
document.querySelectorAll(M.single).forEach(function(el){
if(busy(el)||!low(el)||el.closest(M.skip))return;
gsap.from(el,{opacity:0,y:M.y,duration:M.dur,ease:M.ease,scrollTrigger:{trigger:el,start:M.start,once:true}});});
document.querySelectorAll(M.group).forEach(function(g){
var kids=[].slice.call(g.children).filter(function(k){return !busy(k);});
if(!kids.length||!low(g)||g.closest(M.skip))return;
gsap.from(kids,{opacity:0,y:M.y,duration:M.dur,ease:M.ease,stagger:M.stagger,scrollTrigger:{trigger:g,start:M.start,once:true}});});
document.querySelectorAll(M.panel).forEach(function(el){
if(busy(el)||!low(el))return;
gsap.from(el,{opacity:0,scale:0.96,y:M.y,duration:M.dur+0.3,ease:M.ease,scrollTrigger:{trigger:el,start:M.start,once:true}});});
}
if(document.readyState==='complete')setTimeout(go,60);else addEventListener('load',function(){setTimeout(go,60);});
})();
</script>`;

  return { ...b, logo, heroArt, visual, form, legalBar, head, postProcess, css, script, writeAssets };
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const a = path.join(src, e.name), b = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }
}

module.exports = { load };
