/**
 * greylabelbroker.com header and footer.
 *
 * Header: a megamenu. Each main-menu item opens a full-width panel with a photo card for the
 * group (it previews whichever link the pointer or keyboard is on), the group's pages with an
 * icon and a one-line summary taken from the page's own H1, and a quote card.
 * Footer: four short columns instead of one column per menu group.
 */
const fs = require("fs");
const path = require("path");
const { esc } = require("./shared");
const photos = require("../brand/photos");

// One stroke icon per topic (24 x 24, currentColor).
const ICON = {
  platform: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  crm: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 6.5a3 3 0 0 1 0 5.6M18 14.5c1.4.7 2.3 2.2 2.5 4.5"/>',
  liquidity: '<path d="M4 8h12M12 4l4 4-4 4M20 16H8M12 12l-4 4 4 4"/>',
  payments: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  risk: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
  servers: '<rect x="3.5" y="3.5" width="17" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="17" height="7" rx="1.8"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
  launch: '<path d="M5 15c-1.5 1.2-2 3.5-2 6 2.5 0 4.8-.5 6-2M14.5 4.5c2.6-1 4.9-1.1 6.5-1-.1 1.6-.1 3.9-1 6.5-1.2 3.3-4.6 6.3-8 8L8 14c1.7-3.4 4.7-6.8 8-8z"/><circle cx="15.5" cy="8.5" r="1.6"/>',
  legal: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  support: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-1.5 2.5-4 2.5h-2"/>',
  brand: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.7 1.6-1.5 0-1.4-1.4-1.6-1.4-3 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15.5" cy="7.5" r="1.2"/>',
  partner: '<path d="m3 11 4-4 5 2 5-2 4 4-7 7a2 2 0 0 1-2.8 0z"/><path d="m8.5 13.5 2 2M11 11l2.5 2.5"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
};
const icon = (topic) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[topic] || ICON.platform}</svg>`;

// What each group is for, in a few words (shown on the group's photo card).
const GROUP_NOTE = {
  About: "Who we are, why founders pick us and what clients say after launch.",
  "White Label": "Your own MetaTrader settings and controls, on proven servers.",
  "Grey Label": "The fastest, lowest-cost way to open a brokerage under your name.",
  "Admin License": "Own the MetaTrader server when your volume is ready for it.",
  Turnkey: "Company, banking, branding and technology handled as one launch.",
  Liquidity: "Pricing, execution models and the bridge that connects them.",
  CRM: "Client portal, back office, KYC, partners and payments in one system.",
  More: "Platforms, licensing, branding, broker tools and resources.",
};
const SECTION_NAME = {
  "08-trading-platforms": "Trading platforms",
  "09-forex-company-license": "Company and license",
  "10-branding-marketing": "Branding",
  "11-tools-for-brokers": "Broker tools",
  "12-blog-and-resources": "Resources",
};

// Icon choice by menu label, before the photo library's own topic rules.
const TOPIC_HINT = [
  [/mobile/i, "mobile"], [/web trader|desktop|platform|mt4|mt5|white label$|grey label$/i, "platform"], [/pricing|packages|quote/i, "payments"],
  [/vs|upgrade|a-book|hybrid/i, "liquidity"], [/plugin|copy|pamm/i, "code"], [/faq|contact|blog/i, "support"], [/testimonial|why|about/i, "partner"],
  [/how it works|launch/i, "launch"], [/reports|analytics/i, "crm"],
];

/** First H1 of a page, and the part after the colon as a short summary. */
function summaryOf(page) {
  const h1 = ((page.body.match(/^#\s+(.+)$/m) || [])[1] || page.navLabel).trim();
  const after = h1.includes(": ") ? h1.slice(h1.indexOf(": ") + 2) : h1;
  return { h1, short: after };
}

function photoFile(id) {
  return `/brand/photos/${id}-500x375.webp`;
}

/**
 * Scroll animations, matching the Kovra template's Webflow interactions: fade-up (60px, 0.8s),
 * stagger-up for grid children (0.12s apart), scale-in for the CTA panel and rise for the footer
 * wordmark. Elements start hidden only while <html> has the "mo" class, which the head script
 * adds when motion is allowed; glb-site.js then reveals them as they scroll into view.
 */
const STAGGER = [".tpl-grid", ".tpl-band-grid", ".tpl-duo", ".faq-list", ".license-stack", ".check-list", ".step-list", ".grid-2", ".grid-3", ".grid-4", ".feature-row", ".panel-stack", ".gh-bento", ".gh-slabs", ".gh-chain", ".gh-last-g", ".gh-pts", ".gh-who-ph", ".gh-fit-ph"];
const SKIP = `${STAGGER.join(" *,")} *,.cta-panel *,.tpl-navbar *,.ft *,.gh-hero *`;
const MOTION = {
  fade: [".eyebrow", ".heading-h1", ".heading-h2", ".tpl-lead", ".hero-text", ".hero-buttons", ".text-large", ".tpl-table-wrap", ".bf-wide-panel", ".gh h2", ".gh-t>p", ".gh-days-t>div", ".gh-fit-t>p", ".gh-story-t>*", ".tpl-sub", ".gh-sub"].map((s) => `${s}:not(${SKIP})`),
  stagger: STAGGER.map((s) => `${s}>*`),
  scale: [".cta-panel", ".gh-plan", ".gh-stairs", ".gh-watchroom"],
  zoom: [".gh-art:not(${SKIP})".replace("${SKIP}", SKIP), ".gh-story-img"],
  rise: [".ft-word text"],
  hero: [".gh-hero-copy>*", ".gh-hero .gh-btns", ".gh-mac", ".gh-iphone"],
};
function motionCss() {
  const all = Object.values(MOTION).flat().map((s) => `html.mo ${s}:not(.mo-done)`).join(",");
  const ease = "cubic-bezier(.215,.61,.355,1)";
  return `
