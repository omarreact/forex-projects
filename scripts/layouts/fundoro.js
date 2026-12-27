/**
 * forexbrokertechnology.com on the Fundoro template: announcement bar, floating header,
 * centred tag + headline hero with the template's card images, white rounded feature cards,
 * image-and-text feature cards, dark CTA band and dark footer.
 */
const { around, cols, pointsOf, esc, deco, parseBlocks, renderBlocks, plainTable, wordCount } = require("./shared");

const IMG = {
  tagIcon: "6ac33def6b8b36deaab5fb1d_Vector_21_2_.svg",
  tagIconLight: "6ac214350b8d723e947ba456_Vector_21_1_.svg",
  arrow: "6ac0601001feff5bc223baa5_8f0276fa4ac65e154343ae1b12519809_arrow-narrow-right_2_.svg",
  heroCards: ["6ac459162352bba11725f578_Frame_2147238812_1_.svg", "6ac459168d5ee27a2863d6cb_Frame_2147238821_1_.svg", "6ac45916b0b6370f4ce89f7b_Frame_2147238812.svg"],
  featuresHero: "6acf13c634f1db9221e16b26_Frame_2147258540.webp",
  benefit: ["6acf219b8321406f9444d4df_Frame_2147262030_1_.svg", "6acf1c02e255e9e1b62fccf1_Group_2147258214.svg", "6ac5b43ad062bfb3c6da3fda_ba658b681cc4e55ffb89f0e74d76479f_Group_2147258149.webp"],
  tools: ["6ac462d2b7927112b55f434d_Frame_2147261774.svg", "6ac462d291f7bfcbd43ccf66_Frame_2147262022.svg"],
  control: ["6ac5e4169f05248e646250cb_Card_01.svg", "6ac5e416bf838e94440dac95_Card_02.svg", "6ac5e41705540dc2e8a94b01_Card_03.svg"],
  // Blue icons only: the template's white ones vanish on a white card.
  icons: [
    "6ac4ae68324b9bb68fef4110_lock-01.svg",
    "6ac4ae680b934c62b94e3f50_link-03.svg",
    "6ac4ae68a75e997676fe96d6_cpu-chip-01_1_.svg",
    "6ac5b5e5098f85fba6b93054_star-04.svg",
    "6ac5b5e50d699c2e4c8d6f05_target-03.svg",
    "6ac5b5e53ff166802513f70e_rows-03.svg",
    "6ac5b5e5ac0747e25e7fd96c_trend-up-01.svg",
  ],
  check: "6ac9dc27ae1ad63098b9cc78_asterisk-02.svg",
  ctaLine: "6ac1f42aa9993b2e609a7ca8_Frame_2147258461_1_.webp",
};

const { footIcon } = require("./icons");

