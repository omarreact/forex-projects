/**
 * greylabelforex.org on the Sinora template: header, footer and the call to action of the home page.
 * The home page itself is in home-glf.js, every other page in glf-inner.js.
 */
const mega = require("./glf-mega");
const inner = require("./glf-inner");
const { esc, deco } = require("./shared");
const { icon } = require("./icons");

const SPARK =
  '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 16 16" fill="none" class="section-title-icon"><path d="M9.9987 1.33594L10.3578 2.93032C10.6625 4.2827 11.7186 5.33881 13.071 5.64345L14.6654 6.00261L13.071 6.36176C11.7186 6.6664 10.6625 7.72247 10.3578 9.07487L9.9987 10.6693L9.63957 9.07487C9.3349 7.72247 8.27883 6.6664 6.92643 6.36176L5.33203 6.00261L6.92643 5.64345C8.27877 5.33881 9.3349 4.2827 9.63957 2.93032L9.9987 1.33594Z" stroke="currentColor" stroke-linejoin="round"></path><path d="M4.66536 8L4.9219 9.13887C5.1395 10.1048 5.89386 10.8592 6.85983 11.0768L7.9987 11.3333L6.85983 11.5899C5.89386 11.8075 5.1395 12.5618 4.9219 13.5278L4.66536 14.6667L4.40882 13.5278C4.19122 12.5618 3.43686 11.8075 2.47088 11.5899L1.33203 11.3333L2.47088 11.0768C3.43686 10.8592 4.19122 10.1049 4.40882 9.13887L4.66536 8Z" stroke="currentColor" stroke-linejoin="round"></path></svg>';
const ARROW =
  '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 24 24" fill="none" class="secondary-btn-icon"><path fill-rule="evenodd" clip-rule="evenodd" d="M15.5303 6.46875L21.0607 11.999L15.5304 17.5294L14.4697 16.4688L18.1894 12.749L4 12.7491L4 11.2491L18.1894 11.249L14.4697 7.52941L15.5303 6.46875Z" fill="currentColor"></path></svg>';

const IMG = {
  mark: "6b07b68cb6c2a3f8d1ae0eec_Vector.webp",
  photos: [
    "6b07b68aa99ca49c00cca3e4_Frame_2147262421_1_.webp",
    "6b07b68c74a949179eecd39d_Frame_2147262474.webp",
    "6b07b68a12db4f10a5f175cf_Frame_2147262421.webp",
    "6b07b68b7575da62ef9849a2_Frame_2147262410.webp",
    "6b07b68c83f8a57016c3d2a4_Frame_2147262475.webp",
    "6b07b68b83f8a57016c3d287_Frame_2147262428.webp",
  ],
  cards: [
    "6b07b68e2a521abcec12291b_Group_2147261290.webp",
    "6b07b68d83f8a57016c3d2be_card_1_.webp",
    "6b07b68da2cb37978edb7f79_Group_2147261292.webp",
    "6b07b68e2015c03b0b87a61c_card.webp",
  ],
};

