/**
 * The four brand identities approved on 2026-12-22 (see "Forex brand directions" doc).
 * Each entry: display name, logo symbol, art palette, template image remaps and a CSS layer
 * that re-themes the template through its own CSS variables.
 */

const SYMBOL = {
  // A: a luggage-label tag split graphite / steel blue.
  glb: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><path d="M4 8a4 4 0 0 1 4-4h8v24H8a4 4 0 0 1-4-4z" fill="#232B33" stroke="#4A5560"/><path d="M16 4h5l7 7v10l-7 7h-5z" fill="#2F62D9"/><circle cx="22.5" cy="16" r="2.2" fill="#0A1628"/></svg>`
};

const BRANDS = {
  "greylabelbroker-com": {
    key: "glb",
    name: "Grey Label Broker",
    short: "GLB",
    word: `Grey Label Broker`,
    theme: "#0A2018",
    hero: "launch",
    fonts: { display: "'Poppins'", body: "'Poppins'" },
    palette: { bg: "#0E2A20", panel: "#173B2E", panel2: "#1F4637", line: "#2B5141", text: "#E7F0EA", muted: "#99ADA2", a1: "#3EBA49", a2: "#3EBA49", a3: "#99ADA2", onA1: "#FFFFFF", onA2: "#0A2018", onA3: "#0A2018", chip: "#173B2E", grid: "#21473A", r: 14, font: "Poppins, Arial, sans-serif" },
    imageMap: {},
    css: `
:root{--_colors---night-950:#0A2018;--_colors---night-900:#0E2A20;--_colors---night-800:#232B33;--_colors---night-700:#2B5141;--_colors---ink-900:#0A2018;--_colors---ink-600:#4A5560;--_colors---ink-400:#5C6873;--_colors---accent-500:#3EBA49;--_colors---accent-300:#A6E83C;--_colors---paper-50:#F5F6F4;--_colors---paper-100:#ECEEEA;--_colors---line:#DADFE3;--_typography---font-display:'Poppins',Arial,sans-serif;--_typography---font-body:'Poppins',Arial,sans-serif;--_typography---font-mono:'Poppins',Arial,sans-serif;--bf-primary:#117A45;--bf-primary-text:#fff;--bf-ink:#0A2018;--bf-muted:#4A5560;--bf-line:#DADFE3;--bf-surface:#fff;--bf-bg:#F5F6F4;--bf-radius:8px;--bf-focus:#3EBA49}
.mono-label{font-family:'Poppins',Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.button-primary{border-radius:8px!important;background-color:#117A45!important;color:#fff!important;min-height:48px}
.button-primary .button-icon{background-color:rgba(255,255,255,.16)!important;border-radius:6px!important}
.tpl-btn-light{background-color:#fff!important;color:#0A2018!important;border:1px solid #DADFE3!important}
.tpl-btn-accent{background-color:#3EBA49!important;color:#0A2018!important}
.tpl-btn-glass{background-color:rgba(255,255,255,.08)!important;color:#fff!important;border:1px solid rgba(255,255,255,.28)!important}
.page-header,.tpl-page-header{background-image:none!important;background-color:#0A2018!important;background-image:radial-gradient(circle,rgba(255,255,255,.07) 1px,transparent 1.2px)!important;background-size:24px 24px!important}
.tpl-page-header .heading-h1,.tpl-page-header .tpl-hero-lead,.tpl-page-header .mono-label,.tpl-page-header a{color:#fff!important}
.tpl-page-header .tpl-hero-lead{color:#CBDCD2!important}
.tpl-page-header .eyebrow-dot{background:#3EBA49}
.cta-panel{background-image:none!important;background-color:#0A2018!important}
.feature-panel,.tpl-panel{background-image:none!important;background-color:transparent!important;padding:0!important;min-height:0!important}
.bf-visual{display:block;width:100%;height:auto;border-radius:20px}
.detail-card{border-radius:12px!important;border:1px solid #DADFE3;background:#fff}
.detail-card:hover{transform:translateY(-2px);transition:transform .2s ease-out}
.is-dark,.section.is-dark{background-color:#0A2018!important}
.footer{background-color:#0A2018!important}
.tpl-light-table th{background:#0A2018!important}
.eyebrow-dot{background:#3EBA49}
.tpl-home-hero{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:3rem;align-items:center;max-width:calc(var(--_size---container) + 4rem);margin:0 auto;padding:4.5rem 2rem 4rem!important;text-align:left}
.tpl-home-hero .hero-content{text-align:left!important;align-items:flex-start!important;padding:0!important}
.tpl-home-hero .hero-buttons{justify-content:flex-start}
.tpl-home-h1{font-size:clamp(2.5rem,4.4vw,4rem)!important;line-height:1.05!important}
@media (max-width:991px){.tpl-home-hero{grid-template-columns:1fr;padding:2.5rem 1.25rem!important;gap:2rem}}
.tpl-page-header{margin-top:0!important;padding-top:4.5rem!important}
.tpl-navbar{background:#F5F6F4}
.eyebrow.is-dark .mono-label{color:#CBDCD2!important}
.eyebrow.is-dark{background:rgba(255,255,255,.06)!important;border-color:rgba(255,255,255,.18)!important}
.tpl-card-dark{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.14)!important}
.tpl-card-dark .feature-icon{background:#3EBA49!important}
.tpl-page-header.bf-photo-header{background-image:linear-gradient(90deg,rgba(10,32,24,.96) 0%,rgba(10,32,24,.86) 45%,rgba(10,32,24,.4) 100%),var(--bf-hdr)!important;background-size:cover!important;background-position:center right!important}
`,
  }
};

module.exports = { BRANDS, SYMBOL };
