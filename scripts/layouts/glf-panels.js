/**
 * The drawing in the banner of each inner page of greylabelforex.org. Every drawing shows what that page
 * is about, in words taken from the page. Kinds:
 *   chain   steps in order            { steps: [[icon, label], ...], at }
 *   hub     parts around one centre   { mid: [icon, label], parts: [[icon, label], ...] }
 *   ladder  levels, low to high       { levels: [[icon, label, line], ...], at }
 *   own     who runs what             { you: [[icon, label], ...], we: [...] }
 *   pick    choices with tabs         { tabs: [[name, [[icon, line], ...]], ...] }
 *   sheet   lines of a quote          { rows: [[icon, label, note], ...] }
 */
const LEVELS = [["launch", "Grey label", "Our managed server"], ["tune", "White label", "Manager access"], ["servers", "Admin license", "Your own server"]];
const QUOTE = [["check", "Setup fee", "Once"], ["clock", "Service fee", "Monthly"], ["plug", "Extras", "Optional"]];
const sheet = (title, rows) => ({ kind: "sheet", title, rows: rows || QUOTE });
const ladder = (title, at, levels) => ({ kind: "ladder", title, at, levels: levels || LEVELS });
const chain = (title, steps, at) => ({ kind: "chain", title, steps, at });
const hub = (title, mid, parts) => ({ kind: "hub", title, mid, parts });

