/**
 * greylabelbroker.com on the Kovra template: light paper/white bands, eyebrow + display headings,
 * aurora panels with dot grids, detail cards with the template icons, feature rows,
 * sticky FAQ split, aurora CTA panel and dark footer with wordmark.
 */
const { around, cols, esc, deco, parseBlocks, renderBlocks, plainTable, wordCount } = require("./shared");

const IMG = {
  mark: "6aee995a24767a5255e0f574_kovra-logo-mark.svg",
  markLight: "6aeea8a4ab941416248373f1_kovra-logo-mark-light.svg",
  arrowWhite: "6aee99597752092d5b0c52e1_icon-arrow-white.svg",
  arrowDark: "6aee99590c68266761cc4782_icon-arrow-dark.svg",
  check: "6aeea59dd1982ec3b82e5cbb_icon-check-accent.svg",
  aurora: [
    "6aee9bf0b82d00e70cac4b94_aurora-prompt.avif",
    "6aee9bf1b82d00e70cac4d16_aurora-review.avif",
    "6aee9bef9cdda3be68c8780c_aurora-connect.avif",
    "6aeeae62af68277d2aed6999_aurora-builder.avif",
    "6aeeb0235ac934dab54c1db0_aurora-integration.avif",
    "6aeeb6220c68266761d4028f_aurora-plan.avif",
  ],
  icons: [
    "6aeeae61c9d80eeb572bcfde_icon-clock.svg",
    "6aeeae61a7cb164e17cf6498_icon-memory.svg",
    "6aeeae62a7cb164e17cf64ac_icon-eye.svg",
    "6aeeae6224767a5255e42467_icon-roles.svg",
    "6aeeae6224767a5255e42453_icon-templates.svg",
    "6aeeae6233a09d68a717d2c7_icon-code.svg",
    "6aeeb8c2c58088de0ef83e75_icon-shield.svg",
    "6aeea348f74b430573129ddd_icon-agents.svg",
    "6aeea3497c27c9854d1a70e8_icon-workflows.svg",
    "6aeea349a16cc99dbf5509a9_icon-insights.svg",
  ],
};

