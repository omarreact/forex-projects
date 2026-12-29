/** Settings of this website. Used by scripts/build.js. */
const path = require("path");

module.exports = {
  // Original page design this site is based on (never edited).
  template: path.join(__dirname, "refarence", "template", "sinora"),
  // Final domain of the site.
  domain: "greylabelforex.org",
  // Address used in canonical links and the sitemap.
  origin: "https://www.greylabelforex.org",
  // Address where the site is live today; used for social sharing images.
  publicOrigin: "https://glforex.vercel.app",
};
