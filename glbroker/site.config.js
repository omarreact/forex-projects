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
};
