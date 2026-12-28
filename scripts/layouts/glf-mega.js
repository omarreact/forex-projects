/**
 * Megamenu and short footer of greylabelforex.org. The panels hang under the floating glass bar:
 * links with one line each and a photo card, or five plain columns for "More". Below them, a strip
 * for visitors who are still choosing. Behaviour: scripts/brand/mega-menu.js. Styles: extra-glf.css.
 */
const { icon } = require("./icons");
const photos = require("../brand/photos");

// href -> icon, line under the name, and a shorter name where the page title is long.
const LINE = {
  "/about-us/": ["team", "The people behind the technology"],
  "/about-us/why-choose-us/": ["target", "What to look for in a partner"],
  "/about-us/testimonials/": ["chat", "How feedback shapes our work"],
  "/forex-white-label/": ["tune", "More say over groups and pricing", "White Label Overview"],
  "/forex-white-label/mt4-white-label/": ["platform", "For loyal MetaTrader 4 traders"],
  "/forex-white-label/mt5-white-label/": ["layers", "For multi-asset brokers"],
  "/forex-white-label/pricing/": ["coins", "What a quote should include"],
  "/forex-white-label/vs-grey-label/": ["scale", "Which one suits your brokerage"],
  "/forex-grey-label/": ["launch", "A low-risk way to start", "Grey Label Overview"],
  "/forex-grey-label/mt4-grey-label/": ["platform", "Start lean on MetaTrader 4"],
  "/forex-grey-label/mt5-grey-label/": ["layers", "Start on the newer platform"],
  "/forex-grey-label/pricing/": ["coins", "Packages for a tight budget"],
  "/forex-grey-label/upgrade-to-admin/": ["grow", "Move to your own server later", "Upgrade to Admin License"],
  "/mt-admin-license/": ["servers", "Own your trading server", "Admin License Overview"],
  "/mt-admin-license/mt4-admin/": ["platform", "For currency-focused brokers"],
  "/mt-admin-license/mt5-admin/": ["layers", "For forex, stocks and crypto"],
  "/forex-broker-turnkey/": ["layers", "The whole brokerage in one package", "Turnkey Overview"],
  "/forex-broker-turnkey/packages/": ["coins", "Pick the bundle that fits"],
  "/forex-broker-turnkey/how-it-works/": ["clock", "The setup, step by step"],
  "/forex-liquidity/": ["drop", "Pricing your traders can compare", "Liquidity Overview"],
  "/forex-liquidity/a-book-b-book/": ["scale", "How orders are handled"],
  "/forex-liquidity/liquidity-bridge/": ["bridge", "Connect MT4 and MT5 to providers"],
  "/forex-liquidity/prime-of-prime/": ["bank", "Bank pricing for smaller brokers", "Prime of Prime"],
  "/forex-crm/": ["crm", "Everything outside the platform", "Forex CRM"],
  "/forex-crm/traders-room/": ["user", "Register, verify and fund", "Trader's Room"],
  "/forex-crm/ib-portal/": ["partner", "Partners and commissions", "IB and Affiliate Portal"],
  "/forex-crm/back-office/": ["report", "Daily work for your team", "Back Office"],
  "/forex-crm/kyc/": ["id", "Identity checks at sign-up", "KYC and Compliance"],
  "/forex-crm/payments-automation/": ["payments", "Deposits and withdrawals", "Payments Automation"],
  "/trading-platforms/": ["platform", "MT4 and MT5 on every device", "All Platforms"],
  "/trading-platforms/mobile-app/": ["mobile", "iOS and Android", "Mobile Trading App"],
  "/forex-company-license/": ["legal", "The legal side of a launch", "Company and License"],
  "/forex-company-license/company-formation/": ["building", "A company for your brokerage", "Offshore Formation"],
  "/forex-company-license/license-options/": ["legal", "Compare the licence tiers", "License Options"],
  "/forex-company-license/bank-merchant-account/": ["bank", "Accounts that accept forex", "Bank and Merchant Accounts"],
  "/branding-marketing/": ["brand", "Look trusted, get found", "Branding and Marketing"],
  "/branding-marketing/website-design/": ["web", "Built to turn visitors into clients", "Website Design"],
  "/branding-marketing/brand-identity/": ["brand", "A mark that works everywhere", "Logo and Identity"],
  "/branding-marketing/forex-marketing/": ["search", "Traffic you own", "SEO and Marketing"],
  "/branding-marketing/ib-marketing/": ["partner", "Find and keep good partners", "IB Marketing"],
  "/tools-for-brokers/": ["plug", "Everything beyond the core stack", "All Broker Tools"],
  "/tools-for-brokers/risk-management/": ["risk", "See where your book stands", "Risk Management"],
  "/tools-for-brokers/payment-gateways/": ["payments", "More ways to pay", "Payment Gateways"],
  "/tools-for-brokers/reports/": ["report", "Clear numbers, better decisions", "Reports and Analytics"],
  "/tools-for-brokers/copy-trading/": ["copy", "Copy trading and managed accounts", "Copy Trading, PAMM, MAM"],
  "/trading-platforms/web-trader/": ["web", "Trading in any browser"],
  "/trading-platforms/desktop/": ["desktop", "The full MetaTrader terminal"],
  "/tools-for-brokers/mt-plugins/": ["plug", "New features at server level"],
  "/blog/": ["report", "", "Blog"],
  "/pricing/": ["coins", "How every quote is built", "Pricing"],
};
const CARD = {
  About: ["1522071820081-009f0129c71c", "/about-us/", "People who know brokerages"],
  "White Label": ["1504868584819-f8e8b4b6d7e3", "/forex-white-label/", "Run it your own way"],
  "Grey Label": ["1600880292203-757bb62b4baf", "/forex-grey-label/", "Start small, grow later"],
  "Admin License": ["1762163516269-3c143e04175c", "/mt-admin-license/", "Your server, your rules"],
  Turnkey: ["1517048676732-d65bc937f952", "/forex-broker-turnkey/how-it-works/", "See the 2-day plan"],
  Liquidity: ["1689732888407-310424e3a372", "/forex-liquidity/", "From order to provider"],
  CRM: ["1551288049-bebda4e38f71", "/forex-crm/", "One view of every client"],
};
const SECTION = { "trading-platforms": ["Platforms", "platform"], "forex-company-license": ["Company and License", "legal"], "branding-marketing": ["Branding", "brand"], "tools-for-brokers": ["Broker Tools", "plug"] };

