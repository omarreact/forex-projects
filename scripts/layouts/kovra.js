/**
 * greylabelbroker.com on the Kovra template: light paper/white bands, eyebrow + display headings,
 * aurora panels with dot grids, detail cards with the template icons, feature rows,
 * sticky FAQ split, aurora CTA panel and dark footer with wordmark.
 */
const { around, cols, pointsOf, esc, deco, parseBlocks, renderBlocks, plainTable, wordCount } = require("./shared");
const fs = require("fs");
const path = require("path");
const megaFor = require("./kovra-mega");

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
  const mega = megaFor(brand);
  const postKit = require("./kovra-post")(brand, mega);
  const tagSlot = (html, name) => html.replace('<section class="section', `<section data-slot="${name}" class="section`);
  // Inner-page banner buttons, styled like the home banner (icon, label, arrow).
  const pageButtons = (ctx) => {
    const contact = ctx.pages.find((x) => x.href === "/contact/");
    const links = [ctx.quote && [ctx.quote, "legal", ""], contact && ctx.page.href !== "/contact/" && [contact, "support", " is-ghost"]].filter(Boolean).filter(([l]) => l.href !== ctx.page.href);
    if (!links.length) return "";
    const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    return deco(`<div class="ph-btns">${links.map(([l, ic, cls]) => `<a href="${l.href}" class="ph-btn${cls}"><i class="ph-btn-ic">${mega.icon(ic)}</i><span>${esc(l.navLabel)}</span><i class="ph-btn-go">${arrow}</i></a>`).join("")}</div>`);
  };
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

  const num = (n) => String(n + 1).padStart(2, "0");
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

  const text = (sec) => blocks(parseBlocks(sec.blocks.join("\n")));
  const topic = (sec) => `${sec.title || ""} ${sec.blocks.join(" ")} ${sec.items.map((i) => i.title).join(" ")}`.slice(0, 220);
  // Slots hold either several short sections or the ### items of one section.
  const parts = (secs) => (secs.length > 1 ? secs.map((s) => ({ title: s.title, html: text(s), tag: "h2", topic: topic(s) })) : secs[0].items.map((i) => ({ title: i.title, html: itemBody(i), tag: "h3", topic: `${i.title} ${i.body}`.slice(0, 220) })));
  const under = (sec) => sec.items.map((i) => `<h3 class="heading-h4 tpl-h3">${esc(i.title)}</h3>${itemBody(i)}`).join("");
  const photo = (n, t, cls) => (brand ? brand.visual(n, t, cls) : "");

  // One function per template section. `n` is the section's place on the page.
  const SLOTS = {
    split: ([a], n) => open(tone(n)) + `<div class="split-sticky tpl-story"><div class="story-head">${eyebrow(num(n))}<h2 class="heading-h2">${esc(a.title)}</h2></div><div class="story-body">${text(a)}${under(a)}</div></div>` + close,

    rows(secs, n) {
      const single = secs.length === 1 && secs[0].items.length < 2;
      const list = single ? [{ title: secs[0].title, html: text(secs[0]), tag: "h2", topic: topic(secs[0]) }, ...parts(secs)] : parts(secs);
      const top = secs.length === 1 && !single ? head(secs[0], parseBlocks(secs[0].blocks.join("\n")), n) : "";
      return open(tone(n)) + `<div class="section-stack">${top}<div class="feature-rows tpl-rows">${list
        .map((it, k) => {
          const copy = `<div class="feature-copy tpl-copy-col">${top || k ? "" : eyebrow(num(n))}<${it.tag} class="heading-h3 tpl-h3">${esc(it.title)}</${it.tag}><div class="tpl-copy">${it.html}</div></div>`;
          const pic = `<div class="feature-visual">${photo(n + k, it.topic)}</div>`;
          return `<div class="feature-row">${(n + k) % 2 ? pic + copy : copy + pic}</div>`;
        })
        .join("")}</div></div>` + close;
    },

    grid(secs, n) {
      const top = secs.length === 1 ? head(secs[0], parseBlocks(secs[0].blocks.join("\n")), n) : "";
      const list = parts(secs);
      return open(tone(n)) + `<div class="section-stack">${top}<div class="tpl-grid ${cols(list.length)}">${list
        .map((it, k) => `<div class="detail-card"><div class="feature-icon">${img(IMG.icons[(n * 3 + k) % IMG.icons.length], "icon-22", 22)}</div><${it.tag} class="heading-h5">${esc(it.title)}</${it.tag}><div class="text-medium is-soft tpl-copy">${it.html}</div></div>`)
        .join("")}</div></div>` + close;
    },

    band(secs, n) {
      if (secs.length === 1 && !secs[0].items.length)
        return open("is-dark") + `<div class="split-sticky tpl-story"><div class="story-head">${eyebrow(num(n), true)}<h2 class="heading-h2 is-white">${esc(secs[0].title)}</h2></div><div class="story-body tpl-on-dark">${text(secs[0])}</div></div>` + close;
      const top = secs.length === 1 ? `<div class="head-split"><div class="head-left">${eyebrow(num(n), true)}<h2 class="heading-h2 is-white is-w-medium">${esc(secs[0].title)}</h2></div><div class="tpl-on-dark tpl-band-text">${text(secs[0])}</div></div>` : "";
      const list = parts(secs);
      return open("is-dark") + `<div class="section-stack is-left">${top}<div class="tpl-band-grid ${cols(list.length)}">${list
        .map((it, k) => `<div class="value-card">${deco(`<div class="value-num">${num(k)}</div>`)}<${it.tag} class="heading-h4 is-white">${esc(it.title)}</${it.tag}><div class="tpl-on-dark tpl-copy">${it.html}</div></div>`)
        .join("")}</div></div>` + close;
    },

    // "How it works": heading and steps stay beside a stack of photo panels.
    sticky([a], n) {
      const step = (title, html, k) => `<div class="step-item">${deco(`<div class="step-number is-step-on">${num(k)}</div>`)}<div class="step-body">${title ? `<h3 class="step-title is-title-on">${esc(title)}</h3>` : ""}<div class="text-medium tpl-copy">${html}</div></div></div>`;
      const { lead, points, tail } = pointsOf(a);
      const count = points.length > 3 || a.items.length > 2 ? 2 : 1;
      return open(tone(n)) + `<div class="split-sticky"><div class="sticky-column">${eyebrow(num(n))}<h2 class="heading-h2">${esc(a.title)}</h2>${lead.length ? `<div class="tpl-copy">${blocks(lead)}</div>` : ""}<div class="step-list">${points.map((x, k) => step(x.title, x.html || blocks(parseBlocks(x.md)), k)).join("")}</div>${tail.length ? `<div class="tpl-copy">${blocks(tail)}</div>` : ""}</div>` +
        `<div class="panel-stack">${Array.from({ length: count }, (_, k) => `<div class="tpl-panel-photo">${photo(n + k, topic(a), "tpl-fill")}</div>`).join("")}</div></div>` + close;
    },

    photo: ([a], n) => open(tone(n)) + `<div class="case-card tpl-case">${photo(n, topic(a), "case-image")}<div class="case-overlay"></div><div class="case-content"><h2 class="heading-h2 is-white">${esc(a.title)}</h2><div class="tpl-on-dark tpl-copy">${text(a)}${under(a)}</div></div></div>` + close,

    duo(secs, n) {
      const card = (it, soft) => `<div class="cap-card${soft ? " is-soft-card" : ""}"><${it.tag} class="heading-h3">${esc(it.title)}</${it.tag}><div class="tpl-copy">${it.html}</div></div>`;
      if (secs.length === 1 && secs[0].items.length === 1) {
        const a = secs[0];
        return open(tone(n)) + `<div class="tpl-duo">${card({ title: a.title, html: text(a), tag: "h2" })}${card(parts(secs)[0], true)}</div>` + close;
      }
      const top = secs.length === 1 ? head(secs[0], parseBlocks(secs[0].blocks.join("\n")), n) : "";
      return open(tone(n)) + `<div class="section-stack">${top}<div class="tpl-duo">${parts(secs).map((it, k) => card(it, k === 1)).join("")}</div></div>` + close;
    },
  };

  return {
    // Each section carries its layout name, so the site layer can vary the design per page.
    slot: (ctx, name, secs, n) => tagSlot(SLOTS[name](secs, n), name),

    header(ctx) {
      return mega.header(ctx, img(IMG.mark, "logo-mark", 34));
    },

    // Single blog post (design template for the WordPress theme).
    post: (ctx) => postKit.post(ctx),

    hero(ctx, h1, lead) {
      if (ctx.isHome) {
        return `<section class="section-hero tpl-home-hero"><div class="hero-content">${eyebrow(ctx.domain)}<h1 class="heading-h1 tpl-home-h1">${esc(h1)}</h1>` +
          (lead ? `<p class="hero-text tpl-hero-lead">${lead}</p>` : "") +
          deco(`<div class="hero-buttons">${ctx.heroLinks.map((l, n) => button(l.href, l.label, n === 0 ? "" : "tpl-btn-light")).join("")}</div>`) +
          `</div>` + (brand ? deco(brand.heroArt()) : `<div class="aurora-panel tpl-aurora"><div class="dot-grid"></div>${bars()}${bars()}${bars()}</div>`) + `</section>`;
      }
      const crumb = deco(`<div class="breadcrumb"><div class="eyebrow-dot"></div><div class="mono-label is-tracked"><a href="/" class="breadcrumb-link">${esc(ctx.domain)}</a> / ${esc(ctx.parentLabel)}</div></div>`);
      return `<section class="page-header tpl-page-header"><div class="container"><div class="page-header-content">${crumb}<h1 class="heading-h1 is-page${h1.length > 80 ? " is-xlong" : h1.length > 56 ? " is-long" : ""}">${esc(h1)}</h1>` +
        (lead ? `<p class="text-large is-header tpl-hero-lead">${lead}</p>` : "") + (h1.includes(": ") ? "" : deco(`<p class="tpl-h1-note">${esc(mega.noteFor(ctx))}</p>`)) + `</div></div></section>`;
    },

    introRest(ctx, list) {
      return tagSlot(open("is-white tpl-intro") + `<div class="feature-row"><div class="feature-copy tpl-copy-col tpl-intro-text">${blocks(list)}</div>${visual(0, list.map((b) => b.html || "").join(" "))}</div>` + close, "intro");
    },

    section(ctx, sec, c, n) {
      return tagSlot(this.sectionHtml(ctx, sec, c, n), "auto-" + c.kind);
    },

    sectionHtml(ctx, sec, c, n) {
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
      // Interactive banner: cursor spotlight, floating chips, magnetic buttons and a service strip.
      const chips = [["Launch in days", "launch"], ["Every fee listed", "payments"], ["MT4 and MT5", "platform"], ["Your brand on every screen", "brand"]];
      const hubs = ctx.navGroups.filter((g) => !g.hubless).map((g) => ({ href: g.hub.href, label: g.label, icon: mega.icon(["partner", "code", "launch", "servers", "legal", "liquidity", "crm"][ctx.navGroups.indexOf(g) % 7]) }));
      const strip = (hidden) => hubs.map((h) => `<a href="${h.href}" class="cta-pill"${hidden ? ' tabindex="-1"' : ""}><i>${h.icon}</i>${esc(h.label)}</a>`).join("");
      return `<section class="section is-white tpl-cta"><div class="container"><div class="cta-panel cta-x" data-cta><div class="dot-grid is-light"></div><i class="cta-spot" aria-hidden="true"></i>` +
        deco(`<div class="cta-chips" aria-hidden="true">${chips.map(([t, ic], k) => `<span class="cta-chip cta-c${k + 1}"><i>${mega.icon(ic)}</i>${t}</span>`).join("")}<img class="cta-logo" src="/brand/logo-icon-128.png" width="128" height="128" alt=""></div>`) +
        `<div class="cta-content">` +
        `<h2 class="heading-h1 is-white is-cta-width">${esc(ctx.homeH1)}</h2>` +
        `<div class="hero-buttons">${ctx.heroLinks.map((l, n) => button(l.href, l.label, n === 0 ? "tpl-btn-accent" : "tpl-btn-glass")).join("")}</div>` +
        `</div>` +
        deco(`<nav class="cta-marq" aria-label="Our services"><div class="cta-marq-in"><div class="cta-marq-set">${strip(false)}</div><div class="cta-marq-set" aria-hidden="true">${strip(true)}</div></div></nav>`) +
        `</div></div></section>`;
    },

    // The footer carries the legal links itself, so the shared legal bar is not added below it.
    ownsLegal: true,

    footer(ctx) {
      return mega.footer(ctx, img(IMG.markLight, "logo-mark", 34));
    },

    // Own scroll animations and menu script instead of the template's Webflow runtime.
    ownMotion: true,
    decorate: (main, ctx) => mega.decorate(main, ctx),
    siteJs: fs.readFileSync(path.join(__dirname, "..", "brand", "glb-site.js"), "utf8").replace("__MOTION__", JSON.stringify(mega.MOTION)),

    css:
      IMG.aurora.map((a, k) => `.tpl-aurora-${k}{background-image:url("../images/${a}")}`).join("\n") +
      `
.tpl-story .story-head{width:min(33rem,42%)}
.tpl-story .story-body .tpl-p{margin:0}
.story-body .tpl-h3{margin:.75rem 0 -.5rem}
.tpl-case .tpl-h3{color:#fff;margin:1rem 0 .4rem}
.tpl-on-dark,.tpl-on-dark .tpl-p,.tpl-on-dark .check-item,.tpl-on-dark strong{color:rgba(255,255,255,.78)!important}
.tpl-band-text{max-width:26rem}
.tpl-band-grid{width:100%}
.value-card .tpl-p{font-size:1rem;line-height:1.55;margin:.6rem 0 0}
.tpl-panel-photo{border-radius:24px;overflow:hidden;aspect-ratio:4/3}
.tpl-fill{width:100%;height:100%;object-fit:cover;display:block}
.sticky-column .step-list{padding-top:.25rem}
.step-list .step-number{color:#127C4D}
.step-body .tpl-p{font-size:1rem;margin:0}
.sticky-column .tpl-p{margin:0}
@media (min-width:768px) and (max-width:1279px){.feature-row{column-gap:2.5rem}.feature-row>.feature-copy,.feature-row>.feature-visual{flex:1 1 0;width:auto;min-width:0;max-width:none}.sticky-column{width:42%}.split-sticky{column-gap:2.5rem}}
.tpl-case .case-image{height:100%!important;aspect-ratio:auto!important}
@media (max-width:991px){.tpl-rows .feature-visual{order:2}}
@media (max-width:767px){.tpl-case{min-height:22rem}}
.tpl-case .case-content{max-width:38rem;row-gap:1rem}
.tpl-case .tpl-on-dark .tpl-p{color:rgba(255,255,255,.9)!important;margin:0}
.tpl-duo{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;width:100%}
.tpl-duo .cap-card{border:1px solid var(--_colors---line);padding:2.5rem}
.tpl-duo .is-soft-card{background:var(--_colors---paper-100);border-color:transparent}
.is-paper .tpl-duo .is-soft-card{background:var(--_colors---night-950)}
.is-paper .tpl-duo .is-soft-card,.is-paper .tpl-duo .is-soft-card .heading-h3,.is-paper .tpl-duo .is-soft-card .tpl-p,.is-paper .tpl-duo .is-soft-card .check-item{color:#fff}
.tpl-duo .heading-h3{margin:0}
.tpl-duo .tpl-p{font-size:1.0625rem}
.tpl-intro-text .tpl-p{font-size:1.25rem;line-height:1.55;color:var(--_colors---ink-900)}
@media (max-width:991px){.tpl-story,.split-sticky{flex-direction:column}.tpl-story .story-head,.sticky-column{width:100%;position:static}.tpl-duo{grid-template-columns:1fr}.panel-stack{width:100%}}
@media (max-width:767px){.tpl-duo .cap-card{padding:1.5rem}.head-split{flex-direction:column;align-items:flex-start}}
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
.tpl-btn-accent{background-color:var(--_colors---mint-400,#5FD35A);color:var(--_colors---ink-900)}
.tpl-btn-glass{background-color:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.3)}
.tpl-home-hero .hero-content{text-align:center;align-items:center}
.tpl-home-h1{max-width:60rem}
.tpl-hero-lead{max-width:46rem}
.tpl-aurora{display:flex!important;justify-content:center;align-items:flex-end;gap:1.5rem;background-image:radial-gradient(55% 65% at 15% 20%,rgba(98,209,61,.42),transparent 62%),radial-gradient(70% 70% at 60% 105%,rgba(166,232,60,.45),transparent 60%);background-size:cover;background-position:center;padding-bottom:0;overflow:hidden}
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
.ft.footer{background:#0A2018;color:#fff;padding:clamp(2.5rem,5vw,4.5rem) 0 0;overflow:hidden}
.ft-in{width:min(var(--wide),100% - 2*var(--gut));margin:0 auto}
.ft-top{display:flex;flex-wrap:wrap;gap:1.25rem 2rem;align-items:center;justify-content:space-between;padding-bottom:clamp(1.75rem,3vw,2.5rem);border-bottom:1px solid #254C3D}
.ft-top .nav-logo{min-height:44px;display:inline-flex;align-items:center;gap:.6rem;margin:0}
.ft-top .tpl-logo-text{font-size:1.35rem;color:#fff}
.ft-act{display:flex;flex-wrap:wrap;gap:.7rem}
.ft-btn{display:inline-flex;align-items:center;min-height:2.9rem;padding:0 1.35rem;border-radius:.6rem;background:#8CE232;color:#0A2018;font-weight:600;text-decoration:none}
.ft-btn.is-ghost{background:none;color:#fff;box-shadow:inset 0 0 0 1px #4A6E5D}
.ft-btn:hover{background:#fff;color:#0A2018}
.ft-cols{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2.5rem 1.75rem;padding:clamp(2rem,4vw,3.25rem) 0}
.ft-col summary{list-style:none;font:600 1.0625rem/1.3 'Poppins',Arial,sans-serif;color:#8CE232;margin-bottom:.65rem}
.ft-col summary::-webkit-details-marker{display:none}
.ft-link{display:block;padding:.36rem 0;color:#D2E2D8;text-decoration:none;font-size:.97rem;line-height:1.35}
.ft-link:hover,.ft-legal:hover{color:#fff;text-decoration:underline;text-underline-offset:.2em}
.ft a[aria-current=page]{color:#fff;font-weight:600}
.ft a:focus-visible,.ft summary:focus-visible{outline:2px solid #8CE232;outline-offset:3px;border-radius:.3rem}
.ft-end{display:flex;flex-wrap:wrap;gap:.5rem 2rem;justify-content:space-between;align-items:center;padding:1.1rem 0;border-top:1px solid #254C3D;color:#A8BDB1;font-size:.95rem}
.ft-end nav{display:flex;flex-wrap:wrap;gap:0 1.6rem}
.ft-legal{display:inline-flex;align-items:center;min-height:2.4rem;color:#D2E2D8;text-decoration:none}
.breadcrumb-link{display:inline-block;padding:.5rem 0;margin:-.5rem 0}
@media (max-width:1099px){.tpl-checks .check-item>div>a:only-child{display:inline-block;padding:.35rem 0;margin:-.2rem 0}}
.ft-word{display:block;width:min(var(--wide),100% - 2*var(--gut));margin:clamp(.75rem,2vw,1.75rem) auto clamp(.75rem,1.5vw,1.5rem);height:auto}
.ft-word text{font:600 122px 'Poppins',Arial,sans-serif}
@media (min-width:768px){.ft-col summary{pointer-events:none}}
@media (max-width:1199px){.ft-cols{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (min-width:768px) and (max-width:1099px){.ft-link{padding:.5rem 0}}
@media (max-width:899px){.ft-cols{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:767px){
.ft-cols{grid-template-columns:minmax(0,1fr);gap:0;padding:0}
.ft-col{border-bottom:1px solid #254C3D}
.ft-col summary{margin:0;min-height:3.4rem;display:flex;align-items:center;justify-content:space-between;color:#fff;cursor:pointer}
.ft-col summary:after{content:"";width:.6rem;height:.6rem;border-right:2px solid #8CE232;border-bottom:2px solid #8CE232;transform:translateY(-.15rem) rotate(45deg);transition:transform .2s;margin-right:.3rem;flex:none}
.ft-col[open] summary:after{transform:translateY(.15rem) rotate(225deg)}
.ft-col[open] summary{color:#8CE232}
.ft-col>div{padding-bottom:.8rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(15rem,100%),1fr));column-gap:1.5rem}
.ft-link{padding:0;min-height:2.75rem;display:flex;align-items:center;font-size:1rem}
.ft-end{border-top:0;padding-top:1.4rem;flex-direction:column-reverse;align-items:flex-start}
.ft-legal{min-height:2.75rem}}
@media (max-width:479px){.ft-act{width:100%}.ft-btn{flex:1;justify-content:center}}
/* large monitors: everything grows a little instead of floating in the middle */
@media (min-width:1800px){html{font-size:17.5px}}
@media (min-width:2300px){html{font-size:21px}}
:root{--_size---container:82.5rem;--gut:20px;--wide:82.5rem}
@media (min-width:768px){:root{--gut:40px}}
@media (min-width:992px){:root{--gut:60px}}
.tpl-navbar{max-width:calc(var(--wide) + 2*var(--gut));padding-left:var(--gut)!important;padding-right:var(--gut)!important}
.tpl-navbar .nav-logo,.ft-top .nav-logo{min-height:44px;display:inline-flex;align-items:center}
@media (min-width:768px) and (max-width:1099px){.ft-col summary{min-height:2.2rem;display:flex;align-items:center;margin-bottom:.25rem}}
.tpl-wordmark{white-space:nowrap;overflow:hidden;font-size:min(10.4vw,15rem);padding-bottom:.14em}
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
`+ mega.css,
  };
};
