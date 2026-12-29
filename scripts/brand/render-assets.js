#!/usr/bin/env node
/**
 * Writes each brand's favicon PNGs, touch icon, 512 icon and 1200x630 social image
 * into <site>/refarence/brand/. Needs a Chrome or Chromium (CHROME_PATH) and the
 * playwright-core package; run once after changing a logo. Output is committed.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");
const { BRANDS, SYMBOL } = require("./brands");
const art = require("./art");
const ROOT = path.resolve(__dirname, "..", "..");
const { getSiteDir } = require("../site-paths");

const TAG = {
  "greylabelbroker-com": "Grey label, white label and turnkey brokerage technology",
  "greylabelforex-org": "Grey label forex solutions for new brokerages",
  "forexbrokertech-net": "Forex brokerage technology, connected end to end",
  "forexbrokertechnology-com": "Enterprise-grade technology for forex brokers",
};

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
  const page = await browser.newPage();
  for (const [site, b] of Object.entries(BRANDS)) {
    const out = path.join(getSiteDir(site), "refarence", "brand");
    fs.mkdirSync(out, { recursive: true });
    const fontCss = fs.readFileSync(path.join(out, "fonts", "fonts.css"), "utf8").replace(/url\('\/brand\/fonts\/([^']+)'\)/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(out, "fonts", f)).toString("base64")})`);
    const dark = ["glb", "fbt"].includes(b.key);
    const tileBg = b.key === "glf" ? "#FFFFFF" : b.key === "fbtc" ? "#FFFFFF" : b.theme;
    const ink = dark ? "#E6EDF5" : b.palette.text;
    const icon = (size) => `<html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;border-radius:${size * 0.22}px;background:${tileBg};display:flex;align-items:center;justify-content:center;color:${ink};${tileBg === "#FFFFFF" ? "box-shadow:inset 0 0 0 " + Math.max(1, size / 32) + "px #D9DEF5;" : ""}">${SYMBOL[b.key](Math.round(size * 0.74))}</div></body></html>`;
    for (const [name, size] of [["favicon-32.png", 32], ["favicon-48.png", 48], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(icon(size));
      await page.screenshot({ path: path.join(out, name), omitBackground: true });
    }
    const hero = b.hero === "launch" ? art.launch(b.palette) : b.hero === "sessions" ? art.sessions(b.palette) : b.hero === "architecture" ? art.architecture({ ...b.palette, motion: false }) : art.stack(b.palette);
    const bg = dark ? b.theme : b.key === "glf" ? "#FFFFFF" : "#F4F6FA";
    const og = `<html><head><style>${fontCss}</style></head><body style="margin:0"><div style="width:1200px;height:630px;background:${bg};display:flex;align-items:center;gap:40px;padding:0 64px;box-sizing:border-box;font-family:${b.fonts.body},Arial,sans-serif;color:${ink}">
      <div style="flex:1.05"><div style="display:flex;align-items:center;gap:16px;font-size:34px;font-weight:600;font-family:${b.fonts.display},Arial,sans-serif">${SYMBOL[b.key](56)}<span>${b.word}</span></div>
      <div style="margin-top:36px;font-size:52px;line-height:1.08;font-weight:600;font-family:${b.fonts.display},Arial,sans-serif;letter-spacing:-.01em">${TAG[site]}</div></div>
      <div style="flex:1;display:flex;align-items:center">${hero.replace("<svg ", '<svg style="width:100%;height:auto" ')}</div></div></body></html>`;
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.setContent(og, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, "og.png") });
    console.log("rendered", site);
  }
  await browser.close();
})();
