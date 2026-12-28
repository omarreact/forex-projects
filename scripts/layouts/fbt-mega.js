/**
 * Megamenu of forexbrokertech.net. Five panels; inside each, the main services are nodes on one
 * wire, the way the banner draws them, with their pages underneath. Phones get the same content as
 * a folding list. Behaviour: scripts/brand/mega-fbt.js. Styles: "Megamenu" in scripts/brand/extra-fbt.css.
 * A new page needs a line in PANELS; the build warns when a menu page is missing from it.
 */
const { icon } = require("./icons");

// Column: main page, icon, line under it, then [page, icon, menu name] for the pages below.
const PANELS = [
  { id: "models", label: "Brokerage Models", icon: "layers", cols: [
    ["/forex-white-label/", "tune", "Your brand on our licensed server, with full control", [["/forex-white-label/mt4-white-label/", "platform"], ["/forex-white-label/mt5-white-label/", "platform"], ["/forex-white-label/pricing/", "coins"], ["/forex-white-label/vs-grey-label/", "scale", "White vs Grey Label"]]],
    ["/forex-grey-label/", "launch", "The simplest place to start, at a smaller monthly cost", [["/forex-grey-label/mt4-grey-label/", "platform"], ["/forex-grey-label/mt5-grey-label/", "platform"], ["/forex-grey-label/pricing/", "coins"], ["/forex-grey-label/upgrade-to-admin/", "steps", "Upgrade to Admin License"]]],
    ["/mt-admin-license/", "servers", "Your own MetaTrader license and server", [["/mt-admin-license/mt4-admin/", "platform"], ["/mt-admin-license/mt5-admin/", "platform"]], "Admin License"],
    ["/forex-broker-turnkey/", "building", "Technology, company, license and website in one package", [["/forex-broker-turnkey/packages/", "layers"], ["/forex-broker-turnkey/how-it-works/", "clock", "Launch in 2 Days"]]],
  ], foot: ["scale", "Not sure which model fits you?", [["/forex-white-label/vs-grey-label/", "Compare white and grey label"], ["/get-quote/", "Ask us"]]] },
  { id: "tech", label: "Technology", icon: "servers", cols: [
    ["/trading-platforms/", "platform", "The platforms your traders know, under your brand", [["/trading-platforms/web-trader/", "web"], ["/trading-platforms/mobile-app/", "mobile", "Mobile App (iOS, Android)"], ["/trading-platforms/desktop/", "desktop"]], "Trading Platforms"],
    ["/forex-liquidity/", "drop", "Competitive spreads and clean execution", [["/forex-liquidity/liquidity-bridge/", "bridge"], ["/forex-liquidity/prime-of-prime/", "bank", "Prime of Prime"], ["/forex-liquidity/a-book-b-book/", "liquidity", "A-Book, B-Book, Hybrid"]]],
    ["/forex-crm/", "crm", "Onboarding, funding, partners and support", [["/forex-crm/traders-room/", "user", "Trader's Room"], ["/forex-crm/ib-portal/", "partner", "IB and Affiliate Portal"], ["/forex-crm/back-office/", "tune", "Back Office"], ["/forex-crm/kyc/", "id", "KYC and Compliance"], ["/forex-crm/payments-automation/", "payments", "Payment Automation"]], "Forex CRM"],
    ["/tools-for-brokers/", "plug", "Risk, payments, reports and copy trading", [["/tools-for-brokers/mt-plugins/", "code", "MT4 and MT5 Plugins"], ["/tools-for-brokers/risk-management/", "risk", "Risk Management"], ["/tools-for-brokers/payment-gateways/", "coins", "Payment Gateways"], ["/tools-for-brokers/reports/", "report", "Reports and Analytics"], ["/tools-for-brokers/copy-trading/", "copy", "Copy Trading, PAMM, MAM"]]],
  ], foot: ["play", "See it running before you decide", [["/contact/", "Ask for a live demo"]]] },
  { id: "setup", label: "Company Setup", icon: "building", cols: [
    ["/forex-company-license/", "legal", "Legal entity, license and banking while we build", [["/forex-company-license/company-formation/", "building"], ["/forex-company-license/license-options/", "scale", "License Options"], ["/forex-company-license/bank-merchant-account/", "bank", "Bank and Merchant Accounts"]], "Company and License"],
    ["/branding-marketing/", "megaphone", "Win the clients your technology will serve", [["/branding-marketing/website-design/", "web", "Website Design"], ["/branding-marketing/brand-identity/", "brand", "Logo and Brand Identity"], ["/branding-marketing/forex-marketing/", "search", "SEO and Marketing"], ["/branding-marketing/ib-marketing/", "partner", "IB and Affiliate Marketing"]], "Branding and Marketing"],
  ], side: "days" },
  { id: "pricing", label: "Pricing", icon: "coins", cols: [
    ["/pricing/", "coins", "Low fees, clear quotes and no surprises", [], "All Packages"],
    ["/forex-white-label/pricing/", "tune", "What a white label costs to set up and run", []],
    ["/forex-grey-label/pricing/", "launch", "The lowest cost way to start", []],
    ["/forex-broker-turnkey/packages/", "layers", "Three tiers, with easy upgrades as you grow", []],
  ], foot: ["legal", "Itemized quote, no obligation", [["/get-quote/", "Get a Quote"]]] },
  { id: "about", label: "About", icon: "team", cols: [
    ["/about-us/", "team", "A technology team with broker experience", [["/about-us/why-choose-us/", "check"], ["/about-us/testimonials/", "chat"]]],
    ["/contact/", "support", "We usually reply within one business day", [["/faq/", "question", "FAQ"], ["/blog/", "report", "Blog and News"]]],
  ], side: "posts" },
];

