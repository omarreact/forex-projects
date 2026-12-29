/**
 * Makes the WordPress theme: npm run wptheme
 *
 *   wptheme/theme/                              the theme, readable: change it here
 *        |
 *        v
 *   wptheme/build/forexbrokertech/              the finished theme, without unused CSS and minified
 *   wptheme/forexbrokertech-wordpress-theme.zip the same, ready to upload in WordPress
 */
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { PurgeCSS } from "purgecss";
import { transform as css } from "lightningcss";
import { transform as js } from "esbuild";

const SLUG = "forexbrokertech";
const HERE = path.join(import.meta.dirname, "..");
const OUT = path.join(HERE, "build", SLUG);
const ZIP = path.join(HERE, `${SLUG}-wordpress-theme.zip`);
const list = () => fs.readdirSync(OUT, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name)).sort();
const read = (file) => fs.readFileSync(file, "utf8");

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(HERE, "theme"), OUT, { recursive: true });

/* ---------- 1 CSS: only rules for classes a page, template or script of the theme uses ---------- */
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
  if (process.argv.includes("--clean-source")) fs.writeFileSync(path.join(HERE, "theme", path.relative(OUT, file)), used);
  fs.writeFileSync(file, css({ filename: file, code: Buffer.from(used), minify: true, errorRecovery: true }).code);
}

/* ---------- 2 Scripts ---------- */
for (const file of list().filter((file) => /[\\/]brand[\\/].*\.js$/.test(file))) fs.writeFileSync(file, (await js(read(file), { minify: true })).code);

/* ---------- 3 ZIP ---------- */
const local = [], central = [];
let at = 0;
const files = list();
files.forEach((file) => {
  const data = fs.readFileSync(file), name = Buffer.from(`${SLUG}/${path.relative(OUT, file).split(path.sep).join("/")}`);
  const packed = zlib.deflateRawSync(data, { level: 9 });
  const info = Buffer.alloc(26); // version, flags, method, time, date, crc, sizes, name length, extra length
  info.writeUInt16LE(20, 0); info.writeUInt16LE(0x800, 2); info.writeUInt16LE(8, 4); info.writeUInt16LE(0x5c21, 8);
  info.writeUInt32LE(zlib.crc32(data), 10); info.writeUInt32LE(packed.length, 14); info.writeUInt32LE(data.length, 18); info.writeUInt16LE(name.length, 22);
  local.push(Buffer.from("PK\x03\x04", "latin1"), info, name, packed);
  const tail = Buffer.alloc(14);
  tail.writeUInt32LE(0o644 * 65536, 6); tail.writeUInt32LE(at, 10);
  central.push(Buffer.from("PK\x01\x02\x14\x03", "latin1"), info, tail, name);
  at += 30 + name.length + packed.length;
});
const index = Buffer.concat(central), end = Buffer.alloc(22);
end.write("PK\x05\x06", 0, "latin1"); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(index.length, 12); end.writeUInt32LE(at, 16);
fs.writeFileSync(ZIP, Buffer.concat([...local, index, end]));
console.log(`${files.length} files, ${(fs.statSync(ZIP).size / 1048576).toFixed(1)} MB`);
