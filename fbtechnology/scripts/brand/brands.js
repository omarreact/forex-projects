/**
 * The four brand identities approved on 2026-12-22 (see "Forex brand directions" doc).
 * Each entry: display name, logo symbol, art palette, template image remaps and a CSS layer
 * that re-themes the template through its own CSS variables.
 */

const SYMBOL = {
  // D: three stacked plates forming an F.
  fbtc: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><rect x="5" y="5" width="22" height="6" rx="1.5" fill="#087A50"/><rect x="5" y="13" width="16" height="6" rx="1.5" fill="currentColor"/><rect x="5" y="21" width="9" height="6" rx="1.5" fill="currentColor"/></svg>`
};

const FUNDORO_IMG = {
  featuresHero: "6acf13c634f1db9221e16b26_Frame_2147258540.webp",
  benefit: ["6acf219b8321406f9444d4df_Frame_2147262030_1_.svg", "6acf1c02e255e9e1b62fccf1_Group_2147258214.svg", "6ac5b43ad062bfb3c6da3fda_ba658b681cc4e55ffb89f0e74d76479f_Group_2147258149.webp"],
  tools: ["6ac462d2b7927112b55f434d_Frame_2147261774.svg", "6ac462d291f7bfcbd43ccf66_Frame_2147262022.svg"],
  control: ["6ac5e4169f05248e646250cb_Card_01.svg", "6ac5e416bf838e94440dac95_Card_02.svg", "6ac5e41705540dc2e8a94b01_Card_03.svg"],
  ctaLine: "6ac1f42aa9993b2e609a7ca8_Frame_2147258461_1_.webp",
};

const map = (list, fn) => Object.fromEntries(list.map((f, i) => [f, fn(i)]));

const BRANDS = {
  "forexbrokertechnology-com": {
    key: "fbtc",
    name: "Forex Broker Technology",
    short: "FBT",
    word: `Forex Broker <span class="bf-soft">Technology</span>`,
    theme: "#0E1A3A",
    hero: "stack",
    fonts: { display: "'IBM Plex Sans'", body: "'IBM Plex Sans'" },
    palette: { bg: "#F4F6FA", panel: "#FFFFFF", panel2: "#EAEEF5", line: "#E3E7EE", text: "#0E1A3A", muted: "#555B66", a1: "#2456E8", a2: "#087A50", a3: "#0E1A3A", onA1: "#FFFFFF", onA2: "#FFFFFF", onA3: "#FFFFFF", chip: "#FFFFFF", grid: null, r: 10, font: "IBM Plex Sans, Arial, sans-serif" },
    imageMap: Object.assign(
      { [FUNDORO_IMG.featuresHero]: "v5.svg", [FUNDORO_IMG.ctaLine]: "blank.svg" },
      map(FUNDORO_IMG.tools, (i) => `v${i}.svg`),
      map(FUNDORO_IMG.benefit, (i) => `v${i + 2}.svg`),
      map(FUNDORO_IMG.control, (i) => `v${i + 3}.svg`)
    ),
    css: `
:root{--color--color-01:#2456E8;--color--color-02:#087A50;--color--color-03:#2456E8;--color--color-04:#087A50;--color--neutral-04:#0E1A3A;--color--neutral-03:#555B66;--color--bg:#F4F6FA;--color--stroke:#E3E7EE;--font-family--primary:'IBM Plex Sans',Arial,sans-serif;--bf-primary:#087A50;--bf-primary-text:#fff;--bf-ink:#0E1A3A;--bf-muted:#555B66;--bf-line:#E3E7EE;--bf-surface:#fff;--bf-bg:#F4F6FA;--bf-radius:6px;--bf-focus:#2456E8}
body,body *{font-family:'IBM Plex Sans',Arial,sans-serif}
td,.bf-num{font-variant-numeric:tabular-nums}
.bf-soft{color:#555B66}
.hero-button{border-radius:6px!important;background-color:#087A50!important}
.hero-button .hero-button-text{color:#fff!important}
.tpl-top-bar{background:#0E1A3A!important}
.tpl-top-bar .top-bar-text{color:#fff!important}
.features-card,.tpl-card{border:1px solid #E3E7EE!important;border-radius:10px!important;box-shadow:none!important}
.tpl-light-table th{background:#0E1A3A!important}
.cta-line-shape{display:none!important}
.bf-hero-art img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid #E3E7EE}
.hero-button.tpl-btn-light{background-color:#fff!important;border:1px solid #0E1A3A!important}
.hero-button.tpl-btn-light .hero-button-text{color:#0E1A3A!important}
.tpl-top-bar img{filter:brightness(0) invert(1)}
.tpl-home-hero{background-image:none!important;background-color:#F4F6FA!important}
.tpl-home-hero .hero-content-wrapper{display:grid!important;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:3rem;align-items:center}
.tpl-home-hero .tpl-hero-content{text-align:left!important;align-items:flex-start!important;margin:0!important;max-width:none!important}
.tpl-home-hero .hero-buttons{justify-content:flex-start!important}
.tpl-home-hero .tpl-h1{font-size:clamp(2.3rem,4.2vw,3.6rem)!important;line-height:1.06!important;letter-spacing:-.01em}
@media (max-width:991px){.tpl-home-hero .hero-content-wrapper{grid-template-columns:1fr}}
.tpl-split-pic,.tpl-row-pic{display:flex!important;align-items:center;justify-content:center;padding:1.5rem;background:#F4F6FA;border-radius:10px;box-sizing:border-box}
.tpl-split-pic img,.tpl-row-pic img{width:100%!important;height:auto!important;max-width:560px}
.cta-section .hero-button.tpl-btn-light{background-color:#087A50!important;border:0!important}
.cta-section .hero-button.tpl-btn-light .hero-button-text{color:#fff!important}
.cta-section{background-color:#0E1A3A!important;background-image:none!important;margin-top:0!important}
.footer{background-color:#0A132B!important;background-image:none!important}
.footer .navitem,.footer .tpl-footer-text,.footer .bottom-text{color:#C3CDE6!important}.footer .navitem:hover{color:#fff!important}.footer .navitem-top-text{color:#fff!important}
.hero-button.tpl-btn-ghost{background-color:transparent!important;border:1px solid rgba(255,255,255,.55)!important}
.hero-button.tpl-btn-ghost .hero-button-text{color:#fff!important}
`,
  }
};

module.exports = { BRANDS, SYMBOL };