module.exports = function mega(ctx, esc) {
  const by = Object.fromEntries(ctx.pages.map((p) => [p.href, p])), here = ctx.page.href, used = new Set();
  const page = (href) => { used.add(href); if (!by[href]) throw new Error(`Megamenu: no page at ${href}`); return by[href]; };
  const now = (href) => (href === here ? ' aria-current="page"' : "");

  const col = ([href, ic, line, links, name]) => `<div class="mg-col"><a class="mg-node" href="${href}"${now(href)}><i>${icon(ic)}</i><b>${esc(name || page(href).navLabel)}</b><small>${esc(line)}</small></a>${page(href) && links.length ? `<ul>${links.map(([h, i, n]) => `<li><a class="nav-dropdown-link mg-link" href="${h}"${now(h)}>${icon(i)}<span>${esc(n || page(h).navLabel)}</span></a></li>`).join("")}</ul>` : ""}${links.map(([h]) => (page(h), "")).join("")}</div>`;

  const SIDE = {
    days: () => `<a class="mg-days" href="/forex-broker-turnkey/how-it-works/"><b>Launch in 2 days</b><small>What happens in each of the 48 hours</small><span class="mg-track"><u></u><span><i>${icon("brand")}</i>Day one<small>Brand, connect, link</small></span><span><i>${icon("check")}</i>Day two<small>Test, hand over, train</small></span></span><em>See the process${icon("arrow")}</em></a>`,
    posts: () => `<div class="mg-posts"><b>From the blog</b>${ctx.pages.filter((p) => p.component === "article").slice(0, 3).map((p) => `<a href="${p.href}"${now(p.href)}>${icon("legal")}<span>${esc(p.navLabel)}</span>${icon("arrow")}</a>`).join("")}</div>`,
  };

  const html = PANELS.map((p) => {
    const inside = p.cols.some(([h, , , l]) => h === here || l.some(([x]) => x === here));
    const foot = p.foot ? `<div class="mg-foot"><span>${icon(p.foot[0])}${esc(p.foot[1])}</span>${p.foot[2].map(([h, t], i) => `<a href="${h}"${i === p.foot[2].length - 1 ? ' class="is-main"' : ""}>${esc(t)}${icon("arrow")}</a>`).join("")}</div>` : "";
    return `<div class="nav-drop mg-drop${inside ? " is-here" : ""}"><button type="button" class="mg-name" aria-expanded="false" aria-controls="mg-${p.id}">${icon(p.icon)}<span>${esc(p.label)}</span></button>` +
      `<div class="nav-drop-panel mg-panel" id="mg-${p.id}"><div class="mg-in${p.side ? " has-side" : ""}"><div class="mg-cols is-${p.cols.length}">${p.cols.map(col).join("")}</div>${p.side ? SIDE[p.side]() : ""}</div>${foot}</div></div>`;
  }).join("");

  if (here === "/") for (const g of ctx.navGroups) for (const p of g.list) if (!used.has(p.href)) console.warn(`Megamenu: ${p.href} is not in any panel`);
  const quote = ctx.quote ? `<div class="mg-act"><a class="is-main" href="${ctx.quote.href}">${icon("legal")}${esc(ctx.quote.navLabel)}</a><a href="/contact/">${icon("chat")}Contact</a></div>` : "";
  return html + quote;
};
