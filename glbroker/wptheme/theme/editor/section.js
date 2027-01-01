/**
 * The Section block. It keeps the HTML of one section of the design and lets the client change it in place:
 *
 *   1 Addresses      theme files and links work inside the editor
 *   2 HTML           read, find a part, change it, write it back
 *   3 Drawing        HTML -> what you see, with every text ready to type in
 *   4 Actions        copy, move, remove, add
 *   5 Controls       toolbar and sidebar for the selected part
 *   6 Block          registration and the library of ready sections
 */
(function (wp) {
  const { createElement: el, Fragment, useState, useMemo, useEffect, useRef, RawHTML } = wp.element;
  const { registerBlockType } = wp.blocks;
  const { RichText, useBlockProps, BlockControls, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
  const LinkControl = wp.blockEditor.LinkControl || wp.blockEditor.__experimentalLinkControl;
  const { ToolbarGroup, ToolbarButton, ToolbarDropdownMenu, Dropdown, Popover, PanelBody, Button, TextControl, TextareaControl, SelectControl, ToggleControl, ColorPalette } = wp.components;
  const GLB = window.GLB;
  const SVG = "http://www.w3.org/2000/svg";

  /* ---------- 1 Addresses ---------- */
  const show = (url) => (/^\/(brand|images)\//.test(url) ? GLB.media + url : /^\/assets\//.test(url) ? GLB.theme + url : /^\/(?!\/)/.test(url) ? GLB.base + url : url);
  const showSet = (set) => set.split(/,\s+/).map(show).join(", ");
  const store = (url) => { // the address without the domain, so the site can move
    for (const start of [GLB.theme, GLB.media, GLB.home]) if (url.startsWith(start + "/")) return url.slice(start.length);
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

  const isBtn = (node) => isElement(node) && /(^|\s)(button-primary|gh-btn|gh-go)(\s|$)/.test(node.getAttribute("class") || "");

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
  const isIcon = (node) => isElement(node) && node.tagName.toLowerCase() === "svg" && node.getAttribute("viewBox") === "0 0 24 24" && !node.closest("button");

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
      else if (name === "style") props.style = styleOf(value.replace(/url\((['"]?)(\/[^'")]+)\1\)/g, (_, q, url) => `url("${show(url)}")`));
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
  const add = (props, name) => { props.className = props.className ? `${props.className} ${name}` : name; };
  const turn = (props, state, name = "is-on") => { props.className = (props.className || "").split(/\s+/).filter((c) => c && c !== name).concat(state ? name : []).join(" "); };

  /** Classes and states the script of the site has set once everything is on screen. */
  const settle = (node, props) => {
    if (node.dataset.jr !== undefined) add(props, "is-paused");
  };
  /** Things behind tabs: the button and the panel with the same place are shown together. */
  const TABS = { jr: [".gh-jr-tab", ".gh-jr-panel"], lv: [".gh-lv-tab", ".gh-lv-card"] };
  const tabsOf = (node) => { const box = node.closest("[data-jr], [data-lv]"); return box ? TABS[box.dataset.jr !== undefined ? "jr" : "lv"].map((one) => [...box.querySelectorAll(one)]) : null; };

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
    if (ctx.sel === path && path !== "") add(props, "glb-sel");

    if (node.namespaceURI === SVG) return el(tag, { ...props, dangerouslySetInnerHTML: { __html: node.innerHTML } });
    // The list of all pages is made by WordPress: it is shown here, not typed
    if (node.dataset.glbSitemap !== undefined) return el("div", { ...props, inert: "", style: { display: "contents" }, dangerouslySetInnerHTML: { __html: GLB.sitemap } });
    if (node.dataset.glbForm !== undefined) {
      const form = GLB.forms[node.dataset.glbForm];
      return el("div", { ...props, inert: "", className: "glb-form", dangerouslySetInnerHTML: { __html: form ? form.html : "<p>Choose a form in the sidebar.</p>" } });
    }
    if (tag === "video" || tag === "canvas") return el(tag, { key, className: props.className, poster: node.dataset.poster && show(node.dataset.poster) });
    if (["img", "source", "br", "hr", "input"].includes(tag)) {
      if (tag === "input") {
        Object.assign(props, { tabIndex: -1, readOnly: true });
      }
      if (tag === "img") props.loading = undefined;
      return el(tag, props);
    }

    // What the script of the site does on the live page, standing still
    settle(node, props);
    const tabs = tabsOf(node);
    if (tabs) {
      const [buttons, panels] = tabs, on = ctx.view;
      if (buttons.includes(node)) props["aria-selected"] = String(buttons.indexOf(node) === on);
      if (panels.includes(node)) { const mine = panels.indexOf(node) === on; props.hidden = mine ? undefined : true; turn(props, mine); }
      if (/(^|\s)gh-lv-layer(\s|$)/.test(node.className) && buttons[on]) turn(props, (buttons[on].dataset.own || "").split(",").includes(String([...node.closest("[data-lv]").querySelectorAll(".gh-lv-layer")].indexOf(node))), "is-own");
      if (node.dataset.jr !== undefined) props.style = { ...props.style, "--step": on };
      if (node.dataset.lv !== undefined) props.style = { ...props.style, "--p": on / Math.max(1, buttons.length - 1) };
    }
    // A question is open while its answer, or the question itself, is selected
    if ([...node.children].some((child) => child.dataset.faqQ !== undefined)) turn(props, ctx.sel !== null && (ctx.sel + ".").startsWith(path + "."), "is-open");
    if (node.dataset.faqQ !== undefined) { delete props.role; delete props.tabIndex; }

    // Buttons, labels and folding questions are plain boxes here: otherwise a space or a click would press them
    let as = tag;
    if (tag === "form") { as = "div"; delete props.action; delete props.method; }
    if (tag === "button" || tag === "label") { as = "span"; add(props, "glb-" + tag); delete props.type; delete props.htmlFor; }
    if (tag === "summary") { as = "div"; add(props, "glb-summary"); }
    if (tag === "details") {
      as = "div";
      const open = node.hasAttribute("open") || (ctx.sel !== null && (ctx.sel + ".").startsWith(path + "."));
      props.open = undefined;
      if (open) props["data-open"] = props.open = "";
      add(props, "glb-details");
    }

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
  const isItem = (node) => isElement(node) && node.namespaceURI !== SVG && free(node) && node.dataset.faqQ === undefined && !/(^|\s)(gh-jr-panel|gh-lv-card|gh-lv-layer|cr-btn|cr-track|cr-nav|gap-fill)(\s|$)/.test(node.getAttribute("class") || "") && !["TD", "TH", "SOURCE", "SUMMARY"].includes(node.tagName) && (single.includes(node.tagName) || twins(node).length > 1);

  const label = (node) => {
    const tag = node.tagName;
    if (tag === "IMG" || tag === "PICTURE") return "Photo";
    if (isIcon(node)) return "Icon";
    if (isBtn(node)) return "Button";
    if (node.dataset.glbForm !== undefined) return "Form";
    if (node.dataset.glbSitemap !== undefined) return "List of pages";
    if ([...node.children].some((child) => child.dataset.faqQ !== undefined)) return "Question";
    if (/(^|\s)step-item(\s|$)/.test(node.className)) return "Step";
    if (/^H\d$/.test(tag)) return "Heading";
    return { P: "Text", LI: "List item", UL: "List", OL: "List", TR: "Row", TD: "Cell", TH: "Cell", TABLE: "Table", DETAILS: "Question", SUMMARY: "Question", A: "Link", BUTTON: "Choice", SPAN: "Text", STRONG: "Text", B: "Text", svg: "Drawing" }[tag] || (node.querySelector("h2, h3, h4, svg, strong") ? "Card" : "Box");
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
    [...parent.children].filter((c) => c.tagName === tag.tagName && (items.includes(c) || c.glbNew)).forEach((item, i) => {
      const name = classes[Math.min(i, classes.length - 1)];
      if (name === null) item.removeAttribute("class");
      else item.setAttribute("class", i >= classes.length ? name.replace(/(^|\s)is-on(?=\s|$)/, "") : name);
    });
  };
  const partner = () => null;
  const tidy = (root) => {
    // Numbers of steps follow their order; ids stay unique
    root.querySelectorAll("ol").forEach((list) => [...list.children].forEach((item, i) => [...item.querySelectorAll("[aria-hidden=true]")].filter((n) => /^\d+$/.test(n.textContent.trim())).slice(0, 1).forEach((n) => { n.textContent = i + 1; })));
    // Steps are numbered 01, 02, 03 ...
    root.querySelectorAll(".step-list").forEach((list) => [...list.querySelectorAll(":scope > .step-item > .step-number")].forEach((n, i) => { n.textContent = String(i + 1).padStart(2, "0"); }));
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
    copy.glbNew = true;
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
  const TICK = `<i class="tpl-li-ic" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true">${GLB.icons.platform}</svg></i>`;
  const NEW = {
    p: ["Text", '<p class="text-large tpl-p">New text</p>'],
    h: ["Heading", '<h3 class="heading-h5">New heading</h3>'],
    b: ["Button", '<div class="hero-buttons"><a href="/get-quote/" class="button-primary w-inline-block"><div>New button</div><div class="button-icon"><img src="/images/6aee99597752092d5b0c52e1_icon-arrow-white.svg" alt="" class="icon-16"><img src="/images/6aee99590c68266761cc4782_icon-arrow-dark.svg" alt="" class="icon-16-dark"></div></a></div>'],
    l: ["List with icons", `<ul class="tpl-ilist">${["First point", "Second point"].map((t) => `<li>${TICK}<span>${t}</span></li>`).join("")}</ul>`],
    i: ["Photo", '<figure class="sv-fig sv-ph"><img src="/brand/photos/1517816428104-797678c7cf0c-1000x750.webp" width="1000" height="750" alt="" loading="lazy" class="sv-photo bf-photo"></figure>'],
  };
  /** Where something new goes: after the selected text or the item around it. */
  const insert = (root, path, kind) => {
    let node = at(root, path);
    while (node.parentElement && node.parentElement !== root && (!["P", "H1", "H2", "H3", "H4", "UL", "OL", "IMG", "TABLE", "DIV"].includes(node.tagName) || node.parentElement.closest("p, h1, h2, h3, h4, a, button, picture"))) node = node.parentElement;
    const part = read(NEW[kind][1]);
    node.after("\n", part);
    return part;
  };

  /* Changing classes of the design */
  const swap = (node, pattern, name) => {
    const list = (node.getAttribute("class") || "").split(/\s+/).filter((c) => c && !pattern.test(c));
    if (name) list.push(...name.split(" "));
    list.length ? node.setAttribute("class", list.join(" ")) : node.removeAttribute("class");
  };
  const current = (node, options) => { const list = (node.getAttribute("class") || "").split(/\s+/); return (options.find(({ value }) => value && value.split(" ").every((c) => list.includes(c))) || { value: "" }).value; };
  const options = (list) => list.map(([value, label]) => ({ value, label }));
  const SIZE = /^ed-(s|m|l|h3|h2|h1)$/;
  const SIZES = options([["", "As designed"], ["ed-s", "Small"], ["ed-m", "Normal"], ["ed-l", "Large text"], ["ed-h3", "Heading, small"], ["ed-h2", "Heading, medium"], ["ed-h1", "Heading, large"]]);
  const TONE = /^ed-(forest|ink|green|leaf|lime|white)$/;
  const TONES = options([["", "As designed"], ["ed-forest", "Dark green"], ["ed-ink", "Grey"], ["ed-green", "Green"], ["ed-leaf", "Light green"], ["ed-lime", "Lime, on dark"], ["ed-white", "White, on dark"]]);
  const SIDE = /^ed-(left|center|right)$/;
  const SIDES = options([["", "As designed"], ["ed-left", "Left"], ["ed-center", "Center"], ["ed-right", "Right"]]);
  // Dark sections have light words, so only the light ones can change
  const GROUND = /^is-(white|paper)$/;
  const GROUNDS = options([["is-white", "White"], ["is-paper", "Light grey"]]);
  const SPACES = (side) => options([["", "As designed"], [`${side}-none`, "None"], [`${side}-small`, "Small"], [`${side}-large`, "Large"]]);
  const spaceOf = (node, side) => [...node.classList].find((c) => new RegExp(`^${side}-(none|small|large)$`).test(c)) || "";
  const setSpace = (node, side, value) => swap(node, new RegExp(`^${side}-(none|small|large)$`), value);
  const COLUMNS = /^(?:ed-cols-(\d)|(?:bf-g|grid-)(\d))$/;
  const LOOK = /^tpl-btn-(accent|glass|light)$/;
  const LOOKS = options([["", "Green"], ["tpl-btn-accent", "Light green"], ["tpl-btn-light", "White"], ["tpl-btn-glass", "Glass, for dark sections"]]);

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
  const IconGrid = ({ value, onChange }) => el("div", { className: "glb-icons" }, Object.keys(GLB.icons).map((name) => el("button", { key: name, type: "button", title: name, "aria-label": name, "aria-pressed": name === value, onClick: () => onChange(name) },
    el("svg", { width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }, el("use", { href: `${GLB.theme}/assets/icons.svg?v=${GLB.version}#${name}` })))));
  const iconName = (svg) => { const mine = read(`<svg>${svg.innerHTML}</svg>`).innerHTML; return Object.keys(GLB.icons).find((name) => read(`<svg>${GLB.icons[name]}</svg>`).innerHTML === mine); };
  const setIcon = (svg, name) => { svg.innerHTML = GLB.icons[name]; };
  /** The photo behind a section: a name in its style, and the address. */
  const behind = (root) => (root.getAttribute("style") || "").match(/(--(?:bf-hdr|sv-bg)):url\(['"]?([^'")]+)/);
  const Photo = ({ onSelect, children }) => el(MediaUploadCheck, null, el(MediaUpload, { allowedTypes: ["image"], mode: "browse", onSelect, render: ({ open }) => children(open) }));

  const LinkBox = ({ node, change, close, anchor }) => {
    const [url, setUrl] = useState({ url: node.getAttribute("href") || "", opensInNewTab: node.getAttribute("target") === "_blank" });
    return el(Popover, { anchor, placement: "bottom", onClose: close, focusOnMount: "firstElement", shift: true }, el("div", { className: "glb-link" }, el(LinkControl, {
      value: url, forceIsEditingLink: !url.url, onChange: (next) => {
        setUrl(next);
        change((a) => { a.setAttribute("href", store(next.url || "#")); next.opensInNewTab ? (a.setAttribute("target", "_blank"), a.setAttribute("rel", "noopener")) : (a.removeAttribute("target"), a.removeAttribute("rel")); });
      },
    })));
  };

  /* Any color and size, beside the looks of the design. Kept in the style of the part, stronger than the design */
  const styled = (node, name, value) => { value ? node.style.setProperty(name, value, "important") : node.style.removeProperty(name); if (!node.getAttribute("style")) node.removeAttribute("style"); };
  const numberOf = (value) => (value.match(/\d+(\.\d+)?/) || [""])[0];
  const AnyColor = ({ label, value, onChange }) => el("div", { className: "glb-any" },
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
    const iconPart = real && (isIcon(real) ? real : item && item !== root && [...item.querySelectorAll("svg")].filter(isIcon).length === 1 ? [...item.querySelectorAll("svg")].find(isIcon) : null);
    const photos = [...root.querySelectorAll("img")].filter((img) => !/\.svg/.test(img.getAttribute("src")));
    const photo = real && (real.tagName === "IMG" ? real : real.tagName === "PICTURE" ? real.querySelector("img") : null);
    const place = item ? twins(item) : [];
    const canItem = item && item.tagName !== "SUMMARY";
    const form = root.querySelector("[data-glb-form]");
    const textPart = real && !photo && !isIcon(real) && real.namespaceURI !== SVG && real.tagName !== "INPUT" ? real : null;
    const wide = behind(root);
    const grid = item && item.parentElement && item.parentElement !== root ? (item.parentElement.getAttribute("class") || "").split(/\s+/).filter((c) => COLUMNS.test(c)).at(-1) : null;
    const hasBanner = !/(^|\s)is-(white|paper)(\s|$)/.test(root.getAttribute("class") || "");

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
        root.querySelector("[data-glb-sitemap]") && el(PanelBody, { title: "List of pages" }, el("p", { className: "glb-note" }, "This list makes itself. A new page appears here when it is published and goes when it is deleted. Its category is in the sidebar of that page, under Page.")),
        form && el(PanelBody, { title: "Form" },
          el(SelectControl, { ...more, label: "Which form", value: form.dataset.glbForm, options: Object.entries(GLB.forms).map(([value, { name }]) => ({ value, label: name })), onChange: (id) => change(form, (n) => { n.dataset.glbForm = id; }) }),
          el(Button, { variant: "secondary", href: `${GLB.panel}#forms`, target: "_blank" }, "Change the fields")),

        !real && el(PanelBody, { title: "How to change this section" }, el("p", { className: "glb-note" }, "Click a text and type. Click a photo, icon, button or card to see what you can do with it. The toolbar copies, moves and removes it.")),

        textPart && el(PanelBody, { title: `Selected: ${label(real)}` },
          el(SelectControl, { ...more, label: "Text size", value: current(real, SIZES), options: SIZES, onChange: (v) => change(real, (n) => swap(n, SIZE, v)) }),
          el(SelectControl, { ...more, label: "Color", value: current(real, TONES), options: TONES, onChange: (v) => change(real, (n) => swap(n, TONE, v)) }),
          el(SelectControl, { ...more, label: "Align", value: current(real, SIDES), options: SIDES, onChange: (v) => change(real, (n) => swap(n, SIDE, v)) }),
          /^H[1-4]$/.test(real.tagName) && el(SelectControl, { ...more, label: "Heading level (for search engines; the look stays)", value: real.tagName, options: ["H1", "H2", "H3", "H4"].map((value) => ({ value, label: value })), onChange: (v) => change(real, (n) => { const next = n.ownerDocument.createElement(v); [...n.attributes].forEach((a) => next.setAttribute(a.name, a.value)); next.append(...n.childNodes); n.replaceWith(next); }) })),

        isBtn(link) && el(PanelBody, { title: "Button" }, el(SelectControl, { ...more, label: "Look", value: current(link, LOOKS), options: LOOKS, onChange: (v) => change(link, (n) => swap(n, LOOK, v)) })),

        photo && el(PanelBody, { title: "Selected: Photo" }, el(TextControl, { ...more, label: "Description for search engines and screen readers", help: "Leave empty when the photo is only decoration.", value: photo.getAttribute("alt") || "", onChange: (v) => change(photo, (n) => n.setAttribute("alt", v)) })),

        wide && el(PanelBody, { title: "Photo behind this section" }, el("div", { className: "glb-photo" }, el("img", { src: show(wide[2]), alt: "" }),
          el(Photo, { onSelect: (media) => update((copy) => copy.setAttribute("style", copy.getAttribute("style").replace(wide[0], `${wide[1]}:url('${store(media.url)}`))), children: (open) => el(Button, { variant: "secondary", onClick: open }, "Replace") }))),

        real && el(AnyLook, { node: real, apply: (run) => change(real, run) }),

        item && el(PanelBody, { title: `${label(item)}: place and devices` },
          grid && el(SelectControl, { ...more, label: "Next to each other on wide screens", value: grid.match(COLUMNS)[1] || grid.match(COLUMNS)[2], options: [1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: String(n) })), onChange: (v) => change(item.parentElement, (n) => swap(n, /^ed-cols-\d$/, `ed-cols-${v}`)) }),
          [["hide-d", "Hide on desktop"], ["hide-t", "Hide on tablet"], ["hide-m", "Hide on phone"]].map(([name, title]) => el(ToggleControl, { __nextHasNoMarginBottom: true, key: name, label: title, checked: item.classList.contains(name), onChange: () => change(item, (n) => n.classList.toggle(name)) }))),

        photos.length > 0 && el(PanelBody, { title: `Photos in this section (${photos.length})`, initialOpen: photos.length < 5 }, photos.map((img, i) => el("div", { key: i, className: "glb-photo" }, el("img", { src: show(img.getAttribute("src")), alt: "" }),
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
    const [view, setView] = useState(0);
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
        at(copy, path).innerHTML = value;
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
      const tabs = tabsOf(node), chosen = tabs ? tabs[0].findIndex((tab) => tab.contains(node)) : -1;
      if (chosen > -1) setView(chosen);
      // A click on the shade over a photo means the photo
      if (!hasText(node) && node.tagName !== "IMG" && node.namespaceURI !== SVG) {
        const photo = node.querySelector("img") || (node.parentElement !== root && !hasText(node.parentElement) && node.parentElement.querySelector("img"));
        if (photo) path = pathOf(root, photo);
      }
      setSel(path);
    };

    const own = root ? propsOf(root) : {};
    delete own.id;
    const home = /(^|\s)gh-/.test(own.className || ""); // sections of the home page: their styles work inside a box "gh"
    const events = { onClickCapture: click, onPointerEnter: () => setNear(true), onPointerLeave: () => setNear(false) };
    const props = useBlockProps(home ? { className: "gh glb-section", ...events } : { ...own, className: `${own.className || ""} glb-section`, ...events });
    if (!root) return el("section", props, el("p", { className: "glb-empty" }, "This section is empty. Remove it, or undo."));
    settle(root, props);
    const ctx = { live, sel, view, write, id: clientId };
    const children = [...root.childNodes].map((child, i) => draw(child, String(i), ctx, i));
    return el(Fragment, null, isSelected && el(Controls, { root, sel, setSel, update, view, setView }), home ? el("div", props, el("section", own, ...children)) : el("section", props, ...children));
  }

  const box = (d) => el("svg", { viewBox: "0 0 24 24", width: 24, height: 24, stroke: "currentColor", strokeWidth: 1.6, style: { fill: "none" } }, el("path", { d }));
  const ICONS = {
    "glb-top": box("M4 5h16v9H4zM7 9h7M7 11.5h4M4 18h16"), "glb-text": box("M4 6h7v12H4zM14 8h6M14 12h6M14 16h4"), "glb-cards": box("M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z"),
    "glb-data": box("M5 19V11M10 19V5M15 19v-6M20 19V8"), "glb-action": box("M4 8h16v8H4zM8 12h7M13 10l2 2-2 2"),
  };
  registerBlockType("glb/section", {
    apiVersion: 3, title: "Section", category: "glb-text", icon: ICONS["glb-text"], description: "A section of the site. Click a text to type, or a photo, icon or card to change it.",
    attributes: { html: { type: "string", source: "raw" } },
    supports: { html: true, className: false, customClassName: false, renaming: true, inserter: true },
    variations: GLB.library.map((s, i) => ({ name: s.slug, title: s.title, category: s.group, icon: ICONS[s.group], isDefault: i === 0, attributes: { html: s.html, metadata: { name: s.title } }, scope: ["inserter"], example: { attributes: { html: s.html }, viewportWidth: 1280 } })),
    edit: Edit,
    save: ({ attributes }) => el(RawHTML, null, attributes.html),
  });
})(window.wp);
