/**
 * Menu and short footer of greylabelforex.org. Four names in the bar, the same four as in the footer.
 * Each opens a panel under the floating glass bar with one submenu per part of the site: a photo that
 * links to its main page, then its other pages. On phones the submenus fold. Below them, a strip for
 * visitors who are still choosing. Behaviour: scripts/brand/mega-menu.js. Styles: extra-glf.css.
 */
const { icon } = require("./icons");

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
  "/blog/": ["report", "Guides for brokerage owners", "Blog"],
  "/faq/": ["question", "Quick answers before you ask", "FAQ"],
  "/contact/": ["chat", "Talk to the team", "Contact"],
  "/pricing/": ["coins", "How every quote is built", "Pricing"],
};
// The bar: name -> submenus. A submenu is a part of the site (its pages come from the first folder of
// their address) with a name, icon and photo, or a list of single pages.
const BAR = [
  ["Solutions", [
    ["forex-grey-label", "Grey Label", "launch", "1600880292203-757bb62b4baf"],
    ["forex-white-label", "White Label", "tune", "1504868584819-f8e8b4b6d7e3"],
    ["mt-admin-license", "Admin License", "servers", "1762163516269-3c143e04175c"],
    ["forex-broker-turnkey", "Turnkey", "layers", "1517048676732-d65bc937f952"],
  ]],
  ["Technology", [
    ["trading-platforms", "Trading Platforms", "platform", "1773266110858-acb9b6c43b15"],
    ["forex-crm", "Forex CRM", "crm", "1551288049-bebda4e38f71"],
    ["forex-liquidity", "Liquidity", "drop", "1689732888407-310424e3a372"],
    ["tools-for-brokers", "Broker Tools", "plug", "1504639725590-34d0984388bd"],
  ]],
  ["Services", [
    ["forex-company-license", "Company and License", "legal", "1454165804606-c3d57bc86b40"],
    ["branding-marketing", "Branding and Marketing", "brand", "1561070791-2526d30994b5"],
  ]],
  ["Company", [
    ["about-us", "About Us", "team", "1522071820081-009f0129c71c"],
    ["/pricing/", "/blog/", "/faq/", "/contact/"],
  ]],
];

// Names, icons and lines for the tabs, breadcrumbs and "next page" cards of the inner pages.
exports.short = (p) => (LINE[p.href] || [])[2] || p.navLabel;
exports.iconOf = (p) => (LINE[p.href] || [])[0] || "check";
exports.lineOf = (p) => (LINE[p.href] || [])[1] || "";

exports.menu = function (ctx, esc) {
  const page = new Map(ctx.pages.map((p) => [p.href, p]));
  const cur = (p) => (p.href === ctx.page.href ? ' aria-current="page"' : "");
  const nameOf = (p) => esc(exports.short(p));
  const listed = new Set();
  const strip = `<div class="fm-strip"><p>${icon("question")}Still choosing? <a href="/forex-white-label/vs-grey-label/">Compare white label and grey label</a></p>${ctx.quote ? `<a class="fm-quote" href="${ctx.quote.href}">${esc(ctx.quote.navLabel)}${icon("arrow")}</a>` : ""}</div>`;
  const sub = ([dir, name, ic, photo]) => {
    const list = ctx.pages.filter((p) => p.href.split("/")[1] === dir), hub = page.get(`/${dir}/`);
    if (!hub) { console.warn(`Menu: no page at /${dir}/`); return ""; }
    list.forEach((p) => listed.add(p.href));
    const here = list.includes(ctx.page);
    return `<div class="fm-sub${here ? " is-on" : ""}"><div class="fm-head"><a href="${hub.href}" class="nav-dropdown-link fm-hub"${cur(hub)}><img data-src="/brand/photos/${photo}-500x375.webp" width="500" height="375" alt="" loading="lazy" decoding="async"><i>${icon(ic)}</i><b>${esc(name)}</b></a><button type="button" class="fm-more" aria-expanded="${here}" aria-label="Show ${esc(name)} pages"></button></div>` +
      `<div class="fm-list">${list.filter((p) => p !== hub).map((p) => `<a href="${p.href}" class="nav-dropdown-link fm-plain"${cur(p)}>${nameOf(p)}</a>`).join("")}</div></div>`;
  };
  const singles = (hrefs) => `<div class="fm-links">${hrefs.map((h) => page.get(h) || (console.warn(`Menu: no page at ${h}`), null)).filter(Boolean).map((p) => { listed.add(p.href); return `<a href="${p.href}" class="nav-dropdown-link fm-link"${cur(p)}><i>${icon(exports.iconOf(p))}</i><span><b>${nameOf(p)}</b><small>${esc(exports.lineOf(p))}</small></span></a>`; }).join("")}</div>`;
  const html = BAR.map(([name, subs], i) => {
    const id = `fm-${i}`, before = new Set(listed);
    const body = subs.map((x) => (x[0].startsWith("/") ? singles(x) : sub(x))).join("");
    const here = !before.has(ctx.page.href) && listed.has(ctx.page.href) ? " is-here" : "";
    return `<div class="nav-drop fm-drop${here}"><button type="button" class="nav-link fm-name" aria-expanded="false" aria-controls="${id}"><span class="nav-link-text">${name}</span></button><button type="button" class="nav-drop-toggle tpl-drop-toggle" aria-expanded="false" aria-controls="${id}" aria-label="Show ${name} pages" tabindex="-1"></button><div class="nav-drop-panel fm-panel" id="${id}"><div class="fm-cols is-${subs.length}">${body}</div>${strip}</div></div>`;
  }).join("");
  // Legal pages, the sitemap and the quote page are reached from the footer and the button.
  if (ctx.page.href === "/") ctx.pages.filter((p) => !listed.has(p.href) && !/^\/($|get-quote|sitemap|privacy|terms|risk-disclosure)/.test(p.href)).forEach((p) => console.warn(`Menu: ${p.href} is not in it`));
  return html;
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
