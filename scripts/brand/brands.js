/**
 * The four brand identities approved on 2026-12-22 (see "Forex brand directions" doc).
 * Each entry: display name, logo symbol, art palette, template image remaps and a CSS layer
 * that re-themes the template through its own CSS variables.
 */

const SYMBOL = {
  // A: a luggage-label tag split graphite / steel blue.
  glb: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><path d="M4 8a4 4 0 0 1 4-4h8v24H8a4 4 0 0 1-4-4z" fill="#232B33" stroke="#4A5560"/><path d="M16 4h5l7 7v10l-7 7h-5z" fill="#2F62D9"/><circle cx="22.5" cy="16" r="2.2" fill="#0A1628"/></svg>`,
  // B: two offset bars over a base bar, one solid, one outlined.
  glf: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><rect x="3" y="5" width="17" height="7" rx="1.5" fill="#1438F5"/><rect x="12" y="14" width="17" height="7" rx="1.5" fill="none" stroke="#1438F5" stroke-width="2"/><rect x="3" y="23" width="17" height="4" rx="1.5" fill="currentColor"/></svg>`,
  // C: an integration hub with six spokes.
  fbt: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><g stroke="#2E7BFF" stroke-width="2"><path d="M16 16V4M16 16l10.4-6M16 16l10.4 6M16 16v12M16 16 5.6 22M16 16 5.6 10"/></g><circle cx="16" cy="16" r="4" fill="#22D3EE"/><g fill="currentColor"><circle cx="16" cy="4" r="2"/><circle cx="26.4" cy="10" r="2"/><circle cx="26.4" cy="22" r="2"/><circle cx="16" cy="28" r="2"/><circle cx="5.6" cy="22" r="2"/><circle cx="5.6" cy="10" r="2"/></g></svg>`,
  // D: three stacked plates forming an F.
  fbtc: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><rect x="5" y="5" width="22" height="6" rx="1.5" fill="#087A50"/><rect x="5" y="13" width="16" height="6" rx="1.5" fill="currentColor"/><rect x="5" y="21" width="9" height="6" rx="1.5" fill="currentColor"/></svg>`,
};

