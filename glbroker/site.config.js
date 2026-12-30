/** Settings of this website. Used by scripts/build.js. */
const path = require("path");

module.exports = {
  // Original page design this site is based on (never edited).
  template: path.join(__dirname, "refarence", "template", "kovra-site"),
  // Final domain of the site.
  domain: "greylabelbroker.com",
  // Shorter page titles and descriptions for search results.
  tidySeo: true,
  // Sample blog post: the design for the future WordPress post template.
  samplePost: "/blog/sample-post/",
  // Address used in canonical links and the sitemap.
  origin: "https://www.greylabelbroker.com",
  // Address where the site is live today; used for social sharing images.
  publicOrigin: "https://glbroker.vercel.app",
  // Chat buttons in the header and the footer
  chat: { whatsapp: "447452056624", telegram: "mt5greylabel" },
  // Categories of the page "Sitemap", in this order: the folder of the copy and its name on the page.
  sitemapGroups: {
    "01-core": "Company", "02-forex-white-label": "Forex White Label", "03-forex-grey-label": "Forex Grey Label", "04-mt-admin-license": "MT4 / MT5 Admin License",
    "05-forex-broker-turnkey": "Forex Broker Turnkey", "06-forex-liquidity": "Forex Liquidity", "07-forex-crm": "Fx CRM | TradeRoom", "08-trading-platforms": "Trading Platforms",
    "09-forex-company-license": "Fx Company & License", "10-branding-marketing": "Branding & Marketing", "11-tools-for-brokers": "Tools for Brokers",
    "12-blog-and-resources": "Resources", "13-legal-and-sitemap": "Legal",
  },
};
