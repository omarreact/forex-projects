/**
 * greylabelforex.org on the Sinora template: rounded dark hero with sparkle label, off-white bands,
 * gradient "feature cards" next to photos, benefit cards with the template icons, numbered work cards,
 * two-column FAQ, CTA card with arc and orbit logos, dark footer with a white footer card.
 */
const { around, cols, pointsOf, esc, deco, parseBlocks, renderBlocks, plainTable, wordCount } = require("./shared");

const { icon, footIcon } = require("./icons");

const SPARK =
  '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 16 16" fill="none" class="section-title-icon"><path d="M9.9987 1.33594L10.3578 2.93032C10.6625 4.2827 11.7186 5.33881 13.071 5.64345L14.6654 6.00261L13.071 6.36176C11.7186 6.6664 10.6625 7.72247 10.3578 9.07487L9.9987 10.6693L9.63957 9.07487C9.3349 7.72247 8.27883 6.6664 6.92643 6.36176L5.33203 6.00261L6.92643 5.64345C8.27877 5.33881 9.3349 4.2827 9.63957 2.93032L9.9987 1.33594Z" stroke="currentColor" stroke-linejoin="round"></path><path d="M4.66536 8L4.9219 9.13887C5.1395 10.1048 5.89386 10.8592 6.85983 11.0768L7.9987 11.3333L6.85983 11.5899C5.89386 11.8075 5.1395 12.5618 4.9219 13.5278L4.66536 14.6667L4.40882 13.5278C4.19122 12.5618 3.43686 11.8075 2.47088 11.5899L1.33203 11.3333L2.47088 11.0768C3.43686 10.8592 4.19122 10.1049 4.40882 9.13887L4.66536 8Z" stroke="currentColor" stroke-linejoin="round"></path></svg>';
const ARROW =
  '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 24 24" fill="none" class="secondary-btn-icon"><path fill-rule="evenodd" clip-rule="evenodd" d="M15.5303 6.46875L21.0607 11.999L15.5304 17.5294L14.4697 16.4688L18.1894 12.749L4 12.7491L4 11.2491L18.1894 11.249L14.4697 7.52941L15.5303 6.46875Z" fill="currentColor"></path></svg>';

const IMG = {
  mark: "6b07b68cb6c2a3f8d1ae0eec_Vector.png",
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
  icons: [
    "6b07b68b5f6a648d94dfa58e_Frame_9_.webp",
    "6b07b68d05a8e29823fe1c38_Frame_4_.webp",
    "6b07b68d3ac3cd39526b70ea_Frame_3_.webp",
    "6b07b68d4f2a47e3d1dc111b_Frame_1_.webp",
    "6b07b68d55ad364f75fd0767_Frame_2_.webp",
    "6b07b68dad724da614837c8a_Frame_5_.webp",
    "6b07b68b05a8e29823fe1c18_Frame_11_.webp",
    "6b07b68b11cdd63a7d544de8_Frame_13_.webp",
    "6b07b68a5f6a648d94dfa567_Frame_14_.webp",
    "6b07b68a3d709d4976aee87f_Frame_15_.webp",
    "6b07b68b82ef7f4138b51006_Frame_10_.webp",
    "6b07b68b517dbe6003867114_Group.webp",
  ],
  work: ["6a4e71bd510a96556e0e67a9_Frame.svg", "6a4e741794d1c36f369a7ea3_Frame_1_.svg", "6a4e7416a1545a7c1be4d356_Frame_2_.svg"],
  ctaLogos: [
    "6b07b68c1d80c3b83455cd30_Frame_6_.webp",
    "6b07b68c10f9e84ccb2abc8d_Frame_7_.webp",
    "6b07b68c422a302700a8387b_logo-86.webp",
    "6b07b68c5f6a648d94dfa5ad_Frame_8_.png",
    "6b07b68c82ef7f4138b51033_logo-89.webp",
    "6b07b68c176b511a2cfb2422_logo-85.webp",
  ],
};

