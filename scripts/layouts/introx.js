/**
 * forexbrokertech.net on the Introx template: dark glass header, centred badge + title heads,
 * glass solution cards with the template's screenshots, step cards, FAQ accordion, CTA and footer.
 */
const { around, cols, pointsOf, esc, deco, parseBlocks, renderBlocks, plainTable, readTemplate, svgsAfter, wordCount } = require("./shared");

const IMG = {
  dashboard: "69fa00f7e3fb5a9776e88ede_Dashboard_Image.webp",
  solutions: [
    "69ff812574d0dbc73aca1194_solution_first_image.webp",
    "69ff80ddcef41701b4f610f3_solutions_second_image.webp",
    "69ff80dd1e311788a8f02c0f_solutions_third_image.webp",
  ],
  ticker: [
    "69ffb93927b23b543070b813_features_card_new.webp",
    "69ffb9394c779ad4c56358a4_features_card_new_2.webp",
    "69ffb939efb8cf10310c76dd_features_card_new_3.webp",
    "69ffb93930524e3682c7e140_features_card_new_4.webp",
    "69ffb9391b4d4d24ae68db42_features_card_new_5.webp",
    "69ffb9397bf3180086a0dca4_features_card_new_6.webp",
  ],
  blog: [
    "69fc0341d9f3fc86c3008c42_blog_main_image_.webp",
    "69fc034d8c997379971ea76c_blog_main_image_2.webp",
    "69fc027d1c77f5b89895c510_blog_main_image_3.webp",
    "69fc02949ec4a370e9c26927_blog_main_image_4.webp",
    "69fc02ac99dbc8b00fa67acb_blog_main_image_5.webp",
    "69fc02c88a58f4c86f334ef4_blog_main_image_6.webp",
    "69fc0304eecf019f2f23272b_blog_main_image_7.webp",
    "69fc031df219159571e5e2fb_blog_main_image_8.webp",
    "69fc0334c63864fd8479ece9__blog_main_image_9.webp",
  ],
  check: "69ff9834e69761b517ca061b_pricing-icon.svg",
  arrow: "69ff7ef122927aeafe6b72b0_ArrowRight.svg",
  blogIcon: "69fc9f03968faa454aa4fd15_blog-button-icon.svg",
};

const { footIcon } = require("./icons");