const SINORA_IMG = {
  photos: ["6b07b68aa99ca49c00cca3e4_Frame_2147262421_1_.webp", "6b07b68c74a949179eecd39d_Frame_2147262474.webp", "6b07b68a12db4f10a5f175cf_Frame_2147262421.webp", "6b07b68b7575da62ef9849a2_Frame_2147262410.webp", "6b07b68c83f8a57016c3d2a4_Frame_2147262475.webp", "6b07b68b83f8a57016c3d287_Frame_2147262428.webp"],
  cards: ["6b07b68e2a521abcec12291b_Group_2147261290.webp", "6b07b68d83f8a57016c3d2be_card_1_.webp", "6b07b68da2cb37978edb7f79_Group_2147261292.webp", "6b07b68e2015c03b0b87a61c_card.webp"],
  ctaLogos: ["6b07b68c1d80c3b83455cd30_Frame_6_.webp", "6b07b68c10f9e84ccb2abc8d_Frame_7_.webp", "6b07b68c422a302700a8387b_logo-86.webp", "6b07b68c5f6a648d94dfa5ad_Frame_8_.png", "6b07b68c82ef7f4138b51033_logo-89.webp", "6b07b68c176b511a2cfb2422_logo-85.webp"],
};
const INTROX_IMG = {
  dashboard: "69fa00f7e3fb5a9776e88ede_Dashboard_Image.webp",
  solutions: ["69ff812574d0dbc73aca1194_solution_first_image.webp", "69ff80ddcef41701b4f610f3_solutions_second_image.webp", "69ff80dd1e311788a8f02c0f_solutions_third_image.webp"],
  ticker: ["69ffb93927b23b543070b813_features_card_new.webp", "69ffb9394c779ad4c56358a4_features_card_new_2.webp", "69ffb939efb8cf10310c76dd_features_card_new_3.webp", "69ffb93930524e3682c7e140_features_card_new_4.webp", "69ffb9391b4d4d24ae68db42_features_card_new_5.webp", "69ffb9397bf3180086a0dca4_features_card_new_6.webp"],
  blog: ["69fc0341d9f3fc86c3008c42_blog_main_image_.webp", "69fc034d8c997379971ea76c_blog_main_image_2.webp", "69fc027d1c77f5b89895c510_blog_main_image_3.webp", "69fc02949ec4a370e9c26927_blog_main_image_4.webp", "69fc02ac99dbc8b00fa67acb_blog_main_image_5.webp", "69fc02c88a58f4c86f334ef4_blog_main_image_6.webp", "69fc0304eecf019f2f23272b_blog_main_image_7.webp", "69fc031df219159571e5e2fb_blog_main_image_8.webp", "69fc0334c63864fd8479ece9__blog_main_image_9.webp"],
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
  },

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
  },

  "forexbrokertech-net": {
    key: "fbt",
    name: "ForexBrokerTech",
    short: "FBT",
    word: `ForexBroker<span class="bf-accent">Tech</span>`,
    theme: "#0B1016",
    hero: "architecture",
    fonts: { display: "'Space Grotesk'", body: "Inter" },
    palette: { bg: "#0B1016", panel: "#1A2330", panel2: "#222D3D", line: "#2A3646", text: "#E6EDF5", muted: "#8A97A8", a1: "#2E7BFF", a2: "#22D3EE", a3: "#8A97A8", onA1: "#FFFFFF", onA2: "#0B1016", onA3: "#0B1016", chip: "#1A2330", grid: "#1A2330", r: 10, font: "Space Grotesk, Arial, sans-serif", motion: true },
    imageMap: Object.assign(
      { [INTROX_IMG.dashboard]: "hero.svg" },
      map(INTROX_IMG.solutions, (i) => `v${i + 1}.svg`),
      map(INTROX_IMG.ticker, (i) => `v${i}.svg`),
      map(INTROX_IMG.blog, (i) => `cover${i}.svg`)
    ),
    css: `
:root{--_color---black:#0B1016;--_color---dark-grey:#1A2330;--_color---light-grey:#8A97A8;--_color---ash-grey:#E6EDF5;--fonts-family--primary-font:Inter,Arial,sans-serif;--bf-primary:#22D3EE;--bf-primary-text:#0B1016;--bf-ink:#E6EDF5;--bf-muted:#8A97A8;--bf-line:#2A3646;--bf-surface:#1A2330;--bf-bg:#0B1016;--bf-radius:10px;--bf-focus:#22D3EE}
body{background:#0B1016!important;color:#E6EDF5}
body,body *{font-family:Inter,Arial,sans-serif}
h1,h2,h3,.section-title,.hero-title,.tpl-brand-text,.subtitle-text{font-family:'Space Grotesk',Arial,sans-serif!important;letter-spacing:-.01em}
.bf-accent{color:#22D3EE}
p,li,.work-card-description,.faq-description,.feature-description{font-size:max(16px,1em)}
.primary-button-wrapper{background:#22D3EE!important;border-radius:10px!important;border:0!important}
.primary-button-wrapper .primary-button-text{color:#0B1016!important;font-family:'Space Grotesk',Arial,sans-serif!important;font-weight:500}
.footer-section,.cta-content-wrapper,.solutions-section{background-image:none!important}
.cta-content-wrapper{background-color:#121A24!important;border:1px solid #2A3646;border-radius:16px}
.footer-section{background-color:#080C11!important}
.features-tiecler-card,.solutions-card-wrapper,.tpl-card,.work-card,.blog-item-wrapper{border-color:#2A3646!important}
.tpl-card:hover,.blog-item-wrapper:hover{border-color:#2E7BFF!important}
.hero-image-wrapper{border:1px solid #2A3646;border-radius:16px;background:#0B1016;padding:8px;box-shadow:none!important}
.hero-dashboard-image{border-radius:10px}
.blog-image-link{display:block;aspect-ratio:3/2;overflow:hidden;border-radius:12px}
.blog-main-image{width:100%!important;height:100%!important;object-fit:cover}
.solution-right-image{width:100%;height:auto!important;border-radius:12px}
.hero-image-wrapper{max-width:64rem;margin:2.5rem auto 0}
.tpl-brand-mark svg path{fill:currentColor}
.primary-button-wrapper{display:inline-flex!important;align-items:center;justify-content:center;min-height:48px;padding:0 1.3rem!important;box-sizing:border-box}
.primary-button-wrap{height:1.35em;overflow:hidden;display:flex;flex-direction:column}
.tpl-prose-section{padding-top:4.5rem!important;padding-bottom:4.5rem!important}
.tpl-inner-hero.bf-photo-header{background-image:linear-gradient(180deg,rgba(11,16,22,.9) 0%,rgba(11,16,22,.82) 60%,#0B1016 100%),var(--bf-hdr)!important;background-size:cover!important;background-position:center!important}
.hero-image-wrapper{border:0!important;background:transparent!important;padding:0!important;max-width:58rem!important}
`,
  },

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
  },
};

module.exports = { BRANDS, SYMBOL };