/* scroll motion */
${all}{transition:opacity .8s ${ease} var(--mo-d,0s),transform .8s ${ease} var(--mo-d,0s)}
${MOTION.fade.concat(MOTION.stagger).map((s) => `html.mo ${s}:not(.mo-in)`).join(",")}{opacity:0;transform:translate3d(0,60px,0)}
${MOTION.scale.map((s) => `html.mo ${s}:not(.mo-in)`).join(",")}{opacity:0;transform:translate3d(0,60px,0) scale(.96)}
${MOTION.scale.map((s) => `html.mo ${s}:not(.mo-done)`).join(",")}{transition-duration:1s}
${MOTION.zoom.map((s) => `html.mo ${s}:not(.mo-in)`).join(",")}{opacity:0;transform:scale(.94)}
${MOTION.zoom.map((s) => `html.mo ${s}:not(.mo-done)`).join(",")}{transition-duration:1.2s}
${MOTION.rise.map((s) => `html.mo ${s}:not(.mo-in)`).join(",")}{opacity:0;transform:translate3d(0,100%,0)}
${MOTION.rise.map((s) => `html.mo ${s}:not(.mo-done)`).join(",")}{transition-duration:1.2s}
${MOTION.hero.map((s) => `html.mo ${s}:not(.mo-in)`).join(",")}{opacity:0;transform:translate3d(0,40px,0)}
html.mo .gh-mac:not(.mo-in){transform:translate3d(0,80px,0) scale(.96)}
html.mo .gh-iphone:not(.mo-in){transform:translate3d(40px,60px,0) rotate(4deg)}
@media print{html.mo *{opacity:1!important;transform:none!important}}
`;
}

module.exports = function mega(brand) {
  const key = (brand && brand.key) || "glb";

  function header(ctx, mark) {
    const used = new Set();
    const items = ctx.navGroups.map((g, gi) => {
      const pid = `mm-${gi}`;
      const groupPhoto = photos.pick(`${g.label} ${g.hub.navLabel}`, key, used, gi);
      used.add(groupPhoto);
      const link = (p) => {
        const s = summaryOf(p);
        const topic = TOPIC_HINT.find(([re]) => re.test(p.navLabel)) ? TOPIC_HINT.find(([re]) => re.test(p.navLabel))[1] : photos.topicOf(p.navLabel);
        const ph = photos.pick(`${p.navLabel} ${s.h1}`, key, new Set([groupPhoto]), 0);
        const cur = p.href === ctx.page.href ? ' aria-current="page"' : "";
        return `<a href="${p.href}" class="nav-dropdown-link mm-link"${cur} data-mm-img="${photoFile(ph)}" data-mm-alt="${esc(photos.alt(ph))}" data-mm-title="${esc(p.navLabel)}" data-mm-desc="${esc(s.h1)}"><i class="mm-ic">${icon(topic)}</i><span class="mm-tx"><b>${esc(p.navLabel)}</b><small>${esc(s.short)}</small></span></a>`;
      };
      const bySection = [];
      for (const p of g.list) {
        let col = bySection.find((c) => c.section === p.section);
        if (!col) bySection.push((col = { section: p.section, list: [] }));
        col.list.push(p);
      }
      const multi = bySection.length > 1;
      const linksHtml = multi
        ? `<div class="mm-links is-multi">${bySection.map((c) => `<div class="mm-col"><p class="mm-h">${esc(SECTION_NAME[c.section] || c.list[0].navLabel)}</p>${c.list.map(link).join("")}</div>`).join("")}</div>`
        : `<div class="mm-links${g.list.length > 4 ? " is-two" : ""}">${g.list.map(link).join("")}</div>`;
      const featHref = g.hubless ? (g.list[0] || {}).href : g.hub.href;
      const feature =
        `<a class="mm-feat" href="${featHref}"><span class="mm-photo"><img src="${photoFile(groupPhoto)}" width="500" height="375" alt="${esc(photos.alt(groupPhoto))}" loading="lazy" decoding="async" data-mm-photo></span>` +
        `<span class="mm-feat-t"><small>${esc(g.label)}</small><b data-mm-ft>${esc(g.hubless ? g.label : g.hub.navLabel)}</b><span data-mm-fd>${esc(GROUP_NOTE[g.label] || "")}</span><em>Explore <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></em></span></a>`;
      const cta = ctx.quote
        ? `<div class="mm-cta"><p class="mm-h">Ready to talk?</p><p>Tell us your markets and goals. We reply with a plan and a written quote.</p><a href="${ctx.quote.href}" class="mm-btn">${esc(ctx.quote.navLabel)}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a><ul><li>Launch in days</li><li>Every fee listed</li><li>MT4 and MT5</li></ul></div>`
        : "";
      const label = g.hubless
        ? `<button type="button" class="nav-link mm-trigger" aria-expanded="false" aria-controls="${pid}">${esc(g.label)}</button>`
        : `<a href="${g.hub.href}" class="nav-link mm-trigger">${esc(g.label)}</a>`;
      const active = g.list.some((p) => p.href === ctx.page.href) ? " is-current" : "";
      return `<div class="nav-drop mm-item${active}">${label}<button type="button" class="nav-drop-toggle" aria-expanded="false" aria-controls="${pid}" aria-label="Show ${esc(g.label)} pages"></button>` +
        `<div class="nav-drop-panel mm-panel" id="${pid}"><div class="mm-in${multi ? " is-wide" : ""}">${feature}${linksHtml}${multi ? "" : cta}</div></div></div>`;
    });
    return `<div class="navbar tpl-navbar mm" role="banner"><a href="/" class="nav-logo w-inline-block">${mark}<div class="logo-text tpl-logo-text">${esc(ctx.domain)}</div></a>` +
      `<nav class="nav-menu tpl-menu" aria-label="Main">${items.join("")}<span class="mm-ind" aria-hidden="true"></span></nav>` +
      `<div class="nav-actions">${ctx.quote ? `<a href="${ctx.quote.href}" class="mm-quote tpl-nav-quote">${esc(ctx.quote.navLabel)}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>` : ""}` +
      `<button type="button" class="nav-menu-button" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button></div></div><div class="mm-scrim" aria-hidden="true"></div>`;
  }

  // Four short columns; every page stays reachable from the menu and the HTML sitemap.
  const FOOT_IC = { Solutions: "platform", Technology: "servers", Company: "partner", "Get started": "launch" };
  const FOOT = [
    ["Solutions", ["/forex-grey-label/", "/forex-white-label/", "/mt-admin-license/", "/forex-broker-turnkey/", "/forex-white-label/vs-grey-label/"]],
    ["Technology", ["/forex-liquidity/", "/forex-crm/", "/trading-platforms/", "/tools-for-brokers/", "/branding-marketing/"]],
    ["Company", ["/about-us/", "/about-us/why-choose-us/", "/about-us/testimonials/", "/blog/", "/forex-company-license/"]],
    ["Get started", ["/pricing/", "/get-quote/", "/faq/", "/contact/"]],
  ];

  function footer(ctx, mark) {
    const byHref = new Map(ctx.pages.map((p) => [p.href, p]));
    const find = (h) => byHref.get(h);
    const link = (l, cls) => `<a href="${l.href}" class="${cls}"${l.href === ctx.page.href ? ' aria-current="page"' : ""}>${esc(l.navLabel || l.label)}</a>`;
    const cols = FOOT.map(([title, hrefs]) => {
      const list = hrefs.map(find).filter(Boolean);
      return list.length ? `<details class="ft-col" open><summary><i class="ft-ic" aria-hidden="true">${icon(FOOT_IC[title])}</i>${title}</summary><div>${list.map((l) => link(l, "ft-link")).join("")}</div></details>` : "";
    }).join("");
    const contact = ctx.pages.find((x) => x.href === "/contact/");
    return `<footer class="footer ft is-slim"><div class="ft-in">` +
      `<div class="ft-main"><div class="ft-brand"><a href="/" class="nav-logo w-inline-block">${mark}<div class="logo-text is-white tpl-logo-text">${esc(ctx.domain)}</div></a>` +
      `<p>MetaTrader grey label, white label and turnkey brokerage technology, with the CRM, liquidity and payments already connected.</p>` +
      `<div class="ft-act">${ctx.quote ? `<a href="${ctx.quote.href}" class="ft-btn"><i class="ft-bi" aria-hidden="true">${icon("legal")}</i>${esc(ctx.quote.navLabel)}</a>` : ""}${contact ? `<a href="${contact.href}" class="ft-btn is-ghost"><i class="ft-bi" aria-hidden="true">${icon("support")}</i>${esc(contact.navLabel)}</a>` : ""}</div></div>` +
      `<nav class="ft-cols" aria-label="Footer">${cols}</nav></div>` +
      `<div class="ft-end"><span>© ${new Date().getFullYear()} ${esc(ctx.domain)}</span><nav aria-label="Legal">${(ctx.legalLinks || []).map((l) => link(l, "ft-legal")).join("")}</nav></div></div>` +
      `<svg class="ft-word" viewBox="0 0 1000 142" aria-hidden="true"><defs><linearGradient id="ft-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1FA46A"/><stop offset=".55" stop-color="#3DBE4E"/><stop offset="1" stop-color="#A6E83C"/></linearGradient></defs><text x="0" y="104" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#ft-g)">${esc(ctx.domain)}</text></svg></footer>`;
  }

  /**
   * Every section heading gets a short gradient subheading with a topic icon, written from
   * the heading itself and the page name (so it never repeats or changes the page copy).
   * Card and row headings get an icon; "Title: rest" H1s show the rest as a gradient line.
   */
  const SUBS = [
    [/\bvs\b|versus|compar|difference|different|choose between|which (?:one|platform|level)/i, "Side by side", "liquidity"],
    [/\bcost|price|pricing|\bfees?\b|budget|how much|\bpay\b|package/i, "Costs, plainly", "payments"],
    [/getting started|how long|timeline|\bdays?\b|\bweeks?\b|go live|launch/i, "Timeline and launch", "launch"],
    [/myth|mistake|wrong|avoid|pitfall|problem/i, "Common pitfalls", "risk"],
    [/secur|kyc|complian|regulat|licen|jurisdiction|legal/i, "Compliance first", "legal"],
    [/checklist|ready|prepare|before you|right moment|when (?:should|to|is)/i, "Before you decide", "risk"],
    [/faq|questions?\b|ask/i, "Straight answers", "support"],
    [/step|process|how does|how do|how to|how (?:is|are)|works?\??$|setup|set up|upgrade/i, "How it works", "launch"],
    [/^why|\bwhy\b/i, "The reasoning", "partner"],
    [/^who|\bwho\b/i, "Who it suits", "crm"],
    [/includ|in the box|feature|module|tools?\b|what you get|offer/i, "What you get", "servers"],
    [/client|trader|partner|\bib\b|affiliate|introducer/i, "Clients and partners", "crm"],
    [/support|help|team|people|contact|talk/i, "People behind it", "support"],
    [/story|come from|history|about|review|testimonial|say/i, "Our story", "partner"],
    [/mobile|app\b|phone/i, "On every screen", "mobile"],
    [/liquidit|bridge|execution|book|pricing feed|spread/i, "Pricing and execution", "liquidity"],
    [/brand|logo|website|design|seo|marketing/i, "Your brand", "brand"],
    [/what (?:is|are|does)|mean/i, "The essentials", "platform"],
  ];
  function subFor(title, page) {
    const hit = SUBS.find(([re]) => re.test(title));
    const pageName = page.href === "/" ? "" : page.navLabel;
    const topic = hit ? hit[2] : photos.topicOf(pageName || title);
    const label = hit ? hit[1] : "In brief";
    return { text: pageName ? `${label} · ${pageName}` : label, topic };
  }
  const subHtml = (title, page) => {
    const s = subFor(title, page);
    return `<!--d--><p class="tpl-sub"><i class="tpl-sub-ic">${icon(s.topic)}</i><span>${esc(s.text)}</span></p><!--/d-->`;
  };
  const strip = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  function decorate(main, ctx) {
    // Section headings (h2 in the page body, not pricing-card names or the small card titles).
    main = main.replace(/(<h2 class="(heading-h2|heading-h3)[^"]*">)([\s\S]*?)(<\/h2>)/g, (m, open, cls, inner, close) => open + inner + close + subHtml(strip(inner), ctx.page));
    // "Title: the rest" H1 on inner pages: the rest becomes a gradient line.
    main = main.replace(/(<h1 class="heading-h1 is-page">)([^<]*?):\s+([^<]+)(<\/h1>)/, (m, open, a, b, close) => `${open}${a}<span class="tpl-colon">:</span> <span class="tpl-h1-grad">${b}</span>${close}`);
    // Row, card and question headings get a topic icon.
    main = main.replace(/<(h3|h2) class="((?:heading-h3 tpl-h3|heading-h4 tpl-h3|heading-h5|faq-question-text|step-title[^"]*))">([\s\S]*?)<\/\1>/g, (m, tag, cls, inner) => {
      const t = strip(inner);
      const topic = /faq-question/.test(cls) ? "support" : TOPIC_HINT.find(([re]) => re.test(t)) ? TOPIC_HINT.find(([re]) => re.test(t))[1] : photos.topicOf(t);
      return `<${tag} class="${cls} tpl-ic-h"><i class="tpl-h-ic" aria-hidden="true">${icon(topic)}</i><span>${inner}</span></${tag}>`;
    });
    return main;
  }

  const css = fs.readFileSync(path.join(__dirname, "..", "brand", "glb-site.css"), "utf8") + motionCss();
    // Short banner subheading for titles without a "Title: subtitle" split: the menu group's note.
  const noteFor = (ctx) => {
    const g = ctx.navGroups.find((x) => x.sections.includes(ctx.page.section));
    if (g && GROUP_NOTE[g.label]) return GROUP_NOTE[g.label];
    return /privacy|terms|risk|sitemap/i.test(ctx.page.href) ? "The essentials, in plain language." : "MetaTrader grey label, white label and turnkey technology.";
  };
  return { header, footer, css, MOTION, decorate, icon, noteFor };
};