module.exports = function introx(tplDir, brand) {
  const index = readTemplate(tplDir, "index.html");
  const starSvg = svgsAfter(index, 'class="subtitle-wrapper"', 1)[0] || "";
  const stepSvgs = svgsAfter(index, 'class="work-card _0', 4);
  const img = (name, cls, extra) => `<img src="/images/${name}" loading="lazy" alt="" class="${cls}"${extra || ""}>`;

  const badge = (text, wrapCls) =>
    deco(`<div class="${wrapCls || "section-subtitle"}"><div class="subtitle-wrapper">${starSvg}<div class="subtitle-text">${esc(text)}</div></div></div>`);
  const rollText = (text, cls) => `<div class="${cls}">${esc(text)}</div><div class="${cls}" aria-hidden="true">${esc(text)}</div>`;
  const primaryBtn = (href, label) =>
    `<a href="${href}" class="primary-button-wrapper w-inline-block"><div class="primary-button-wrap">${rollText(label, "primary-button-text")}</div></a>`;

  const blockR = {
    p: (html) => `<p>${html}</p>`,
    ul: (items) => `<ul class="tpl-list">${items.map((i) => `<li>${img(IMG.check, "pricing-feature-icon")}<span>${i}</span></li>`).join("")}</ul>`,
    ol: (items) =>
      `<div class="work-card-wrapper tpl-steps-grid">${items
        .map((i, n) => `<div class="work-card">${stepSvgs[n % stepSvgs.length] || ""}<div class="work-card-bottom"><p class="work-card-description"><span class="tpl-step-no">${n + 1}.</span> ${i}</p></div></div>`)
        .join("")}</div>`,
    table: (head, rows) => plainTable(head, rows, "tpl-dark-table"),
  };
  const blocks = (list) => renderBlocks(list, blockR);

  const head = (sec, kindLead, n, extraCls) =>
    `<div class="solutions-top-wrapper ${extraCls || ""}">${badge(String(n + 1).padStart(2, "0"))}` +
    (sec.title ? `<div class="solutions-top-wrap"><h2 class="tpl-h2">${esc(sec.title)}</h2></div>` : "") +
    (kindLead && kindLead.length ? `<div class="solutions-top-description tpl-lead">${blocks(kindLead)}</div>` : "") +
    `</div>`;

  const itemBody = (item) => blocks(parseBlocks(item.body));

  function solutionRows(items, startImg) {
    return `<div class="solutions-content-wrapper tpl-rows">${items
      .map((it, n) => {
        const text = `<div class="solutions-left-wrapper"><h3 class="solutions-main-title">${esc(it.title)}</h3><div class="solutions-description-wrapper tpl-copy">${itemBody(it)}</div></div>`;
        const pic = `<div class="solution-right-wrapper">${img(IMG.solutions[(startImg + n) % 3], "solution-right-image")}</div>`;
        const shade = n % 2 === 0 ? "upper-shade" : "bottom-shade";
        return `<div class="solutions-card-wrapper ${shade}">${n % 2 === 0 ? text + pic : pic + text}</div>`;
      })
      .join("")}</div>`;
  }

  function cardGrid(items) {
    return `<div class="tpl-card-grid ${cols(items.length)}">${items
      .map(
        (it, n) =>
          `<div class="feature-solution-card tpl-card"><div class="tpl-card-icon">${stepSvgs[n % stepSvgs.length] || ""}</div><div class="solutions-left-wrapper"><div class="heading-wrapper"><h3 class="solutions-main-title tpl-card-title">${esc(it.title)}</h3></div><div class="solutions-description-wrapper tpl-copy">${itemBody(it)}</div></div></div>`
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
  const under = (sec) => sec.items.map((i) => `<h3 class="tpl-h3">${esc(i.title)}</h3>${itemBody(i)}`).join("");
  const open = (cls) => `<section class="${cls}"><div class="w-layout-blockcontainer container w-container">`;
  const close = `</div></section>`;
  const icon = (k) => `<div class="tpl-card-icon">${stepSvgs[k % stepSvgs.length] || ""}</div>`;

  // One function per template section. `n` is the section's place on the page.
  const reveal = (html) => (/<(?:ul|ol|table)/.test(html) ? "tpl-row-text" : "solutions-left-wrapper");
  const SLOTS = {
    // About page, "where we're headed": large statement, divider, text.
    split: ([a], n) => open("our-vision tpl-vision") + `<div class="our-vision-wrapper"><div class="vision-left">${badge(num(n))}<h2 class="tpl-h2">${esc(a.title)}</h2></div><div class="vision-right tpl-copy">${text(a)}${under(a)}</div></div>` + close,

    // Home page, "everything in your control": glass rows with a photo.
    rows(secs, n) {
      const single = secs.length === 1 && secs[0].items.length < 2;
      const list = single ? [whole(secs[0]), ...parts(secs)] : parts(secs);
      const top = secs.length === 1 && !single ? head(secs[0], lead(secs[0]), n) : "";
      return open("solutions-section tpl-cards") + top + `<div class="solutions-content-wrapper tpl-rows">${list
        .map((it, k) => {
          const copy = `<div class="${reveal(it.html)}"><${it.tag} class="solutions-main-title">${esc(it.title)}</${it.tag}><div class="solutions-description-wrapper tpl-copy">${it.html}</div></div>`;
          const pic = `<div class="solution-right-wrapper">${photo(n + k, it.topic, "solution-right-image")}</div>`;
          return `<div class="solutions-card-wrapper ${k % 2 ? "bottom-shade" : "upper-shade"} tpl-split-card">${(n + k) % 2 ? pic + copy : copy + pic}</div>`;
        })
        .join("")}</div>` + close;
    },

    grid(secs, n) {
      const list = parts(secs);
      return open("solutions-section tpl-cards") + (secs.length === 1 ? head(secs[0], lead(secs[0]), n) : "") + `<div class="tpl-card-grid ${cols(list.length)}">${list
        .map((it, k) => `<div class="feature-solution-card tpl-card">${icon(k)}<div class="${reveal(it.html)}"><div class="heading-wrapper"><${it.tag} class="solutions-main-title tpl-card-title">${esc(it.title)}</${it.tag}></div><div class="solutions-description-wrapper tpl-copy">${it.html}</div></div></div>`)
        .join("")}</div>` + close;
    },

    // About page, "core value": left heading over columns with dividers. One short section becomes the logo statement.
    band(secs, n) {
      if (plain(secs)) return open("counter-section tpl-statement") + `<div class="counter-top-wrapper"><div class="tpl-orbit" aria-hidden="true">${starSvg}</div><h2 class="tpl-h2">${esc(secs[0].title)}</h2><div class="tpl-statement-text">${text(secs[0])}</div></div>` + close;
      const list = parts(secs);
      const top = secs.length === 1 ? `<div class="value-section-top tpl-value-top">${badge(num(n))}<h2 class="tpl-h2">${esc(secs[0].title)}</h2><div class="tpl-copy">${text(secs[0])}</div></div>` : "";
      return open("value-section tpl-values") + top + `<div class="value-content-wrapper is-${list.length}">${list
        .map((it, k) => `<div class="value-content-card">${icon(k)}<${it.tag} class="value-content-title">${esc(it.title)}</${it.tag}><div class="value-description tpl-copy">${it.html}</div></div>`)
        .join("")}</div>` + close;
    },

    // Features page: heading stays on the left while the cards pass on the right.
    sticky([a], n) {
      const { lead: before, points, tail } = pointsOf(a);
      const left = `<div class="feature-solution-left">${badge(num(n))}<h2 class="tpl-h2">${esc(a.title)}</h2><div class="tpl-copy">${blocks(before)}</div></div>`;
      const right = a.items.length
        ? points.map((x, k) => `<div class="feature-solution-card tpl-stack-card">${points.length <= 3 ? `<div class="feature-solutions-image">${photo(n + k, x.title + " " + x.md, "feature-solution-image")}</div>` : ""}<div class="${reveal(blocks(parseBlocks(x.md)))}"><h3 class="solutions-main-title">${esc(x.title)}</h3><div class="solutions-description-wrapper tpl-copy">${blocks(parseBlocks(x.md))}</div></div></div>`).join("")
        : `<div class="feature-solution-card tpl-stack-card"><div class="feature-solutions-image">${photo(n, topic(a), "feature-solution-image")}</div><ul class="tpl-list tpl-point-list">${points.map((x) => `<li>${img(IMG.check, "pricing-feature-icon")}<span>${x.html}</span></li>`).join("")}</ul>${tail.length ? `<div class="tpl-copy">${blocks(tail)}</div>` : ""}</div>`;
      return open("feature-solution tpl-sticky") + `<div class="feature-solution-wrapper">${left}<div class="feature-solution-right">${right}</div></div>` + close;
    },

    photo: ([a], n) => open("solutions-section tpl-split") + `<div class="solutions-card-wrapper upper-shade tpl-split-card tpl-wide-photo">${photo(n, topic(a), "tpl-wide-img")}<div class="${reveal(text(a) + under(a))}">${badge(num(n))}<h2 class="solutions-main-title tpl-split-title">${esc(a.title)}</h2><div class="solutions-description-wrapper tpl-copy">${text(a)}${under(a)}</div></div></div>` + close,

    duo(secs, n) {
      const one = secs.length === 1 && secs[0].items.length === 1;
      const list = one ? [whole(secs[0]), parts(secs)[0]] : parts(secs);
      return open("problem-section tpl-duo-section") + (secs.length === 1 && !one ? head(secs[0], lead(secs[0]), n) : "") + `<div class="problem-content-wrapper tpl-duo">${list
        .map((it, k) => `<div class="problem-card">${icon(n + k)}<div class="problem-bottom-wrapper"><${it.tag} class="problem-bottom-title">${esc(it.title)}</${it.tag}><div class="problem-description tpl-copy">${it.html}</div></div></div>`)
        .join("")}</div>` + close;
    },
  };

  return {
    family: "introx",
    slot: (ctx, name, secs, n) => SLOTS[name](secs, n),

    header(ctx) {
      const groups = ctx.navGroups
        .map((g) => {
          const label = g.hubless
            ? `<span class="nav-item-button tpl-nav-static"><div class="nav-button-wrapper">${rollText(g.label, "nav-button-text")}</div></span>`
            : `<a href="${g.hub.href}" class="nav-item-button w-inline-block"><div class="nav-button-wrapper">${rollText(g.label, "nav-button-text")}</div></a>`;
          return `<div class="nav-drop">${label}<button type="button" class="nav-drop-toggle" aria-expanded="false" aria-label="${esc(g.label)}"></button><div class="nav-drop-panel">${ctx.panelLinks(g)}</div></div>`;
        })
        .join("");
      const quote = ctx.quote ? `<div class="navbar-button-wrapper">${primaryBtn(ctx.quote.href, ctx.quote.navLabel)}</div>` : "";
      return `<div class="main-navbar tpl-navbar" role="banner"><div class="container navbar w-container"><div class="navbar-content-wrapper">` +
        `<a href="/" class="w-nav-brand tpl-brand"><span class="tpl-brand-mark">${starSvg}</span><span class="tpl-brand-text">${esc(ctx.domain)}</span></a>` +
        `<nav class="navbar-item-wrapper tpl-menu"><div class="navbar-item-wrap">${groups}</div></nav>${quote}` +
        `<button type="button" class="nav-menu-button" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button>` +
        `</div></div></div>`;
    },

    hero(ctx, h1, lead) {
      if (ctx.isHome) {
        return `<section class="hero-section tpl-home-hero"><div class="w-layout-blockcontainer container w-container"><div class="hero-content-wrapper"><div class="hero-content-wrap"><div class="hero-top-wrap">` +
          badge(ctx.domain, "hero-badge") +
          `<div class="hero-title-wrapper"><h1 class="h1 tpl-home-h1">${esc(h1)}</h1></div>` +
          (lead ? `<p class="hero-description tpl-hero-lead">${lead}</p>` : "") +
          deco(`<div class="tpl-hero-buttons">${ctx.heroLinks.map((l, n) => (n === 0 ? primaryBtn(l.href, l.label) : `<a href="${l.href}" class="tpl-ghost-btn">${esc(l.label)}</a>`)).join("")}</div>`) +
          `</div><div class="hero-image-wrapper">${brand ? deco(brand.heroArt()) : img(IMG.dashboard, "hero-dashboard-image")}</div></div></div></div></section>`;
      }
      const ticker = ctx.isHub && !ctx.isLegal
        ? `<div class="tpl-ticker-clip"><div class="features-ticker-wrapper" aria-hidden="true">${[0, 1]
            .map((k) => `<div class="features-ticker-wrap"${k ? " data-bf-clone" : ""}>${IMG.ticker.map((t) => img(t, "features-tiecler-card")).join("")}</div>`)
            .join("")}</div></div>`
        : "";
      return `<section class="feature-section tpl-inner-hero"><div class="w-layout-blockcontainer container w-container"><div class="feature-top-wrapper">` +
        badge(ctx.parentLabel, "hero-badge") +
        `<div class="feature-top-wrap"><h1 class="feature-top-title globle-h1 tpl-inner-h1">${esc(h1)}</h1></div>` +
        (lead ? `<p class="feature-top-description tpl-hero-lead">${lead}</p>` : "") +
        `</div></div>${ticker}</section>`;
    },

    introRest(ctx, list) {
      return open("counter-section tpl-statement tpl-intro") + `<div class="counter-top-wrapper"><div class="tpl-orbit" aria-hidden="true">${starSvg}</div><div class="tpl-statement-text">${blocks(list)}</div></div>` + close;
    },

    section(ctx, sec, c, n) {
      if (c.kind === "faq") {
        const faqs = sec.items
          .map(
            (it) =>
              `<div class="faq-tab-link"><div class="faq-tab-top" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3 class="faq-title">${esc(it.title)}</h3><div class="faq-icon"><div class="horizontal-plus-line"></div><div class="vertical-plus-line"></div></div></div><div class="faq-description-wrapper tpl-copy">${itemBody(it)}</div></div>`
          )
          .join("");
        return open("faq-section tpl-faq") +
          `<div class="faq-top-wrapper">${badge("FAQ")}${sec.title ? `<div class="faq-top-title"><h2 class="tpl-h2">${esc(sec.title)}</h2></div>` : deco(`<div class="faq-top-title"><h2 class="tpl-h2">Frequently asked questions</h2></div>`)}${c.blocks.length ? `<div class="faq-top-description tpl-lead">${blocks(c.blocks)}</div>` : ""}</div>` +
          `<div class="faq-tab-wrapper"><div class="faq-tab-wrap"><div class="faq-content-wrapper">${faqs}</div></div></div>` + close;
      }
      if (c.kind === "packages") {
        const cards = sec.tiers
          .map(
            (t, k) =>
              `<div class="pricing-card _0${k + 1}"><div class="pricing-card-top"><h2 class="pricing-card-title">${esc(t.title)}</h2><div class="pricing-description tpl-copy">${blocks(parseBlocks(t.blocks.join("\n")))}${t.items.map((it) => `<h3>${esc(it.title)}</h3>${itemBody(it)}`).join("")}</div>${ctx.quote ? deco(`<a href="${ctx.quote.href}" class="pricing-button-wrapper w-inline-block"><div class="pricing-button-text"><div>${esc(ctx.quote.navLabel)}</div><div aria-hidden="true">${esc(ctx.quote.navLabel)}</div></div></a>`) : ""}</div></div>`
          )
          .join("");
        return open("pricing-section tpl-pricing") + `<div class="pricing-content-wrapper tpl-pricing-grid">${cards}</div>` + close;
      }
      if (c.kind === "pricing") {
        const cards = sec.items
          .map(
            (it, k) =>
              `<div class="pricing-card _0${(k % 3) + 1}"><div class="pricing-card-top"><div class="pricing-card-title">${esc(it.title)}</div><div class="pricing-description tpl-copy">${itemBody(it)}</div>${ctx.quote ? deco(`<a href="${ctx.quote.href}" class="pricing-button-wrapper w-inline-block"><div class="pricing-button-text"><div>${esc(ctx.quote.navLabel)}</div><div>${esc(ctx.quote.navLabel)}</div></div></a>`) : ""}</div></div>`
          )
          .join("");
        return open("pricing-section tpl-pricing") + head(sec, c.blocks, n) + `<div class="pricing-content-wrapper tpl-pricing-grid">${cards}</div>` + close;
      }
      if (c.kind === "cards") {
        const long = sec.items.length <= 3 && sec.items.every((it) => it.body.split(/\s+/).length > 25);
        return open("solutions-section tpl-cards") + head(sec, c.blocks, n) + (long ? solutionRows(sec.items, n) : cardGrid(sec.items)) + close;
      }
      if (c.kind === "steps") {
        const { lead, list: ol, tail } = around(c.blocks, "ol");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        return open("work-section tpl-steps") + head(sec, lead, n) + blockR.ol(ol.items) + end + close;
      }
      if (c.kind === "list") {
        const { lead, list: ul, tail } = around(c.blocks, "ul");
        const end = tail.length ? `<div class="tpl-tail">${blocks(tail)}</div>` : "";
        return open("solutions-section tpl-checks") + head(sec, lead, n) + `<ul class="tpl-list tpl-list-grid">${ul.items.map((i) => `<li>${img(IMG.check, "pricing-feature-icon")}<span>${i}</span></li>`).join("")}</ul>` + end + close;
      }
      // Prose: alternate a centred text section with a glass card that carries a template screenshot.
      const words = wordCount(c.blocks) + sec.items.reduce((a, it) => a + it.body.split(/\s+/).length, 0);
      const itemsHtml = sec.items.map((it) => `<h3 class="tpl-h3">${esc(it.title)}</h3>${itemBody(it)}`).join("");
      const hasTable = c.blocks.some((b) => b.t === "table");
      if (n % 2 === 1 && words > 0 && words <= 220 && !hasTable) {
        return open("solutions-section tpl-split") +
          `<div class="solutions-card-wrapper upper-shade tpl-split-card"><div class="solutions-left-wrapper">${badge(String(n + 1).padStart(2, "0"))}${sec.title ? `<h2 class="solutions-main-title tpl-split-title">${esc(sec.title)}</h2>` : ""}<div class="solutions-description-wrapper tpl-copy">${blocks(c.blocks)}${itemsHtml}</div></div>` +
          `<div class="solution-right-wrapper">${img(IMG.solutions[n % 3], "solution-right-image")}</div></div>` + close;
      }
      return open("solutions-section tpl-prose-section") + head(sec, [], n) + `<div class="tpl-prose${words <= 90 && !hasTable ? " tpl-center" : ""}">${blocks(c.blocks)}${itemsHtml}</div>` + close;
    },

    // Legal pages: one readable column, no photos.
    legal(ctx, rest, sections) {
      const body = sections.map((s) => `${s.title ? `<h2>${esc(s.title)}</h2>` : ""}${blocks(parseBlocks(s.blocks.join("\n")))}${s.items.map((it) => `<h3>${esc(it.title)}</h3>${itemBody(it)}`).join("")}`).join("");
      return `<section class="tpl-legal"><div class="w-layout-blockcontainer container w-container"><div class="tpl-doc">${blocks(rest)}${body}</div></div></section>`;
    },

    // Blog posts use the template's article page: centred title, wide image, one text column, more posts.
    article(ctx, h1, lead, rest, sections) {
      const doc = { ...blockR, ol: (items) => `<ol class="tpl-ol">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`, ul: (items) => `<ul class="tpl-ul">${items.map((i) => `<li>${i}</li>`).join("")}</ul>` };
      const md = (t) => renderBlocks(parseBlocks(t), doc);
      const faqItem = (it) =>
        `<div class="faq-tab-link"><div class="faq-tab-top" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3 class="faq-title">${esc(it.title)}</h3><div class="faq-icon"><div class="horizontal-plus-line"></div><div class="vertical-plus-line"></div></div></div><div class="faq-description-wrapper tpl-copy">${itemBody(it)}</div></div>`;
      const body = sections
        .map((s) => {
          const c = ctx.classify(s);
          const title = s.title ? `<h2>${esc(s.title)}</h2>` : "";
          if (c.kind === "faq") return `${title}${renderBlocks(c.blocks, doc)}<div class="tpl-doc-faq">${s.items.map(faqItem).join("")}</div>`;
          return `${title}${renderBlocks(c.blocks, doc)}${s.items.map((it) => `<h3>${esc(it.title)}</h3>${md(it.body)}`).join("")}`;
        })
        .join("");
      return `<section class="blog-single-section tpl-article"><div class="w-layout-blockcontainer container w-container"><div class="blog-single-top">` +
        deco(`<div class="hero-badge"><a href="${ctx.blogHref}" class="subtitle-wrapper tpl-badge-link">${starSvg}<div class="subtitle-text">Blog</div></a></div>`) +
        `<div class="blog-single-title"><h1 class="tpl-inner-h1">${esc(h1)}</h1></div>${lead ? `<div class="blog-single-description tpl-article-lead"><p>${lead}</p></div>` : ""}` +
        deco(`<div class="blog-time-wrapper tpl-read">${ctx.readMinutes} min read</div>`) +
        `</div><div class="blog-single-wrapper">${deco(img(IMG.blog[0], "blog-single-image", ` data-bf-lead="1"`))}<div class="blog-single-wrap"><div class="tpl-doc">${renderBlocks(rest, doc)}${body}</div></div></div></div></section>`;
    },

    moreArticles(ctx, posts) {
      const cards = posts
        .map((p, n) => `<div class="blog-item-wrapper tpl-blog-card"><a href="${p.href}" class="blog-image-link w-inline-block" tabindex="-1" aria-hidden="true">${img(IMG.blog[n % IMG.blog.length], "blog-main-image")}</a><a href="${p.href}" class="blog-main-title">${esc(p.navLabel)}</a></div>`)
        .join("");
      return `<section class="solutions-section tpl-blog-list"><div class="w-layout-blockcontainer container w-container"><div class="solutions-top-wrapper"><h2 class="tpl-h2">More articles</h2></div><div class="tpl-blog-grid">${cards}</div></div></section>`;
    },

    blogList(ctx, posts) {
      const cards = posts
        .map(
          (p, n) =>
            `<div class="blog-item-wrapper tpl-blog-card"><a href="${p.href}" class="blog-image-link w-inline-block" tabindex="-1" aria-hidden="true">${img(IMG.blog[n % IMG.blog.length], "blog-main-image")}</a><a href="${p.href}" class="blog-main-title">${esc(p.navLabel)}</a></div>`
        )
        .join("");
      return `<section class="solutions-section tpl-blog-list"><div class="w-layout-blockcontainer container w-container"><div class="tpl-blog-grid">${cards}</div></div></section>`;
    },

    cta(ctx) {
      if (!ctx.quote) return "";
      return `<section class="cta-section"><div class="w-layout-blockcontainer container w-container"><div class="cta-content-wrapper"><div class="cta-content-wrap">` +
        badge(ctx.domain, "cta-badge") +
        `<div class="cta-title-wrapper"><h2 class="cta-title">${esc(ctx.homeH1)}</h2></div>` +
        `<div class="cta-button-wrapper">${primaryBtn(ctx.quote.href, ctx.quote.navLabel)}</div>` +
        `</div></div></div></section>`;
    },

    footer(ctx) {
      const cols = ctx.footerGroups
        .map((g) => `<details class="footer-col-wrapper ft-col" open><summary class="footer-col-title">${footIcon(g.title)}${esc(g.title)}</summary>${g.links.map((l) => `<a href="${l.href}" class="footer-item">${esc(l.label)}</a>`).join("")}</details>`)
        .join("");
      return `<section class="footer-section" role="contentinfo"><div class="w-layout-blockcontainer container w-container"><div class="footer-content-wrapper"><div class="footer-content-top tpl-footer-top">` +
        `<div class="footer-left-wrapper"><div class="footer-first-col"><a href="/" class="footer-logo-wrapper w-inline-block tpl-brand"><span class="tpl-brand-mark">${starSvg}</span><span class="tpl-brand-text">${esc(ctx.domain)}</span></a><div class="footer-description-wrapper"><p class="footer-description">${esc(ctx.homeSummary)}</p></div></div></div>` +
        `<div class="footer-right-col tpl-footer-cols">${cols}</div></div>` +
        `<div class="footer-copyright-wrapper"><div class="footer-copywrite-left"><div class="footer-copyright-text">© ${new Date().getFullYear()} ${esc(ctx.domain)}</div></div></div>` +
        `</div></div></section>`;
    },

    css: `
.tpl-vision{margin-top:0!important}
.tpl-vision .our-vision-wrapper{grid-template-columns:1fr 1fr!important;column-gap:0!important}
.tpl-vision .vision-left{row-gap:1.25rem!important;padding-left:0;align-items:flex-start}
.tpl-vision .tpl-h2{margin:0;text-align:left}
.tpl-vision,.tpl-values,.tpl-statement,.tpl-sticky,.tpl-duo-section{background-image:radial-gradient(42rem 13rem at 50% 0,rgba(34,150,190,.13),transparent)!important}
.tpl-rows .solutions-main-title{font-size:clamp(1.4rem,2.1vw,1.9rem);line-height:1.3;margin:0 0 .75rem}
.tpl-vision .vision-right{padding-left:clamp(1.5rem,4vw,4rem);justify-content:center!important}
.tpl-vision .vision-right p{font-size:1.125rem;line-height:1.7}
.tpl-values .value-content-wrapper.is-3{grid-template-columns:repeat(3,1fr)}
.tpl-value-top{max-width:40rem;display:flex;flex-direction:column;align-items:flex-start;gap:1rem}
.tpl-value-top .tpl-h2{margin:0;text-align:left}
.tpl-values .value-content-card:last-child{border-right:0}
.tpl-values .value-content-card:first-child{padding-left:0}
.tpl-values .value-content-card{row-gap:1rem!important}
.tpl-values .value-content-title{margin:0;font-size:1.25rem;line-height:1.4;color:#fff}
.tpl-values .value-content-wrapper:first-child{margin-top:0}
.tpl-statement .counter-top-wrapper{gap:1.25rem;text-align:center}
.tpl-orbit{width:5.5rem;height:5.5rem;border-radius:1.5rem;display:flex;align-items:center;justify-content:center;border:1px solid #ffffff26;background:linear-gradient(#ffffff1f,#ffffff05);box-shadow:0 0 0 1.1rem #ffffff08,0 0 0 2.4rem #ffffff05;margin:2.4rem 0}
.tpl-orbit svg{width:2rem;height:2rem}
.tpl-statement-text{max-width:54rem}
.tpl-statement-text p{font-size:clamp(1.2rem,1.9vw,1.6rem);line-height:1.5;color:#dfe7f0}
.tpl-sticky .feature-solution-wrapper{column-gap:clamp(2rem,6vw,6rem)!important;grid-template-columns:minmax(200px,26rem) 1fr}
.tpl-sticky .feature-solution-left{top:7rem!important;align-self:start;display:flex;flex-direction:column;align-items:flex-start;gap:1rem}
.tpl-sticky .feature-solution-left .tpl-h2{margin:0;text-align:left}
.tpl-sticky .feature-solution-right{row-gap:1.25rem!important}
.tpl-stack-card{padding:1.75rem!important;row-gap:1.5rem!important}
.tpl-stack-card .feature-solutions-image{border-radius:14px;overflow:hidden}
.tpl-stack-card .feature-solution-image{width:100%;max-width:none;aspect-ratio:16/8;object-fit:cover;display:block}
.tpl-point-list{margin:0;display:grid;gap:.85rem}
.tpl-wide-photo{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:1.75rem!important}
.solutions-card-wrapper .tpl-wide-img.tpl-wide-img{width:100%!important;max-height:24rem!important;max-width:none!important;height:auto!important;aspect-ratio:24/8!important;object-fit:cover;border-radius:16px;display:block}
.tpl-wide-photo .solutions-left-wrapper,.tpl-wide-photo .tpl-row-text{max-width:52rem!important;width:100%!important}
.tpl-row-text{display:flex;flex-direction:column;flex:1 1 0;min-width:0}
.tpl-duo .problem-card{min-height:0!important;height:auto!important}
@media (max-width:767px){.tpl-rows .solution-right-wrapper{order:2}}
.tpl-duo{grid-template-columns:1fr 1fr!important}
.tpl-duo:first-child{margin-top:0}
.tpl-duo .problem-bottom-wrapper{margin-top:1.25rem}
.tpl-duo .problem-bottom-title{margin:0;font-size:1.6rem;line-height:1.35}
@media (max-width:991px){.tpl-vision .our-vision-wrapper,.tpl-sticky .feature-solution-wrapper{grid-template-columns:1fr!important;row-gap:1.5rem!important}.tpl-vision .vision-left{border-right:0;padding-right:0}.tpl-vision .vision-right{padding-left:0}.tpl-sticky .feature-solution-left{position:static}.tpl-values .value-content-wrapper,.tpl-values .value-content-wrapper.is-3{grid-template-columns:1fr 1fr;row-gap:2rem!important}.tpl-values .value-content-card{border-right:0;padding-left:0}}
@media (max-width:640px){.tpl-duo,.tpl-values .value-content-wrapper,.tpl-values .value-content-wrapper.is-3{grid-template-columns:1fr!important}.tpl-wide-img{aspect-ratio:4/3!important}}

body{background-color:var(--_color---black);color:var(--_color---white)}
.tpl-navbar{position:relative;z-index:100}
.tpl-navbar .navbar{display:block}
.tpl-brand{display:inline-flex;align-items:center;gap:.6rem;color:var(--_color---white);text-decoration:none;font-weight:600;font-size:1.05rem;white-space:nowrap}
.tpl-brand-mark{display:inline-flex;width:1.4rem;height:1.4rem}
.tpl-brand-mark svg{width:100%;height:100%}
.tpl-brand-mark svg path{fill:#fff}
.navbar-item-wrap{display:flex;align-items:center;gap:.25rem 1.1rem;flex-wrap:nowrap}
.tpl-nav-static{cursor:default}
.nav-item-button{text-decoration:none;font-size:.9rem}
.nav-drop{position:relative;display:flex;align-items:center;gap:.15rem}
.nav-drop-toggle{width:1rem;height:1rem;border:0;background:transparent;padding:0;cursor:pointer;position:relative;color:#fff}
.nav-drop-toggle:after{content:"";position:absolute;left:50%;top:40%;width:.35rem;height:.35rem;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translate(-50%,-50%) rotate(45deg)}
.nav-drop-panel{display:none;position:absolute;top:calc(100% + .6rem);left:-1rem;min-width:16rem;max-height:70vh;overflow:auto;background:#232323;border:1px solid #ffffff26;border-radius:1rem;box-shadow:0 18px 40px rgba(0,0,0,.45);padding:.5rem;z-index:200}
.nav-drop:hover .nav-drop-panel,.nav-drop:focus-within .nav-drop-panel,.nav-drop.is-open .nav-drop-panel{display:flex;flex-direction:column}
.nav-drop-panel:before{content:"";position:absolute;left:0;right:0;top:-.7rem;height:.7rem}
.nav-dropdown-link{display:block;padding:.5rem .7rem;border-radius:.6rem;color:#d7d7d7;text-decoration:none;font-size:.9rem;line-height:1.3}
.nav-dropdown-link:hover{background:#ffffff12;color:#fff}
.nav-dropdown-link.is-hub{color:#fff;font-weight:600}
.nav-menu-button{display:none;width:2.6rem;height:2.6rem;border:1px solid #ffffff26;border-radius:.7rem;background:#ffffff1a;padding:.65rem;flex-direction:column;justify-content:center;gap:.3rem;cursor:pointer}
.nav-menu-button span{display:block;height:2px;width:100%;background:#fff}
.primary-button-wrapper,.tpl-ghost-btn,.footer-item,.blog-main-title,.blog-image-link{text-decoration:none}
.tpl-home-h1{max-width:58rem;margin-left:auto;margin-right:auto}
.tpl-hero-lead{max-width:46rem!important;margin-left:auto;margin-right:auto}
.tpl-hero-buttons{display:flex;flex-wrap:wrap;justify-content:center;gap:.9rem;margin-top:1.8rem}
.tpl-ghost-btn{display:inline-flex;align-items:center;padding:.85rem 1.4rem;border-radius:5rem;border:1px solid #ffffff40;background:#ffffff12;color:#fff;font-size:.95rem}
.tpl-inner-hero{padding-bottom:4rem;overflow:hidden}
.tpl-ticker-clip{overflow:hidden;width:100%}
.feature-top-wrap{max-width:62rem;margin-left:auto;margin-right:auto}
.page-wrapper{overflow-x:clip}
.tpl-inner-h1{max-width:52rem;margin-left:auto;margin-right:auto;color:#fff}
.feature-top-description{max-width:46rem;margin-left:auto;margin-right:auto;text-align:center}
.features-ticker-wrapper{animation:tplTicker 60s linear infinite;width:max-content}
@keyframes tplTicker{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.tpl-h2{color:#fff;text-align:center;font-size:clamp(2rem,3.6vw,3.2rem);line-height:1.15}
.tpl-h3{color:#fff;font-size:1.35rem;line-height:1.35;margin:1.6rem 0 .6rem;font-weight:500}
.solutions-top-wrapper{gap:1.1rem;margin-bottom:3rem}
.solutions-top-description.tpl-lead{max-width:44rem}
.tpl-lead p{text-align:center}
.tpl-prose{max-width:50rem;margin:0 auto}
.tpl-prose p,.tpl-copy p{margin:0 0 1rem;font-size:1.05rem}
.tpl-center p{text-align:center}
.tpl-copy p:last-child{margin-bottom:0}
.tpl-prose a,.tpl-copy a{color:#fff}
.tpl-prose strong,.tpl-copy strong{color:#fff;font-weight:600}
.solutions-section.tpl-intro{padding-top:2rem;padding-bottom:3rem;background-image:none}
.tpl-prose-section,.tpl-cards,.tpl-split,.tpl-checks,.tpl-pricing,.tpl-blog-list{padding-top:5.5rem;padding-bottom:5.5rem}
.tpl-cards,.tpl-split,.tpl-checks{background-image:none}
.tpl-steps{height:auto!important;margin-top:0!important;padding-top:6rem;padding-bottom:6rem}
.tpl-steps-grid{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))!important;margin:1.5rem 0}
.work-card{display:flex;flex-direction:column;gap:1.4rem}
.work-card svg{width:2.4rem;height:2.4rem}
.work-card-description{color:var(--_color---light-grey)}
.tpl-step-no{color:#fff;font-weight:600}
.tpl-rows{display:flex;flex-direction:column;gap:1.5rem}
.solutions-card-wrapper{align-items:center}
.solution-right-image{width:100%;height:auto;border-radius:1rem}
.solutions-main-title{color:#fff}
.tpl-split-card .solutions-left-wrapper{display:flex;flex-direction:column;gap:1.2rem}
.tpl-split-title{font-size:clamp(1.7rem,2.6vw,2.4rem);line-height:1.2;margin:0}
.tpl-card-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.25rem}
.tpl-card{display:flex;flex-direction:column;gap:1.1rem;padding:2rem!important}
.tpl-card-icon svg{width:2.2rem;height:2.2rem}
.tpl-card-title{font-size:1.3rem!important;line-height:1.35!important;margin:0}
.tpl-list{list-style:none;padding:0;margin:0 0 1rem;display:flex;flex-direction:column;gap:.8rem}
.tpl-list li{display:flex;gap:.7rem;align-items:flex-start;color:var(--_color---light-grey);line-height:1.5;font-size:1.02rem}
.tpl-list li img{flex:0 0 auto;margin-top:.15rem}
.tpl-list-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1rem 2rem;max-width:62rem;margin:0 auto;padding:2.2rem;border:1px solid #ffffff26;border-radius:1.5rem;background-image:linear-gradient(#fff0,#ffffff0d)}
.tpl-pricing-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.25rem}
.tpl-pricing-grid .pricing-card-top{display:flex;flex-direction:column;gap:1rem;height:100%}
.tpl-pricing-grid .pricing-card-title{margin:0}
.tpl-pricing-grid .pricing-button-wrapper{margin-top:auto!important;margin-bottom:0!important}
.faq-tab-link{padding-bottom:24px!important}
.faq-description-wrapper{display:none;padding-top:1rem}
.faq-tab-link.is-open .faq-description-wrapper{display:block}
.vertical-plus-line{transition:transform .25s}
.faq-tab-link.is-open .vertical-plus-line{transform:rotate(0deg)!important}
.tpl-legal{padding:1rem 0 5.5rem}
.tpl-doc{max-width:50rem;margin:0 auto}
.tpl-doc h2{color:#fff;font-size:clamp(1.55rem,2.2vw,2rem);line-height:1.25;margin:2.8rem 0 1rem;font-weight:500}
.tpl-doc>h2:first-child{margin-top:0}
.tpl-doc h3{color:#fff;font-size:1.25rem;line-height:1.35;margin:1.8rem 0 .6rem;font-weight:500}
.tpl-doc p,.tpl-doc li{color:#B4BFCC!important;font-size:1.0625rem!important;line-height:1.7!important}
.tpl-doc p{margin:0 0 1.1rem}
.tpl-doc strong{color:#fff;font-weight:600}
.tpl-ul,.tpl-ol{margin:0 0 1.4rem;padding-left:1.4rem;display:flex;flex-direction:column;gap:.5rem}
.tpl-ul li::marker{color:#22D3EE}
.tpl-article{margin-top:0;padding-top:4.5rem;padding-bottom:3rem;background-image:none}
.tpl-article .blog-single-title{margin-bottom:1.4rem}
.tpl-article-lead{max-width:46rem}
.tpl-article-lead p{color:#B4BFCC;font-size:1.0625rem;line-height:1.65}
.tpl-read{margin-top:1.2rem;color:#8A97A8;font-size:.95rem}
.tpl-badge-link{text-decoration:none;color:#fff}
.tpl-article .blog-single-wrapper{margin-top:2.8rem}
.tpl-article .blog-single-image{display:block;width:100%;max-width:62.5rem;margin-left:auto;margin-right:auto;aspect-ratio:21/9;object-fit:cover;border-radius:16px}
.tpl-article .blog-single-wrap{width:100%;margin-top:3rem}
.tpl-doc-faq{display:flex;flex-direction:column;gap:.8rem;margin-top:1.2rem}
.tpl-doc-faq .faq-title{margin:0;font-size:1.1rem}
@media (max-width:767px){.tpl-article .blog-single-image{aspect-ratio:4/3}}
.faq-tab-top{cursor:pointer}
.faq-title{margin:0;font-size:1.15rem;line-height:1.4;color:#fff;font-weight:500}
.tpl-faq .faq-tab-wrapper{max-width:56rem;margin:0 auto}
.tpl-dark-table{width:100%;border-collapse:collapse;color:#d7d7d7}
.tpl-table-wrap{overflow:auto;margin:1.5rem 0;border:1px solid #ffffff26;border-radius:1rem}
.tpl-dark-table th,.tpl-dark-table td{padding:.85rem 1rem;text-align:left;vertical-align:top;border-bottom:1px solid #ffffff1a;line-height:1.45}
.tpl-dark-table th{background:#ffffff12;color:#fff;font-weight:600}
.tpl-blog-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:2rem}
.tpl-blog-card{display:flex;flex-direction:column;gap:1rem}
.tpl-blog-card .blog-main-image{width:100%;border-radius:1rem}
.blog-main-title{color:#fff;font-size:1.25rem;line-height:1.35}
.cta-title{max-width:52rem}
.tpl-footer-top{display:grid;grid-template-columns:minmax(220px,1fr) 3fr;gap:3rem}
.tpl-footer-cols{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:2rem}
.footer-col-wrapper{display:flex;flex-direction:column;gap:.55rem}
.footer-item{color:var(--_color---light-grey);font-size:.9rem;line-height:1.35}
.footer-item:hover{color:#fff}
@media (max-width:1199px){
  .nav-menu-button{display:flex;margin-left:.8rem}
  .tpl-navbar .navbar-content-wrapper{flex-wrap:nowrap;position:relative}
  .tpl-menu{display:none;position:absolute;top:calc(100% + .6rem);left:0;right:0;z-index:300;max-height:calc(100vh - 7rem);overflow:auto;background:#1A2330;border:1px solid #ffffff26;border-radius:1rem;padding:1rem}
  .tpl-navbar.is-open .tpl-menu{display:block}
  .navbar-item-wrap{flex-direction:column;align-items:stretch;gap:0}
  .nav-drop{flex-wrap:wrap;justify-content:space-between;padding:.6rem 0;border-bottom:1px solid #ffffff14}
  .nav-drop-panel{position:static;width:100%;box-shadow:none;border:0;background:transparent;max-height:none}
  .nav-drop:hover .nav-drop-panel{display:none}
  .nav-drop.is-open .nav-drop-panel{display:flex}
  .navbar-button-wrapper{margin-left:auto}
}
@media (max-width:767px){
  .tpl-footer-top{grid-template-columns:1fr}
  .solutions-card-wrapper{grid-template-columns:1fr!important;padding:2rem 1.4rem!important}
  .tpl-list-grid{padding:1.4rem}
}
@media (max-width:479px){
  .navbar-button-wrapper .primary-button-wrapper{padding:.55rem .9rem}
  .tpl-brand-text{font-size:.9rem}
}
`,
  };
};
