/**
 * The four brand identities approved on 2026-12-22 (see "Forex brand directions" doc).
 * Each entry: display name, logo symbol, art palette, template image remaps and a CSS layer
 * that re-themes the template through its own CSS variables.
 */

const SYMBOL = {
  // C: an integration hub with six spokes.
  fbt: (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true"><g stroke="#2E7BFF" stroke-width="2"><path d="M16 16V4M16 16l10.4-6M16 16l10.4 6M16 16v12M16 16 5.6 22M16 16 5.6 10"/></g><circle cx="16" cy="16" r="4" fill="#22D3EE"/><g fill="currentColor"><circle cx="16" cy="4" r="2"/><circle cx="26.4" cy="10" r="2"/><circle cx="26.4" cy="22" r="2"/><circle cx="16" cy="28" r="2"/><circle cx="5.6" cy="22" r="2"/><circle cx="5.6" cy="10" r="2"/></g></svg>`
};

const INTROX_IMG = {
  dashboard: "69fa00f7e3fb5a9776e88ede_Dashboard_Image.webp",
  solutions: ["69ff812574d0dbc73aca1194_solution_first_image.webp", "69ff80ddcef41701b4f610f3_solutions_second_image.webp", "69ff80dd1e311788a8f02c0f_solutions_third_image.webp"],
  ticker: ["69ffb93927b23b543070b813_features_card_new.webp", "69ffb9394c779ad4c56358a4_features_card_new_2.webp", "69ffb939efb8cf10310c76dd_features_card_new_3.webp", "69ffb93930524e3682c7e140_features_card_new_4.webp", "69ffb9391b4d4d24ae68db42_features_card_new_5.webp", "69ffb9397bf3180086a0dca4_features_card_new_6.webp"],
  blog: ["69fc0341d9f3fc86c3008c42_blog_main_image_.webp", "69fc034d8c997379971ea76c_blog_main_image_2.webp", "69fc027d1c77f5b89895c510_blog_main_image_3.webp", "69fc02949ec4a370e9c26927_blog_main_image_4.webp", "69fc02ac99dbc8b00fa67acb_blog_main_image_5.webp", "69fc02c88a58f4c86f334ef4_blog_main_image_6.webp", "69fc0304eecf019f2f23272b_blog_main_image_7.webp", "69fc031df219159571e5e2fb_blog_main_image_8.webp", "69fc0334c63864fd8479ece9__blog_main_image_9.webp"],
};

const map = (list, fn) => Object.fromEntries(list.map((f, i) => [f, fn(i)]));

const BRANDS = {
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
  }
};

module.exports = { BRANDS, SYMBOL };