module.exports = function sinora(tplDir, brand) {
  const img = (name, cls, w, h) => `<img src="/images/${name}" loading="lazy" alt="" class="${cls}"${w ? ` width="${w}" height="${h || w}"` : ""}>`;
  const label = (text, white) => deco(`<div class="section-short-title-block${white ? " tpl-white" : ""}">${SPARK}<div class="section-short-title">${esc(text)}</div></div>`);
  const button = (href, text, cls) =>
    `<a href="${href}" class="secondary-button w-inline-block ${cls || ""}"><div class="button-text-mask"><div class="secondary-button-text">${esc(text)}</div></div><div class="secondary-button-arrow-wrap">${ARROW}</div></a>`;
  const num = (n) => String(n + 1).padStart(2, "0");

  const checkList = (items) => `<ul class="tpl-checks">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  const blockR = {
    p: (html) => `<p class="tpl-p">${html}</p>`,
    ul: checkList,
    ol: (items) => `<ol class="tpl-ol">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`,
    table: (head, rows) => plainTable(head, rows, "tpl-light-table"),
  };
  const blocks = (list) => renderBlocks(list, blockR);
  const itemBody = (item) => blocks(parseBlocks(item.body));

  const band = (n) => (n % 2 === 0 ? "tpl-band-white" : "tpl-band-off");
  const open = (cls) => `<section class="section tpl-section ${cls}"><div class="w-layout-blockcontainer container w-container">`;
  const close = `</div></section>`;
  const head = (sec, lead, n, white) =>
    `<div class="section-heading-block tpl-head">${label(num(n), white)}` +
    (sec.title ? `<h2 class="section-heading${white ? " is-white" : ""}">${esc(sec.title)}</h2>` : "") +
    (lead && lead.length ? `<div class="section-sub-heading tpl-lead">${blocks(lead)}</div>` : "") +
    `</div>`;

  function featureRows(items, n0) {
    return `<div class="features-list tpl-rows">${items
      .map((it, n) => {
        const k = n0 + n;
        const main = `<div class="features-row-main"><p class="features-index">${deco(`00-${n + 1}`)}</p><div class="feature-big-card features-card"><div class="feature-under-card"><div class="feature-content-box"><h3 class="feature-title">${esc(it.title)}</h3><div class="feature-description tpl-copy">${itemBody(it)}</div></div>${brand ? "" : img(IMG.cards[k % IMG.cards.length], "feature-card-image tpl-card-img")}</div></div></div>`;
        const photo = img(IMG.photos[k % IMG.photos.length], "features-row-image");
        return `<div class="features-row${n % 2 ? " tpl-row-rev" : ""}">${main}${photo}</div>`;
      })
      .join("")}</div>`;
  }

  function benefitGrid(items, n0) {
    return `<div class="tpl-grid ${cols(items.length)}">${items
      .map(
        (it, n) =>
          `<div class="benefit-card"><div class="benefit-icon-wrap">${img(IMG.icons[(n0 + n) % IMG.icons.length], "benefit-icon", 32)}</div><div class="benefit-content"><h3 class="benefit-title">${esc(it.title)}</h3><div class="benefit-description tpl-copy">${itemBody(it)}</div></div></div>`
      )
      .join("")}</div>`;
  }

  function split(sec, c, n, inner) {
    const photo = `<div class="tpl-split-media">${img(IMG.photos[n % IMG.photos.length], "tpl-split-photo")}${brand ? `<div class="benefit-icon-wrap tpl-split-icon">${img(IMG.icons[n % IMG.icons.length], "benefit-icon", 32)}</div>` : `<div class="tpl-split-chip">${img(IMG.cards[n % IMG.cards.length], "tpl-chip-img")}</div>`}</div>`;
    const copy = `<div class="tpl-split-copy">${label(num(n))}${sec.title ? `<h2 class="section-heading tpl-left">${esc(sec.title)}</h2>` : ""}<div class="tpl-copy">${inner}</div></div>`;
    return `<div class="tpl-split${(n >> 1) % 2 ? " tpl-row-rev" : ""}">${photo}${copy}</div>`;
  }

  const text = (sec) => blocks(parseBlocks(sec.blocks.join("\n")));
  const lead = (sec) => parseBlocks(sec.blocks.join("\n"));
  const topic = (sec) => `${sec.title || ""} ${sec.blocks.join(" ")} ${sec.items.map((i) => i.title).join(" ")}`.slice(0, 220);
  // Slots hold either several short sections or the ### items of one section.
  const parts = (secs) => (secs.length > 1 ? secs.map((s) => ({ title: s.title, html: text(s), tag: "h2", topic: topic(s) })) : secs[0].items.map((i) => ({ title: i.title, html: itemBody(i), tag: "h3", topic: `${i.title} ${i.body}`.slice(0, 220) })));
  const whole = (sec) => ({ title: sec.title, html: text(sec), tag: "h2", topic: topic(sec) });
  const plain = (secs) => secs.length === 1 && !secs[0].items.length;
  const under = (sec) => sec.items.map((i) => `<h3 class="feature-title tpl-h3">${esc(i.title)}</h3>${itemBody(i)}`).join("");
  const photo = (n, t, cls) => (brand ? brand.visual(n, t, cls) : "");
  const tplIcon = (k, cls) => img(IMG.icons[k % IMG.icons.length], cls, 32);
  const title = (sec, n, extra) => `<div class="heading-block-left">${label(num(n))}<h2 class="section-heading is-left">${esc(sec.title)}</h2>${extra || ""}</div>`;

  // One function per template section. `n` is the section's place on the page.
  const SLOTS = {
    split: ([a], n) => open(band(n)) + `<div class="tpl-two">${title(a, n)}<div class="tpl-copy tpl-two-text">${text(a)}${under(a)}</div></div>` + close,

    // Features page: a framed card next to a photo, alternating sides.
    rows(secs, n) {
      const single = secs.length === 1 && secs[0].items.length < 2;
      const list = single ? [whole(secs[0]), ...parts(secs)] : parts(secs);
      const top = secs.length === 1 && !single ? head(secs[0], lead(secs[0]), n) : "";
      return open("tpl-band-white") + `<div class="tpl-stack">${top}<div class="features-list tpl-rows">${list
        .map((it, k) => `<div class="features-row${(n + k) % 2 ? " tpl-row-rev" : ""}"><div class="features-row-main">${deco(`<p class="features-index">00-${k + 1}</p>`)}<div class="feature-big-card features-card"><div class="feature-under-card"><div class="feature-content-box"><${it.tag} class="feature-title">${esc(it.title)}</${it.tag}><div class="feature-description tpl-copy">${it.html}</div></div></div></div></div>${photo(n + k, it.topic, "features-row-image")}</div>`)
        .join("")}</div></div>` + close;
    },

    // Core values: white cards on the tinted band, with a photo beside four of them.
    grid(secs, n) {
      const list = parts(secs);
      const top = secs.length === 1 ? head(secs[0], lead(secs[0]), n) : "";
      const card = (it, k) => `<div class="value-card tpl-value"><div class="value-icon-wrap">${tplIcon(n + k, "value-icon")}</div><div class="value-content"><${it.tag} class="value-title">${esc(it.title)}</${it.tag}><div class="value-description tpl-copy">${it.html}</div></div></div>`;
      const cards = list.map(card).join("");
      return open("tpl-band-grad") + `<div class="tpl-stack">${top}${list.length === 4 ? `<div class="core-values-grid tpl-values"><div class="core-values-cards">${cards}</div><div class="core-values-image-wrap">${photo(n, list[0].topic, "core-values-image")}</div></div>` : `<div class="tpl-grid ${cols(list.length)}">${cards}</div>`}</div>` + close;
    },

    // Core features: cards standing on a wide photo. A single short section becomes the mission statement.
    band(secs, n) {
      if (plain(secs)) return open("mission " + band(n)) + `<div class="mission-block">${label(num(n))}<h2 class="section-heading">${esc(secs[0].title)}</h2><div class="tpl-mission">${text(secs[0])}</div></div>` + close;
      const list = parts(secs);
      const top = secs.length === 1 ? head(secs[0], lead(secs[0]), n) : "";
      return open("tpl-band-off") + `<div class="tpl-stack">${top}<div class="tpl-core">${photo(n, list.map((i) => i.title).join(" "), "tpl-core-photo")}<div class="tpl-core-cards is-${list.length}">${list
        .map((it, k) => `<div class="core-card tpl-core-card"><div class="core-card-icon-box">${tplIcon(n + k, "core-card-icon")}</div><${it.tag} class="core-card-title">${esc(it.title)}</${it.tag}><div class="core-card-text tpl-copy">${it.html}</div></div>`)
        .join("")}</div></div></div>` + close;
    },

    // Why choose us: heading on the left, cards or points on the right.
    sticky([a], n) {
      const { lead: before, points, tail } = pointsOf(a);
      const cards = a.items.length > 0;
      const right = cards
        ? `<div class="why-choose-grid tpl-why${points.length % 2 ? " is-odd" : ""}">${points.map((x, k) => `<div class="why-card tpl-why-card"><h3 class="why-card-title">${esc(x.title)}</h3><div class="why-card-bottom">${img(IMG.icons[(n + k) % IMG.icons.length], "why-card-icon")}<div class="why-card-description tpl-copy">${blocks(parseBlocks(x.md))}</div></div></div>`).join("")}</div>`
        : `<div class="tpl-point-card">${checkList(points.map((x) => x.html))}${tail.length ? `<div class="tpl-copy tpl-after">${blocks(tail)}</div>` : ""}</div>`;
      return open(band(n)) + `<div class="why-choose-wrapper tpl-why-wrap"><div class="why-choose-content"><div class="tpl-stick">${title(a, n, `<div class="tpl-copy">${blocks(before)}</div>`)}</div></div>${right}</div>` + close;
    },

    // Our story: text on the left, large photo on the right.
    photo: ([a], n) => open(band(n)) + `<div class="story-wrapper tpl-story${(n >> 1) % 2 ? " tpl-row-rev" : ""}"><div class="story-content">${title(a, n)}<div class="tpl-copy">${text(a)}${under(a)}</div></div><div class="story-image-wrap">${photo(n, topic(a), "story-image")}</div></div>` + close,

    // Home features: a wide framed card with a narrower one beside it.
    duo(secs, n) {
      const card = (it, small) => `<div class="feature-${small ? "small" : "big"}-card"><div class="feature-under-card tpl-under"><div class="feature-content-box"><${it.tag} class="feature-title">${esc(it.title)}</${it.tag}><div class="feature-description tpl-copy">${it.html}</div></div></div></div>`;
      const one = secs.length === 1 && secs[0].items.length === 1;
      const top = secs.length === 1 && !one ? head(secs[0], lead(secs[0]), n) : "";
      const list = one ? [whole(secs[0]), parts(secs)[0]] : parts(secs);
      return open("tpl-band-grad") + `<div class="tpl-stack">${top}<div class="feature-card-block tpl-duo">${list.map((it, k) => card(it, k === 1)).join("")}</div></div>` + close;
    },
  };

  return {
    slot: (ctx, name, secs, n) => SLOTS[name](secs, n),

    header(ctx) {
      const groups = ctx.navGroups
        .map((g) => {
          const lbl = g.hubless ? `<span class="nav-link tpl-nav-static"><span class="nav-link-text">${esc(g.label)}</span></span>` : `<a href="${g.hub.href}" class="nav-link w-inline-block"><span class="nav-link-text">${esc(g.label)}</span></a>`;
          return `<div class="nav-drop">${lbl}<button type="button" class="nav-drop-toggle tpl-drop-toggle" aria-expanded="false" aria-label="${esc(g.label)}"></button><div class="nav-drop-panel">${ctx.panelLinks(g)}</div></div>`;
        })
        .join("");
      return `<div class="navbar tpl-navbar${ctx.homeAssets ? " lf-top" : ""}" role="banner"><div class="container"><div class="navbar-wrapper"><div class="navbar-block tpl-navbar-block">` +
        `<a href="/" class="brand-logo-wrap tpl-brand">${img(IMG.mark, "tpl-mark", 30)}<span class="tpl-brand-text">${esc(ctx.domain)}</span></a>` +
        `<nav class="navigation tpl-menu">${groups}</nav>` +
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
      return `<section class="section features-hero tpl-inner-hero"><div class="w-layout-blockcontainer container w-container"><div class="features-hero-wrapper"><div class="features-hero-content">${label(ctx.parentLabel, true)}` +
        `<h1 class="features-hero-heading tpl-inner-h1">${esc(h1)}</h1>${lead ? `<p class="features-hero-text tpl-inner-lead">${lead}</p>` : ""}</div>` +
        (brand && !ctx.isLegal && !ctx.isFaq && !/contact/.test(ctx.layout) ? deco(`<div class="tpl-hero-shots${/about/.test(ctx.layout) ? " is-pair" : ""}">${photo(0, h1.replace(/low-risk|branded/gi, ""), "tpl-hero-shot")}${/about/.test(ctx.layout) ? photo(1, h1, "tpl-hero-shot") : ""}</div>`) : "") +
        (!brand && ctx.isHub ? `<div class="tpl-hub-strip">${IMG.cards.slice(0, 3).map((c) => `<div class="tpl-hub-card">${img(c, "tpl-chip-img")}</div>`).join("")}</div>` : "") +
        `</div></div></section>`;
    },

    introRest(ctx, list) {
      return open("mission tpl-band-white tpl-intro") + `<div class="mission-block"><div class="tpl-mission">${blocks(list)}</div></div>` + close;
    },

    section(ctx, sec, c, n) {
      if (c.kind === "faq") {
        const items = sec.items.map(
          (it) =>
            `<div class="faq-item tpl-faq-item"><div class="faq-question" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3 class="faq-question-title">${esc(it.title)}</h3><div class="faq-icon"><div class="faq-icon-line"></div><div class="faq-icon-line is-vertical"></div></div></div><div class="faq-answer tpl-faq-a"><div class="faq-answer-inner tpl-copy">${itemBody(it)}</div></div></div>`
        );
        const half = Math.ceil(items.length / 2);
        return open("faq tpl-band-off") + `<div class="faq-wrapper">` + (sec.title ? head({ title: sec.title }, c.blocks, n) : `<div class="section-heading-block tpl-head">${label("FAQ")}${deco(`<h2 class="section-heading">Frequently asked questions</h2>`)}</div>`) +
          `<div class="faq-grid tpl-faq-grid"><div class="faq-column">${items.slice(0, half).join("")}</div><div class="faq-column">${items.slice(half).join("")}</div></div></div>` + close;
      }
      if (c.kind === "packages") {
        // The template's plan card: tinted top with name and summary, features below.
        const cards = sec.tiers
          .map((t) => {
            const intro = parseBlocks(t.blocks.join("\n"));
            return `<div class="pricing-card tpl-plan"><div class="pricing-card-top"><h2 class="tpl-plan-name">${esc(t.title)}</h2><div class="tpl-copy">${blocks(intro)}</div>${ctx.quote ? deco(button(ctx.quote.href, ctx.quote.navLabel)) : ""}</div>` +
              `<div class="pricing-card-body">${t.items.map((it) => `<div class="pricing-features"><h3 class="pricing-features-title">${esc(it.title)}</h3><div class="tpl-copy">${itemBody(it)}</div></div>`).join("")}</div></div>`;
          })
          .join("");
        return open("tpl-band-off tpl-packages") + `<div class="tpl-plans">${cards}</div>` + close;
      }
      if (c.kind === "cards" || c.kind === "pricing") {
        const long = sec.items.length <= 3 && sec.items.every((it) => it.body.split(/\s+/).length > 30);
        return open(long ? "tpl-band-white" : "benefits tpl-band-grad") + `<div class="tpl-stack">` + head(sec, c.blocks, n) + (long ? featureRows(sec.items, n) : benefitGrid(sec.items, n)) + `</div>` + close;
      }
      if (c.kind === "steps") {
        const { lead, list: ol, tail } = around(c.blocks, "ol");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        const cards = ol.items
          .map(
            (it, k) =>
              `<div class="work-card"><div class="work-icon-wrap">${img(IMG.work[k % IMG.work.length], "work-icon", 120)}</div><div class="work-card-content"><div class="work-number">${k + 1}</div><div class="work-bottom-content"><div class="work-bottom-paragraph tpl-copy">${it}</div></div></div></div>`
          )
          .join("");
        return open(band(n)) + `<div class="work-wrapper">${head(sec, lead, n)}<div class="work-block tpl-work">${cards}</div>${end}</div>` + close;
      }
      if (c.kind === "list") {
        const { lead, list: ul, tail } = around(c.blocks, "ul");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        return open(band(n)) + split(sec, c, n, blocks(lead) + `<ul class="tpl-checks tpl-check-cards">${ul.items.map((i) => `<li>${i}</li>`).join("")}</ul>${end}`) + close;
      }
      const words = wordCount(c.blocks) + sec.items.reduce((a, it) => a + it.body.split(/\s+/).length, 0);
      const itemsHtml = sec.items.map((it) => `<h3 class="tpl-h3">${esc(it.title)}</h3>${itemBody(it)}`).join("");
      const hasTable = c.blocks.some((b) => b.t === "table");
      if (n % 2 === 1 && words > 0 && words <= 160 && !hasTable) return open(band(n)) + split(sec, c, n, blocks(c.blocks) + itemsHtml) + close;
      return open(band(n)) + `<div class="tpl-stack">${head(sec, [], n)}<div class="tpl-prose">${blocks(c.blocks)}${itemsHtml}</div></div>` + close;
    },

    // Legal pages use the template's single-column document.
    legal(ctx, rest, sections) {
      const doc = {
        p: (html) => `<p class="legal-text">${html}</p>`,
        ul: (items) => `<ul class="legal-list">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`,
        ol: (items) => `<ol class="legal-list">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`,
        table: (h, rows) => plainTable(h, rows, "tpl-light-table"),
      };
      const body = (md) => renderBlocks(parseBlocks(md), doc);
      return `<section class="section legal-section tpl-legal"><div class="container"><div class="legal-content">${renderBlocks(rest, doc)}` +
        sections.map((s) => `${s.title ? `<h2 class="legal-heading">${esc(s.title)}</h2>` : ""}${body(s.blocks.join("\n"))}${s.items.map((it) => `<h3 class="legal-subheading tpl-legal-sub">${esc(it.title)}</h3>${body(it.body)}`).join("")}`).join("") +
        `</div></div></section>`;
    },

    blogList() {
      return "";
    },

    cta(ctx) {
      if (!ctx.quote) return "";
      const logos = ["platform", "crm", "drop", "payments", "id", "partner"].map((k, i) => `<div class="cta-logo is-0${i + 1}" aria-hidden="true">${icon(k)}</div>`).join("");
      return `<section class="section cta"><div class="container"><div class="cta-card"><div class="cta-content"><div class="cta-heading-block">${label("Get started", true)}<h2 class="section-heading is-white">${esc(ctx.homeH1)}</h2></div>` +
        `<div class="tpl-cta-btns">${ctx.heroLinks.map((l, n) => button(l.href, l.label, n ? "tpl-btn-glass" : "")).join("")}</div></div>` +
        `<div class="cta-visual"><div class="cta-arc"></div>${logos}</div></div></div></section>`;
    },

    footer(ctx) {
      const cols = ctx.footerGroups
        .map((g) => `<details class="tpl-footer-col ft-col" open><summary class="tpl-footer-title">${footIcon(g.title)}${esc(g.title)}</summary>${g.links.map((l) => `<a href="${l.href}" class="tpl-footer-link">${esc(l.label)}</a>`).join("")}</details>`)
        .join("");
      return `<footer class="footer"><div class="container"><div class="footer-wrapper"><div class="footer-card tpl-footer-card">` +
        `<div class="footer-top"><div class="footer-brand"><a href="/" class="tpl-brand">${img(IMG.mark, "tpl-mark", 30)}<span class="tpl-brand-text">${esc(ctx.domain)}</span></a><p class="footer-brand-text">${esc(ctx.homeSummary)}</p></div></div>` +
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
@media (max-width:1279px){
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
