/**
 * The four brand identities approved on 2026-12-22 (see "Forex brand directions" doc).
 * Each entry: display name, logo symbol, art palette, template image remaps and a CSS layer
 * that re-themes the template through its own CSS variables.
 */

const SYMBOL = {
  // B: two offset bars over a base bar, one solid, one outlined.
  glf: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><rect x="3" y="5" width="17" height="7" rx="1.5" fill="#1438F5"/><rect x="12" y="14" width="17" height="7" rx="1.5" fill="none" stroke="#1438F5" stroke-width="2"/><rect x="3" y="23" width="17" height="4" rx="1.5" fill="currentColor"/></svg>`
};

const SINORA_IMG = {
  photos: ["6b07b68aa99ca49c00cca3e4_Frame_2147262421_1_.webp", "6b07b68c74a949179eecd39d_Frame_2147262474.webp", "6b07b68a12db4f10a5f175cf_Frame_2147262421.webp", "6b07b68b7575da62ef9849a2_Frame_2147262410.webp", "6b07b68c83f8a57016c3d2a4_Frame_2147262475.webp", "6b07b68b83f8a57016c3d287_Frame_2147262428.webp"],
  cards: ["6b07b68e2a521abcec12291b_Group_2147261290.webp", "6b07b68d83f8a57016c3d2be_card_1_.webp", "6b07b68da2cb37978edb7f79_Group_2147261292.webp", "6b07b68e2015c03b0b87a61c_card.webp"],
  ctaLogos: ["6b07b68c1d80c3b83455cd30_Frame_6_.webp", "6b07b68c10f9e84ccb2abc8d_Frame_7_.webp", "6b07b68c422a302700a8387b_logo-86.webp", "6b07b68c5f6a648d94dfa5ad_Frame_8_.webp", "6b07b68c82ef7f4138b51033_logo-89.webp", "6b07b68c176b511a2cfb2422_logo-85.webp"],
};

const map = (list, fn) => Object.fromEntries(list.map((f, i) => [f, fn(i)]));

const BRANDS = {
  "greylabelforex-org": {
    key: "glf",
    name: "Grey Label Forex",
    short: "GLF",
    word: `Grey Label <em class="bf-italic">Forex</em>`,
    theme: "#1438F5",
    hero: "sessions",
    fonts: { display: "Newsreader", body: "Inter" },
    palette: { bg: "#EEF1FF", panel: "#FFFFFF", panel2: "#E3E8FF", line: "#D9DEF5", text: "#0A1033", muted: "#4B5578", a1: "#1438F5", a2: "#FFB547", a3: "#0A1033", onA1: "#FFFFFF", onA2: "#0A1033", onA3: "#FFFFFF", chip: "#FFFFFF", grid: null, r: 6, font: "Inter, Arial, sans-serif" },
    imageMap: Object.assign(
      map(SINORA_IMG.photos, (i) => `v${i}.svg`),
      map(SINORA_IMG.cards, (i) => `chip${i}.svg`),
      map(SINORA_IMG.ctaLogos, () => `symbol.svg`)
    ),
    css: `
:root{--psychedelic-blue:#1438F5;--brand-light:#C9D3FF;--text-dark:#0A1033;--text-body:#2F3757;--text-muted:#4B5578;--off-white:#EEF1FF;--bf-primary:#1438F5;--bf-primary-text:#fff;--bf-ink:#0A1033;--bf-muted:#4B5578;--bf-line:#D9DEF5;--bf-surface:#fff;--bf-bg:#EEF1FF;--bf-radius:4px;--bf-focus:#FFB547}
body,body *{font-family:Inter,Arial,sans-serif}
/* Same font on the heading and its split lines: a different one here made lines wrap twice. */
h1,h2,.hero-heading,.features-hero-heading,.section-heading,.cta-heading-block h2{font-family:Inter,Arial,sans-serif!important;font-weight:600!important;letter-spacing:-.01em}
h3,.feature-title,.benefit-title,.faq-question-title,.nav-link-text,.secondary-button-text,.tpl-brand-text{font-family:Inter,Arial,sans-serif!important}
body{background:#fff;color:#2F3757}
.bf-italic{font-family:Newsreader,Georgia,serif!important;font-style:italic;font-weight:600}
.secondary-button{border-radius:4px!important;background-color:#1438F5!important}
.secondary-button .secondary-button-text,.secondary-button .secondary-btn-icon{color:#fff!important}
.tpl-btn-light{background-color:#fff!important;border:1px solid #0A1033!important}
.tpl-btn-light .secondary-button-text,.tpl-btn-light .secondary-btn-icon{color:#0A1033!important}
.tpl-btn-glass{background-color:transparent!important;border:1px solid rgba(255,255,255,.6)!important}
.home-hero,.tpl-home-hero,.features-hero,.tpl-inner-hero,.tpl-band-grad,.benefits,.feature-big-card,.footer,.cta-card,.tpl-band-off{background-image:none!important}
.tpl-home-hero,.home-hero{background-color:#fff!important}
.tpl-home-hero .hero-heading,.tpl-home-hero .home-hero-subheading,.tpl-home-hero .section-short-title{color:#0A1033!important;text-align:left}
.tpl-home-hero .home-hero-subheading{color:#2F3757!important}
.home-hero-block{display:grid!important;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:3rem;align-items:center}
.tpl-home-content{align-items:flex-start!important;text-align:left!important}
.tpl-home-content .hero-btn-wrap{justify-content:flex-start!important}
.hero-heading{font-size:clamp(2.4rem,4.6vw,4.2rem)!important;line-height:1.04!important}
.tpl-inner-hero,.features-hero{background-color:#EEF1FF!important}
.tpl-inner-hero .features-hero-heading,.tpl-inner-hero .section-short-title,.tpl-inner-hero .features-hero-text{color:#0A1033!important}
.tpl-inner-hero .features-hero-text{color:#2F3757!important}
.tpl-inner-hero .section-title-icon path{fill:#1438F5}
.tpl-band-grad,.benefits{background-color:#EEF1FF!important}
.tpl-band-off{background-color:#F6F7FF!important}
.benefit-card,.feature-big-card,.features-card{background:#fff!important;border:1px solid #D9DEF5!important;border-radius:8px!important;box-shadow:none!important}
.benefit-card:hover{border-color:#1438F5!important}
.features-row-image,.tpl-split-photo{border-radius:8px!important;background:#EEF1FF}
.cta-card{background-color:#0A1033!important}
.footer{background-color:#0A1033!important}
.tpl-footer-card{background:#fff!important}
.bf-hero-art img{display:block;width:100%;height:auto;border-radius:8px}
.tpl-hub-strip{display:none!important}
@media (max-width:991px){.home-hero-block{grid-template-columns:1fr;gap:2rem}}
.secondary-button-arrow-wrap{background-color:rgba(255,255,255,.18)!important;border-radius:3px!important}
.tpl-btn-light .secondary-button-arrow-wrap{background-color:#EEF1FF!important}
.secondary-btn-icon path{fill:currentColor}
.hero-btn-wrap{display:flex!important;flex-direction:row!important;flex-wrap:wrap;gap:.75rem}
.benefit-icon-wrap{background:#1438F5!important;border-radius:6px!important}
.benefit-icon{filter:brightness(0) invert(1)}
.features-row-image,.tpl-split-photo{object-fit:cover!important;aspect-ratio:4/3;padding:0}
.tpl-split-photo{height:auto!important}
.features-row-image{min-height:0!important;height:auto!important}
.feature-under-card{height:100%;justify-content:center;box-sizing:border-box}
.feature-title{font-size:1.5rem!important}
.tpl-inner-hero{padding-bottom:4.5rem!important}
`,
  }
};

module.exports = { BRANDS, SYMBOL };
