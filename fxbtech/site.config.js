/** Settings of this website. Used by scripts/build.js. */
const path = require("path");

module.exports = {
  // Original page design this site is based on (never edited).
  template: path.join(__dirname, "refarence", "template", "introx1"),
  // Final domain of the site.
  domain: "forexbrokertech.net",
  // Address used in canonical links and the sitemap.
  origin: "https://www.forexbrokertech.net",
  // Address where the site is live today; used for social sharing images.
  publicOrigin: "https://fxbtech.vercel.app",
  // Folder in content/pages/ that holds the blog articles.
  blogSection: "22-blog-topics",
  // Address of the blog list page.
  blogIndex: "/blog/",
  // Header menu: each label and the content folders under it. "hubless" labels only open a menu.
  nav: [
    { label: "About", sections: ["02-about-us"] },
    { label: "White Label", sections: ["03-forex-white-label"] },
    { label: "Grey Label", sections: ["04-forex-grey-label"] },
    { label: "Admin License", sections: ["05-mt-admin-license"] },
    { label: "Turnkey", sections: ["06-forex-broker-turnkey"] },
    { label: "Liquidity", sections: ["07-forex-liquidity"] },
    { label: "CRM", sections: ["08-forex-crm"] },
    { label: "More", hubless: true, sections: ["09-trading-platforms", "10-forex-company-license", "11-branding-marketing", "12-tools-for-brokers", "13-blog", "14-pricing", "16-faq", "17-contact"] },
  ],
};
