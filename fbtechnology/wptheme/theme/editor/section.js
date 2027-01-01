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
  const FBT = window.FBT;
  const SVG = "http://www.w3.org/2000/svg";

  /* ---------- 1 Addresses ---------- */
  const show = (url) => (/^\/assets\/(photos|video)\//.test(url) ? FBT.media + url : /^\/assets\//.test(url) ? FBT.theme + url : /^\/(?!\/)/.test(url) ? FBT.base + url : url);
  const showSet = (set) => set.split(/,\s+/).map(show).join(", ");
  const store = (url) => { // the address without the domain, so the site can move
    for (const start of [FBT.theme, FBT.home]) if (url.startsWith(start + "/")) return url.slice(start.length);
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

  /** Text with simple marks inside: can be typed in as one piece. */
  const isInline = (node) => {
    if (node.nodeType === 3) return true;
    if (!isElement(node)) return false;
    if (node.tagName === "BR") return true;
    return INLINE.includes(node.tagName) && hasText(node) && !node.classList.contains("btn") && [...node.childNodes].every(isInline);
  };
  const ownText = (node) => [...node.childNodes].some((child) => child.nodeType === 3 && /\S/.test(child.data));
  const isLeaf = (node) => hasText(node) && [...node.childNodes].every(isInline)
    && (ownText(node) || (TEXT.includes(node.tagName) && [...node.querySelectorAll("*")].every((child) => !child.className && child.tagName !== "A")));
  const isIcon = (node) => isElement(node) && node.tagName.toLowerCase() === "svg" && node.classList.contains("icon");
  const isBtn = (node) => isElement(node) && node.classList.contains("btn");

  /* ---------- 3 Drawing ---------- */
  const NAMES = { class: "className", for: "htmlFor", tabindex: "tabIndex", colspan: "colSpan", rowspan: "rowSpan", srcset: "srcSet", readonly: "readOnly", maxlength: "maxLength", autocomplete: "autoComplete", novalidate: "noValidate", viewbox: "viewBox" };
  const YES = ["hidden", "disabled", "required", "checked", "readonly", "novalidate", "open"];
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
  const icons = (html) => html.replace(/(href=")\/assets\/icons\.svg#/g, `$1${FBT.theme}/assets/icons.svg?v=${FBT.version}#`);
  const add = (props, name) => { props.className = props.className ? `${props.className} ${name}` : name; };
  const turn = (props, state) => { props.className = (props.className || "").split(/\s+/).filter((c) => c && c !== "is-on").concat(state ? "is-on" : []).join(" "); };

  /** Drawings in the state they reach on the live page: the road is drawn, the first system is connected. */
  const settled = (svg) => {
    if (!svg.parentElement?.matches("[data-route], [data-hub]")) return svg.innerHTML;
    const copy = svg.cloneNode(true);
    const road = copy.querySelector("[data-trail]");
    if (road) road.setAttribute("d", copy.querySelector("[data-way]").getAttribute("d"));
    else copy.querySelector("path")?.classList.add("is-on");
    return copy.innerHTML;
  };
  /** The risk example writes some of its texts itself: shown here, changed in the sidebar. */
  const RISK = { limits: [[3, 6], [4, 7], [5, 8]], says: ["Normal: the rules are watching and nothing has been triggered.", "Alert sent: your team is told before the limit is reached.", "Automatic control applied: the group's limit was reached, so its rule acts at once."] };
  const riskText = (node) => {
    const box = node.closest("[data-risk]");
    if (!box) return null;
    if (node.dataset.status !== undefined) return box.querySelector("li")?.dataset.say || RISK.says[0];
    const i = [...box.querySelectorAll("li")].indexOf(node.parentElement);
    if (node.tagName !== "SPAN" || i < 1) return null;
    const n = box.querySelector("button")?.dataset[i === 1 ? "alert" : "control"] || RISK.limits[0][i - 1];
    return `From ${+n === 8 ? "an" : "a"} ${n}% move`;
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
    if (ctx.sel === path && path !== "") add(props, "fbt-sel");

    if (node.namespaceURI === SVG) return el(tag, { ...props, dangerouslySetInnerHTML: { __html: icons(settled(node)) } });
    // The list of all pages is made by WordPress: it is shown here, not typed
    if (node.dataset.fbtSitemap !== undefined) return el("div", { ...props, inert: "", style: { display: "contents" }, dangerouslySetInnerHTML: { __html: FBT.sitemap } });
    if (node.dataset.fbtForm !== undefined) {
      const form = FBT.forms[node.dataset.fbtForm];
      return el("div", { ...props, inert: "", className: "fbt-form", dangerouslySetInnerHTML: { __html: form ? form.html : "<p>Choose a form in the sidebar.</p>" } });
    }
    if (["img", "source", "br", "hr", "input"].includes(tag)) {
      if (tag === "input") Object.assign(props, { tabIndex: -1, readOnly: true });
      if (tag === "img") props.loading = undefined;
      return el(tag, props);
    }

    // What the script of the site does on the live page, standing still
    const { slide, tab } = ctx.view;
    if (node.dataset.slide !== undefined) { turn(props, +node.dataset.slide === slide); props.hidden = undefined; }
    if (node.dataset.go !== undefined) props["aria-current"] = +node.dataset.go === slide ? "true" : undefined;
    if (node.dataset.reveal !== undefined) turn(props, true);
    const tabs = node.parentNode && isElement(node.parentNode) && node.parentNode.dataset.tabs !== undefined;
    if (tabs && node.classList.contains("group") && tab !== null) turn(props, [...node.parentNode.children].filter((c) => c.classList.contains("group")).indexOf(node) === tab);
    if (node.parentNode && isElement(node.parentNode) && node.parentNode.dataset.places !== undefined && tag === "a") turn(props, [...node.parentNode.querySelectorAll("a")].indexOf(node) === +(node.parentNode.dataset.places || 0));

    // Buttons, labels and folding questions are plain boxes here: otherwise a space or a click would press them
    let as = tag;
    if (tag === "button" || tag === "label") { as = "span"; add(props, "fbt-" + tag); delete props.type; delete props.htmlFor; }
    if (tag === "summary") { as = "div"; add(props, "fbt-summary"); }
    if (tag === "details") {
      as = "div";
      const open = node.hasAttribute("open") || (ctx.sel !== null && (ctx.sel + ".").startsWith(path + "."));
      props.open = undefined;
      if (open) props["data-open"] = props.open = "";
      add(props, "fbt-details");
    }

    if (node.closest("[data-route]") && tag === "li") turn(props, true);
    if (tag === "button" && node.closest("[data-hub]")?.querySelector("button") === node) props["aria-pressed"] = "true";
    const fixed = riskText(node);
    if (fixed) return el(as, props, fixed);
    if (node.dataset.margin !== undefined) props.style = { width: "100%" };

    const inLink = ["a", "button"].includes(tag) || !!node.closest("a, button");
    if (isLeaf(node)) return el(Text, { key, tag: as, value: node.innerHTML.trim().replace(/\s+/g, " "), path, props, ctx, plain: inLink });

    const children = [];
    const list = [...node.childNodes];
    for (let i = 0; i < list.length; i++) {
      const child = list[i];
      const start = isInline(child) && (child.nodeType !== 3 || /\S/.test(child.data)) && child.nodeName !== "BR";
      if (ownText(node) && start) {
        // Text next to an icon: typed in as one piece of its own
        let end = i;
        while (end + 1 < list.length && isInline(list[end + 1])) end++;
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
  const isItem = (node) => isElement(node) && node.namespaceURI !== SVG && free(node) && node.dataset.slide === undefined && node.dataset.go === undefined && !["TD", "TH", "SOURCE", "SUMMARY"].includes(node.tagName) && (single.includes(node.tagName) || twins(node).length > 1);

  const label = (node) => {
    const tag = node.tagName;
    if (tag === "IMG" || tag === "PICTURE") return "Photo";
    if (isIcon(node)) return "Icon";
    if (isBtn(node)) return "Button";
    if (node.dataset.fbtForm !== undefined) return "Form";
    if (node.dataset.fbtSitemap !== undefined) return "List of pages";
    if (node.dataset.plan !== undefined) return "Plan";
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
    [...parent.children].filter((c) => c.tagName === tag.tagName && (items.includes(c) || c.fbtNew)).forEach((item, i) => {
      const name = classes[Math.min(i, classes.length - 1)];
      if (name === null) item.removeAttribute("class");
      else item.setAttribute("class", i >= classes.length ? name.replace(/(^|\s)is-on(?=\s|$)/, "") : name);
    });
  };
  const partner = (node) => { // the button that belongs to a plan, and the other way round
    const box = node.closest("[data-plans]");
    if (!box) return null;
    const buttons = [...box.querySelectorAll("[role=group] button")], plans = [...box.querySelectorAll("[data-plan]")];
    return plans.includes(node) ? buttons[plans.indexOf(node)] : buttons.includes(node) ? plans[buttons.indexOf(node)] : null;
  };
  const tidy = (root) => {
    // Numbers of steps follow their order; ids stay unique
    root.querySelectorAll("ol").forEach((list) => [...list.children].forEach((item, i) => [...item.querySelectorAll("[aria-hidden=true]")].filter((n) => /^\d+$/.test(n.textContent.trim())).slice(0, 1).forEach((n) => { n.textContent = i + 1; })));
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
    copy.fbtNew = true;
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
  const NEW = {
    p: ["Text", "<p>New text</p>"],
    h: ["Heading", '<h3 class="text-h3">New heading</h3>'],
    b: ["Button", '<div class="flex flex-wrap gap-3 mt-8"><a href="/get-quote/" class="btn">New button</a></div>'],
    l: ["List with ticks", `<ul class="my-5">${["First point", "Second point"].map((t) => `<li class="flex gap-3.5 py-3 leading-normal font-medium"><svg class="icon mt-[.05em] stroke-[2.4] text-emerald" aria-hidden="true"><use href="/assets/icons.svg#tick"></use></svg><span>${t}</span></li>`).join("")}</ul>`],
    i: ["Photo", '<img src="/assets/photos/team-working-together-laptops-1000.webp" width="1000" height="750" alt="" loading="lazy" class="aspect-16/10 w-full rounded-xl object-cover">'],
  };
  /** Where something new goes: after the selected text or the item around it. */
  const insert = (root, path, kind) => {
    let node = at(root, path);
    while (node.parentElement && node.parentElement !== root && (!["P", "H1", "H2", "H3", "H4", "UL", "OL", "IMG", "TABLE", "DIV"].includes(node.tagName) || node.parentElement.closest("p, h1, h2, h3, h4, a, button, picture"))) node = node.parentElement;
    const part = read(NEW[kind][1]);
    node.after("\n", part);
    return part;
  };

  // Slides: photo, text, drawing and tab with the same number belong together
  const slides = {
    count: (root) => root.querySelectorAll("[data-go]").length,
    number: (root) => {
      ["slide", "go"].forEach((name) => {
        const rows = new Map();
        root.querySelectorAll(`[data-${name}]`).forEach((n) => { if (!rows.has(n.parentElement)) rows.set(n.parentElement, []); rows.get(n.parentElement).push(n); });
        rows.forEach((list) => list.forEach((n, i) => {
          n.dataset[name] = i;
          if (name === "slide") { n.classList.toggle("is-on", i === 0); if (n.tagName === "PICTURE") { n.toggleAttribute("hidden", i > 0); const img = n.querySelector("img"); if (i) { img.setAttribute("loading", "lazy"); img.removeAttribute("fetchpriority"); } else { img.removeAttribute("loading"); img.setAttribute("fetchpriority", "high"); } } }
          else i ? n.removeAttribute("aria-current") : n.setAttribute("aria-current", "true");
        }));
      });
      const bar = root.querySelector("[data-go]").parentElement;
      bar.setAttribute("class", bar.getAttribute("class").replace(/(^|\s)grid-cols-\d/, `$1grid-cols-${Math.min(8, slides.count(root))}`));
    },
    each: (root, k, run) => root.querySelectorAll(`[data-slide="${k}"], [data-go="${k}"]`).forEach(run),
    copy: (root, k) => { slides.each(root, k, (n) => { const copy = n.cloneNode(true); copy.querySelectorAll("h1").forEach((h) => { const h2 = document.createElement("h2"); h2.className = h.className; h2.innerHTML = h.innerHTML; h.replaceWith(h2); }); n.after("\n", copy); }); slides.number(root); },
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
  const SIZE = /^(sm:|md:|lg:)?text-(sm|base|body|lead|say|h\d(-\w+)?|figure|\[[\d.]+(rem|px|em)\]|\[clamp.*\])$/;
  const SIZES = [["", "As designed"], ["text-sm", "Small"], ["text-base", "Normal"], ["text-lead", "Large text"], ["text-say", "Extra large text"], ["text-h4", "Heading, small"], ["text-h3", "Heading, medium"], ["text-h2-small", "Heading, large"], ["text-h2", "Heading, section"], ["text-h2-large", "Heading, big"], ["text-h1", "Heading, page"], ["text-h1-large", "Heading, home page"], ["text-figure", "Number"]].map(([value, name]) => ({ value, label: name }));
  const TONE = /^text-(white(\/\d+)?|navy|emerald|mint|royal|ink|mist|haze|amber)$/;
  const TONES = [["", "As designed"], ["text-navy", "Navy"], ["text-ink", "Grey"], ["text-emerald", "Green"], ["text-mint", "Light green"], ["text-royal", "Blue"], ["text-amber", "Orange"], ["text-white", "White"]].map(([value, name]) => ({ value, label: name }));
  const SIDE = /^text-(left|center|right)$/;
  const SIDES = [["", "As designed"], ["text-left", "Left"], ["text-center", "Center"], ["text-right", "Right"]].map(([value, name]) => ({ value, label: name }));
  const GROUND = /^(bg-(white|paper|navy|emerald|night|royal-pale|mint-pale)|text-(white\/90|mist|haze|ink)|\[--heading:.*\])$/;
  const GROUNDS = [["", "White"], ["bg-paper", "Light grey"], ["bg-mint-pale", "Light green"], ["bg-royal-pale", "Light blue"], ["bg-navy text-mist [--heading:#fff]", "Navy"], ["bg-emerald text-white/90 [--heading:#fff]", "Green"], ["bg-night text-haze [--heading:#fff]", "Dark navy"]].map(([value, name]) => ({ value, label: name }));
  const spaceOf = (node, side) => { const list = (node.getAttribute("class") || "").split(/\s+/); const has = (size) => list.includes(`p${side}-section${size}`) || list.includes(`py-section${size}`); return has("-large") ? "-large" : has("") ? "" : "0"; };
  const setSpace = (node, side, size) => {
    const both = { t: spaceOf(node, "t"), b: spaceOf(node, "b"), [side]: size };
    swap(node, /^p[tby]-(section(-large)?|0)$/, both.t === both.b ? (both.t === "0" ? "" : `py-section${both.t}`) : ["t", "b"].filter((s) => both[s] !== "0").map((s) => `p${s}-section${both[s]}`).join(" "));
  };
  const SPACES = [["0", "None"], ["", "Normal"], ["-large", "Large"]].map(([value, name]) => ({ value, label: name }));
  const COLUMNS = /^(sm|md|lg):grid-cols-(\d)$/;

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
  const IconGrid = ({ value, onChange }) => el("div", { className: "fbt-icons" }, FBT.icons.map((name) => el("button", { key: name, type: "button", title: name, "aria-label": name, "aria-pressed": name === value, onClick: () => onChange(name) },
    el("svg", { width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }, el("use", { href: `${FBT.theme}/assets/icons.svg?v=${FBT.version}#${name}` })))));
  const iconName = (svg) => (svg.querySelector("use")?.getAttribute("href") || "").split("#")[1];
  const setIcon = (svg, name) => svg.querySelector("use").setAttribute("href", `/assets/icons.svg#${name}`);
  const Photo = ({ onSelect, children }) => el(MediaUploadCheck, null, el(MediaUpload, { allowedTypes: ["image"], mode: "browse", onSelect, render: ({ open }) => children(open) }));

  const LinkBox = ({ node, change, close, anchor }) => {
    const [url, setUrl] = useState({ url: node.getAttribute("href") || "", opensInNewTab: node.getAttribute("target") === "_blank" });
    return el(Popover, { anchor, placement: "bottom", onClose: close, focusOnMount: "firstElement", shift: true }, el("div", { className: "fbt-link" }, el(LinkControl, {
      value: url, forceIsEditingLink: !url.url, onChange: (next) => {
        setUrl(next);
        change((a) => { a.setAttribute("href", store(next.url || "#")); next.opensInNewTab ? (a.setAttribute("target", "_blank"), a.setAttribute("rel", "noopener")) : (a.removeAttribute("target"), a.removeAttribute("rel")); });
      },
    })));
  };

  /* Any color and size, beside the looks of the design. Kept in the style of the part, stronger than the design */
  const styled = (node, name, value) => { value ? node.style.setProperty(name, value, "important") : node.style.removeProperty(name); if (!node.getAttribute("style")) node.removeAttribute("style"); };
  const numberOf = (value) => (value.match(/\d+(\.\d+)?/) || [""])[0];
  const AnyColor = ({ label, value, onChange }) => el("div", { className: "fbt-any" },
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
    const canItem = item && item.tagName !== "SUMMARY" && item.dataset.slide === undefined;
    const form = root.querySelector("[data-fbt-form]");
    const slideCount = root.hasAttribute("data-slides") ? slides.count(root) : 0;
    const textPart = real && !photo && !isIcon(real) && real.namespaceURI !== SVG ? real : null;
    const grid = item && item.parentElement && item.parentElement !== root ? (item.parentElement.getAttribute("class") || "").split(/\s+/).filter((c) => COLUMNS.test(c)).at(-1) : null;
    const hasBanner = /isolate/.test(root.getAttribute("class") || "");
    const filterBox = item && item.closest("[data-filter]");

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
        slideCount > 0 && el(PanelBody, { title: "Slides" },
          el("div", { className: "fbt-row" }, Array.from({ length: slideCount }, (_, k) => el(Button, { key: k, variant: k === view.slide ? "primary" : "secondary", onClick: () => { setSel(null); setView({ ...view, slide: k }); } }, k + 1))),
          el("p", { className: "fbt-note" }, "Choose a slide to change its text, photo and drawing."),
          el("div", { className: "fbt-row" },
            el(Button, { variant: "secondary", disabled: slideCount > 7, onClick: () => { update((copy) => slides.copy(copy, view.slide)); setView({ ...view, slide: view.slide + 1 }); } }, "Copy this slide"),
            el(Button, { variant: "secondary", disabled: !view.slide, onClick: () => { update((copy) => slides.move(copy, view.slide, -1)); setView({ ...view, slide: view.slide - 1 }); } }, "Earlier"),
            el(Button, { variant: "secondary", disabled: view.slide >= slideCount - 1, onClick: () => { update((copy) => slides.move(copy, view.slide, 1)); setView({ ...view, slide: view.slide + 1 }); } }, "Later"),
            el(Button, { variant: "tertiary", isDestructive: true, disabled: slideCount < 2, onClick: () => { setSel(null); update((copy) => slides.remove(copy, view.slide)); setView({ ...view, slide: Math.max(0, view.slide - 1) }); } }, "Remove"))),

        root.querySelector("[data-fbt-sitemap]") && el(PanelBody, { title: "List of pages" }, el("p", { className: "fbt-note" }, "This list makes itself. A new page appears here when it is published and goes when it is deleted. Its category is in the sidebar of that page, under Page.")),
        form && el(PanelBody, { title: "Form" },
          el(SelectControl, { ...more, label: "Which form", value: form.dataset.fbtForm, options: Object.entries(FBT.forms).map(([value, { name }]) => ({ value, label: name })), onChange: (id) => change(form, (n) => { n.dataset.fbtForm = id; }) }),
          el(Button, { variant: "secondary", href: `${FBT.panel}#forms`, target: "_blank" }, "Change the fields")),

        !real && el(PanelBody, { title: "How to change this section" }, el("p", { className: "fbt-note" }, "Click a text and type. Click a photo, icon, button or card to see what you can do with it. The toolbar copies, moves and removes it.")),

        textPart && el(PanelBody, { title: `Selected: ${label(real)}` },
          el(SelectControl, { ...more, label: "Text size", value: current(real, SIZES), options: SIZES, onChange: (v) => change(real, (n) => v ? swap(n, SIZE, v) : swap(n, /^text-(sm|base|lead|say|h\d(-\w+)?|figure)$/, "")) }),
          el(SelectControl, { ...more, label: "Color", value: current(real, TONES), options: TONES, onChange: (v) => change(real, (n) => swap(n, TONE, v)) }),
          el(SelectControl, { ...more, label: "Align", value: current(real, SIDES), options: SIDES, onChange: (v) => change(real, (n) => swap(n, SIDE, v)) }),
          /^H[1-4]$/.test(real.tagName) && el(SelectControl, { ...more, label: "Heading level (for search engines; the look stays)", value: real.tagName, options: ["H1", "H2", "H3", "H4"].map((value) => ({ value, label: value })), onChange: (v) => change(real, (n) => { const next = n.ownerDocument.createElement(v); [...n.attributes].forEach((a) => next.setAttribute(a.name, a.value)); next.append(...n.childNodes); n.replaceWith(next); }) })),

        isBtn(link) && el(PanelBody, { title: "Button" }, el(SelectControl, { ...more, label: "Look", value: link.classList.contains("btn-line") ? "btn-line" : link.classList.contains("inset-ring") ? "inset-ring inset-ring-white/75" : "", options: [{ value: "", label: "Green" }, { value: "btn-line", label: "White" }, { value: "inset-ring inset-ring-white/75", label: "Outline, for dark sections" }], onChange: (v) => change(link, (n) => swap(n, /^(btn-line|inset-ring.*)$/, v)) })),

        photo && el(PanelBody, { title: "Selected: Photo" }, el(TextControl, { ...more, label: "Description for search engines and screen readers", help: "Leave empty when the photo is only decoration.", value: photo.getAttribute("alt") || "", onChange: (v) => change(photo, (n) => n.setAttribute("alt", v)) })),

        item && item.closest("[data-risk]") && ["BUTTON", "LI"].includes(item.tagName) && el(PanelBody, { title: "Risk example" }, item.tagName === "BUTTON"
          ? [["alert", "Alert at (% move)", 0], ["control", "Automatic control at (% move)", 1]].map(([key, title, k]) => el(TextControl, { ...more, key, type: "number", label: title, value: item.dataset[key] || (RISK.limits[place.indexOf(item)] || RISK.limits[0])[k], onChange: (v) => change(item, (n) => { n.dataset[key] = v; }) }))
          : el(TextareaControl, { __nextHasNoMarginBottom: true, label: "Message at this stage", value: item.dataset.say || RISK.says[place.indexOf(item)] || "", onChange: (v) => change(item, (n) => { n.dataset.say = v; }) })),

        filterBox && item && (item.dataset.group !== undefined || item.dataset.show !== undefined) && el(PanelBody, { title: "Filter" }, item.dataset.show !== undefined
          ? el(TextControl, { ...more, label: "Name of this group", help: 'Cards with this name are shown. "all" shows everything.', value: item.dataset.show, onChange: (v) => change(item, (n) => { n.dataset.show = v; }) })
          : el(SelectControl, { ...more, label: "Shown under", value: item.dataset.group, options: [...filterBox.querySelectorAll("[data-show]")].filter((b) => b.dataset.show !== "all").map((b) => ({ value: b.dataset.show, label: b.textContent.trim() })), onChange: (v) => change(item, (n) => { n.dataset.group = v; }) })),

        real && el(AnyLook, { node: real, apply: (run) => change(real, run) }),

        item && el(PanelBody, { title: `${label(item)}: place and devices` },
          grid && el(SelectControl, { ...more, label: "Next to each other on wide screens", value: grid.match(COLUMNS)[2], options: [1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: String(n) })), onChange: (v) => change(item.parentElement, (n) => swap(n, new RegExp(`^${grid}$`), grid.replace(/\d$/, v))) }),
          [["hide-d", "Hide on desktop"], ["hide-t", "Hide on tablet"], ["hide-m", "Hide on phone"]].map(([name, title]) => el(ToggleControl, { __nextHasNoMarginBottom: true, key: name, label: title, checked: item.classList.contains(name), onChange: () => change(item, (n) => n.classList.toggle(name)) }))),

        photos.length > 0 && el(PanelBody, { title: `Photos in this section (${photos.length})`, initialOpen: photos.length < 5 }, photos.map((img, i) => el("div", { key: i, className: "fbt-photo" }, el("img", { src: show(img.getAttribute("src")), alt: "" }),
          el(Photo, { onSelect: (media) => update(async (copy) => setPhoto(at(copy, pathOf(root, img)), media)), children: (open) => el(Button, { variant: "secondary", onClick: open }, "Replace") })))),

        el(PanelBody, { title: "Section: look and devices", initialOpen: !real },
          !hasBanner && el(SelectControl, { ...more, label: "Background", value: current(root, GROUNDS), options: GROUNDS, onChange: (v) => update((copy) => swap(copy, GROUND, v)) }),
          !hasBanner && el(SelectControl, { ...more, label: "Space above", value: spaceOf(root, "t"), options: SPACES, onChange: (v) => update((copy) => setSpace(copy, "t", v)) }),
          !hasBanner && el(SelectControl, { ...more, label: "Space below", value: spaceOf(root, "b"), options: SPACES, onChange: (v) => update((copy) => setSpace(copy, "b", v)) }),
          [["hide-d", "Hide on desktop"], ["hide-t", "Hide on tablet"], ["hide-m", "Hide on phone"]].map(([name, title]) => el(ToggleControl, { __nextHasNoMarginBottom: true, key: name, label: title, checked: root.classList.contains(name), onChange: () => update((copy) => { copy.classList.toggle(name); }) }))),
        el(AnyLook, { node: root, section: true, apply: (run) => update((copy) => { run(copy); }) })));
  }

  /* ---------- 6 Block ---------- */
  function Edit({ attributes, setAttributes, isSelected }) {
    const html = attributes.html || "";
    const root = useMemo(() => read(html), [html]);
    const [sel, setSel] = useState(null);
    const [near, setNear] = useState(false);
    const [view, setView] = useState({ slide: 0, tab: null });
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
      if (!span) { at(copy, path).innerHTML = value; return; }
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
      const slide = node.closest("[data-go], [data-slide]");
      if (slide) setView((v) => ({ ...v, slide: +(slide.dataset.go ?? slide.dataset.slide) }));
      const step = node.closest("[data-step]");
      if (step) setView((v) => { const n = slides.count(root); return { ...v, slide: (v.slide + +step.dataset.step + n) % n }; });
      const tabs = node.closest("[data-tabs] > .group");
      if (tabs) setView((v) => ({ ...v, tab: [...tabs.parentElement.children].filter((c) => c.classList.contains("group")).indexOf(tabs) }));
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
    const props = useBlockProps({ ...own, className: `${own.className || ""} fbt-section`, onClickCapture: click, onPointerEnter: () => setNear(true), onPointerLeave: () => setNear(false) });
    if (!root) return el("section", props, el("p", { className: "fbt-empty" }, "This section is empty. Remove it, or undo."));
    const ctx = { live, sel, view, write };
    const children = [...root.childNodes].map((child, i) => draw(child, String(i), ctx, i));
    return el(Fragment, null, isSelected && el(Controls, { root, sel, setSel, update, view, setView }), el("section", props, ...children));
  }

  const box = (d) => el("svg", { viewBox: "0 0 24 24", width: 24, height: 24, stroke: "currentColor", strokeWidth: 1.6, style: { fill: "none" } }, el("path", { d }));
  const ICONS = {
    "fbt-top": box("M4 5h16v9H4zM7 9h7M7 11.5h4M4 18h16"), "fbt-text": box("M4 6h7v12H4zM14 8h6M14 12h6M14 16h4"), "fbt-cards": box("M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z"),
    "fbt-data": box("M5 19V11M10 19V5M15 19v-6M20 19V8"), "fbt-action": box("M4 8h16v8H4zM8 12h7M13 10l2 2-2 2"),
  };
  registerBlockType("fbt/section", {
    apiVersion: 3, title: "Section", category: "fbt-text", icon: ICONS["fbt-text"], description: "A section of the site. Click a text to type, or a photo, icon or card to change it.",
    attributes: { html: { type: "string", source: "raw" } },
    supports: { html: true, className: false, customClassName: false, renaming: true, inserter: true },
    variations: FBT.library.map((s, i) => ({ name: s.slug, title: s.title, category: s.group, icon: ICONS[s.group], isDefault: i === 0, attributes: { html: s.html, metadata: { name: s.title } }, scope: ["inserter"], example: { attributes: { html: s.html }, viewportWidth: 1280 } })),
    edit: Edit,
    save: ({ attributes }) => el(RawHTML, null, attributes.html),
  });
})(window.wp);
