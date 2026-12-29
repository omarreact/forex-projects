/** Resolves existing internal site slugs to the readable top-level folder names. */
const path = require("path");
const SITE_FOLDERS = require("../site-folders.json");
const ROOT = path.resolve(__dirname, "..");

function getSiteFolder(slug) {
  const folder = SITE_FOLDERS[slug];
  if (!folder) throw new Error("Unknown website slug: " + slug);
  return folder;
}

function getSiteDir(slug) {
  return path.join(ROOT, getSiteFolder(slug));
}

module.exports = { SITE_FOLDERS, getSiteFolder, getSiteDir };
