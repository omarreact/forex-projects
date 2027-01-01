/**
 * The Section block. It keeps the HTML of one section of the design and lets the client change it in place:
 *
 *   1 Addresses      theme files and links work inside the editor
 *   2 HTML           read, find a part, change it, write it back
 *   3 Drawing        HTML -> what you see, with every text ready to type in
 *   4 Actions        copy, move, remove, add, slides
 *   5 Controls       toolbar and sidebar for the selected part
 *   6 Block          registration and the library of ready sections
 */
(function (wp) {
  const { createElement: el, Fragment, useState, useMemo, useEffect, useRef, RawHTML } = wp.element;
  const { registerBlockType } = wp.blocks;
  const { RichText, useBlockProps, BlockControls, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
  const LinkControl = wp.blockEditor.LinkControl || wp.blockEditor.__experimentalLinkControl;
  const { ToolbarGroup, ToolbarButton, ToolbarDropdownMenu, Dropdown, Popover, PanelBody, Button, TextControl, TextareaControl, SelectControl, ToggleControl, ColorPalette } = wp.components;
  const FXB = window.FXB;
  const SVG = "http://www.w3.org/2000/svg";

  /* ---------- 1 Addresses ---------- */
  const show = (url) => (/^\/assets\/(photos|video)\//.test(url) ? FXB.media + url : /^\/assets\//.test(url) ? FXB.theme + url : /^\/(?!\/)/.test(url) ? FXB.base + url : url);
  const showSet = (set) => set.split(/,\s+/).map(show).join(", ");
  const store = (url) => { // the address without the domain, so the site can move
    for (const start of [FXB.theme, FXB.home]) if (url.startsWith(start + "/")) return url.slice(start.length);
    return url;
  };

  /* ---------- 2 HTML ---------- */
  const read = (html) => new DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body.firstElementChild;
  const at = (root, path) => (path === "" ? root : path.split(".").reduce((node, i) => node && node.childNodes[+i], root));
  const pathOf = (root, node) => {
    const path = [];
    for (; node && node !== root; node = node.parentNode) path.unshift([...node.parentNode.childNodes].indexOf(node));
    return path.join(".");
  };
  const isElement = (node) => node && node.nodeType === 1;
  const hasText = (node) => /\S/.test(node.textContent);
  const INLINE = ["STRONG", "B", "EM", "I", "SPAN", "A", "SUP", "SUB", "SMALL", "MARK", "CODE", "U", "S", "KBD", "Q", "TIME", "ABBR"];
  const TEXT = ["P", "H1", "H2", "H3", "H4", "H5", "H6", "LI", "TD", "TH", "FIGCAPTION", "B", "STRONG", "EM", "SPAN", "A", "BUTTON", "LABEL"];

  const isBtn = (node) => isElement(node) && (node.classList.contains("btn"));

  /** Text with simple marks inside: can be typed in as one piece. */
  const isInline = (node) => {
    if (node.nodeType === 3) return true;
    if (!isElement(node)) return false;
    if (node.tagName === "BR") return true;
    return INLINE.includes(node.tagName) && hasText(node) && !isBtn(node) && [...node.childNodes].every(isInline);
  };
  const ownText = (node) => [...node.childNodes].some((child) => child.nodeType === 3 && /\S/.test(child.data));
  const isLeaf = (node) => hasText(node) && [...node.childNodes].every(isInline)
    && (ownText(node) || (TEXT.includes(node.tagName) && [...node.querySelectorAll("*")].every((child) => !child.className && child.tagName !== "A")));
  const isIcon = (node) => isElement(node) && node.tagName.toLowerCase() === "svg" && node.classList.contains("icon");

  /* ---------- 3 Drawing ---------- */
  const NAMES = { class: "className", for: "htmlFor", tabindex: "tabIndex", colspan: "colSpan", rowspan: "rowSpan", srcset: "srcSet", readonly: "readOnly", maxlength: "maxLength", autocomplete: "autoComplete", novalidate: "noValidate", viewbox: "viewBox" };
  const YES = ["hidden", "disabled", "required", "readonly", "novalidate", "open"];
  const styleOf = (text) => {
    const style = {};
    text.split(";").forEach((line) => {
      const i = line.indexOf(":");
      if (i < 1) return;
      const name = line.slice(0, i).trim();
      style[name.startsWith("--") ? name : name.replace(/-(\w)/g, (_, c) => c.toUpperCase())] = line.slice(i + 1).trim();
    });
    return style;
  };
  const propsOf = (node) => {
    const props = {};
    for (const { name, value } of [...node.attributes]) {
      if (/^on/i.test(name) || name === "contenteditable" || name === "href" && node.tagName === "A") continue;
      if (YES.includes(name)) props[NAMES[name] || name] = true;
      else if (name === "style") props.style = styleOf(value);
      else if (name === "src") props.src = show(value);
      else if (name === "srcset") props.srcSet = showSet(value);
      else if (name === "checked") props.defaultChecked = true;
      else if (name === "value") props.defaultValue = value;
      else props[NAMES[name] || name] = value;
    }
    // React does not know !important, so the own colors and sizes are put on the part itself
    const own = [...node.style].filter((name) => node.style.getPropertyPriority(name));
    if (own.length) {
      let part = null;
      props.ref = (now) => { own.forEach((name) => (now || part)?.style[now ? "setProperty" : "removeProperty"](name, node.style.getPropertyValue(name), "important")); part = now; };
    }
    return props;
  };
  const icons = (html) => html.replace(/(href=")\/assets\/icons\.svg#/g, `$1${FXB.theme}/assets/icons.svg?v=${FXB.version}#`);
  const add = (props, name) => { props.className = props.className ? `${props.className} ${name}` : name; };
  const turn = (props, state, name = "is-on") => { props.className = (props.className || "").split(/\s+/).filter((c) => c && c !== name).concat(state ? name : []).join(" "); };

  /** Drawings as they are: the machines stand still in the editor. */
  const settled = (svg) => svg.innerHTML;
  /** The script of the site writes these texts itself: shown here as on the live page, not typed in. */
  const RUN = { hour: "Hour", ready: "ready" };
  const FIND = { start: "Tap what you need and the matching models light up.", none: "No single model lists all of these. Ask us about a custom setup." };
  const POWER = { on: "All systems online", off: "Powered off. Switch on" };
  const fixedText = (node) => {
    const d = node.dataset;
    if (d.out !== undefined) return `${node.closest("[data-run]").dataset.hour || RUN.hour} 48: ${node.closest("[data-run]").dataset.ready || RUN.ready}`;
    if (d.res !== undefined) return node.closest("[data-find]").dataset.start || FIND.start;
    if (node.tagName === "SPAN" && node.parentElement?.dataset.power !== undefined) return node.parentElement.dataset.on || POWER.on;
    if (d.next !== undefined) return node.dataset.play || "Play the order";
    return null;
  };
  /** Classes the script of the site has set once everything runs. */
  const settle = (node, props) => {
    const d = node.dataset, above = node.parentElement?.dataset || {};
    if (d.run !== undefined) turn(props, true, "is-ready");
    if (d.h !== undefined && d.d !== undefined) turn(props, true, "is-ok");
    if (above.rack !== undefined) turn(props, true, "is-live");
    if (d.power !== undefined) props["aria-pressed"] = "true";
    if (["power", "find", "next"].some((name) => d[name] !== undefined)) delete props.hidden;
  };

  /** One text. RichText only while the section is in use, so long pages stay quick. */
  function Text({ tag, value, path, props, ctx, plain }) {
    if (!ctx.live) return el(tag, { ...props, dangerouslySetInnerHTML: { __html: value } });
    return el(RichText, { ...props, tagName: tag, identifier: "t" + path.replace(/~.*/, "~"), value, withoutInteractiveFormatting: plain, onChange: (next) => ctx.write(path, next), "aria-label": "Text" });
  }

  function draw(node, path, ctx, key) {
    if (node.nodeType === 3) return node.data;
    if (!isElement(node)) return null;
    const tag = node.tagName.toLowerCase();
    if (tag === "script" || tag === "style") return null;
    const props = propsOf(node);
    props.key = key;
    if (path !== "") props["data-fp"] = path;
    if (ctx.sel === path && path !== "") add(props, "fxb-sel");

    if (node.namespaceURI === SVG) return el(tag, { ...props, dangerouslySetInnerHTML: { __html: icons(settled(node)) } });
    // The list of all pages is made by WordPress: it is shown here, not typed
    if (node.dataset.fxbSitemap !== undefined) return el("div", { ...props, inert: "", style: { display: "contents" }, dangerouslySetInnerHTML: { __html: FXB.sitemap } });
    if (node.dataset.fxbForm !== undefined) {
      const form = FXB.forms[node.dataset.fxbForm];
      return el("div", { ...props, inert: "", className: "fxb-form", dangerouslySetInnerHTML: { __html: form ? form.html : "<p>Choose a form in the sidebar.</p>" } });
    }
    if (["img", "source", "br", "hr", "input"].includes(tag)) {
      if (tag === "input") {
        Object.assign(props, { tabIndex: -1, readOnly: true });
        if (props.type === "range") props.style = { ...props.style, "--f": "100%" };
      }
      if (tag === "img") props.loading = undefined;
      return el(tag, props);
    }

    // What the script of the site does on the live page, standing still
    settle(node, props);
    const number = (name) => slides.list(node, name).indexOf(node), { slide, step } = ctx.view;
    for (const name of ["slide", "photo", "go"]) if (node.dataset[name] !== undefined) { const mine = number(name) === slide; turn(props, mine); if (name === "go") props["aria-current"] = mine ? "true" : undefined; }
    const order = node.closest("[data-order]");
    if (order && tag === "button" && node.dataset.next === undefined) { const i = [...order.querySelectorAll("button:not([data-next])")].indexOf(node); turn(props, i === step, "is-now"); turn(props, i <= step, "is-done"); props["aria-pressed"] = String(i === step); }
    if (node.dataset.note !== undefined) props.hidden = twins(node).indexOf(node) !== step;
    if (node.dataset.bar !== undefined) props.style = { ...props.style, "--fill": (step + 1) / order.querySelectorAll("[data-note]").length };

    // Buttons, labels and folding questions are plain boxes here: otherwise a space or a click would press them
    let as = tag;
    if (tag === "form") { as = "div"; delete props.action; delete props.method; }
    if (tag === "button" || tag === "label") { as = "span"; add(props, "fxb-" + tag); delete props.type; delete props.htmlFor; }
    if (tag === "summary") { as = "div"; add(props, "fxb-summary"); }
    if (tag === "details") {
      as = "div";
      const open = node.hasAttribute("open") || (ctx.sel !== null && (ctx.sel + ".").startsWith(path + "."));
      props.open = undefined;
      if (open) props["data-open"] = props.open = "";
      add(props, "fxb-details");
    }

    const fixed = fixedText(node);
    if (fixed !== null) return el(as, props, fixed);

    const inLink = ["a", "button"].includes(tag) || !!node.closest("a, button");
    if (isLeaf(node)) return el(Text, { key, tag: as, value: node.innerHTML.trim().replace(/\s+/g, " "), path, props, ctx, plain: inLink });

    const children = [];
    const list = [...node.childNodes];
    const inRow = /(^|\s)(inline-)?(flex|grid)(\s|$)/.test(node.className); // each part has its own place
    for (let i = 0; i < list.length; i++) {
      const child = list[i];
      const start = isInline(child) && !(inRow && child.nodeType !== 3) && (child.nodeType !== 3 || /\S/.test(child.data)) && child.nodeName !== "BR";
      if (ownText(node) && start) {
        // Text next to an icon: typed in as one piece of its own
        let end = i;
        while (!inRow && end + 1 < list.length && isInline(list[end + 1])) end++;
        const html = list.slice(i, end + 1).map((n) => (n.nodeType === 3 ? n.data.replace(/&/g, "&amp;").replace(/</g, "&lt;") : n.outerHTML)).join("").replace(/\s+/g, " ");
        const own = `${path}${path === "" ? "" : "."}${i}~${end}`;
        if (/^ /.test(html)) children.push(" ");
        children.push(el(Text, { key: "t" + i, tag: "span", value: html.trim(), path: own, props: { "data-fp": path }, ctx, plain: inLink }));
        if (/ $/.test(html)) children.push(" ");
        i = end;
      } else children.push(draw(child, path === "" ? String(i) : `${path}.${i}`, ctx, i));
    }
    return el(as, props, ...children);
  }

  /* ---------- 4 Actions ---------- */
  const single = ["LI", "TR", "DETAILS"];
  const twins = (node) => (node.parentElement ? [...node.parentElement.children].filter((other) => other.tagName === node.tagName && (node.tagName !== "DIV" || other.firstElementChild?.tagName === node.firstElementChild?.tagName)) : [node]);
  const free = (node) => !/(^|\s)absolute(\s|$)/.test(node.getAttribute("class") || "");
  const isItem = (node) => isElement(node) && node.namespaceURI !== SVG && free(node) && !["slide", "photo", "go", "power", "next", "play"].some((name) => node.dataset[name] !== undefined) && !["TD", "TH", "SOURCE", "SUMMARY"].includes(node.tagName) && (single.includes(node.tagName) || twins(node).length > 1);

  const label = (node) => {
    const tag = node.tagName;
    if (tag === "IMG" || tag === "PICTURE") return "Photo";
    if (isIcon(node)) return "Icon";
    if (isBtn(node)) return "Button";
    if (node.dataset.fxbForm !== undefined) return "Form";
    if (node.dataset.fxbSitemap !== undefined) return "List of pages";
    if (node.dataset.has !== undefined) return "Model";
    if (node.dataset.c !== undefined) return "Need";
    if (node.dataset.h !== undefined) return "Task";
    if (/^H\d$/.test(tag)) return "Heading";
    return { P: "Text", LI: "List item", UL: "List", OL: "List", TR: "Row", TD: "Cell", TH: "Cell", TABLE: "Table", DETAILS: "Question", SUMMARY: "Question", A: "Link", BUTTON: "Choice", SPAN: "Text", STRONG: "Text", B: "Text", svg: "Drawing" }[tag] || (node.querySelector("h2, h3, h4, svg.icon, strong") ? "Card" : "Box");
  };

  /** The parts around the selected one that make sense to act on, from inside to outside. */
  const levels = (root, path) => {
    const list = [];
    for (let node = at(root, path); node && node !== root; node = node.parentElement) {
      if (!isElement(node)) continue;
      if (!list.length || isItem(node) || isBtn(node) || ["IMG", "PICTURE", "UL", "OL", "TABLE"].includes(node.tagName) && node !== list[0] && list.length) list.push(node);
    }
    return list;
  };
  const target = (root, path) => { const list = levels(root, path); return list.find((node) => isItem(node) || isBtn(node)) || list[0]; };

  const shape = (node) => [...node.querySelectorAll("*")].map((n) => (n.getAttribute("class") || "").replace("is-on", "").trim()).join("|");
  /** Lines and steps between neighbours belong to the place, not to the item: keep them where they are. */
  const byPlace = (items, change) => {
    const same = items.length > 1 && items.every((item) => shape(item) === shape(items[0]));
    const classes = items.map((item) => item.getAttribute("class"));
    const parent = items[0].parentElement, tag = items[0];
    change();
    if (!same) return;
    [...parent.children].filter((c) => c.tagName === tag.tagName && (items.includes(c) || c.fxbNew)).forEach((item, i) => {
      const name = classes[Math.min(i, classes.length - 1)];
      if (name === null) item.removeAttribute("class");
      else item.setAttribute("class", i >= classes.length ? name.replace(/(^|\s)is-on(?=\s|$)/, "") : name);
    });
  };
  const partner = (node) => { // the button that belongs to a note of the order path, and the other way round
    const box = node.closest("[data-order]");
    if (!box) return null;
    const buttons = [...box.querySelectorAll("button:not([data-next])")], notes = [...box.querySelectorAll("[data-note]")];
    return notes.includes(node) ? buttons[notes.indexOf(node)] : buttons.includes(node) ? notes[buttons.indexOf(node)] : null;
  };
  const tidy = (root) => {
    // Numbers of steps follow their order; ids stay unique
    root.querySelectorAll("ol").forEach((list) => [...list.children].forEach((item, i) => [...item.querySelectorAll("[aria-hidden=true]")].filter((n) => /^\d+$/.test(n.textContent.trim())).slice(0, 1).forEach((n) => { n.textContent = i + 1; })));
    root.querySelectorAll("[data-order] [role=group] button > span:first-child").forEach((n, i) => { n.textContent = i + 1; });
    // Things in a row come in one after the other: they count from 0. The needs of the model finder have a number of their own
    new Set([...root.querySelectorAll("ul > [style*='--k'], ol > [style*='--k'], [data-reveal] > [style*='--k']")].map((n) => n.parentElement)).forEach((box) => [...box.children].filter((n) => /--k/.test(n.getAttribute("style") || "")).forEach((n, i) => n.style.setProperty("--k", i)));
    const needs = new Set();
    root.querySelectorAll("[data-c]").forEach((n) => { let c = +n.dataset.c; while (needs.has(c)) c++; needs.add(c); n.dataset.c = c; });
    const seen = new Set();
    root.querySelectorAll("[id]").forEach((node) => { let id = node.id, n = 2; while (seen.has(id)) id = `${node.id}-${n++}`; node.id = id; seen.add(id); });
  };
  const copyOf = (node) => {
    const copy = node.cloneNode(true);
    copy.classList.remove("is-on");
    if (!copy.getAttribute("class")) copy.removeAttribute("class");
    copy.removeAttribute("open");
    copy.querySelectorAll("[aria-expanded]").forEach((n) => n.setAttribute("aria-expanded", "false"));
    if (copy.hasAttribute("aria-pressed")) copy.setAttribute("aria-pressed", "false");
    copy.fxbNew = true;
    return copy;
  };
  const act = {
    copy: (node, alone) => { const other = !alone && partner(node); byPlace(twins(node), () => node.after(node.parentElement.childNodes.length > 1 && node.previousSibling?.nodeType === 3 ? node.previousSibling.cloneNode() : "", copyOf(node))); if (other) act.copy(other, true); return node; },
    remove: (node, alone) => { const other = !alone && partner(node); const items = twins(node); byPlace(items.length > 1 ? items : [node], () => { if (node.previousSibling?.nodeType === 3 && !/\S/.test(node.previousSibling.data)) node.previousSibling.remove(); node.remove(); }); if (other) act.remove(other, true); return null; },
    move: (node, step, alone) => {
      const other = !alone && partner(node), items = twins(node), next = items[items.indexOf(node) + step];
      if (!next) return node;
      byPlace(items, () => { const mark = document.createTextNode(""); node.replaceWith(mark); next.replaceWith(node); mark.replaceWith(next); });
      if (other) act.move(other, step, true);
      return node;
    },
  };
  const TICK = '<svg aria-hidden="true" class="icon size-[1.6rem] text-cyan"><use href="/assets/icons.svg#check"></use></svg>';
  const NEW = {
    p: ["Text", '<p class="mt-4">New text</p>'],
    h: ["Heading", '<h3 class="mt-7 mb-2 text-h3">New heading</h3>'],
    b: ["Button", '<div class="flex mt-7 flex-wrap gap-3"><a href="/get-quote/" class="btn bg-cyan text-night hover:bg-cyan-light"><svg aria-hidden="true" class="icon size-[1.4em]"><use href="/assets/icons.svg#arrow"></use></svg>New button</a></div>'],
    l: ["List with ticks", `<ul class="grid mt-5">${["First point", "Second point"].map((t, i) => `<li class="flex min-h-14 items-center gap-4 ${i ? "border-t border-card-line py-[.7rem]" : "pb-[.7rem]"} text-lg leading-[1.4]">${TICK}<span>${t}</span></li>`).join("")}</ul>`],
    i: ["Photo", '<div class="frame mt-7 rounded-xl aspect-16/9"><img src="/assets/photos/laptop-beside-monitor-1000.webp" width="1000" height="750" alt="" loading="lazy" class="photo"></div>'],
  };
  /** Where something new goes: after the selected text or the item around it. */
  const insert = (root, path, kind) => {
    let node = at(root, path);
    while (node.parentElement && node.parentElement !== root && (!["P", "H1", "H2", "H3", "H4", "UL", "OL", "IMG", "TABLE", "DIV"].includes(node.tagName) || node.parentElement.closest("p, h1, h2, h3, h4, a, button, picture"))) node = node.parentElement;
    const part = read(NEW[kind][1]);
    node.after("\n", part);
    return part;
  };

  // Slides: text, photo and tab with the same place belong together
  const slides = {
    list: (node, name) => [...node.closest("[data-slides]").querySelectorAll(`[data-${name}]`)],
    count: (root) => root.querySelectorAll("[data-go]").length,
    each: (root, k, run) => ["slide", "photo", "go"].forEach((name) => { const n = root.querySelectorAll(`[data-${name}]`)[k]; if (n) run(n); }),
    number: (root) => {
      const total = slides.count(root);
      ["slide", "photo", "go"].forEach((name) => root.querySelectorAll(`[data-${name}]`).forEach((n, i) => {
        n.classList.toggle("is-on", i === 0);
        if (name === "slide") n.setAttribute("aria-label", `${i + 1} of ${total}`);
        if (name === "photo") { const img = n.querySelector("img"); if (i) { img.setAttribute("loading", "lazy"); img.removeAttribute("fetchpriority"); } else { img.removeAttribute("loading"); img.setAttribute("fetchpriority", "high"); } }
        if (name === "go") { n.setAttribute("aria-label", `Slide ${i + 1}: ${n.textContent.trim()}`); i ? n.removeAttribute("aria-current") : n.setAttribute("aria-current", "true"); }
      }));
      const bar = root.querySelector("[data-go]").parentElement;
      bar.setAttribute("class", bar.getAttribute("class").replace(/(^|\s)grid-cols-\d/, `$1grid-cols-${Math.min(6, total)}`));
    },
    copy: (root, k) => { slides.each(root, k, (n) => { const copy = n.cloneNode(true); copy.querySelectorAll("h1").forEach((h) => { const p = document.createElement("p"); p.className = h.className + " font-heading font-medium tracking-[-.025em] text-balance"; p.innerHTML = h.innerHTML; h.replaceWith(p); }); n.after("\n", copy); }); slides.number(root); },
    remove: (root, k) => { slides.each(root, k, (n) => n.remove()); slides.number(root); },
    move: (root, k, step) => { const pairs = []; slides.each(root, k, (n) => pairs.push([n, step > 0 ? n.nextElementSibling : n.previousElementSibling])); pairs.forEach(([n, other]) => (step > 0 ? other.after(n) : other.before(n))); slides.number(root); },
  };

  /* Changing classes of the design */
  const swap = (node, pattern, name) => {
    const list = (node.getAttribute("class") || "").split(/\s+/).filter((c) => c && !pattern.test(c));
    if (name) list.push(...name.split(" "));
    list.length ? node.setAttribute("class", list.join(" ")) : node.removeAttribute("class");
  };
  const current = (node, options) => { const list = (node.getAttribute("class") || "").split(/\s+/); return (options.find(({ value }) => value && value.split(" ").every((c) => list.includes(c))) || { value: "" }).value; };
  const options = (list) => list.map(([value, label]) => ({ value, label }));
  const SIZE = /^text-(sm|base|md|body|lead|lg|xl|2xl|h[1-3](-\w+)?|\[[\d.]+(rem|px|em)\]|\[clamp.*\])$/;
  const SIZES = options([["", "As designed"], ["text-sm", "Small"], ["text-base", "Normal"], ["text-lg", "Normal, page text"], ["text-lead", "Large text"], ["text-xl", "Heading, small"], ["text-h3", "Heading, medium"], ["text-h2-text", "Heading, large"], ["text-h2", "Heading, section"], ["text-h2-band", "Heading, big"], ["text-h1", "Heading, page"]]);
  const TONE = /^text-(white(\/\d+)?|frost|cyan|sky|mist|pale|steel|green|soft|dim|ash|ice|cloud|electric|cyan-pale)$/;
  const TONES = options([["", "As designed"], ["text-frost", "Bright"], ["text-white", "White"], ["text-mist", "Grey"], ["text-steel", "Quiet grey"], ["text-cyan", "Cyan"], ["text-sky", "Light blue"], ["text-green", "Green"]]);
  const SIDE = /^text-(left|center|right)$/;
  const SIDES = options([["", "As designed"], ["text-left", "Left"], ["text-center", "Center"], ["text-right", "Right"]]);
  const GROUND = /^bg-(alt|panel|card|footer)$/;
  const GROUNDS = options([["", "Page background"], ["bg-alt", "A little lighter"], ["bg-panel", "Lighter"], ["bg-card", "Blue grey"], ["bg-footer", "Darker"]]);
  const SPACES = (side) => options([["", "As designed"], [`${side}-none`, "None"], [`${side}-small`, "Small"], [`${side}-large`, "Large"]]);
  const spaceOf = (node, side) => [...node.classList].find((c) => new RegExp(`^${side}-(none|small|large)$`).test(c)) || "";
  const setSpace = (node, side, value) => swap(node, new RegExp(`^${side}-(none|small|large)$`), value);
  const COLUMNS = /^grid-cols-(?:(\d)|\[repeat\((\d),(?:1fr|minmax\(0,1fr\))\)\])$/;
  const LOOK = /^(bg-(cyan|white|blue|navy)|text-(night|deep|navy|white)|hover:(bg|text)-\S+|inset-ring(-(white\/65|slate|navy-line))?)$/;
  const LOOKS = options([["bg-cyan text-night hover:bg-cyan-light", "Cyan"], ["bg-blue hover:bg-navy", "Blue"], ["bg-white text-deep hover:bg-ice-soft", "White"], ["inset-ring inset-ring-slate hover:bg-raised", "Outline"], ["inset-ring inset-ring-white/65 hover:bg-raised", "Outline, on blue"]]);

  /** A photo from the Media Library in the place of another one, with its smaller sizes. */
  async function setPhoto(img, media) {
    let sizes = [];
    try {
      const info = await wp.apiFetch({ path: `/wp/v2/media/${media.id}?context=edit` });
      const d = info.media_details || {};
      sizes = [{ url: info.source_url, w: d.width, h: d.height }, ...Object.values(d.sizes || {}).map((s) => ({ url: s.source_url, w: s.width, h: s.height }))]
        .filter((s, i, list) => s.w && Math.abs(s.w / s.h - list[0].w / list[0].h) < 0.03 && list.findIndex((o) => o.w === s.w) === i).sort((a, b) => a.w - b.w);
    } catch { /* no details: use the file as it is */ }
    if (!sizes.length) sizes = [{ url: media.url, w: media.width, h: media.height }];
    const from = (width) => sizes.find((s) => s.w >= width) || sizes.at(-1);
    const picture = img.closest("picture");
    const best = from(picture || img.getAttribute("sizes") === "100vw" ? 1600 : 1000);
    img.setAttribute("src", store(best.url));
    best.w ? (img.setAttribute("width", best.w), img.setAttribute("height", best.h)) : (img.removeAttribute("width"), img.removeAttribute("height"));
    if (picture) picture.querySelectorAll("source").forEach((source) => source.setAttribute("srcset", store(from(1000).url)));
    else if (sizes.length > 1) { img.setAttribute("srcset", sizes.map((s) => `${store(s.url)} ${s.w}w`).join(", ")); if (!img.getAttribute("sizes")) img.setAttribute("sizes", "(max-width: 900px) 92vw, 620px"); }
    else img.removeAttribute("srcset");
    if (media.alt && !img.closest("[aria-hidden=true]")) img.setAttribute("alt", media.alt);
  }

  /* ---------- 5 Controls ---------- */
  const more = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };
  const IconGrid = ({ value, onChange }) => el("div", { className: "fxb-icons" }, FXB.icons.map((name) => el("button", { key: name, type: "button", title: name, "aria-label": name, "aria-pressed": name === value, onClick: () => onChange(name) },
    el("svg", { width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }, el("use", { href: `${FXB.theme}/assets/icons.svg?v=${FXB.version}#${name}` })))));
  const iconName = (svg) => (svg.querySelector("use")?.getAttribute("href") || "").split("#")[1];
  const setIcon = (svg, name) => svg.querySelector("use").setAttribute("href", `/assets/icons.svg#${name}`);
  const Photo = ({ onSelect, children }) => el(MediaUploadCheck, null, el(MediaUpload, { allowedTypes: ["image"], mode: "browse", onSelect, render: ({ open }) => children(open) }));

  const LinkBox = ({ node, change, close, anchor }) => {
    const [url, setUrl] = useState({ url: node.getAttribute("href") || "", opensInNewTab: node.getAttribute("target") === "_blank" });
    return el(Popover, { anchor, placement: "bottom", onClose: close, focusOnMount: "firstElement", shift: true }, el("div", { className: "fxb-link" }, el(LinkControl, {
      value: url, forceIsEditingLink: !url.url, onChange: (next) => {
        setUrl(next);
        change((a) => { a.setAttribute("href", store(next.url || "#")); next.opensInNewTab ? (a.setAttribute("target", "_blank"), a.setAttribute("rel", "noopener")) : (a.removeAttribute("target"), a.removeAttribute("rel")); });
      },
    })));
  };

  /* Any color and size, beside the looks of the design. Kept in the style of the part, stronger than the design */
  const styled = (node, name, value) => { value ? node.style.setProperty(name, value, "important") : node.style.removeProperty(name); if (!node.getAttribute("style")) node.removeAttribute("style"); };
  const numberOf = (value) => (value.match(/\d+(\.\d+)?/) || [""])[0];
  const AnyColor = ({ label, value, onChange }) => el("div", { className: "fxb-any" },
    el(Dropdown, { popoverProps: { placement: "left-start" }, renderToggle: ({ onToggle, isOpen }) => el("button", { type: "button", onClick: onToggle, "aria-expanded": isOpen, "aria-label": `Choose: ${label}`, style: { background: value || "transparent" } }), renderContent: () => el(wp.components.ColorPicker, { color: value || "#ffffff", enableAlpha: true, onChange }) }),
    el("span", null, label), value && el(Button, { size: "small", variant: "link", onClick: () => onChange("") }, "As designed"));
  const AnyLook = ({ node, section, apply }) => {
    const s = node.style, set = (name, value) => apply((n) => styled(n, name, value));
    const size = (name, label, write = (v) => `${v}px`) => el(TextControl, { ...more, type: "number", min: 0, label: `${label} (px)`, placeholder: "as designed", value: numberOf(s.getPropertyValue(name)), onChange: (v) => set(name, v === "" ? "" : write(Math.max(0, +v || 0))) });
    return el(PanelBody, { title: section ? "Section: any color, space and name" : `${label(node)}: any color and size`, initialOpen: false },
      el(AnyColor, { label: "Text", value: s.color, onChange: (v) => set("color", v) }), el(AnyColor, { label: "Background", value: s.backgroundColor, onChange: (v) => apply((n) => { styled(n, "background-image", v ? "none" : ""); styled(n, "background-color", v); }) }),
      section ? el(Fragment, null, size("padding-top", "Space above"), size("padding-bottom", "Space below"),
        el(TextControl, { ...more, label: "Name for links", help: node.id ? `A link to this section: #${node.id}` : "With a name, a link such as /page/#prices jumps to this section.", value: node.id, onChange: (v) => apply((n) => { const id = v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-/, ""); id ? (n.id = id) : n.removeAttribute("id"); }) }))
        // Large text gets smaller on phones by itself
        : el(Fragment, null, size("font-size", "Text size", (v) => (v > 24 ? `min(${v}px, ${Math.round(v * 1.03 + 36) / 10}vw)` : `${v}px`)), size("border-radius", "Round corners")),
      node.hasAttribute("aria-label") && el(TextControl, { ...more, label: "Read aloud to blind visitors", value: node.getAttribute("aria-label"), onChange: (v) => apply((n) => n.setAttribute("aria-label", v)) }));
  };

  function Controls({ root, sel, setSel, update, view, setView }) {
    const [linking, setLinking] = useState(false);
    const [linkButton, setLinkButton] = useState(null);
    const node = sel !== null ? at(root, sel) : null;
    useEffect(() => setLinking(false), [sel]);
    const real = isElement(node) ? node : null;
    const item = real && target(root, sel);
    const list = real ? levels(root, sel) : [];
    const outer = item && list[list.indexOf(item) + 1];
    /** Changes one part and keeps the right part selected. */
    const change = (part, run) => { const path = pathOf(root, part); update((copy) => run(at(copy, path), copy)); };
    const run = (name, ...more) => change(item, (n, copy) => { const result = act[name](n, ...more); tidy(copy); return result; });
    const link = real && real.closest("a");
    const linkPart = link && root.contains(link) ? link : item && item.querySelectorAll("a").length === 1 ? item.querySelector("a") : null;
    const iconPart = real && (isIcon(real) ? real : item && item !== root && [...item.querySelectorAll("svg.icon")].filter((s) => !s.closest("summary")).length === 1 ? item.querySelector("svg.icon") : null);
    const photos = [...root.querySelectorAll("img")].filter((img) => !/\.svg/.test(img.getAttribute("src")));
    const photo = real && (real.tagName === "IMG" ? real : real.tagName === "PICTURE" ? real.querySelector("img") : null);
    const place = item ? twins(item) : [];
    const canItem = item && item.tagName !== "SUMMARY";
    const form = root.querySelector("[data-fxb-form]");
    const textPart = real && !photo && !isIcon(real) && real.namespaceURI !== SVG && real.tagName !== "INPUT" ? real : null;
    const slideCount = root.hasAttribute("data-slides") ? slides.count(root) : 0;
    const plan = root.querySelector("[data-run]"), task = real && real.closest("[data-h]");
    const finder = root.querySelector("[data-find]"), model = real && real.closest("[data-has]");
    const power = root.querySelector("[data-power]");
    const words = (part, start, list) => list.map(([key, title]) => el(TextControl, { ...more, key, label: title, value: part.dataset[key] ?? start[key], onChange: (v) => change(part, (n) => { n.dataset[key] = v; }) }));
    const grid = item && item.parentElement && item.parentElement !== root ? (item.parentElement.getAttribute("class") || "").split(/\s+/).filter((c) => COLUMNS.test(c)).at(-1) : null;
    const hasBanner = /isolate|banner|mb-section/.test(root.getAttribute("class") || "");

    return el(Fragment, null,
      el(BlockControls, { group: "block" },
        photo && el(ToolbarGroup, null, el(Photo, { onSelect: (media) => update(async (copy) => setPhoto(at(copy, pathOf(root, photo)), media)), children: (open) => el(ToolbarButton, { onClick: open }, "Replace photo") })),
        !photo && photos.length === 1 && el(ToolbarGroup, null, el(Photo, { onSelect: (media) => update(async (copy) => setPhoto(at(copy, pathOf(root, photos[0])), media)), children: (open) => el(ToolbarButton, { icon: "format-image", label: "Replace the photo of this section", onClick: open }) })),
        iconPart && el(ToolbarGroup, null, el(Dropdown, { popoverProps: { placement: "bottom" }, renderToggle: ({ onToggle, isOpen }) => el(ToolbarButton, { onClick: onToggle, "aria-expanded": isOpen, label: "Change the icon" }, "Icon"), renderContent: ({ onClose }) => el(IconGrid, { value: iconName(iconPart), onChange: (name) => { change(iconPart, (svg) => setIcon(svg, name)); onClose(); } }) })),
        linkPart && el(ToolbarGroup, null, el(ToolbarButton, { ref: setLinkButton, icon: "admin-links", label: "Where this link goes", isPressed: linking, onClick: () => setLinking(!linking) })),
        canItem && el(ToolbarGroup, null,
          el(ToolbarButton, { label: `Copy: ${label(item)}`, icon: "plus-alt2", disabled: !free(item), onClick: () => run("copy") }),
          place.length > 1 && el(ToolbarButton, { label: `Move back: ${label(item)}`, icon: "arrow-left-alt2", disabled: place.indexOf(item) === 0, onClick: () => { run("move", -1); setSel(pathOf(root, place[place.indexOf(item) - 1])); } }),
          place.length > 1 && el(ToolbarButton, { label: `Move on: ${label(item)}`, icon: "arrow-right-alt2", disabled: place.indexOf(item) === place.length - 1, onClick: () => { run("move", 1); setSel(pathOf(root, place[place.indexOf(item) + 1])); } }),
          el(ToolbarButton, { label: `Remove: ${label(item)}`, icon: "trash", onClick: () => { setSel(null); run("remove"); } })),
        outer && el(ToolbarGroup, null, el(ToolbarButton, { label: `Select the ${label(outer).toLowerCase()} around this`, icon: "editor-expand", onClick: () => setSel(pathOf(root, outer)) })),
        real && el(ToolbarGroup, null, el(ToolbarDropdownMenu, { icon: "insert", label: "Add something here", controls: Object.entries(NEW).map(([kind, [title]]) => ({ title, onClick: () => update((copy) => { insert(copy, sel, kind); }) })) })),
      ),
      linking && linkPart && el(LinkBox, { node: linkPart, anchor: linkButton, close: () => setLinking(false), change: (go) => change(linkPart, go) }),

      el(InspectorControls, null,
        root.querySelector("[data-fxb-sitemap]") && el(PanelBody, { title: "List of pages" }, el("p", { className: "fxb-note" }, "This list makes itself. A new page appears here when it is published and goes when it is deleted. Its category is in the sidebar of that page, under Page.")),
        form && el(PanelBody, { title: "Form" },
          el(SelectControl, { ...more, label: "Which form", value: form.dataset.fxbForm, options: Object.entries(FXB.forms).map(([value, { name }]) => ({ value, label: name })), onChange: (id) => change(form, (n) => { n.dataset.fxbForm = id; }) }),
          el(Button, { variant: "secondary", href: `${FXB.panel}#forms`, target: "_blank" }, "Change the fields")),

        !real && el(PanelBody, { title: "How to change this section" }, el("p", { className: "fxb-note" }, "Click a text and type. Click a photo, icon, button or card to see what you can do with it. The toolbar copies, moves and removes it.")),

        textPart && el(PanelBody, { title: `Selected: ${label(real)}` },
          el(SelectControl, { ...more, label: "Text size", value: current(real, SIZES), options: SIZES, onChange: (v) => change(real, (n) => swap(n, v ? SIZE : /^text-(sm|base|lead|lg|xl|h3|h2(-\w+)?|h1)$/, v)) }),
          el(SelectControl, { ...more, label: "Color", value: current(real, TONES), options: TONES, onChange: (v) => change(real, (n) => swap(n, TONE, v)) }),
          el(SelectControl, { ...more, label: "Align", value: current(real, SIDES), options: SIDES, onChange: (v) => change(real, (n) => swap(n, SIDE, v)) }),
          /^H[1-4]$/.test(real.tagName) && el(SelectControl, { ...more, label: "Heading level (for search engines; the look stays)", value: real.tagName, options: ["H1", "H2", "H3", "H4"].map((value) => ({ value, label: value })), onChange: (v) => change(real, (n) => { const next = n.ownerDocument.createElement(v); [...n.attributes].forEach((a) => next.setAttribute(a.name, a.value)); next.append(...n.childNodes); n.replaceWith(next); }) })),

        isBtn(link) && el(PanelBody, { title: "Button" }, el(SelectControl, { ...more, label: "Look", value: current(link, LOOKS), options: LOOKS, onChange: (v) => change(link, (n) => swap(n, LOOK, v)) })),

        photo && el(PanelBody, { title: "Selected: Photo" }, el(TextControl, { ...more, label: "Description for search engines and screen readers", help: "Leave empty when the photo is only decoration.", value: photo.getAttribute("alt") || "", onChange: (v) => change(photo, (n) => n.setAttribute("alt", v)) })),

        slideCount > 0 && el(PanelBody, { title: "Slides" },
          el("div", { className: "fxb-row" }, Array.from({ length: slideCount }, (_, k) => el(Button, { key: k, variant: k === view.slide ? "primary" : "secondary", onClick: () => { setSel(null); setView({ ...view, slide: k }); } }, k + 1))),
          el("p", { className: "fxb-note" }, "Choose a slide to change its text, photo and tab."),
          el("div", { className: "fxb-row" },
            el(Button, { variant: "secondary", disabled: slideCount > 5, onClick: () => { update((copy) => slides.copy(copy, view.slide)); setView({ ...view, slide: view.slide + 1 }); } }, "Copy this slide"),
            el(Button, { variant: "secondary", disabled: !view.slide, onClick: () => { update((copy) => slides.move(copy, view.slide, -1)); setView({ ...view, slide: view.slide - 1 }); } }, "Earlier"),
            el(Button, { variant: "secondary", disabled: view.slide >= slideCount - 1, onClick: () => { update((copy) => slides.move(copy, view.slide, 1)); setView({ ...view, slide: view.slide + 1 }); } }, "Later"),
            el(Button, { variant: "tertiary", isDestructive: true, disabled: slideCount < 2, onClick: () => { setSel(null); update((copy) => slides.remove(copy, view.slide)); setView({ ...view, slide: Math.max(0, view.slide - 1) }); } }, "Remove"))),

        plan && el(PanelBody, { title: "Timeline" },
          task ? [["h", "Starts at hour"], ["d", "Takes (hours)"]].map(([key, title]) => el(TextControl, { ...more, key, type: "number", min: key === "d" ? 1 : 0, max: 48, label: title, value: task.dataset[key], onChange: (v) => change(task, (n) => { n.dataset[key] = Math.max(key === "d" ? 1 : 0, Math.min(48, +v || 0)); }) })) : el("p", { className: "fxb-note" }, "Click a task to change when it starts and how long it takes."),
          words(plan, RUN, [["hour", "Word before the hour"], ["ready", "Text at the end"]])),

        finder && el(PanelBody, { title: "Model finder" },
          model ? el(Fragment, null, el("p", { className: "fxb-note" }, "This model has:"), [...finder.querySelectorAll("[data-c]")].map((need) => { const has = model.dataset.has.split(",").filter(Boolean), c = need.dataset.c; return el(ToggleControl, { __nextHasNoMarginBottom: true, key: c, label: need.textContent, checked: has.includes(c), onChange: (on) => change(model, (n) => { n.dataset.has = (on ? [...has, c] : has.filter((x) => x !== c)).join(","); }) }); })) : el("p", { className: "fxb-note" }, "Click a model to say which needs it meets."),
          words(finder, FIND, [["start", "Text before a choice"], ["none", "Text when nothing fits"]])),

        power && el(PanelBody, { title: "Power switch" }, words(power, POWER, [["on", "Text when everything is on"], ["off", "Text when it is off"]])),

        real && el(AnyLook, { node: real, apply: (run) => change(real, run) }),

        item && el(PanelBody, { title: `${label(item)}: place and devices` },
          grid && el(SelectControl, { ...more, label: "Next to each other on wide screens", value: grid.match(COLUMNS)[1] || grid.match(COLUMNS)[2], options: [1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: String(n) })), onChange: (v) => change(item.parentElement, (n) => swap(n, COLUMNS, `grid-cols-${v}`)) }),
          [["hide-d", "Hide on desktop"], ["hide-t", "Hide on tablet"], ["hide-m", "Hide on phone"]].map(([name, title]) => el(ToggleControl, { __nextHasNoMarginBottom: true, key: name, label: title, checked: item.classList.contains(name), onChange: () => change(item, (n) => n.classList.toggle(name)) }))),

        photos.length > 0 && el(PanelBody, { title: `Photos in this section (${photos.length})`, initialOpen: photos.length < 5 }, photos.map((img, i) => el("div", { key: i, className: "fxb-photo" }, el("img", { src: show(img.getAttribute("src")), alt: "" }),
          el(Photo, { onSelect: (media) => update(async (copy) => setPhoto(at(copy, pathOf(root, img)), media)), children: (open) => el(Button, { variant: "secondary", onClick: open }, "Replace") })))),

        el(PanelBody, { title: "Section: look and devices", initialOpen: !real },
          !hasBanner && el(SelectControl, { ...more, label: "Background", value: current(root, GROUNDS), options: GROUNDS, onChange: (v) => update((copy) => swap(copy, GROUND, v)) }),
          !hasBanner && el(SelectControl, { ...more, label: "Space above", value: spaceOf(root, "above"), options: SPACES("above"), onChange: (v) => update((copy) => setSpace(copy, "above", v)) }),
          !hasBanner && el(SelectControl, { ...more, label: "Space below", value: spaceOf(root, "below"), options: SPACES("below"), onChange: (v) => update((copy) => setSpace(copy, "below", v)) }),
          [["hide-d", "Hide on desktop"], ["hide-t", "Hide on tablet"], ["hide-m", "Hide on phone"]].map(([name, title]) => el(ToggleControl, { __nextHasNoMarginBottom: true, key: name, label: title, checked: root.classList.contains(name), onChange: () => update((copy) => { copy.classList.toggle(name); }) }))),
        el(AnyLook, { node: root, section: true, apply: (run) => update((copy) => { run(copy); }) })));
  }

  /* ---------- 6 Block ---------- */
  function Edit({ attributes, setAttributes, isSelected, clientId }) {
    const html = attributes.html || "";
    const root = useMemo(() => read(html), [html]);
    const [sel, setSel] = useState(null);
    const [near, setNear] = useState(false);
    const [view, setView] = useState({ slide: 0, step: 0 });
    const last = useRef(html);
    last.current = html;
    useEffect(() => { if (!isSelected) setSel(null); }, [isSelected]);

    /** Every change goes through here: copy, change, write. */
    const update = (run) => {
      const copy = read(last.current);
      const done = run(copy);
      const save = () => setAttributes({ html: copy.outerHTML });
      done instanceof Promise ? done.then(save) : save();
    };
    const write = (path, typed) => update((copy) => {
      const value = typed.replace(/\u200b/g, "").replace(/([^\s;>])(?:&nbsp;|\u00a0)(?=[^\s<&])/g, "$1 ") || "\u200b"; // an emptied text keeps its place
      const span = path.match(/^(?:(.*)\.)?(\d+)~(\d+)$/);
      if (!span) {
        const node = at(copy, path), tab = node.closest("[data-go]");
        node.innerHTML = value;
        if (tab) slides.number(copy); // the tab is read out with its words
        return;
      }
      const parent = at(copy, span[1] || ""), nodes = [...parent.childNodes].slice(+span[2], +span[3] + 1);
      const old = nodes.map((n) => n.textContent).join(""), box = document.createElement("div");
      box.innerHTML = (/^\s/.test(old) ? " " : "") + value + (/\s$/.test(old) ? " " : "");
      nodes[0].before(...box.childNodes);
      nodes.forEach((n) => n.remove());
    });

    const live = isSelected || near;
    const click = (event) => {
      if (event.target.closest("a")) event.preventDefault();
      const part = event.target.closest("[data-fp]");
      if (!part) return setSel(null);
      let path = part.getAttribute("data-fp");
      let node = at(root, path);
      const go = node.closest("[data-go]"), arrow = node.closest("[data-step]"), step = node.closest("[data-order] [role=group] button");
      if (go) setView({ ...view, slide: slides.list(go, "go").indexOf(go) });
      if (arrow) { setView({ ...view, slide: (view.slide + +arrow.dataset.step + slides.count(root)) % slides.count(root) }); return setSel(null); }
      if (step) setView({ ...view, step: [...step.parentElement.children].indexOf(step) });
      // A click on the shade over a photo means the photo
      if (!hasText(node) && node.tagName !== "IMG" && node.namespaceURI !== SVG) {
        const photo = node.querySelector("img") || (node.parentElement !== root && !hasText(node.parentElement) && node.parentElement.querySelector("img"));
        if (photo) path = pathOf(root, photo);
      }
      setSel(path);
    };

    const own = root ? propsOf(root) : {};
    delete own.id;
    if (own.style) delete own.style;
    const props = useBlockProps({ ...own, className: `${own.className || ""} fxb-section`, onClickCapture: click, onPointerEnter: () => setNear(true), onPointerLeave: () => setNear(false) });
    if (!root) return el("section", props, el("p", { className: "fxb-empty" }, "This section is empty. Remove it, or undo."));
    settle(root, props);
    const ctx = { live, sel, view, write, id: clientId };
    const children = [...root.childNodes].map((child, i) => draw(child, String(i), ctx, i));
    return el(Fragment, null, isSelected && el(Controls, { root, sel, setSel, update, view, setView }), el("section", props, ...children));
  }

  const box = (d) => el("svg", { viewBox: "0 0 24 24", width: 24, height: 24, stroke: "currentColor", strokeWidth: 1.6, style: { fill: "none" } }, el("path", { d }));
  const ICONS = {
    "fxb-top": box("M4 5h16v9H4zM7 9h7M7 11.5h4M4 18h16"), "fxb-text": box("M4 6h7v12H4zM14 8h6M14 12h6M14 16h4"), "fxb-cards": box("M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z"),
    "fxb-data": box("M5 19V11M10 19V5M15 19v-6M20 19V8"), "fxb-action": box("M4 8h16v8H4zM8 12h7M13 10l2 2-2 2"),
  };
  registerBlockType("fxb/section", {
    apiVersion: 3, title: "Section", category: "fxb-text", icon: ICONS["fxb-text"], description: "A section of the site. Click a text to type, or a photo, icon or card to change it.",
    attributes: { html: { type: "string", source: "raw" } },
    supports: { html: true, className: false, customClassName: false, renaming: true, inserter: true },
    variations: FXB.library.map((s, i) => ({ name: s.slug, title: s.title, category: s.group, icon: ICONS[s.group], isDefault: i === 0, attributes: { html: s.html, metadata: { name: s.title } }, scope: ["inserter"], example: { attributes: { html: s.html }, viewportWidth: 1280 } })),
    edit: Edit,
    save: ({ attributes }) => el(RawHTML, null, attributes.html),
  });
})(window.wp);