module.exports = function fundoro(tplDir, brand) {
  const img = (name, cls) => `<img src="/images/${name}" loading="lazy" alt="" class="${cls}">`;
  const tag = (text, light) =>
    deco(`<div class="cta-tag${light ? "" : " tpl-tag"}">${img(light ? IMG.tagIconLight : IMG.tagIcon, "cta-tag-icon")}<p class="cta-tag-text">${esc(text)}</p></div>`);
  const btn = (href, label, variant) =>
    `<a href="${href}" class="hero-button ${variant || ""} w-inline-block"><div class="hero-button-text-wrapper"><div class="hero-button-text-wrap"><p class="hero-button-text">${esc(label)}</p></div><div class="hero-button-text-wrap" aria-hidden="true"><p class="hero-button-text">${esc(label)}</p></div></div></a>`;

  const heroCards = () =>
    `<div class="hero-card-wrapper tpl-hero-cards">${IMG.heroCards.map((c, n) => `<div class="tpl-hero-card tpl-hero-card-${n + 1}">${img(c, "tpl-hero-card-img")}</div>`).join("")}</div>`;
  const checkList = (items, grid) =>
    `<div class="pricing-feature-text-lists tpl-checks${grid ? " tpl-checks-grid" : ""}">${items
      .map((i) => `<div class="pricing-feature-text-wrap">${img(IMG.check, "pricing-features-icon")}<p class="pricing-feature-text">${i}</p></div>`)
      .join("")}</div>`;
  const blockR = {
    p: (html) => `<p class="tpl-p">${html}</p>`,
    ul: (items) => checkList(items, false),
    ol: (items) =>
      `<div class="tpl-steps">${items.map((i, n) => `<div class="tpl-step"><div class="features-icon-wrap style-one tpl-step-no">${n + 1}</div><p class="tpl-p">${i}</p></div>`).join("")}</div>`,
    table: (head, rows) => plainTable(head, rows, "tpl-light-table"),
  };
  const blocks = (list) => renderBlocks(list, blockR);
  const itemBody = (item) => blocks(parseBlocks(item.body));

  const head = (sec, lead, n) =>
    `<div class="financial-tools-title-wrap tpl-head">${tag(String(n + 1).padStart(2, "0"))}` +
    (sec.title ? `<h2 class="heading-2 tpl-h2">${esc(sec.title)}</h2>` : "") +
    (lead && lead.length ? `<div class="tpl-lead">${blocks(lead)}</div>` : "") +
    `</div>`;

  const open = (cls) => `<section class="${cls}"><div class="w-layout-blockcontainer container w-container"><div class="content-wrapper"><div class="features-content-wrapper">`;
  const close = `</div></div></div></section>`;

  function imageRows(items, n0) {
    return `<div class="feature-card-list tpl-rows">${items
      .map((it, n) => {
        const pic = `<div class="benefits-image-wrapper-lp-one tpl-row-pic">${brand ? brand.visual(n0 + n, it.title) : img(IMG.benefit[(n0 + n) % 3], "benefits-image-01")}</div>`;
        const text = `<div class="benefits-content-wrapper-lp-one feature"><div class="feature-content-wrap"><div class="feature-icon-wrap">${img(IMG.icons[(n0 + n) % IMG.icons.length], "feature-icon")}</div><div class="features-title-wrapper"><h3 class="heading-3 tpl-h3">${esc(it.title)}</h3><div class="feature-text tpl-copy">${itemBody(it)}</div></div></div></div>`;
        return n % 2 === 0 ? `<div class="feature-card-one tpl-row">${pic}${text}</div>` : `<div class="feature-card-two tpl-row">${text}${pic}</div>`;
      })
      .join("")}</div>`;
  }

  function cardGrid(items, n0) {
    return `<div class="tpl-card-grid ${cols(items.length)}">${items
      .map(
        (it, n) =>
          `<div class="features-card tpl-card"><div class="features-icon-wrap style-one">${img(IMG.icons[(n0 + n) % IMG.icons.length], "features-icon")}</div><div class="features-title-wrap style-one"><h3 class="features-title tpl-card-title">${esc(it.title)}</h3><div class="features-paragraph style-one tpl-copy">${itemBody(it)}</div></div></div>`
      )
      .join("")}</div>`;
  }

  const text = (sec) => blocks(parseBlocks(sec.blocks.join("\n")));
  const lead = (sec) => parseBlocks(sec.blocks.join("\n"));
  const topic = (sec) => `${sec.title || ""} ${sec.blocks.join(" ")} ${sec.items.map((i) => i.title).join(" ")}`.slice(0, 220);
  // Slots hold either several short sections or the ### items of one section.
  const parts = (secs) => (secs.length > 1 ? secs.map((s) => ({ title: s.title, html: text(s), tag: "h2", topic: topic(s) })) : secs[0].items.map((i) => ({ title: i.title, html: itemBody(i), tag: "h3", topic: `${i.title} ${i.body}`.slice(0, 220) })));
  const whole = (sec) => ({ title: sec.title, html: text(sec), tag: "h2", topic: topic(sec) });
  const plain = (secs) => secs.length === 1 && !secs[0].items.length;
  const photo = (n, t, cls) => (brand ? brand.visual(n, t, cls) : "");
  const num = (n) => String(n + 1).padStart(2, "0");
  const under = (sec) => sec.items.map((i) => `<h3 class="heading-3 tpl-h3">${esc(i.title)}</h3>${itemBody(i)}`).join("");
  const icon = (k) => `<div class="features-icon-wrap style-one">${img(IMG.icons[k % IMG.icons.length], "features-icon")}</div>`;

  // One function per template section. `n` is the section's place on the page.
  const SLOTS = {
    split: ([a], n) => open("features-section tpl-section") + `<div class="tpl-two"><div class="tpl-two-head">${tag(num(n))}<h2 class="heading-2 tpl-h2">${esc(a.title)}</h2></div><div class="tpl-copy tpl-two-text">${text(a)}${under(a)}</div></div>` + close,

    // Features page: white panels, picture and text changing sides.
    rows(secs, n) {
      const single = secs.length === 1 && secs[0].items.length < 2;
      const list = single ? [whole(secs[0]), ...parts(secs)] : parts(secs);
      return open("features-section tpl-section") + (secs.length === 1 && !single ? head(secs[0], lead(secs[0]), n) : "") + `<div class="feature-card-list tpl-rows">${list
        .map((it, k) => {
          const pic = `<div class="benefits-image-wrapper-lp-one tpl-row-pic">${photo(n + k, it.topic)}</div>`;
          const copy = `<div class="benefits-content-wrapper-lp-one feature"><div class="feature-content-wrap">${icon(n + k)}<div class="features-title-wrapper"><${it.tag} class="heading-3 tpl-h3">${esc(it.title)}</${it.tag}><div class="feature-text tpl-copy">${it.html}</div></div></div></div>`;
          return (n + k) % 2 ? `<div class="feature-card-two tpl-row">${copy}${pic}</div>` : `<div class="feature-card-one tpl-row">${pic}${copy}</div>`;
        })
        .join("")}</div>` + close;
    },

    grid(secs, n) {
      const list = parts(secs);
      return open("features-section tpl-section") + (secs.length === 1 ? head(secs[0], lead(secs[0]), n) : "") + `<div class="tpl-card-grid ${cols(list.length)}">${list
        .map((it, k) => `<div class="features-card tpl-card">${icon(n + k)}<div class="features-title-wrap style-one"><${it.tag} class="features-title tpl-card-title">${esc(it.title)}</${it.tag}><div class="features-paragraph style-one tpl-copy">${it.html}</div></div></div>`)
        .join("")}</div>` + close;
    },

    // Home page, "business essentials": large pictures with their caption underneath.
    band(secs, n) {
      if (plain(secs)) return open("features-section tpl-section") + `<div class="tpl-statement">${tag(num(n))}<h2 class="heading-2 tpl-h2">${esc(secs[0].title)}</h2><div class="tpl-statement-text">${text(secs[0])}</div></div>` + close;
      const list = parts(secs);
      return open("features-section tpl-section") + (secs.length === 1 ? head(secs[0], lead(secs[0]), n) : "") + `<div class="tpl-caps is-${list.length}">${list
        .map((it, k) => `<div class="tpl-cap">${photo(n + k, it.topic, "tpl-cap-img")}<${it.tag} class="features-title tpl-card-title">${esc(it.title)}</${it.tag}><div class="tpl-copy">${it.html}</div></div>`)
        .join("")}</div>` + close;
    },

    // Home page, "three simple steps": text panel with the points, picture panel beside it.
    sticky([a], n) {
      const { lead: before, points, tail } = pointsOf(a);
      const list = a.items.length
        ? `<div class="tpl-panel-points">${points.map((x) => `<div class="tpl-panel-point"><h3 class="features-title tpl-card-title">${esc(x.title)}</h3><div class="tpl-copy">${blocks(parseBlocks(x.md))}</div></div>`).join("")}</div>`
        : checkList(points.map((x) => x.html), points.length > 7);
      return open("features-section tpl-section") + `<div class="tpl-panel${n % 2 ? " is-rev" : ""}"><div class="tpl-panel-text">${tag(num(n))}<h2 class="heading-2 tpl-h2">${esc(a.title)}</h2>${before.length ? `<div class="tpl-copy">${blocks(before)}</div>` : ""}${list}${tail.length ? `<div class="tpl-copy">${blocks(tail)}</div>` : ""}</div><div class="tpl-panel-pic">${photo(n, topic(a), "tpl-panel-img")}</div></div>` + close;
    },

    // About page: open picture and text, without a panel.
    photo: ([a], n) => open("features-section tpl-section") + `<div class="tpl-open${(n >> 1) % 2 ? " is-rev" : ""}">${photo(n, topic(a), "tpl-open-img")}<div class="tpl-open-text">${tag(num(n))}<h2 class="heading-2 tpl-h2">${esc(a.title)}</h2><div class="tpl-copy">${text(a)}${under(a)}</div></div></div>` + close,

    duo(secs, n) {
      const one = secs.length === 1 && secs[0].items.length === 1;
      const list = one ? [whole(secs[0]), parts(secs)[0]] : parts(secs);
      return open("features-section tpl-section") + (secs.length === 1 && !one ? head(secs[0], lead(secs[0]), n) : "") + `<div class="tpl-duo">${list
        .map((it, k) => `<div class="tpl-duo-card${k % 2 ? " is-tint" : ""}">${icon(n + k)}<${it.tag} class="heading-3 tpl-h3">${esc(it.title)}</${it.tag}><div class="tpl-copy">${it.html}</div></div>`)
        .join("")}</div>` + close;
    },
  };

  return {
    slot: (ctx, name, secs, n) => SLOTS[name](secs, n),

    header(ctx) {
      const groups = ctx.navGroups
        .map((g) => {
          const label = g.hubless ? `<span class="nav-link-small tpl-nav-static">${esc(g.label)}</span>` : `<a href="${g.hub.href}" class="nav-link-small">${esc(g.label)}</a>`;
          return `<div class="nav-drop">${label}<button type="button" class="nav-drop-toggle" aria-expanded="false" aria-label="${esc(g.label)}"></button><div class="nav-drop-panel">${ctx.panelLinks(g)}</div></div>`;
        })
        .join("");
      const first = ctx.heroLinks[0];
      return `<section class="header-main tpl-header-main">` +
        `<div class="header section tpl-header" role="banner"><div class="w-layout-blockcontainer navbar-container w-container"><div class="navbar tpl-navbar"><div class="nav-content-wrapper"><div class="header-content">` +
        `<a href="/" class="original-logo tpl-brand"><span class="tpl-brand-mark"></span><span class="tpl-brand-text">${esc(ctx.domain)}</span></a>` +
        `<nav class="nav-menu tpl-menu">${groups}</nav>` +
        (first ? `<div class="header-button tpl-header-btn">${btn(first.href, first.label, "tpl-btn-dark")}</div>` : "") +
        `<button type="button" class="nav-menu-button" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button>` +
        `</div></div></div></div></div></section>`;
    },

    hero(ctx, h1, lead) {
      const buttons = ctx.heroLinks.length
        ? deco(`<div class="hero-buttons">${ctx.heroLinks.map((l, n) => btn(l.href, l.label, n === 0 ? "tpl-btn-dark" : "tpl-btn-light")).join("")}</div>`)
        : "";
      if (ctx.isHome) {
        return `<section class="primary-section tpl-hero tpl-home-hero"><div class="w-layout-blockcontainer container w-container"><div class="hero-main-content-wrapper"><div class="hero-content-wrapper"><div class="hero-section-content tpl-hero-content">` +
          tag(ctx.domain) + `<h1 class="tpl-h1">${esc(h1)}</h1>` + (lead ? `<p class="hero-subtext tpl-hero-lead">${lead}</p>` : "") + buttons +
          `</div>${brand ? deco(brand.heroArt()) : heroCards()}` +
          `</div></div></div></section>`;
      }
      return `<section class="primary-section tpl-hero"><div class="w-layout-blockcontainer container w-container"><div class="hero-main-content-wrapper"><div class="hero-content-wrapper"><div class="hero-section-content tpl-hero-content">` +
        tag(ctx.parentLabel) + `<h1 class="tpl-h1">${esc(h1)}</h1>` + (lead ? `<p class="hero-subtext tpl-hero-lead">${lead}</p>` : "") +
        `</div>${brand && !/integrations-|contact|privacy|terms/.test(ctx.layout) ? deco(`<div class="tpl-hero-pair">${photo(0, h1, "tpl-hero-pic")}${photo(1, h1, "tpl-hero-pic")}</div>`) : ctx.isHub && !brand ? heroCards() : ""}</div></div></div></section>`;
    },

    introRest(ctx, list) {
      return open("features-section tpl-intro") + `<div class="tpl-statement"><div class="tpl-statement-text">${blocks(list)}</div></div>` + close;
    },

    section(ctx, sec, c, n) {
      if (c.kind === "faq") {
        const faqs = sec.items
          .map(
            (it) =>
              `<div class="tpl-faq-item"><div class="tpl-faq-q" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3 class="tpl-faq-title">${esc(it.title)}</h3><span class="tpl-faq-icon"></span></div><div class="tpl-faq-a tpl-copy">${itemBody(it)}</div></div>`
          )
          .join("");
        return open("features-section tpl-section tpl-faq") + head(sec, c.blocks, n) + `<div class="tpl-faq-list">${faqs}</div>` + close;
      }
      if (c.kind === "cards" || c.kind === "pricing") {
        const long = sec.items.length <= 3 && sec.items.every((it) => it.body.split(/\s+/).length > 30);
        return open("features-section tpl-section") + head(sec, c.blocks, n) + (long ? imageRows(sec.items, n) : cardGrid(sec.items, n)) + close;
      }
      if (c.kind === "steps") {
        const { lead, list: ol, tail } = around(c.blocks, "ol");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        return open("features-section tpl-section") + head(sec, lead, n) + `<div class="tpl-step-panel">${blockR.ol(ol.items)}</div>` + end + close;
      }
      if (c.kind === "list") {
        const { lead, list: ul, tail } = around(c.blocks, "ul");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        return open("features-section tpl-section") + head(sec, lead, n) + `<div class="tpl-list-panel">${checkList(ul.items, true)}</div>` + end + close;
      }
      const words = wordCount(c.blocks) + sec.items.reduce((a, it) => a + it.body.split(/\s+/).length, 0);
      const itemsHtml = sec.items.map((it) => `<h3 class="heading-3 tpl-h3">${esc(it.title)}</h3>${itemBody(it)}`).join("");
      const hasTable = c.blocks.some((b) => b.t === "table");
      if (n % 2 === 1 && words > 0 && words <= 130 && !hasTable) {
        const pic = `<div class="financial-tools-image-wrap tpl-split-pic">${brand ? brand.visual(n, sec.title) : img(IMG.tools[(n >> 1) % 2], "financial-tools-image-one")}</div>`;
        return open("features-section tpl-section") +
          `<div class="feature-card-one tpl-row tpl-split">${pic}<div class="benefits-content-wrapper-lp-one feature"><div class="features-title-wrapper">${tag(String(n + 1).padStart(2, "0"))}${sec.title ? `<h2 class="heading-3 tpl-split-title">${esc(sec.title)}</h2>` : ""}<div class="feature-text tpl-copy">${blocks(c.blocks)}${itemsHtml}</div></div></div></div>` +
          close;
      }
      return open("features-section tpl-section") + head(sec, [], n) + `<div class="tpl-prose${words <= 90 && !hasTable ? " tpl-center" : ""}">${blocks(c.blocks)}${itemsHtml}</div>` + close;
    },

    blogList() {
      return "";
    },

    cta(ctx) {
      const links = ctx.heroLinks;
      if (!links.length) return "";
      return `<section class="cta-section"><div class="w-layout-blockcontainer container cta w-container"><div class="content-wrapper"><div class="cta-content-wrapper"><div class="cta-title-wrap">` +
        tag(ctx.domain, true) + `<h2 class="cta-title">${esc(ctx.homeH1)}</h2>` +
        `</div><div class="cta-buttons">${links.map((l, n) => btn(l.href, l.label, n === 0 ? "tpl-btn-light" : "tpl-btn-ghost")).join("")}</div></div></div></div>` +
        `<img src="/images/${IMG.ctaLine}" loading="lazy" alt="" class="cta-line-shape"></section>`;
    },

    footer(ctx) {
      const cols = ctx.footerGroups
        .map((g) => `<details class="naviten-wrap ft-col" open><summary class="navitem-top-text">${footIcon(g.title)}${esc(g.title)}</summary><div class="navitem-list">${g.links.map((l) => `<a href="${l.href}" class="navitem">${esc(l.label)}</a>`).join("")}</div></details>`)
        .join("");
      return `<section class="footer" role="contentinfo"><div class="w-layout-blockcontainer container w-container"><div class="content-wrapper"><div class="footer-content-wrapper">` +
        `<div class="footer-text-wrapper tpl-footer-top"><div class="footer-content-left"><a href="/" class="footer-logo tpl-brand tpl-brand-light"><span class="tpl-brand-mark"></span><span class="tpl-brand-text">${esc(ctx.domain)}</span></a><p class="footer-form-text tpl-footer-text">${esc(ctx.homeSummary)}</p></div>` +
        `<div class="navigation-container tpl-footer-cols">${cols}</div></div>` +
        `<div class="footer-bottom-text-wrap"><p class="bottom-text">© ${new Date().getFullYear()} ${esc(ctx.domain)}</p></div>` +
        `</div></div></div></section>`;
    },

    css: `
@media (max-width:360px){.tpl-prose,.tpl-table-wrap{max-width:100%;min-width:0;width:100%}.features-content-wrapper{min-width:0;max-width:100%}.tpl-light-table th,.tpl-light-table td{padding-left:.5rem;padding-right:.5rem}}
.tpl-two{display:grid;grid-template-columns:1fr 1.25fr;gap:1.5rem 4.5rem;align-items:start;width:100%}
.tpl-two .tpl-h2,.tpl-panel .tpl-h2,.tpl-open .tpl-h2{text-align:left;margin:0;max-width:none}
.tpl-two-head,.tpl-panel-text,.tpl-open-text{display:flex;flex-direction:column;align-items:flex-start;gap:1rem}
.tpl-two .tpl-copy,.tpl-panel .tpl-copy,.tpl-open .tpl-copy,.tpl-cap .tpl-copy,.tpl-duo .tpl-copy{text-align:left}
.tpl-two-text .tpl-p{font-size:1.125rem;line-height:1.65}
.tpl-statement{display:flex;flex-direction:column;align-items:center;gap:1rem;text-align:center;max-width:54rem;margin:0 auto}
.tpl-statement .tpl-h2{margin:0}
.tpl-statement-text .tpl-p{font-size:1.375rem;line-height:1.5}
.tpl-statement-text .tpl-p+.tpl-p{margin-top:1rem}
.tpl-caps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.25rem;width:100%}
.tpl-caps.is-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.tpl-cap-img{width:100%;aspect-ratio:4/3.4;object-fit:cover;border-radius:20px;display:block;margin-bottom:1.1rem}
.tpl-cap .tpl-card-title{margin:0 0 .4rem}
.tpl-panel{display:grid;grid-template-columns:1fr 1fr;gap:10px;border:1px solid var(--color--stroke);background:var(--color--neutral-01);border-radius:24px;padding:10px;width:100%}
.tpl-panel-text{padding:clamp(1.25rem,3vw,2.75rem);justify-content:center}
.tpl-panel.is-rev .tpl-panel-pic{order:-1}
.tpl-panel-pic{border-radius:16px;overflow:hidden;min-height:22rem;position:relative}
.tpl-panel-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tpl-panel .tpl-checks{margin:0;align-items:flex-start;width:100%}
.tpl-panel-points{width:100%}
.tpl-panel-point{padding:1rem 0;border-top:1px solid var(--color--stroke)}
.tpl-panel-point .tpl-card-title{margin:0 0 .35rem}
@media (max-width:767px){.tpl-rows .tpl-row{flex-direction:column}.tpl-rows .tpl-row-pic{order:2}}
.tpl-open{display:grid;grid-template-columns:1.1fr 1fr;gap:2rem 4.5rem;align-items:center;width:100%}
.tpl-open.is-rev .tpl-open-img{order:2}
.tpl-open-img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:20px;display:block}
.tpl-duo{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;width:100%}
.tpl-duo-card{border:1px solid var(--color--stroke);background:var(--color--neutral-01);border-radius:20px;padding:2.25rem;display:flex;flex-direction:column;align-items:flex-start;gap:1rem}
.tpl-duo-card.is-tint{background:#eaf3ee}
.tpl-duo-card .tpl-h3{margin:0;text-align:left}
.tpl-hero-pair{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;width:100%}
.tpl-hero-pic{width:100%;height:clamp(12rem,29vw,26rem)!important;aspect-ratio:auto!important;object-fit:cover;border-radius:20px;display:block}
@media (max-width:991px){.tpl-two,.tpl-panel,.tpl-open{grid-template-columns:1fr}.tpl-panel.is-rev .tpl-panel-pic,.tpl-open.is-rev .tpl-open-img{order:0}.tpl-caps,.tpl-caps.is-3{grid-template-columns:1fr 1fr}.tpl-panel-pic{min-height:16rem}}
@media (max-width:640px){.tpl-caps,.tpl-caps.is-3,.tpl-duo{grid-template-columns:1fr}.tpl-hero-pair{gap:.6rem}.tpl-hero-pic{height:11rem!important;border-radius:14px}.tpl-statement-text .tpl-p{font-size:1.15rem}.tpl-duo-card{padding:1.5rem}}

body,body *{font-family:Inter,var(--font-family--primary),sans-serif}
.tpl-header-main{position:absolute;top:0;left:0;right:0;z-index:50}
.tpl-top-bar{display:flex}
.top-bar-text{margin:0}
.line-button{display:inline-flex;align-items:center;gap:4px;text-decoration:none}
.line-icon{width:18px;height:18px}
.tpl-header{position:relative}
.tpl-navbar .header-content{display:flex;align-items:center;gap:1.5rem}
.tpl-brand{display:inline-flex;align-items:center;gap:.55rem;text-decoration:none;color:var(--color--neutral-04);font-weight:600;font-size:1rem;letter-spacing:-.3px;white-space:nowrap}
.tpl-brand-light{color:#fff}
.tpl-brand-mark{width:1.5rem;height:1.5rem;border-radius:.45rem;background:linear-gradient(135deg,var(--color--neutral-04),var(--color--color-01,#3b5bfd));position:relative;flex:0 0 auto}
.tpl-brand-light .tpl-brand-mark{background:linear-gradient(135deg,#fff,var(--color--color-01,#3b5bfd))}
.tpl-brand-mark:after{content:"";position:absolute;left:.45rem;top:.32rem;width:.35rem;height:.75rem;border-right:2px solid #fff;border-bottom:2px solid #fff;transform:skewX(-12deg)}
.tpl-menu{display:flex;align-items:center;gap:1.4rem;margin-left:auto;margin-right:auto;float:none;position:static}
.tpl-nav-static{cursor:default}
.nav-drop{position:relative;display:flex;align-items:center;gap:.2rem}
.nav-drop-toggle{width:1rem;height:1rem;border:0;background:transparent;padding:0;cursor:pointer;position:relative;color:var(--color--neutral-04)}
.nav-drop-toggle:after{content:"";position:absolute;left:50%;top:40%;width:.35rem;height:.35rem;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translate(-50%,-50%) rotate(45deg)}
.nav-drop-panel{display:none;position:absolute;top:calc(100% + .7rem);left:-1rem;min-width:16rem;max-height:70vh;overflow:auto;background:#fff;border:1px solid var(--color--stroke);border-radius:16px;box-shadow:0 20px 40px rgba(18,18,20,.1);padding:.5rem;z-index:200}
.nav-drop-panel:before{content:"";position:absolute;left:0;right:0;top:-.8rem;height:.8rem}
.nav-drop:hover .nav-drop-panel,.nav-drop:focus-within .nav-drop-panel,.nav-drop.is-open .nav-drop-panel{display:flex;flex-direction:column}
.nav-dropdown-link{display:block;padding:.5rem .7rem;border-radius:10px;color:var(--color--neutral-03);text-decoration:none;font-size:14px;line-height:1.35}
.nav-dropdown-link:hover{background:var(--color--neutral-02);color:var(--color--neutral-04)}
.nav-dropdown-link.is-hub{color:var(--color--neutral-04);font-weight:600}
.tpl-header-btn{display:flex}
.nav-menu-button{display:none;width:2.6rem;height:2.6rem;border:1px solid var(--color--stroke);border-radius:12px;background:#fff;padding:.7rem;flex-direction:column;justify-content:center;gap:.3rem;cursor:pointer;margin-left:auto}
.nav-menu-button span{display:block;height:2px;width:100%;background:var(--color--neutral-04)}
.hero-button{text-decoration:none}
.hero-button-text-wrapper{height:1.4em;overflow:hidden}
.hero-button-text{margin:0;white-space:nowrap}
.hero-button:hover .hero-button-text-wrap{transform:translateY(-100%)}
.hero-button-text-wrap{transition:transform .4s}
.tpl-btn-dark{background-color:var(--color--neutral-04)}
.tpl-btn-dark .hero-button-text{color:#fff}
.tpl-btn-light{background-color:#fff;border:1px solid var(--color--stroke)}
.tpl-btn-light .hero-button-text{color:var(--color--neutral-04)}
.tpl-btn-ghost{background-color:transparent;border:1px solid #ffffff40}
.tpl-btn-ghost .hero-button-text{color:#fff}
.hero-buttons{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.tpl-tag{border-color:var(--color--stroke);background:#fff}
.tpl-tag .cta-tag-text{color:var(--color--neutral-04);margin:0}
.cta-tag-text{margin:0}
.tpl-hero{background-image:radial-gradient(60% 50% at 50% 0%,#e9e7ff 0%,rgba(233,231,255,0) 100%)}
.tpl-hero-content{max-width:52rem!important;margin:0 auto}
.tpl-h1{font-size:clamp(2.2rem,4.6vw,3.5rem)}
.tpl-hero-lead{color:var(--color--neutral-03);font-size:16px;max-width:42rem;margin:0 auto}
.tpl-hero-cards{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1.2rem;align-items:end;margin-top:3.5rem;padding:2.5rem 2rem 0;border-radius:24px;background-image:linear-gradient(135deg,#c9d4ff 0%,#e9e7ff 45%,#ffd9f1 100%)}
.tpl-hero-card{background:#fff;border-radius:18px 18px 0 0;padding:1rem 1rem 0;box-shadow:0 -10px 30px rgba(18,18,20,.06)}
.tpl-hero-card-2{align-self:center;border-radius:18px;padding-bottom:1rem;margin-bottom:2rem}
.tpl-hero-card-img{width:100%;height:auto;display:block}
.tpl-hero-image{margin-top:3rem}
.features-hero-image{width:100%;height:auto;border-radius:20px}
.tpl-section,.tpl-intro{padding-top:5rem}
.tpl-intro{padding-top:3rem}
.tpl-head{margin-bottom:.5rem}
.tpl-h2{margin:0;max-width:48rem;font-size:clamp(1.9rem,3.4vw,2.6rem)}
.tpl-lead{max-width:44rem;margin:0 auto}
.tpl-lead .tpl-p{color:var(--color--neutral-03)}
.tpl-p{color:var(--color--neutral-03);font-size:16px;line-height:1.6;margin:0 0 1rem}
.tpl-copy .tpl-p:last-child{margin-bottom:0}
.tpl-prose{max-width:50rem;margin:0 auto}
.tpl-center .tpl-p{text-align:center}
.tpl-prose strong,.tpl-copy strong{color:var(--color--neutral-04);font-weight:600}
.tpl-h3{margin:1.4rem 0 .6rem;font-size:clamp(1.3rem,2vw,1.6rem)}
.features-title-wrapper .tpl-h3{margin-top:0}
.tpl-card-grid{grid-template-columns:repeat(auto-fit,minmax(250px,1fr))!important;gap:14px!important}
.tpl-card{height:auto!important;gap:28px!important;justify-content:flex-start!important}
.tpl-card-title{margin:0 0 .5rem;font-size:20px;line-height:1.3;font-weight:500;letter-spacing:-.5px}
.features-icon-wrap.style-one{display:flex;align-items:center;justify-content:center}
.tpl-rows{display:flex;flex-direction:column;gap:20px}
.tpl-row{position:relative!important;top:auto!important;align-items:center}
.tpl-row-pic,.tpl-split-pic{flex:0 0 38%;max-width:38%;border-radius:14px;overflow:hidden;background:var(--color--bg)}
.tpl-row-pic img,.tpl-split-pic img{width:100%;height:auto;display:block}
.benefits-content-wrapper-lp-one.feature{flex:1 1 auto;padding:1.5rem 1.5rem;max-width:none;width:auto}
.tpl-row .features-title-wrapper,.tpl-row .feature-content-wrap{max-width:none;width:100%}
.tpl-split .features-title-wrapper{display:flex;flex-direction:column;gap:1rem;align-items:flex-start}
.tpl-split-title{margin:0}
.tpl-checks{display:flex;flex-direction:column;gap:12px;margin:0 0 1rem}
.tpl-checks-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px 28px}
.pricing-feature-text-wrap{display:flex;gap:10px;align-items:flex-start}
.pricing-feature-text{margin:0;color:var(--color--neutral-03);font-size:16px;line-height:1.5}
.pricing-features-icon{margin-top:3px}
.tpl-list-panel,.tpl-step-panel{max-width:62rem;margin:0 auto;width:100%;background:#fff;border:1px solid var(--color--stroke);border-radius:20px;padding:32px}
.tpl-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px}
.tpl-step{display:flex;flex-direction:column;gap:14px}
.tpl-step-no{font-weight:600;color:var(--color--neutral-04)}
.tpl-faq-list{max-width:52rem;margin:0 auto;width:100%;display:flex;flex-direction:column;gap:10px}
.tpl-faq-item{background:#fff;border:1px solid var(--color--stroke);border-radius:16px;padding:20px 24px}
.tpl-faq-q{display:flex;justify-content:space-between;gap:1rem;align-items:center;cursor:pointer}
.tpl-faq-title{margin:0;font-size:18px;line-height:1.4;font-weight:500;letter-spacing:-.3px}
.tpl-faq-icon{flex:0 0 auto;width:14px;height:14px;position:relative}
.tpl-faq-icon:before,.tpl-faq-icon:after{content:"";position:absolute;left:0;right:0;top:6px;height:2px;background:var(--color--neutral-04);transition:transform .3s}
.tpl-faq-icon:after{transform:rotate(90deg)}
.tpl-faq-item.is-open .tpl-faq-icon:after{transform:rotate(0)}
.tpl-faq-a{display:none;padding-top:14px}
.tpl-faq-item.is-open .tpl-faq-a{display:block}
.tpl-light-table{width:100%;border-collapse:collapse;background:#fff}
.tpl-table-wrap{overflow:auto;margin:1.2rem 0;border:1px solid var(--color--stroke);border-radius:16px}
.tpl-light-table th,.tpl-light-table td{padding:12px 16px;text-align:left;vertical-align:top;border-bottom:1px solid var(--color--stroke);font-size:15px;line-height:1.5;color:var(--color--neutral-03)}
.tpl-light-table th{background:var(--color--neutral-04);color:#fff;font-weight:500}
main.page-content{padding-bottom:5rem}
.cta-section{overflow:hidden}
.cta-content-wrapper{display:flex;flex-direction:column;align-items:center;gap:28px;text-align:center}
.cta-title-wrap{display:flex;flex-direction:column;align-items:center;gap:14px}
.cta-title{max-width:46rem;color:#fff;margin:0}
.cta-buttons{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.tpl-footer-top{display:grid!important;grid-template-columns:minmax(220px,1fr) 3fr;gap:3rem}
.tpl-footer-text{color:#ffffffa6;margin-top:1rem;max-width:22rem}
.tpl-footer-cols{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:2rem}
.navitem-list{display:flex;flex-direction:column;gap:.5rem}
.navitem{text-decoration:none}
.footer-bottom-text-wrap{margin-top:3rem}
@media (max-width:1100px){
  .tpl-menu{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:stretch;gap:0;background:#fff;border:1px solid var(--color--stroke);border-radius:16px;padding:1rem;margin:.5rem 0 0;box-shadow:0 20px 40px rgba(18,18,20,.1);max-height:calc(100vh - 8rem);overflow:auto}
  .tpl-header.is-open .tpl-menu{display:flex}
  .tpl-navbar{position:relative}
  .nav-drop{flex-wrap:wrap;justify-content:space-between;padding:.65rem 0;border-bottom:1px solid var(--color--stroke)}
  .nav-drop-panel{position:static;width:100%;box-shadow:none;border:0;max-height:none;padding:.3rem 0 0}
  .nav-drop:hover .nav-drop-panel{display:none}
  .nav-drop.is-open .nav-drop-panel{display:flex}
  .nav-menu-button{display:flex}
  .tpl-header-btn{margin-left:auto}
}
@media (max-width:767px){
  .tpl-header-btn{display:none}
  .tpl-hero-cards{grid-template-columns:1fr 1fr;padding:1.5rem 1rem 0}
  .tpl-hero-card-3{display:none}
  .tpl-row,.tpl-split{flex-direction:column!important;padding:10px!important}
  .tpl-row-pic,.tpl-split-pic{max-width:100%;flex-basis:auto;width:100%}
  .tpl-footer-top{grid-template-columns:1fr}
  .tpl-list-panel,.tpl-step-panel{padding:20px}
}
`,
  };
};
