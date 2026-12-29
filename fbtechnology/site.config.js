/** Settings of this website. Used by scripts/build.js. */
const path = require("path");

module.exports = {
  // Original page design this site is based on (never edited).
  template: path.join(__dirname, "refarence", "template", "fundoro"),
  // Final domain of the site.
  domain: "forexbrokertechnology.com",
  // Address used in canonical links and the sitemap.
  origin: "https://www.forexbrokertechnology.com",
  // Address where the site is live today; used for social sharing images.
  publicOrigin: "https://fbtechnology.vercel.app",
  // Header menu: each label and the content folders under it. "hubless" labels only open a menu.
  nav: [
    { label: "Company", sections: ["01-main"] },
    { label: "Integrations", sections: ["02-integrations"] },
    { label: "Services", sections: ["03-services"] },
    { label: "Solutions", sections: ["04-our-solution"] },
    { label: "Jurisdictions", hubless: true, sections: ["05-company-formation"] },
  ],
};