module.exports = function kovra(tplDir, brand) {
  const img = (name, cls, w) => `<img src="/images/${name}" loading="lazy" alt="" class="${cls}"${w ? ` width="${w}" height="${w}"` : ""}>`;
  const eyebrow = (text, dark) => deco(`<div class="eyebrow${dark ? " is-dark" : ""}"><div class="eyebrow-dot"></div><div class="mono-label is-tracked">${esc(text)}</div></div>`);
  const button = (href, label, variant) =>
    `<a href="${href}" class="button-primary ${variant || ""} w-inline-block"><div>${esc(label)}</div><div class="button-icon">${img(IMG.arrowWhite, "icon-16", 16)}${img(IMG.arrowDark, "icon-16-dark", 16)}</div></a>`;
  const bars = () =>
    `<div class="mock-card stat-card tpl-bars" aria-hidden="true"><div class="chart-bars"><div class="chart-bar is-28"></div><div class="chart-bar is-44"></div><div class="chart-bar is-36"></div><div class="chart-bar is-58"></div><div class="chart-bar is-48"></div><div class="chart-bar is-accent"></div><div class="chart-bar is-64"></div></div></div>`;
  const visual = (n, topic) =>
    brand
      ? `<div class="feature-visual">${brand.visual(n, topic)}</div>`
      : `<div class="feature-visual"><div class="feature-panel tpl-panel tpl-aurora-${n % IMG.aurora.length}"><div class="dot-grid"></div>${bars()}</div></div>`;

  const checkList = (items) =>
    `<div class="check-list tpl-checks">${items.map((i) => `<div class="check-item">${img(IMG.check, "icon-22", 16)}<div>${i}</div></div>`).join("")}</div>`;
  const blockR = {
    p: (html) => `<p class="text-large tpl-p">${html}</p>`,
    ul: checkList,
    ol: (items) =>
      `<div class="step-list tpl-steps">${items
        .map((i, n) => `<div class="step-item"><div class="step-number is-step-on">${String(n + 1).padStart(2, "0")}</div><div class="step-body"><p class="text-medium">${i}</p></div></div>`)
        .join("")}</div>`,
    table: (head, rows) => plainTable(head, rows, "tpl-light-table"),
  };
  const blocks = (list) => renderBlocks(list, blockR);
  const itemBody = (item) => blocks(parseBlocks(item.body));

  const tone = (n) => (n % 2 === 0 ? "is-white" : "is-paper");
  const open = (cls) => `<section class="section ${cls}"><div class="container">`;
  const close = `</div></section>`;
  const head = (sec, lead, n, dark) =>
    `<div class="section-head tpl-head">${eyebrow(String(n + 1).padStart(2, "0"), dark)}` +
    (sec.title ? `<h2 class="heading-h2 tpl-h2${dark ? " is-white" : ""}">${esc(sec.title)}</h2>` : "") +
    (lead && lead.length ? `<div class="tpl-lead">${blocks(lead)}</div>` : "") +
    `</div>`;

  function featureRows(items, n0) {
    return `<div class="feature-rows tpl-rows">${items
      .map((it, n) => {
        const copy = `<div class="feature-copy tpl-copy-col"><h3 class="heading-h3 tpl-h3">${esc(it.title)}</h3><div class="tpl-copy">${itemBody(it)}</div></div>`;
        return `<div class="feature-row">${n % 2 === 0 ? copy + visual(n0 + n, it.title + " " + it.body.slice(0, 200)) : visual(n0 + n, it.title + " " + it.body.slice(0, 200)) + copy}</div>`;
      })
      .join("")}</div>`;
  }

  function cardGrid(items, n0, dark) {
    return `<div class="tpl-grid ${cols(items.length)}">${items
      .map(
        (it, n) =>
          `<div class="detail-card${dark ? " tpl-card-dark" : ""}"><div class="feature-icon">${img(IMG.icons[(n0 + n) % IMG.icons.length], "icon-22", 22)}</div><h3 class="heading-h5">${esc(it.title)}</h3><div class="text-medium is-soft tpl-copy">${itemBody(it)}</div></div>`
      )
      .join("")}</div>`;
  }

  return {
    header(ctx) {
      const groups = ctx.navGroups
        .map((g) => {
          const label = g.hubless ? `<span class="nav-link tpl-nav-static">${esc(g.label)}</span>` : `<a href="${g.hub.href}" class="nav-link">${esc(g.label)}</a>`;
          return `<div class="nav-drop">${label}<button type="button" class="nav-drop-toggle" aria-expanded="false" aria-label="${esc(g.label)}"></button><div class="nav-drop-panel">${ctx.panelLinks(g)}</div></div>`;
        })
        .join("");
      return `<div class="navbar tpl-navbar" role="banner"><a href="/" class="nav-logo w-inline-block">${img(IMG.mark, "logo-mark", 34)}<div class="logo-text tpl-logo-text">${esc(ctx.domain)}</div></a>` +
        `<nav class="nav-menu tpl-menu">${groups}</nav>` +
        `<div class="nav-actions">${ctx.quote ? button(ctx.quote.href, ctx.quote.navLabel, "tpl-nav-quote") : ""}` +
        `<button type="button" class="nav-menu-button" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button></div></div>`;
    },

    hero(ctx, h1, lead) {
      if (ctx.isHome) {
        return `<section class="section-hero tpl-home-hero"><div class="hero-content">${eyebrow(ctx.domain)}<h1 class="heading-h1 tpl-home-h1">${esc(h1)}</h1>` +
          (lead ? `<p class="hero-text tpl-hero-lead">${lead}</p>` : "") +
          deco(`<div class="hero-buttons">${ctx.heroLinks.map((l, n) => button(l.href, l.label, n === 0 ? "" : "tpl-btn-light")).join("")}</div>`) +
          `</div>` + (brand ? deco(brand.heroArt()) : `<div class="aurora-panel tpl-aurora"><div class="dot-grid"></div>${bars()}${bars()}${bars()}</div>`) + `</section>`;
      }
      const crumb = deco(`<div class="breadcrumb"><div class="eyebrow-dot"></div><div class="mono-label is-tracked"><a href="/" class="breadcrumb-link">${esc(ctx.domain)}</a> / ${esc(ctx.parentLabel)}</div></div>`);
      return `<section class="page-header tpl-page-header"><div class="container"><div class="page-header-content">${crumb}<h1 class="heading-h1 is-page">${esc(h1)}</h1>` +
        (lead ? `<p class="text-large is-header tpl-hero-lead">${lead}</p>` : "") + `</div></div></section>`;
    },

    introRest(ctx, list) {
      return `<section class="section is-white tpl-intro"><div class="container"><div class="tpl-prose">${blocks(list)}</div></div></section>`;
    },

    section(ctx, sec, c, n) {
      if (c.kind === "faq") {
        const faqs = sec.items
          .map(
            (it) =>
              `<div class="faq-item"><div class="faq-question" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3 class="faq-question-text">${esc(it.title)}</h3><div class="faq-toggle"><div class="faq-bar"></div><div class="faq-bar-vertical"></div></div></div><div class="faq-answer tpl-faq-a"><div class="faq-answer-inner tpl-copy">${itemBody(it)}</div></div></div>`
          )
          .join("");
        return open(`${tone(n)} tpl-faq`) +
          `<div class="split-sticky"><div class="sticky-column is-faq">${eyebrow("FAQ")}${sec.title ? `<h2 class="heading-h2">${esc(sec.title)}</h2>` : deco(`<h2 class="heading-h2">Frequently asked questions</h2>`)}${c.blocks.length ? `<div class="tpl-lead">${blocks(c.blocks)}</div>` : ""}</div><div class="faq-list">${faqs}</div></div>` +
          close;
      }
      if (c.kind === "packages") {
        const cards = sec.tiers
          .map((t, k) => {
            const on = k === 1;
            return `<div class="plan-card tpl-plan${on ? " is-featured" : ""}"><h2 class="plan-name${on ? " is-white" : ""}">${esc(t.title)}</h2><div class="plan-divider${on ? " is-dark" : ""}"></div><div class="tpl-copy">${blocks(parseBlocks(t.blocks.join("\n")))}${t.items.map((it) => `<h3 class="heading-h5">${esc(it.title)}</h3>${itemBody(it)}`).join("")}</div>${ctx.quote ? deco(`<div class="tpl-plan-btn">${button(ctx.quote.href, ctx.quote.navLabel, on ? "tpl-btn-accent" : "")}</div>`) : ""}</div>`;
          })
          .join("");
        return open(`${tone(n)} tpl-packages`) + `<div class="grid-3">${cards}</div>` + close;
      }
      if (c.kind === "notes") {
        const cards = sec.notes
          .map((s, k) => `<div class="detail-card"><div class="feature-icon">${img(IMG.icons[(n * 3 + k) % IMG.icons.length], "icon-22", 22)}</div><h2 class="heading-h5">${esc(s.title)}</h2><div class="text-medium is-soft tpl-copy">${blocks(parseBlocks(s.blocks.join("\n")))}</div></div>`)
          .join("");
        return open(tone(n)) + `<div class="tpl-notes is-${sec.notes.length}">${cards}</div>` + close;
      }
      if (c.kind === "cards" || c.kind === "pricing") {
        const long = sec.items.length <= 3 && sec.items.every((it) => it.body.split(/\s+/).length > 30);
        const dark = !long && n % 4 === 3;
        return open(`${dark ? "is-dark" : tone(n)}`) + `<div class="section-stack">` + head(sec, c.blocks, n, dark) + (long ? featureRows(sec.items, n) : cardGrid(sec.items, n, dark)) + `</div>` + close;
      }
      if (c.kind === "steps") {
        const { lead, list: ol, tail } = around(c.blocks, "ol");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        return open(tone(n)) + `<div class="feature-row tpl-steps-row"><div class="feature-copy tpl-copy-col">${head(sec, lead, n)}</div><div class="tpl-steps-col">${blockR.ol(ol.items)}${end}</div></div>` + close;
      }
      if (c.kind === "list") {
        const { lead, list: ul, tail } = around(c.blocks, "ul");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        return open(tone(n)) + `<div class="feature-row"><div class="feature-copy tpl-copy-col">${head(sec, lead, n)}${checkList(ul.items)}${end}</div>${visual(n, sec.title)}</div>` + close;
      }
      const words = wordCount(c.blocks) + sec.items.reduce((a, it) => a + it.body.split(/\s+/).length, 0);
      const itemsHtml = sec.items.map((it) => `<h3 class="heading-h4 tpl-h3">${esc(it.title)}</h3>${itemBody(it)}`).join("");
      const hasTable = c.blocks.some((b) => b.t === "table");
      if (n % 2 === 1 && words <= 160 && !hasTable) {
        const copy = `<div class="feature-copy tpl-copy-col">${eyebrow(String(n + 1).padStart(2, "0"))}${sec.title ? `<h2 class="heading-h3">${esc(sec.title)}</h2>` : ""}<div class="tpl-copy">${blocks(c.blocks)}${itemsHtml}</div></div>`;
        return open(tone(n)) + `<div class="feature-row">${(n >> 1) % 2 === 0 ? visual(n, sec.title + " " + c.blocks.map((b) => b.html || "").join(" ").slice(0, 200)) + copy : copy + visual(n, sec.title + " " + c.blocks.map((b) => b.html || "").join(" ").slice(0, 200))}</div>` + close;
      }
      return open(tone(n)) + `<div class="section-stack">${head(sec, [], n)}<div class="tpl-prose">${blocks(c.blocks)}${itemsHtml}</div></div>` + close;
    },

    // Legal pages use the template's document rows: heading on the left, text on the right.
    legal(ctx, rest, sections) {
      const row = (title, inner) => `<div class="license-row"><div class="license-head">${title ? `<h2 class="heading-h3">${esc(title)}</h2>` : ""}</div><div class="license-body">${inner}</div></div>`;
      const rows = sections.map((s) => row(s.title, blocks(parseBlocks(s.blocks.join("\n"))) + s.items.map((it) => `<h3 class="heading-h5">${esc(it.title)}</h3>${itemBody(it)}`).join("")));
      return `<section class="section-band tpl-legal"><div class="container"><div class="license-stack">${rest.length ? row("", blocks(rest)) : ""}${rows.join("")}</div></div></section>`;
    },

    blogList() {
      return "";
    },

    cta(ctx) {
      if (!ctx.quote) return "";
      return `<section class="section is-white tpl-cta"><div class="container"><div class="cta-panel"><div class="dot-grid is-light"></div><div class="cta-content">` +
        `<h2 class="heading-h1 is-white is-cta-width">${esc(ctx.homeH1)}</h2>` +
        `<div class="hero-buttons">${ctx.heroLinks.map((l, n) => button(l.href, l.label, n === 0 ? "tpl-btn-accent" : "tpl-btn-glass")).join("")}</div>` +
        `</div></div></div></section>`;
    },

    footer(ctx) {
      const cols = ctx.footerGroups
        .map((g) => `<div class="footer-col"><div class="footer-col-title${g.title ? "" : " tpl-col-cont"}">${esc(g.title) || "&nbsp;"}</div>${g.links.map((l) => `<a href="${l.href}" class="footer-link">${esc(l.label)}</a>`).join("")}</div>`)
        .join("");
      return `<footer class="footer"><div class="container"><div class="footer-top tpl-footer-top"><div class="footer-brand"><a href="/" class="nav-logo w-inline-block">${img(IMG.markLight, "logo-mark", 34)}<div class="logo-text is-white tpl-logo-text">${esc(ctx.domain)}</div></a><p class="footer-text">${esc(ctx.homeSummary)}</p></div>` +
        `<div class="footer-columns tpl-footer-cols">${cols}</div></div></div>` +
        `<div class="footer-wordmark tpl-wordmark" aria-hidden="true">${esc(ctx.domain.split(".")[0])}</div>` +
        `<div class="container"><div class="footer-bottom"><div>© ${new Date().getFullYear()} ${esc(ctx.domain)}</div></div></div></footer>`;
    },

    css:
      IMG.aurora.map((a, k) => `.tpl-aurora-${k}{background-image:url("../images/${a}")}`).join("\n") +
      `
.tpl-navbar{max-width:calc(var(--_size---container) + 4rem);margin:0 auto;gap:1rem;z-index:100}
.tpl-navbar .nav-logo{flex:0 0 auto;margin-right:1rem}
.tpl-menu{column-gap:1.1rem}
.tpl-menu .nav-link{font-size:15px}
.tpl-logo-text{white-space:nowrap;font-size:1.15rem}
.nav-logo{text-decoration:none}
.tpl-menu{flex-wrap:nowrap}
.nav-link{text-decoration:none;white-space:nowrap}
.tpl-nav-static{cursor:default}
.nav-drop{position:relative;display:flex;align-items:center;gap:.15rem}
.nav-drop-toggle{width:1rem;height:1rem;border:0;background:transparent;padding:0;cursor:pointer;position:relative;color:var(--_colors---ink-900)}
.nav-drop-toggle:after{content:"";position:absolute;left:50%;top:40%;width:.33rem;height:.33rem;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translate(-50%,-50%) rotate(45deg)}
.nav-drop-panel{display:none;position:absolute;top:calc(100% + .7rem);left:-1rem;min-width:16rem;max-height:70vh;overflow:auto;background:#fff;border:1px solid var(--_colors---line);border-radius:18px;box-shadow:0 22px 44px rgba(14,20,22,.12);padding:.5rem;z-index:200}
.nav-drop-panel:before{content:"";position:absolute;left:0;right:0;top:-.8rem;height:.8rem}
.nav-drop:hover .nav-drop-panel,.nav-drop:focus-within .nav-drop-panel,.nav-drop.is-open .nav-drop-panel{display:flex;flex-direction:column}
.nav-dropdown-link{display:block;padding:.5rem .7rem;border-radius:10px;color:var(--_colors---ink-700,#3a4346);text-decoration:none;font-size:15px;line-height:1.35}
.nav-dropdown-link:hover{background:var(--_colors---paper-100)}
.nav-dropdown-link.is-hub{font-weight:600;color:var(--_colors---ink-900)}
.nav-actions{display:flex;align-items:center;gap:.6rem}
.button-primary{text-decoration:none;white-space:nowrap}
.nav-menu-button{display:none;width:2.6rem;height:2.6rem;border:1px solid var(--_colors---line);border-radius:999px;background:#fff;padding:.75rem;flex-direction:column;justify-content:center;gap:.28rem;cursor:pointer}
.nav-menu-button span{display:block;height:2px;width:100%;background:var(--_colors---ink-900)}
.tpl-btn-light{background-color:#fff;color:var(--_colors---ink-900);border:1px solid var(--_colors---line)}
.tpl-btn-light .icon-16{display:none}
.tpl-btn-light .icon-16-dark{display:block}
.tpl-btn-accent{background-color:var(--_colors---mint-400,#3fd0b6);color:var(--_colors---ink-900)}
.tpl-btn-glass{background-color:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.3)}
.tpl-home-hero .hero-content{text-align:center;align-items:center}
.tpl-home-h1{max-width:60rem}
.tpl-hero-lead{max-width:46rem}
.tpl-aurora{display:flex!important;justify-content:center;align-items:flex-end;gap:1.5rem;background-image:url("../images/6aee9959a336ba32844ffd3e_aurora-hero.avif");background-size:cover;background-position:center;padding-bottom:0;overflow:hidden}
.tpl-bars{background:#ffffffeb;border-radius:18px;padding:22px 26px 0;margin-top:0;align-self:flex-end}
.tpl-aurora .tpl-bars:nth-child(3){margin-bottom:2.5rem;border-radius:18px;padding-bottom:22px}
.tpl-panel .tpl-bars{border-radius:18px;padding-bottom:22px;align-self:center}
.tpl-page-header .page-header-content{max-width:56rem}
.tpl-head{margin-bottom:.5rem}
.tpl-h2{max-width:48rem}
.tpl-lead .tpl-p{max-width:44rem}
.tpl-p{margin:0 0 1rem}
.tpl-copy .tpl-p,.tpl-copy .text-medium{margin:0 0 .8rem}
.tpl-copy .tpl-p:last-child{margin-bottom:0}
.tpl-prose{max-width:52rem;margin-left:auto;margin-right:auto;width:100%}
.tpl-prose strong,.tpl-copy strong{font-weight:600;color:var(--_colors---ink-900)}
.tpl-h3{margin:1.6rem 0 .6rem}
.tpl-copy-col .tpl-h3,.feature-copy .tpl-h3{margin-top:0}
.tpl-copy-col{flex:1 1 auto;width:auto;min-width:0}
.feature-copy .section-head{align-items:flex-start;text-align:left;margin-left:0}
.tpl-grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.detail-card .tpl-p{font-size:inherit;margin:0 0 .6rem}
.tpl-card-dark{background-color:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}
.tpl-card-dark .heading-h5,.tpl-card-dark .tpl-p,.tpl-card-dark li,.tpl-card-dark div{color:#fff}
.tpl-card-dark .feature-icon{background:#fff}
.is-dark .tpl-head .tpl-p{color:rgba(255,255,255,.75)}
.tpl-rows{display:flex;flex-direction:column;gap:5rem}
.tpl-checks{display:flex;flex-direction:column;gap:.75rem}
.check-item{display:flex;gap:.6rem;align-items:flex-start;line-height:1.5}
.check-item img{margin-top:.2rem;flex:0 0 auto}
.tpl-steps .step-item{display:flex;gap:1.2rem;padding:1.1rem 0;border-top:1px solid var(--_colors---line)}
.tpl-steps .step-body .text-medium{margin:0}
.tpl-steps-row{align-items:flex-start}
.tpl-steps-col{flex:1 1 50%}
.tpl-faq-a{height:0;overflow:hidden}
.faq-item.is-open .tpl-faq-a{height:auto}
.faq-answer-inner{padding-bottom:1.2rem}
.faq-item.is-open .faq-bar-vertical{transform:scaleY(0)}
.faq-question{cursor:pointer}
.tpl-faq .faq-list{flex:1 1 auto}
.tpl-light-table{width:100%;border-collapse:collapse;background:#fff}
.tpl-table-wrap{overflow:auto;margin:1.2rem 0;border:1px solid var(--_colors---line);border-radius:18px}
.tpl-light-table th,.tpl-light-table td{padding:.8rem 1rem;text-align:left;vertical-align:top;border-bottom:1px solid var(--_colors---line);line-height:1.5}
.tpl-light-table th{background:var(--_colors---night-950);color:#fff;font-weight:500}
.tpl-footer-top{gap:3rem}
@media (max-width:479px){.tpl-col-cont{display:none!important}.footer-col:has(.tpl-col-cont){margin-top:-2rem}}
.tpl-footer-cols{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:2.5rem 1.75rem;flex:1 1 0;min-width:0}
.footer-col{display:flex;flex-direction:column;gap:.5rem}
.footer-link{text-decoration:none;white-space:normal;overflow-wrap:anywhere;line-height:1.35}
.footer-col{min-width:0;flex:none;width:auto}
.tpl-notes{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:1.5rem}
.tpl-notes>*{grid-column:span 2}
.tpl-notes.is-2>*,.tpl-notes.is-4>*,.tpl-notes.is-5>:nth-child(n+4){grid-column:span 3}
.tpl-notes .heading-h5{margin:0}
.tpl-notes .detail-card{height:100%}
@media (max-width:991px){.tpl-notes{grid-template-columns:1fr 1fr}.tpl-notes>*{grid-column:auto!important}.tpl-notes.is-3>:last-child,.tpl-notes.is-5>:last-child{grid-column:1/-1!important}}
@media (max-width:640px){.tpl-notes{grid-template-columns:1fr}}
.tpl-plan{justify-content:flex-start;min-height:0}
.tpl-plan .plan-name{margin:0;line-height:1.25}
.tpl-plan .tpl-p{font-size:1rem;line-height:1.6}
.tpl-plan.is-featured .tpl-p{color:rgba(255,255,255,.86)}
.tpl-plan-btn{margin-top:auto;padding-top:1rem}
@media (max-width:991px){.tpl-packages .grid-3{grid-template-columns:1fr}}
.tpl-legal .license-head{width:min(20rem,32%)}
.tpl-legal .license-head h2,.tpl-legal .heading-h5{margin:0}
.tpl-legal .license-body{max-width:46rem}
.tpl-legal .license-body .tpl-p{margin:0}
.tpl-legal .license-stack{row-gap:2.5rem}
.tpl-legal .license-row:first-child{border-top:0;padding-top:0}
@media (max-width:767px){.tpl-legal .license-head{width:100%}}
.tpl-wordmark{white-space:nowrap;overflow:hidden}
@media (max-width:1279px){
  .nav-menu-button{display:flex}
  .tpl-menu{display:none;position:absolute;top:100%;left:1rem;right:1rem;flex-direction:column;align-items:stretch;background:#fff;border:1px solid var(--_colors---line);border-radius:18px;padding:1rem;box-shadow:0 22px 44px rgba(14,20,22,.12);max-height:calc(100vh - 6rem);overflow:auto}
  .tpl-navbar.is-open .tpl-menu{display:flex}
  .nav-drop{flex-wrap:wrap;justify-content:space-between;padding:.65rem 0;border-bottom:1px solid var(--_colors---line)}
  .nav-drop-panel{position:static;width:100%;box-shadow:none;border:0;max-height:none;padding:.3rem 0 0}
  .nav-drop:hover .nav-drop-panel{display:none}
  .nav-drop.is-open .nav-drop-panel{display:flex}
}
@media (max-width:767px){
  .feature-row{flex-direction:column!important;align-items:stretch}
  .feature-visual{width:100%}
  .tpl-aurora .tpl-bars:nth-child(n+3){display:none}
  .split-sticky{flex-direction:column}
}
@media (max-width:600px){
  .tpl-nav-quote{display:none!important}
  .tpl-logo-text{font-size:.95rem}
}
`,
  };
};