module.exports = {
  "/about-us/": hub("The specialists on your side", ["building", "Your brokerage"], [["platform", "MetaTrader engineers"], ["crm", "CRM developers"], ["drop", "Liquidity specialists"], ["legal", "Compliance advisers"], ["brand", "Designers and marketers"], ["support", "Support team"]]),
  "/about-us/why-choose-us/": sheet("What you can hold us to", [["coins", "Fees in writing", "No surprises"], ["layers", "One stack", "Connected"], ["user", "One point of contact", "Knows your setup"], ["grow", "Upgrade path", "When you are ready"]]),
  "/about-us/testimonials/": chain("Where your feedback goes", [["chat", "You tell us"], ["user", "Your account manager"], ["steps", "Our development list"], ["plug", "New features and reports"]], 2),

  "/forex-white-label/": ladder("Your level of control", 1),
  "/forex-white-label/mt4-white-label/": { kind: "own", title: "Who runs what on MT4", you: [["brand", "Your brand"], ["crm", "Accounts and groups"], ["coins", "Spreads and commissions"]], we: [["servers", "MT4 server"], ["feed", "Data feeds"], ["tune", "Maintenance"]] },
  "/forex-white-label/mt5-white-label/": hub("One platform, many markets", ["platform", "Your MT5"], [["scale", "Forex"], ["report", "Indices"], ["building", "Stocks"], ["layers", "Metals"], ["drop", "Energies"], ["coins", "Crypto CFDs"]]),
  "/forex-white-label/pricing/": sheet("What a white label quote holds"),
  "/forex-white-label/vs-grey-label/": { kind: "pick", title: "Compare the two", tabs: [["Grey label", [["servers", "Managed MT4 or MT5 server"], ["coins", "The lowest cost"], ["launch", "The fastest launch"]]], ["White label", [["crm", "Manager access"], ["layers", "Custom groups"], ["tune", "Full say over spreads and commissions"]]]] },

  "/forex-grey-label/": ladder("Start on the first step", 0),
  "/forex-grey-label/mt4-grey-label/": chain("Live in about two days", [["brand", "Terminal branded"], ["user", "Client portal configured"], ["payments", "Payment methods connected"], ["check", "Test trades"]], 3),
  "/forex-grey-label/mt5-grey-label/": { kind: "own", title: "Who runs what on MT5", you: [["brand", "Your brand"], ["user", "Your clients"], ["partner", "Your partners"]], we: [["servers", "MT5 server"], ["tune", "Configuration"], ["support", "Technical upkeep"]] },
  "/forex-grey-label/pricing/": sheet("What a grey label quote holds"),
  "/forex-grey-label/upgrade-to-admin/": ladder("Two routes upward", 2),

  "/mt-admin-license/": ladder("Your server, your rules", 2),
  "/mt-admin-license/mt4-admin/": { kind: "own", title: "Who does what", you: [["servers", "Your MT4 server"], ["user", "Administrator, manager and dealer tools"], ["tune", "Every setting"]], we: [["legal", "Help with the license"], ["steps", "Setup"], ["gauge", "Server management"]] },
  "/mt-admin-license/mt5-admin/": hub("One server, every market", ["servers", "Your MT5 server"], [["scale", "Currency pairs"], ["building", "US tech stocks"], ["layers", "Gold"], ["drop", "Oil"], ["coins", "Bitcoin"]]),

  "/forex-broker-turnkey/": hub("One package, one partner", ["building", "Your brokerage"], [["platform", "Platform"], ["crm", "CRM"], ["web", "Website"], ["drop", "Liquidity"], ["payments", "Payments"]]),
  "/forex-broker-turnkey/packages/": ladder("Three starting points", 1, [["launch", "Starter", "First brokerage"], ["grow", "Growth", "With momentum"], ["servers", "Professional", "Own your stack"]]),
  "/forex-broker-turnkey/how-it-works/": chain("Two days, start to finish", [["chat", "Discovery and agreement"], ["brand", "Day one: configure and brand"], ["bridge", "Day two: connect and test"], ["check", "Handover"]], 3),

  "/forex-liquidity/": chain("The way an order travels", [["user", "Your trader"], ["platform", "MT4 or MT5"], ["bridge", "Bridge and routing"], ["drop", "Liquidity providers"]], 3),
  "/forex-liquidity/a-book-b-book/": { kind: "pick", title: "Where each trade goes", tabs: [["A-book", [["user", "Client order"], ["bridge", "Straight through the bridge"], ["bank", "Liquidity providers"]]], ["B-book", [["user", "Client order"], ["building", "Stays with the broker"], ["risk", "Broker carries the risk"]]], ["Hybrid", [["user", "Client order"], ["tune", "Rules decide"], ["scale", "Internal or hedged"]]]] },
  "/forex-liquidity/liquidity-bridge/": chain("What sits in the middle", [["platform", "Your MetaTrader server"], ["bridge", "The bridge"], ["feed", "Prices and orders"], ["bank", "Liquidity providers"]], 1),
  "/forex-liquidity/prime-of-prime/": chain("How bank pricing reaches you", [["bank", "Major banks"], ["layers", "Prime of prime provider"], ["bridge", "MT4 or MT5 bridge"], ["building", "Your brokerage"]], 1),

  "/forex-crm/": hub("Everything around the platform", ["crm", "Forex CRM"], [["user", "Trader's Room"], ["id", "KYC"], ["payments", "Payments"], ["partner", "IB portal"], ["report", "Reports"], ["layers", "Back office"]]),
  "/forex-crm/traders-room/": chain("From visitor to active trader", [["user", "Register"], ["id", "Verify"], ["payments", "Fund"], ["platform", "Trade"]], 3),
  "/forex-crm/ib-portal/": chain("From referral to payout", [["partner", "Partner refers"], ["user", "Client trades"], ["coins", "Commission counted"], ["payments", "Partner paid"]], 3),
  "/forex-crm/back-office/": hub("One admin panel", ["layers", "Back office"], [["chat", "Sales"], ["id", "Compliance"], ["coins", "Finance"], ["support", "Support"], ["report", "Management"]]),
  "/forex-crm/kyc/": chain("A client's way through KYC", [["user", "Sign-up"], ["id", "Documents"], ["search", "Sanctions and PEP screening"], ["check", "Review and approval"]], 3),
  "/forex-crm/payments-automation/": chain("A deposit, start to finish", [["user", "Client pays"], ["payments", "Payment provider"], ["crm", "CRM"], ["platform", "Trading account"]], 3),

  "/trading-platforms/": hub("Every device covered", ["platform", "MT4 and MT5"], [["desktop", "Desktop"], ["web", "Web"], ["mobile", "iOS"], ["mobile", "Android"]]),
  "/trading-platforms/web-trader/": chain("Trading with nothing to install", [["web", "Open a browser"], ["user", "Log in under your brand"], ["platform", "Trade MT4 or MT5"]], 2),
  "/trading-platforms/mobile-app/": { kind: "pick", title: "Two ways to go mobile", tabs: [["MetaTrader apps", [["search", "Clients find your server name"], ["launch", "Quick to set up"], ["coins", "Little added cost"]]], ["Your own app", [["brand", "Published under your name"], ["payments", "Deposits and trading in one place"], ["feed", "Push notifications"]]]] },
  "/trading-platforms/desktop/": hub("Built for serious analysis", ["desktop", "Desktop terminal"], [["report", "Advanced charting"], ["gauge", "Strategy tester"], ["code", "Expert advisors"], ["layers", "Several monitors"], ["brand", "Your branding"]]),

  "/forex-company-license/": chain("The other half of a brokerage", [["building", "Company"], ["legal", "Licence"], ["bank", "Bank account"], ["payments", "Payments"]], 1),
  "/forex-company-license/company-formation/": chain("Five steps to a company", [["chat", "Consultation"], ["layers", "Structure and name"], ["search", "Due diligence"], ["building", "Incorporation"], ["bank", "Banking and next steps"]], 3),
  "/forex-company-license/license-options/": ladder("Licence tiers", 0, [["launch", "Offshore", "Faster approval"], ["scale", "Mid-tier", "More credibility"], ["legal", "Top-tier", "Strongest reputation"]]),
  "/forex-company-license/bank-merchant-account/": hub("Never rely on one channel", ["building", "Your company"], [["bank", "Corporate account"], ["payments", "Card deposits"], ["user", "E-wallets"], ["web", "Local methods"], ["coins", "Crypto gateways"]]),

  "/branding-marketing/": hub("One brand, every touchpoint", ["brand", "Your brand"], [["web", "Website"], ["platform", "Platform"], ["mobile", "Mobile app"], ["search", "Search"], ["partner", "Partners"]]),
  "/branding-marketing/website-design/": chain("From visitor to funded trader", [["search", "Visitor arrives"], ["web", "Your website"], ["crm", "Your CRM"], ["payments", "Funded trader"]], 1),
  "/branding-marketing/brand-identity/": chain("How your identity is made", [["chat", "Discovery"], ["brand", "Concepts"], ["platform", "Real-world testing"], ["check", "Delivery"]], 2),
  "/branding-marketing/forex-marketing/": hub("Channels you own", ["grow", "Lasting traffic"], [["search", "Organic search"], ["report", "Content"], ["chat", "Email"], ["partner", "Partner networks"]]),
  "/branding-marketing/ib-marketing/": chain("Partners who stay", [["search", "Find"], ["megaphone", "Equip"], ["report", "Track"], ["payments", "Pay on time"]], 3),

  "/tools-for-brokers/": hub("Plugs into MT4 and MT5", ["platform", "Your platform"], [["plug", "Plugins"], ["risk", "Risk tools"], ["payments", "Gateways"], ["report", "Reports"], ["copy", "Copy trading"]]),
  "/tools-for-brokers/mt-plugins/": chain("A plugin works on the server", [["user", "Client places a trade"], ["plug", "Plugin on the server"], ["check", "Your rule applies"], ["report", "CRM and reports updated"]], 1),
  "/tools-for-brokers/risk-management/": chain("From warning to action", [["gauge", "Exposure monitored"], ["feed", "Alert raised"], ["risk", "Limit reached"], ["scale", "Excess hedged"]], 1),
  "/tools-for-brokers/payment-gateways/": hub("A familiar way to pay", ["crm", "Your CRM"], [["payments", "Cards"], ["bank", "Bank transfers"], ["user", "E-wallets"], ["coins", "Crypto"], ["web", "Local methods"]]),
  "/tools-for-brokers/reports/": hub("One source of data", ["report", "Your reports"], [["platform", "Trading"], ["user", "Clients"], ["coins", "Finance"], ["partner", "Partners"]]),
  "/tools-for-brokers/copy-trading/": { kind: "pick", title: "Three models", tabs: [["Copy trading", [["user", "Followers pick a provider"], ["copy", "Trades are mirrored"], ["risk", "Followers set their limits"]]], ["PAMM", [["user", "One master account"], ["layers", "Investors share the pool"], ["scale", "Results split by share"]]], ["MAM", [["user", "One manager"], ["crm", "Separate client accounts"], ["tune", "Allocation by lot, percentage or equity"]]]] },

  "/pricing/": sheet("How every quote is built", [["check", "Setup fee", "Once"], ["clock", "Hosting, updates and support", "Monthly"], ["plug", "Add-ons", "Optional"]]),
  "/blog/": hub("What we write about", ["report", "The blog"], [["launch", "Broker guides"], ["platform", "Technology"], ["feed", "Industry news"], ["megaphone", "Marketing"], ["legal", "Compliance"]]),
};