module.exports = function sinora(tplDir, brand) {
  const img = (name, cls, w, h) => `<img src="/images/${name}" loading="lazy" alt="" class="${cls}"${w ? ` width="${w}" height="${h || w}"` : ""}>`;
  const label = (text, white) => deco(`<div class="section-short-title-block${white ? " tpl-white" : ""}">${SPARK}<div class="section-short-title">${esc(text)}</div></div>`);
  const button = (href, text, cls) =>
    `<a href="${href}" class="secondary-button w-inline-block ${cls || ""}"><div class="button-text-mask"><div class="secondary-button-text">${esc(text)}</div></div><div class="secondary-button-arrow-wrap">${ARROW}</div></a>`;
  return {
    // No page needs the template's animation runtime (jQuery, GSAP): scripts/brand has its own motion.
    noRuntime: true,
    // Every page but the home page is drawn by glf-inner.js.
    slot: inner.slot,

    header(ctx) {
      const groups = mega.menu(ctx, esc);
      return `<div class="navbar tpl-navbar lf-top" role="banner"><div class="container"><div class="navbar-wrapper"><div class="navbar-block tpl-navbar-block">` +
        `<a href="/" class="brand-logo-wrap tpl-brand">${img(IMG.mark, "tpl-mark", 30)}<span class="tpl-brand-text">${esc(ctx.domain)}</span></a>` +
        `<nav class="navigation tpl-menu" aria-label="Main" data-wide="1024">${groups}${ctx.quote ? `<a class="fm-phone-quote" href="${ctx.quote.href}">${esc(ctx.quote.navLabel)}${icon("arrow")}</a>` : ""}</nav>` +
        `<div class="tpl-nav-actions">${ctx.quote ? deco(button(ctx.quote.href, ctx.quote.navLabel, "tpl-nav-btn")) : ""}<button type="button" class="nav-menu-button" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button></div>` +
        `</div></div></div></div>`;
    },

    hero(ctx, h1, lead) {
      if (ctx.isHome) {
        return `<section class="section home-hero tpl-home-hero"><div class="w-layout-blockcontainer container w-container"><div class="home-hero-wrapper"><div class="home-hero-block"><div class="home-hero-content tpl-home-content">${label(ctx.domain)}` +
          `<div class="hero-title-block"><h1 class="hero-heading">${esc(h1)}</h1>${lead ? `<p class="home-hero-subheading tpl-hero-lead">${lead}</p>` : ""}</div>` +
          deco(`<div class="hero-btn-wrap">${ctx.heroLinks.map((l, n) => button(l.href, l.label, n ? "tpl-btn-light" : "")).join("")}</div>`) +
          `</div>` + (brand ? deco(brand.heroArt()) : `<div class="tpl-hero-media">${img(IMG.photos[1], "tpl-hero-photo tpl-hp-1")}${img(IMG.photos[3], "tpl-hero-photo tpl-hp-2")}${img(IMG.photos[4], "tpl-hero-photo tpl-hp-3")}<div class="tpl-hero-chip">${img(IMG.cards[3], "tpl-chip-img")}</div></div>`) + `</div></div></div></section>`;
      }
      return inner.hero(ctx, h1, lead);
    },

    introRest: inner.introRest,
    section: inner.section,
    legal: inner.legal,

    blogList() {
      return "";
    },

    cta(ctx) {
      if (!ctx.quote) return "";
      if (!ctx.isHome) return inner.cta(ctx);
      const logos = ["platform", "crm", "drop", "payments", "id", "partner"].map((k, i) => `<div class="cta-logo is-0${i + 1}" aria-hidden="true">${icon(k)}</div>`).join("");
      return `<section class="section cta"><div class="container"><div class="cta-card"><div class="cta-content"><div class="cta-heading-block">${label("Get started", true)}<h2 class="section-heading is-white">${esc(ctx.homeH1)}</h2></div>` +
        `<div class="tpl-cta-btns">${ctx.heroLinks.map((l, n) => button(l.href, l.label, n ? "tpl-btn-glass" : "")).join("")}</div></div>` +
        `<div class="cta-visual"><div class="cta-arc"></div>${logos}</div></div></div></section>`;
    },

    footer(ctx) {
      const cols = mega.footer(ctx, esc);
      return `<footer class="footer"><div class="container"><div class="footer-wrapper"><div class="footer-card tpl-footer-card">` +
        `<div class="footer-top"><div class="footer-brand"><a href="/" class="tpl-brand">${img(IMG.mark, "tpl-mark", 30)}<span class="tpl-brand-text">${esc(ctx.domain)}</span></a><p class="footer-brand-text">${esc(ctx.homeSummary)}</p>${ctx.quote ? `<a href="${ctx.quote.href}" class="ft-quote">${esc(ctx.quote.navLabel)}${icon("arrow")}</a>` : ""}</div></div>` +
        `<div class="tpl-footer-cols">${cols}</div></div>` +
        `<div class="footer-bottom tpl-footer-bottom"><div>© ${new Date().getFullYear()} ${esc(ctx.domain)}</div></div></div></div></footer>`;
    },

    css: `
.tpl-duo .feature-small-card,.tpl-duo .feature-big-card,.features-card.feature-big-card{background-image:none!important}
.tpl-duo .feature-small-card{background:linear-gradient(135deg,#1638f0,#5f7cff)!important;padding:.375rem!important}
.tpl-rows .features-row-main,.tpl-rows .features-card{min-width:0;max-width:100%}
.tpl-hero-shots{margin-top:2.5rem;width:100%;display:grid;gap:1.25rem}
.tpl-hero-shots.is-pair{grid-template-columns:1.35fr 1fr}
.tpl-hero-shot{width:100%;height:clamp(14rem,30vw,27rem)!important;aspect-ratio:auto!important;object-fit:cover;border-radius:1.5rem;display:block}
.tpl-intro .tpl-mission .tpl-p{font-size:1.5rem}
.tpl-intro .tpl-mission .tpl-p+.tpl-p{margin-top:1.25rem}
.tpl-copy .tpl-h3{margin:1.75rem 0 .75rem}
@media (max-width:640px){.tpl-hero-shots.is-pair{grid-template-columns:1fr 1fr;gap:.6rem}.tpl-hero-shot{height:12rem!important;border-radius:1rem}.tpl-intro .tpl-mission .tpl-p{font-size:1.2rem}}
.tpl-two{display:grid;grid-template-columns:1fr 1.3fr;gap:2rem 4rem;align-items:start}
.tpl-two .section-heading,.tpl-story .section-heading,.tpl-stick .section-heading{text-align:left;margin:0}
.tpl-two-text .tpl-p{font-size:1.125rem;line-height:1.65}
.tpl-values{grid-template-columns:1.5fr 1fr!important}
.tpl-value{height:100%;row-gap:1.5rem!important}
.tpl-value .value-title,.tpl-core-card .core-card-title{margin:0}
.core-values-image{min-height:18rem}
.tpl-mission .tpl-p{font-size:1.75rem;line-height:1.4;text-align:center;color:var(--text-dark);margin:0}
.tpl-core{position:relative;border-radius:1.5rem;overflow:hidden;padding:clamp(9rem,17vw,16rem) 1.25rem 1.25rem}
.tpl-core-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tpl-core-cards{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}
.tpl-core-cards.is-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.tpl-core-card{width:auto!important;min-height:0!important}
.tpl-why-wrap{grid-template-columns:1fr 1.4fr!important;column-gap:3rem!important}
.tpl-stick{position:sticky;top:7rem}
.tpl-stick .tpl-p{margin:.75rem 0 0}
.tpl-after{margin-top:1.5rem}
.tpl-why-card{min-height:14rem!important}
.tpl-band-off .tpl-why-card{background:#fff}
.tpl-why.is-odd>:last-child{grid-column:1/-1;min-height:0!important}
.tpl-point-card{background:#fff;border:1px solid rgba(20,30,80,.1);border-radius:1.5rem;padding:2rem}
.tpl-point-card .tpl-checks{margin:0}
.tpl-point-card .tpl-checks li{padding-top:.85rem;padding-bottom:.85rem;border-bottom:1px solid rgba(20,30,80,.08)}
.tpl-point-card .tpl-checks li:last-child{border-bottom:0}
.tpl-story{column-gap:4rem!important}
.tpl-story .story-image-wrap{aspect-ratio:4/3}
.tpl-story .story-content{row-gap:1.25rem}
.tpl-story.tpl-row-rev .story-content{order:2}
.tpl-intro-text .tpl-p{font-size:1.25rem;line-height:1.6;color:var(--text-dark)}
.tpl-duo .feature-big-card,.tpl-duo .feature-small-card{max-width:none;display:flex}
.tpl-under{height:100%;width:100%;display:flex;justify-content:flex-start!important;padding:2.25rem!important}
.tpl-under .feature-content-box{max-width:none;width:100%}
.tpl-under .feature-title{margin:0 0 1rem}
@media (max-width:991px){.tpl-two,.tpl-values,.tpl-why-wrap,.tpl-story{grid-template-columns:1fr!important}.tpl-stick{position:static}.tpl-story.tpl-row-rev .story-content{order:0}.tpl-core-cards,.tpl-core-cards.is-3{grid-template-columns:1fr 1fr}.tpl-duo{flex-direction:column}.tpl-duo .feature-big-card,.tpl-duo .feature-small-card{flex:none}}
@media (max-width:640px){.tpl-core-cards,.tpl-core-cards.is-3,.tpl-why,.core-values-cards{grid-template-columns:1fr!important}.tpl-mission .tpl-p{font-size:1.3rem}.tpl-under{padding:1.5rem!important}}

body,body *{font-family:Inter,sans-serif}
h1,h2,h3,.section-heading,.hero-heading,.features-hero-heading,.feature-title,.benefit-title,.faq-question-title,.work-number,.section-short-title,.nav-link-text,.tpl-brand-text,.secondary-button-text{font-family:"Inter Tight",Inter,sans-serif}
body{background:#f8f7f5;color:#444}
.tpl-navbar{position:relative;z-index:100;background:transparent;padding:1.1rem 0}
.tpl-navbar-block{gap:1.2rem}
.tpl-brand{display:inline-flex;align-items:center;gap:.55rem;text-decoration:none;color:#111;flex:0 0 auto}
.tpl-mark{width:30px;height:30px;object-fit:contain}
.tpl-brand-text{font-size:1.15rem;font-weight:600;white-space:nowrap}
.tpl-menu{display:flex;align-items:center;gap:1.1rem;flex-wrap:nowrap}
.nav-link{text-decoration:none;color:#444}
.nav-link-text{font-size:15px;white-space:nowrap}
.tpl-nav-static{cursor:default}
.nav-drop{position:relative;display:flex;align-items:center;gap:.15rem}
.tpl-drop-toggle{width:1rem;height:1rem;border:0;background:transparent;padding:0;cursor:pointer;position:relative;color:#444}
.tpl-drop-toggle:after{content:"";position:absolute;left:50%;top:40%;width:.33rem;height:.33rem;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translate(-50%,-50%) rotate(45deg)}
.nav-drop-panel{display:none;position:absolute;top:calc(100% + .7rem);left:-1rem;min-width:16rem;max-height:70vh;overflow:auto;background:#fff;border-radius:16px;box-shadow:0 22px 44px rgba(17,17,17,.12);padding:.5rem;z-index:200}
.nav-drop-panel:before{content:"";position:absolute;left:0;right:0;top:-.8rem;height:.8rem}
.nav-drop:hover .nav-drop-panel,.nav-drop:focus-within .nav-drop-panel,.nav-drop.is-open .nav-drop-panel{display:flex;flex-direction:column}
.nav-dropdown-link{display:block;padding:.5rem .7rem;border-radius:10px;color:#444;text-decoration:none;font-size:15px;line-height:1.35}
.nav-dropdown-link:hover{background:#f8f7f5;color:#111}
.nav-dropdown-link.is-hub{font-weight:600;color:#111}
.tpl-nav-actions{display:flex;align-items:center;gap:.6rem}
.secondary-button{text-decoration:none;white-space:nowrap}
.nav-menu-button{display:none;width:2.6rem;height:2.6rem;border:1px solid #e5e5e5;border-radius:999px;background:#fff;padding:.75rem;flex-direction:column;justify-content:center;gap:.28rem;cursor:pointer}
.nav-menu-button span{display:block;height:2px;width:100%;background:#111}
.tpl-btn-light{background:#fff;color:#111;border:1px solid #e5e5e5}
.tpl-btn-light .secondary-button-text{color:#111}
.tpl-btn-glass .secondary-button-text{color:#fff}
.tpl-btn-glass{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.35)}
.tpl-white .section-short-title,.tpl-white{color:#fff}
.section-short-title-block{align-items:center;color:#111}
.section-title-icon{width:16px;height:16px;flex:0 0 16px}
.tpl-home-hero{padding-bottom:5rem}
.tpl-home-content{align-items:center;text-align:center;max-width:56rem;margin:0 auto}
.tpl-hero-lead{max-width:44rem;margin-left:auto;margin-right:auto}
.hero-btn-wrap{justify-content:center;gap:.8rem;flex-wrap:wrap}
.tpl-hero-media{position:relative;display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:1.25rem;margin-top:3.5rem;align-items:end}
.tpl-hero-photo{width:100%;height:22rem;object-fit:cover;border-radius:24px;display:block}
.tpl-hp-1,.tpl-hp-3{height:17rem}
.tpl-hero-chip{position:absolute;left:50%;bottom:-2rem;transform:translateX(-50%);background:#fff;border-radius:20px;padding:.5rem;box-shadow:0 24px 48px rgba(17,17,17,.14);width:min(22rem,70%)}
.tpl-chip-img{width:100%;height:auto;display:block;border-radius:14px}
.tpl-inner-hero{padding-bottom:5rem;background-size:cover}
.features-hero-content{display:flex;flex-direction:column;align-items:center;gap:1.25rem;text-align:center;max-width:58rem;margin:0 auto}
.tpl-inner-h1{font-size:clamp(2.2rem,4.2vw,3.5rem);line-height:1.12;font-weight:600}
.tpl-inner-lead{max-width:46rem;color:rgba(255,255,255,.85)}
.tpl-inner-lead strong{color:#fff}
.tpl-hub-strip{display:grid;grid-template-columns:repeat(3,1fr);gap:1.25rem;width:100%;max-width:62rem;margin-top:1rem}
.tpl-hub-card{background:#fff;border-radius:20px;padding:.5rem;box-shadow:0 20px 40px rgba(0,0,0,.18);display:flex;align-items:center}
.tpl-section{padding-top:6rem;padding-bottom:6rem}
.tpl-band-white{background:#fff}
.tpl-band-off{background:#f8f7f5}
.tpl-band-grad{background-color:#f8f7f5}
.tpl-stack{display:flex;flex-direction:column;gap:3rem}
.tpl-head{max-width:48rem}
.section-heading{font-size:clamp(2rem,3.6vw,3rem);line-height:1.15;font-weight:600;margin:0}
.section-heading.tpl-left{text-align:left}
.tpl-lead{text-align:center}
.tpl-lead .tpl-p{margin:0 0 .8rem}
.tpl-p{margin:0 0 1rem;line-height:1.6}
.tpl-copy .tpl-p:last-child{margin-bottom:0}
.tpl-prose{max-width:52rem;margin:0 auto;width:100%;font-size:1.05rem;color:#444}
.tpl-prose strong,.tpl-copy strong{color:#111;font-weight:600}
.tpl-prose a,.tpl-copy a{color:#2f5bff}
.tpl-h3{font-size:1.35rem;color:#111;margin:1.8rem 0 .6rem;font-weight:600}
.tpl-split-copy .tpl-h3:first-child{margin-top:0}
.tpl-checks{list-style:none;padding:0;margin:0 0 1rem;display:flex;flex-direction:column;gap:.6rem}
.tpl-checks li{position:relative;padding-left:1.8rem;line-height:1.55}
.tpl-checks li:before{content:"";position:absolute;left:0;top:.3rem;width:1.1rem;height:1.1rem;border-radius:50%;background:#2f5bff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 8.5l2.5 2.5L12 5.5' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/70% no-repeat}
.tpl-check-cards li{background:#fff;border-radius:14px;padding:.8rem 1rem .8rem 2.8rem}
.tpl-band-white .tpl-check-cards li{background:#f8f7f5}
.tpl-check-cards li:before{left:1rem;top:1.05rem}
.tpl-ol{margin:0 0 1rem;padding-left:1.3rem;display:flex;flex-direction:column;gap:.5rem}
.tpl-rows{display:flex;flex-direction:column;gap:3rem}
.features-row{align-items:stretch}
.tpl-row-rev{flex-direction:row-reverse}
.features-row-image{height:auto;min-height:24rem}
.feature-big-card{max-width:none}
.feature-under-card{background:#fff;display:flex;flex-direction:column}
.feature-description{max-width:none}
.tpl-card-img{width:100%;max-width:26rem;height:auto;align-self:center;margin:0 auto 1.5rem;display:block}
.tpl-grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.benefit-card{display:flex;box-shadow:0 1px 0 rgba(17,17,17,.04)}
.benefit-icon{width:32px;height:32px}
.benefit-description .tpl-p{margin:0 0 .6rem}
.tpl-work{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.work-card{display:flex;flex-direction:column;align-items:center;text-align:center}
.tpl-band-off .work-card{background:#fff}
.work-icon{width:120px;height:120px}
.work-bottom-paragraph{line-height:1.5}
.tpl-split{display:flex;gap:3.5rem;align-items:center}
.tpl-split-media{flex:0 0 44%;position:relative}
.tpl-split-photo{width:100%;height:30rem;object-fit:cover;border-radius:24px;display:block}
.tpl-split-chip{position:absolute;right:-1.5rem;bottom:-1.5rem;width:55%;background:#fff;border-radius:18px;padding:.4rem;box-shadow:0 20px 40px rgba(17,17,17,.14)}
.tpl-row-rev .tpl-split-chip{right:auto;left:-1.5rem}
.tpl-split-copy{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1.1rem}
.tpl-split-icon{position:absolute;right:-1rem;bottom:-1rem;width:4.25rem;height:4.25rem;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 30px rgba(10,16,51,.18)}
.tpl-row-rev .tpl-split-icon{right:auto;left:-1rem}
@media (max-width:767px){.tpl-split-icon{right:.75rem}.tpl-row-rev .tpl-split-icon{left:.75rem}}
.tpl-plans{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.25rem;align-items:stretch}
.tpl-plan{border:1px solid #D9DEF5}
.tpl-plan .pricing-card-top{flex:0 0 auto}
.tpl-plan .pricing-card-top .secondary-button{align-self:flex-start}
.tpl-plan-name{margin:0;font-size:1.6rem;line-height:1.2}
.tpl-plan .pricing-features-title{color:#0A1033;font-weight:600}
@media (max-width:991px){.tpl-plans{grid-template-columns:1fr}}
.tpl-legal .legal-content{margin:0 auto;max-width:52rem}
.tpl-legal .legal-heading{font-size:1.75rem}
.tpl-legal-sub{font-size:1.1rem;font-weight:600;margin:.6rem 0 0}
.tpl-faq-grid{margin-top:3rem}
.faq-column{display:flex;flex-direction:column;gap:1rem}
.tpl-faq-item{background:#fff}
.faq-question{display:flex;justify-content:space-between;align-items:center;cursor:pointer}
.faq-icon-line{position:absolute;left:50%;top:50%;width:50%;height:1.5px;background:currentColor;transform:translate(-50%,-50%)}
.faq-icon-line.is-vertical{transform:translate(-50%,-50%) rotate(90deg);transition:transform .2s}
.faq-item.is-open .faq-icon-line.is-vertical{transform:translate(-50%,-50%) rotate(0)}
.faq-item.is-open .tpl-faq-a{height:auto}
.faq-answer-inner{padding:0 1.5rem 1.5rem}
.cta-card{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;background-color:#111}
.cta-content{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:2rem;text-align:center}
.cta-heading-block{display:flex;flex-direction:column;align-items:center;gap:1rem;max-width:46rem}
.tpl-cta-btns{display:flex;gap:.8rem;flex-wrap:wrap;justify-content:center}
.cta-logo{position:absolute;display:flex}
.cta-logo-icon{width:24px;height:24px}
.tpl-footer-card{gap:2rem}
.footer-brand{display:flex;flex-direction:column;gap:1rem;max-width:34rem}
.footer-brand-text{margin:0;line-height:1.55}
.tpl-footer-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:2rem;padding-bottom:2.5rem}
.tpl-footer-col{display:flex;flex-direction:column;gap:.55rem}
.tpl-footer-title{font-family:"Inter Tight",Inter,sans-serif;color:#111;font-weight:600;margin-bottom:.3rem}
.tpl-footer-link{color:#444;text-decoration:none;font-size:15px;line-height:1.35}
.tpl-footer-link:hover{color:#2f5bff}
.tpl-footer-bottom{padding-top:1.5rem}
.tpl-light-table{width:100%;border-collapse:collapse;background:#fff}
.tpl-table-wrap{overflow:auto;margin:1.2rem 0;border-radius:16px;border:1px solid #ececec}
.tpl-light-table th,.tpl-light-table td{padding:.8rem 1rem;text-align:left;vertical-align:top;border-bottom:1px solid #ececec;line-height:1.5}
.tpl-light-table th{background:#111;color:#fff;font-weight:500}
.page-wrapper,body{overflow-x:clip}
@media (max-width:1023px){
  .nav-menu-button{display:flex}
  .tpl-menu{display:none;position:absolute;top:100%;left:1rem;right:1rem;flex-direction:column;align-items:stretch;background:#fff;border-radius:18px;padding:1rem;box-shadow:0 22px 44px rgba(17,17,17,.12);max-height:calc(100vh - 6rem);overflow:auto}
  .tpl-navbar.is-open .tpl-menu{display:flex}
  .nav-drop{flex-wrap:wrap;justify-content:space-between;padding:.65rem 0;border-bottom:1px solid #eee}
  .nav-drop-panel{position:static;width:100%;box-shadow:none;max-height:none;padding:.3rem 0 0}
  .nav-drop:hover .nav-drop-panel{display:none}
  .nav-drop.is-open .nav-drop-panel{display:flex}
}
@media (max-width:991px){
  .features-row,.tpl-row-rev,.tpl-split{flex-direction:column;align-items:stretch}
  .features-row-image{min-height:0;height:20rem}
  .tpl-split-media{flex:none}
  .tpl-split-photo{height:22rem}
  .tpl-faq-grid{grid-template-columns:1fr}
  .tpl-hero-media{grid-template-columns:1fr}
  .tpl-hp-1,.tpl-hp-3{display:none}
  .tpl-hub-strip{grid-template-columns:1fr 1fr}
  .tpl-hub-strip .tpl-hub-card:nth-child(3){display:none}
}
@media (max-width:479px){
  .tpl-nav-btn{display:none}
  .tpl-brand-text{font-size:1rem}
  .tpl-section{padding-top:4rem;padding-bottom:4rem}
  .tpl-split-chip{right:.5rem;bottom:-1rem}
}
`,
  };
};
