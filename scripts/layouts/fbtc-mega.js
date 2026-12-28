/**
 * Megamenu of forexbrokertechnology.com. Wide screens: a panel across the header with a photo card,
 * the group's pages with a line each, and a way to get in touch. Phones: the same links as a list
 * that folds. Behaviour is in scripts/brand/mega-fbtc.js, styles in scripts/brand/extra-fbtc.css.
 */
const { icon } = require("./icons");
const photos = require("../brand/photos");

const LINE = {
  "/": ["web", "What we do, on one page"],
  "/about-us/": ["team", "Who we are and how we work"],
  "/company-formation/": ["building", "Legal setup for brokers and prop firms"],
  "/payment/": ["payments", "Deposits, withdrawals and transfers"],
  "/forex-crm/": ["crm", "Onboarding, KYC, reports and IB commissions"],
  "/our-solution/": ["layers", "Every service in one overview"],
  "/mt5-integrations/": ["platform", "Connect MT5 to CRM, payments and liquidity"],
  "/mt4-integrations/": ["plug", "Link MT4 to the tools you already use"],
  "/mt5-data-feeds/": ["feed", "Live market prices for MT5"],
  "/mt4-data-feeds/": ["feed", "Live market prices for MT4"],
  "/logo-design/": ["brand", "A mark and identity for your brokerage"],
  "/forex-web-design/": ["web", "Websites for brokers and prop firms"],
  "/forex-seo-services/": ["search", "Be found by traders who are searching"],
  "/digital-marketing/": ["megaphone", "Campaigns, content and automation"],
  "/dedicated-server-mt5/": ["servers", "Hosting set up for MetaTrader 5"],
  "/dedicated-server-mt4/": ["servers", "Hosting set up for MetaTrader 4"],
  "/liquidity-solution/": ["drop", "Connect to liquidity providers"],
  "/risk-management/": ["risk", "Monitoring, alerts and group rules"],
  "/mt5-manager-api/": ["code", "Automate accounts and reports on MT5"],
  "/mt4-manager-api/": ["code", "Automate accounts and reports on MT4"],
  "/bridge/": ["bridge", "Link your servers to liquidity"],
  "/saintlucia-company-formation/": ["legal", "Company formation in Saint Lucia"],
  "/comoros-company-formation/": ["legal", "Incorporation and license in Comoros"],
  "/mauritius-company-formation/": ["legal", "Investment dealer license in Mauritius"],
};
const CARD = {
  Company: ["1521737852567-6949f3f9f2b5", "/about-us/", "The team behind the technology", "Meet the people you would work with"],
  Integrations: ["1762163516269-3c143e04175c", "/mt5-integrations/", "MT4 and MT5, connected", "CRM, payments, prices and liquidity in step"],
  Services: ["1572044162444-ad60f128bdea", "/forex-web-design/", "Hosting, website and brand", "What your traders see, and what runs behind it"],
  Solutions: ["1649003515353-c58a239cf662", "/our-solution/", "From order to report", "Bridge, liquidity, risk and automation"],
  Jurisdictions: ["1450101499163-c8848c66ca85", "/company-formation/", "Where to form your company", "Compare the places we work in"],
};

module.exports = function megaGroups(ctx, esc) {
  return ctx.navGroups
    .map((g, i) => {
      const id = `fm-${i}`, [photo, href, title, text] = CARD[g.label] || CARD.Company;
      const links = g.list
        .map((p) => {
          const [ic, line] = LINE[p.href] || ["check", ""];
          return `<a href="${p.href}" class="nav-dropdown-link fm-link"${p.href === ctx.page.href ? ' aria-current="page"' : ""}><i>${icon(ic)}</i><span><b>${esc(p.navLabel)}</b>${line ? `<small>${esc(line)}</small>` : ""}</span></a>`;
        })
        .join("");
      const label = g.hubless
        ? `<button type="button" class="nav-link-small fm-name" aria-expanded="false" aria-controls="${id}">${esc(g.label)}</button>`
        : `<a href="${g.hub.href}" class="nav-link-small fm-name">${esc(g.label)}</a>`;
      const here = g.list.some((p) => p.href === ctx.page.href && p.href !== "/") ? " is-here" : "";
      return `<div class="nav-drop fm-drop${here}">${label}<button type="button" class="nav-drop-toggle" aria-expanded="false" aria-controls="${id}" aria-label="Show ${esc(g.label)} pages"></button>` +
        `<div class="nav-drop-panel fm-panel" id="${id}"><div class="fm-in"><a class="fm-card" href="${href}"><img src="/brand/photos/${photo}-500x375.webp" width="500" height="375" alt="${esc(photos.alt(photo))}" loading="lazy" decoding="async"><span><b>${title}</b><small>${text}</small></span></a>` +
        `<div class="fm-links${g.list.length < 4 ? " is-one" : ""}">${links}</div>` +
        `<div class="fm-talk"><b>Not sure what you need?</b><p>Tell us your plan and we will suggest a setup.</p>${ctx.quote ? `<a href="${ctx.quote.href}">${esc(ctx.quote.navLabel)}${icon("arrow")}</a>` : ""}</div></div></div></div>`;
    })
    .join("");
};