// Names, icons and lines for the tabs, breadcrumbs and "next page" cards of the inner pages.
exports.short = (p) => (LINE[p.href] || [])[2] || p.navLabel;
exports.iconOf = (p) => (LINE[p.href] || [])[0] || "check";
exports.lineOf = (p) => (LINE[p.href] || [])[1] || "";

exports.menu = function (ctx, esc) {
  const known = new Set(ctx.pages.map((p) => p.href));
  const cur = (p) => (p.href === ctx.page.href ? ' aria-current="page"' : "");
  const nameOf = (p) => esc((LINE[p.href] || [])[2] || p.navLabel);
  const strip = `<div class="fm-strip"><p>${icon("question")}Still choosing? <a href="/forex-white-label/vs-grey-label/">Compare white label and grey label</a></p>${ctx.quote ? `<a class="fm-quote" href="${ctx.quote.href}">${esc(ctx.quote.navLabel)}${icon("arrow")}</a>` : ""}</div>`;
  return ctx.navGroups
    .map((g, i) => {
      const id = `fm-${i}`, card = CARD[g.label];
      let body;
      if (card) {
        const [photo, href, title] = card;
        body = `<div class="fm-in"><div class="fm-links">${g.list.map((p) => { const [ic, line] = LINE[p.href] || ["check", ""]; return `<a href="${p.href}" class="nav-dropdown-link fm-link"${cur(p)}><i>${icon(ic)}</i><span><b>${nameOf(p)}</b>${line ? `<small>${esc(line)}</small>` : ""}</span></a>`; }).join("")}</div>` +
          `<a class="fm-card" href="${href}"><img data-src="/brand/photos/${photo}-500x375.webp" width="500" height="375" alt="${esc(photos.alt(photo))}" loading="lazy" decoding="async"><span>${title}${icon("arrow")}</span></a></div>`;
      } else {
        const cols = new Map();
        for (const p of g.list) {
          const key = SECTION[p.href.split("/")[1]] || ["Resources", "question"];
          if (!cols.has(key[0])) cols.set(key[0], { ic: key[1], list: [] });
          cols.get(key[0]).list.push(p);
        }
        body = `<div class="fm-cols">${[...cols].map(([t, c]) => `<div><p class="fm-h">${icon(c.ic)}${t}</p>${c.list.map((p) => `<a href="${p.href}" class="nav-dropdown-link fm-plain"${cur(p)}>${nameOf(p)}</a>`).join("")}</div>`).join("")}</div>`;
      }
      const text = `<span class="nav-link-text">${esc(g.label)}</span>`;
      const label = g.hubless ? `<button type="button" class="nav-link fm-name" aria-expanded="false" aria-controls="${id}">${text}</button>` : `<a href="${g.hub.href}" class="nav-link w-inline-block fm-name">${text}</a>`;
      const here = g.list.some((p) => p.href === ctx.page.href) ? " is-here" : "";
      return `<div class="nav-drop fm-drop${here}">${label}<button type="button" class="nav-drop-toggle tpl-drop-toggle" aria-expanded="false" aria-controls="${id}" aria-label="Show ${esc(g.label)} pages"></button><div class="nav-drop-panel fm-panel" id="${id}">${body}${known.has("/forex-white-label/vs-grey-label/") ? strip : ""}</div></div>`;
    })
    .join("");
};

// The footer keeps the main page of each subject. Everything else is in the menu and the sitemap.
const FOOT = [
  ["Solutions", "layers", [["/forex-grey-label/", "Grey Label"], ["/forex-white-label/", "White Label"], ["/mt-admin-license/", "Admin License"], ["/forex-broker-turnkey/", "Turnkey Brokerage"]]],
  ["Technology", "platform", [["/trading-platforms/", "Trading Platforms"], ["/forex-crm/", "Forex CRM"], ["/forex-liquidity/", "Liquidity"], ["/tools-for-brokers/", "Broker Tools"]]],
  ["Services", "building", [["/forex-company-license/", "Company and License"], ["/branding-marketing/", "Branding and Marketing"], ["/pricing/", "Pricing"]]],
  ["Company", "team", [["/about-us/", "About Us"], ["/blog/", "Blog"], ["/faq/", "FAQ"], ["/contact/", "Contact"]]],
];
exports.footer = function (ctx, esc) {
  const known = new Set(ctx.pages.map((p) => p.href));
  return FOOT.map(([title, ic, links]) => {
    const list = links.filter(([href]) => known.has(href) || href === "/blog/" || console.warn(`Footer: no page at ${href}`));
    return `<details class="tpl-footer-col ft-col" open><summary class="tpl-footer-title">${icon(ic)}${title}</summary>${list.map(([href, label]) => `<a href="${href}" class="tpl-footer-link">${esc(label)}</a>`).join("")}</details>`;
  }).join("");
};
