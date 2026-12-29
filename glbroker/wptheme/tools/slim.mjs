/**
 * Makes a finished theme folder smaller: node slim.mjs <theme folder>   (called by wp_theme.py)
 *
 *   1 CSS      removes the rules for classes no page, template or script of the theme uses, then minifies
 *   2 Scripts  minifies
 *   3 Files    removes images, fonts and drawings nothing refers to
 */
import fs from "fs";
import path from "path";
import { PurgeCSS } from "purgecss";
import { transform as css } from "lightningcss";
import { transform as js } from "esbuild";

const theme = path.resolve(process.argv[2]);
const list = () => fs.readdirSync(theme, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
const read = (file) => fs.readFileSync(file, "utf8");
const size = () => list().reduce((sum, file) => sum + fs.statSync(file).size, 0);
const before = size();

/* ---------- 1 CSS ---------- */
const pages = list().filter((file) => /\.(html|php|json|js)$/.test(file));
for (const file of list().filter((file) => /[\\/](css|brand)[\\/].*\.css$/.test(file))) {
  const [{ css: used }] = await new PurgeCSS().purge({
    content: pages,
    css: [{ raw: read(file) }],
    // pages hold their HTML as data: \u0022 is a quote there, not part of a class name
    extractors: [{ extractor: (text) => text.replace(/\\u[0-9a-f]{4}/gi, " ").match(/[\w-]+/g) || [], extensions: ["html", "php", "json", "js"] }],
    keyframes: true,
    safelist: { greedy: [/^is-/, /^w--/, /wp-/, /^editor-/] }, // states set by scripts, and classes WordPress adds
  });
  fs.writeFileSync(file, css({ filename: file, code: Buffer.from(used), minify: true, errorRecovery: true }).code);
}

/* ---------- 2 Scripts ---------- */
for (const file of list().filter((file) => /[\\/]brand[\\/].*\.js$/.test(file))) fs.writeFileSync(file, (await js(read(file), { minify: true })).code);

/* ---------- 3 Files nothing refers to; again when a removed file was the only one to use another ---------- */
for (let found = true; found; ) {
  const text = list().filter((file) => /\.(html|php|json|js|css|svg)$/.test(file)).map(read).join("\n");
  const unused = list().filter((file) => /\.(webp|avif|png|svg|ico|woff2)$/.test(file) && !text.includes(path.basename(file)));
  unused.forEach((file) => fs.rmSync(file));
  found = unused.length > 0;
}
for (const folder of fs.readdirSync(theme, { recursive: true }).map((name) => path.join(theme, name)).reverse()) if (fs.existsSync(folder) && fs.statSync(folder).isDirectory() && !fs.readdirSync(folder).length) fs.rmdirSync(folder);

console.log(`slim: ${(before / 1024).toFixed(0)} KB -> ${(size() / 1024).toFixed(0)} KB`);
