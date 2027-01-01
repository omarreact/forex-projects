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
  const GLF = window.GLF;
  const SVG = "http://www.w3.org/2000/svg";

  /* ---------- 1 Addresses ---------- */
  const show = (url) => (/^\/assets\/(photos|video)\//.test(url) ? GLF.media + url : /^\/assets\//.test(url) ? GLF.theme + url : /^\/(?!\/)/.test(url) ? GLF.base + url : url);
  const showSet = (set) => set.split(/,\s+/).map(show).join(", ");
  const store = (url) => { // the address without the domain, so the site can move
    for (const start of [GLF.theme, GLF.home]) if (url.startsWith(start + "/")) return url.slice(start.length);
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

  const isBtn = (node) => isElement(node) && (node.classList.contains("btn") || node.classList.contains("btn-home") || (["A", "BUTTON"].includes(node.tagName) && /(^|\s)max-h-14(\s|$)/.test(node.className)));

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
  const icons = (html) => html.replace(/(href=")\/assets\/icons\.svg#/g, `$1${GLF.theme}/assets/icons.svg?v=${GLF.version}#`);
  const add = (props, name) => { props.className = props.className ? `${props.className} ${name}` : name; };
  const turn = (props, state, name = "is-on") => { props.className = (props.className || "").split(/\s+/).filter((c) => c && c !== name).concat(state ? name : []).join(" "); };

  /** The trading clock as it stands at this moment: the same sums as in site.js. */
  const HOURS = [[8, 17], [9, 18], [8, 17], [8, 17]];
  const hoursOf = (city, i) => (city.dataset.hours ? city.dataset.hours.split("-").map(Number) : HOURS[i] || HOURS[0]);
  const clockOf = (box) => {
    const timeIn = (timeZone) => { try { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23", timeZone }).formatToParts(new Date()).map((x) => [x.type, x.value])); return { hour: p.hour % 24 + p.minute / 60, day: p.weekday, text: `${p.hour}:${p.minute}` }; } catch { return { hour: 0, day: "Mon", text: "--:--" }; } };
    const spot = (hour, r) => { const a = (hour / 24) * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
    const mine = timeIn(), cities = [...box.querySelectorAll("li")];
    const places = cities.map((city, i) => {
      const there = timeIn(city.dataset.tz), [from, to] = hoursOf(city, i), workday = !/Sat|Sun/.test(there.day), on = workday && there.hour >= from && there.hour < to;
      const start = (from + mine.hour - there.hour + 48) % 24, r = 108 - i * 14.5;
      return { on, workday, text: there.text, says: on ? "Open now" : workday ? "Closed" : "Weekend", name: city.querySelector("span").textContent, arc: `<path class="arc${on ? " is-on" : ""}" d="M${spot(start, r)}A${r} ${r} 0 0 1 ${spot(start + to - from, r)}" stroke="${["#7C93FF", "#38C6E8", "#4F6BFF", "#FFB547"][i % 4]}"></path>` };
    });
    const open = places.filter((p) => p.on).map((p) => p.name);
    const ticks = Array.from({ length: 24 }, (_, h) => { const [x, y] = spot(h, 140); return h % 6 ? `<path class="tick" d="M${spot(h, 122)}L${spot(h, 128)}"></path>` : `<text x="${x}" y="${y}">${h}</text>`; }).join("");
    return { cities, places, ticks, now: mine.text, minutes: Math.round(mine.hour * 60), state: open.length ? `${open.join(" and ")} ${open.length > 1 ? "are" : "is"} open` : places.every((p) => !p.workday) ? "Closed for the weekend" : "Between sessions" };
  };
  /** Drawings in the state they reach on the live page. */
  const settled = (svg) => {
    if (svg.parentElement?.dataset.dial !== undefined) {
      const clock = clockOf(svg.closest("[data-clock]")), copy = svg.cloneNode(true);
      copy.querySelector("[data-ticks]").innerHTML = clock.ticks;
      copy.querySelector("[data-arcs]").innerHTML = clock.places.map((p) => p.arc).join("");
      copy.querySelector("[data-hand]").setAttribute("transform", `rotate(${clock.minutes / 4} 150 150)`);
      return copy.innerHTML;
    }
    if (svg.dataset.candles !== undefined) return svg.innerHTML.replace(/class="u"/g, 'class="up"').replace(/class="d"/g, 'class="down"');
    return svg.innerHTML;
  };
  /** The script of the site writes these texts itself: shown here as on the live page, not typed in. */
  const RUN = { hour: "Hour", after: "After day 2", ready: "technology ready" };
  const fixedText = (node) => {
    const d = node.dataset, box = node.closest("[data-clock]");
    if (box) {
      if (d.now !== undefined) return clockOf(box).now;
      if (d.zone !== undefined) return "Your time";
      if (d.state !== undefined) return clockOf(box).state;
      if (d.t !== undefined || d.s !== undefined) { const clock = clockOf(box), place = clock.places[clock.cities.indexOf(node.closest("li"))]; return d.t !== undefined ? place.text : place.says; }
    }
    if (d.out !== undefined) { const plan = node.closest("[data-run]").dataset; return `${plan.after || RUN.after}: ${plan.ready || RUN.ready}`; }
    return null;
  };
  /** Classes the script of the site has set once everything has moved in. */
  const settle = (node, props) => {
    const d = node.dataset, above = node.parentElement?.dataset || {};
    if (["clock", "climber", "run"].some((name) => d[name] !== undefined)) turn(props, true, "is-ready");
    if (d.stairs !== undefined) turn(props, true, "is-up");
    if (above.stairs !== undefined) turn(props, node.previousElementSibling === null, "is-picked");
    if (d.a !== undefined && d.w !== undefined) turn(props, true, "is-ok");
    if (above.chat !== undefined) turn(props, true, "is-sent");
    if (d.tz !== undefined) { const clock = clockOf(node.closest("[data-clock]")); turn(props, clock.places[clock.cities.indexOf(node)].on); }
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
    if (ctx.sel === path && path !== "") add(props, "glf-sel");

    if (node.namespaceURI === SVG) return el(tag, { ...props, dangerouslySetInnerHTML: { __html: icons(settled(node)) } });
    // The list of all pages is made by WordPress: it is shown here, not typed
    if (node.dataset.glfSitemap !== undefined) return el("div", { ...props, inert: "", style: { display: "contents" }, dangerouslySetInnerHTML: { __html: GLF.sitemap } });
    if (node.dataset.glfForm !== undefined) {
      const form = GLF.forms[node.dataset.glfForm];
      return el("div", { ...props, inert: "", className: "glf-form", dangerouslySetInnerHTML: { __html: form ? form.html : "<p>Choose a form in the sidebar.</p>" } });
    }
    if (tag === "video" || tag === "canvas") return el(tag, { key, className: props.className });
    if (["img", "source", "br", "hr", "input"].includes(tag)) {
      if (tag === "input") {
        Object.assign(props, { tabIndex: -1, readOnly: true });
        if (props.type === "radio") { props.name = `${props.name}-${ctx.id}`; props.style = { pointerEvents: "none" }; }
        if (props.type === "range") { props.style = { ...props.style, "--f": node.dataset.scrub !== undefined ? `${clockOf(node.closest("[data-clock]")).minutes / 14.4}%` : node.dataset.climb !== undefined ? "0%" : "100%" }; if (node.dataset.scrub !== undefined) { delete props.defaultValue; props.value = clockOf(node.closest("[data-clock]")).minutes; } }
      }
      if (tag === "img") props.loading = undefined;
      return el(tag, props);
    }

    // What the script of the site does on the live page, standing still
    settle(node, props);
    const chooser = node.parentElement?.closest("[data-choose]");
    if (chooser && (tag === "button" || tag === "ul")) {
      const mine = [...chooser.querySelectorAll(tag)].indexOf(node) === (ctx.tab || 0);
      if (tag === "ul") props.hidden = !mine; else props["aria-pressed"] = String(mine);
    }
    // A question is open while its answer, or the question itself, is selected
    if ([...node.children].some((child) => child.dataset.faqQ !== undefined)) turn(props, ctx.sel !== null && (ctx.sel + ".").startsWith(path + "."));
    if (node.dataset.faqQ !== undefined) { delete props.role; delete props.tabIndex; }

    // Buttons, labels and folding questions are plain boxes here: otherwise a space or a click would press them
    let as = tag;
    if (tag === "form") { as = "div"; delete props.action; delete props.method; }
    if (tag === "button" || tag === "label") { as = "span"; add(props, "glf-" + tag); delete props.type; delete props.htmlFor; }
    if (tag === "summary") { as = "div"; add(props, "glf-summary"); }
    if (tag === "details") {
      as = "div";
      const open = node.hasAttribute("open") || (ctx.sel !== null && (ctx.sel + ".").startsWith(path + "."));
      props.open = undefined;
      if (open) props["data-open"] = props.open = "";
      add(props, "glf-details");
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
  const isItem = (node) => isElement(node) && node.namespaceURI !== SVG && free(node) && node.dataset.faqQ === undefined && !["TD", "TH", "SOURCE", "SUMMARY"].includes(node.tagName) && (single.includes(node.tagName) || twins(node).length > 1);

  const label = (node) => {
    const tag = node.tagName;
    if (tag === "IMG" || tag === "PICTURE") return "Photo";
    if (isIcon(node)) return "Icon";
    if (isBtn(node)) return "Button";
    if (node.dataset.glfForm !== undefined) return "Form";
    if (node.dataset.glfSitemap !== undefined) return "List of pages";
    if ([...node.children].some((child) => child.dataset.faqQ !== undefined)) return "Question";
    if (node.dataset.tz !== undefined) return "City";
    if (tag === "INPUT") return "Field";
    if (tag === "LABEL") return "Choice";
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
    [...parent.children].filter((c) => c.tagName === tag.tagName && (items.includes(c) || c.glfNew)).forEach((item, i) => {
      const name = classes[Math.min(i, classes.length - 1)];
      if (name === null) item.removeAttribute("class");
      else item.setAttribute("class", i >= classes.length ? name.replace(/(^|\s)is-on(?=\s|$)/, "") : name);
    });
  };
  const partner = (node) => { // the button that belongs to a list, and the other way round
    const box = node.parentElement?.closest("[data-choose]");
    if (!box) return null;
    const buttons = [...box.querySelectorAll("button")], lists = [...box.querySelectorAll("ul")];
    return lists.includes(node) ? buttons[lists.indexOf(node)] : buttons.includes(node) ? lists[buttons.indexOf(node)] : null;
  };
  const tidy = (root) => {
    // Numbers of steps follow their order; ids stay unique
    root.querySelectorAll("ol").forEach((list) => [...list.children].forEach((item, i) => [...item.querySelectorAll("[aria-hidden=true]")].filter((n) => /^\d+$/.test(n.textContent.trim())).slice(0, 1).forEach((n) => { n.textContent = i + 1; })));
    // Places in a row count from 0; the slider has as many steps as there are cards; one choice is ticked
    root.querySelectorAll("[data-stairs], [data-merge], [data-wire], [data-chat]").forEach((box) => [...box.children].filter((child) => /--k/.test(child.getAttribute("style") || "")).forEach((child, i) => child.style.setProperty("--k", i)));
    root.querySelectorAll("[data-climb]").forEach((slider) => slider.setAttribute("max", Math.max(1, root.querySelectorAll("[data-stairs] > li").length - 1)));
    root.querySelectorAll("fieldset").forEach((set) => { const all = [...set.querySelectorAll("input[type=radio]")]; if (all.length && !all.some((n) => n.hasAttribute("checked"))) all[0].setAttribute("checked", ""); });
    root.querySelectorAll("[data-choose]").forEach((box) => { box.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === 0))); box.querySelectorAll("ul").forEach((list, i) => list.toggleAttribute("hidden", i > 0)); });
    const seen = new Set();
    root.querySelectorAll("[id]").forEach((node) => { let id = node.id, n = 2; while (seen.has(id)) id = `${node.id}-${n++}`; node.id = id; seen.add(id); });
  };
  const copyOf = (node) => {
    const copy = node.cloneNode(true);
    copy.classList.remove("is-on");
    if (!copy.getAttribute("class")) copy.removeAttribute("class");
    copy.removeAttribute("open");
    copy.querySelectorAll("[checked]").forEach((n) => n.removeAttribute("checked"));
    copy.querySelectorAll("[aria-expanded]").forEach((n) => n.setAttribute("aria-expanded", "false"));
    if (copy.hasAttribute("aria-pressed")) copy.setAttribute("aria-pressed", "false");
    copy.glfNew = true;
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
  const TICK = '<i aria-hidden="true" class="grid mt-[-.2rem] size-[2.1rem] place-items-center rounded-md bg-mist text-xs text-cobalt"><svg aria-hidden="true" class="icon"><use href="/assets/icons.svg#check"></use></svg></i>';
  const NEW = {
    p: ["Text", '<p class="mt-4 text-current">New text</p>'],
    h: ["Heading", '<h3 class="mt-[1.6rem] mb-2 text-xl leading-[1.3]">New heading</h3>'],
    b: ["Button", '<div class="flex mt-8 flex-wrap gap-3"><a href="/get-quote/" class="btn gap-[.65rem] bg-cobalt px-[1.4rem] hover:bg-cobalt-dark"><svg aria-hidden="true" class="icon"><use href="/assets/icons.svg#arrow"></use></svg>New button</a></div>'],
    l: ["List with ticks", `<ul class="grid mt-5">${["First point", "Second point"].map((t, i) => `<li class="grid grid-cols-[2.1rem_minmax(0,1fr)] items-start gap-[.9rem] ${i ? "border-t border-line pt-[.72rem]" : "pb-[.72rem]"} leading-[1.5]">${TICK}<span>${t}</span></li>`).join("")}</ul>`],
    i: ["Photo", '<img src="/assets/photos/person-using-laptop-1000.webp" width="1000" height="750" alt="" loading="lazy" class="mt-5 w-full rounded-xl aspect-16/10 object-cover">'],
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
  const SIZE = /^text-(sm|base-sm|base|body|lead|lg|xl|[23]xl|menu|h[1-3]|\[[\d.]+(rem|px|em)\]|\[clamp.*\])$/;
  const SIZES = options([["", "As designed"], ["text-sm", "Small"], ["text-base", "Normal"], ["text-body", "Normal, page text"], ["text-lead", "Large text"], ["text-xl", "Extra large text"], ["text-2xl", "Heading, small"], ["text-h3", "Heading, medium"], ["text-h2", "Heading, section"], ["text-h1", "Heading, page"]]);
  const TONE = /^text-(white(\/\d+)?|midnight|cobalt|amber|ink|slate|haze|green|ochre|current|ice|steel)$/;
  const TONES = options([["", "As designed"], ["text-midnight", "Navy"], ["text-ink", "Dark grey"], ["text-slate", "Grey"], ["text-cobalt", "Blue"], ["text-green", "Green"], ["text-ochre", "Dark orange"], ["text-amber", "Orange, on dark"], ["text-white", "White, on dark"]]);
  const SIDE = /^text-(left|center|right)$/;
  const SIDES = options([["", "As designed"], ["text-left", "Left"], ["text-center", "Center"], ["text-right", "Right"]]);
  // The words in a section are dark or light, so a light section can only get light backgrounds, and a dark one dark ones
  const GROUND = /^bg-(white|mist|mist-light|midnight|cobalt|night)$/;
  const isDark = (root) => /(^|\s)bg-(midnight|cobalt|night)(\s|$)/.test(root.getAttribute("class") || "");
  const groundsFor = (root) => options(isDark(root) ? [["bg-midnight", "Navy"], ["bg-cobalt", "Blue"], ["bg-night", "Dark navy"]] : [["bg-white", "White"], ["bg-mist", "Light blue"], ["bg-mist-light", "Very light blue"]]);
  const SPACES = (side) => options([["", "As designed"], [`${side}-none`, "None"], [`${side}-small`, "Small"], [`${side}-large`, "Large"]]);
  const spaceOf = (node, side) => [...node.classList].find((c) => new RegExp(`^${side}-(none|small|large)$`).test(c)) || "";
  const setSpace = (node, side, value) => swap(node, new RegExp(`^${side}-(none|small|large)$`), value);
  const COLUMNS = /^grid-cols-(?:(\d)|\[repeat\((\d),(?:1fr|minmax\(0,1fr\))\)\])$/;
  const LOOK = /^(bg-(cobalt|white|white\/8|midnight|amber)|text-(white|cobalt|midnight)|hover:bg-\S+|inset-ring(-white\/45)?)$/;
  const LOOKS = options([["bg-cobalt hover:bg-cobalt-dark", "Blue"], ["bg-white text-cobalt hover:bg-ice-hover", "White, for blue sections"], ["bg-white/8 inset-ring inset-ring-white/45 hover:bg-white/18", "Outline, for dark sections"]]);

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
  const ZONES = ["Pacific/Auckland", "Australia/Sydney", "Asia/Tokyo", "Asia/Hong_Kong", "Asia/Singapore", "Asia/Kolkata", "Asia/Dubai", "Europe/Moscow", "Africa/Johannesburg", "Europe/Zurich", "Europe/Berlin", "Europe/London", "America/Sao_Paulo", "America/New_York", "America/Chicago", "America/Los_Angeles"].filter((z) => { try { return new Intl.DateTimeFormat("en", { timeZone: z }); } catch { return false; } });
  const IconGrid = ({ value, onChange }) => el("div", { className: "glf-icons" }, GLF.icons.map((name) => el("button", { key: name, type: "button", title: name, "aria-label": name, "aria-pressed": name === value, onClick: () => onChange(name) },
    el("svg", { width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }, el("use", { href: `${GLF.theme}/assets/icons.svg?v=${GLF.version}#${name}` })))));
  const iconName = (svg) => (svg.querySelector("use")?.getAttribute("href") || "").split("#")[1];
  const setIcon = (svg, name) => svg.querySelector("use").setAttribute("href", `/assets/icons.svg#${name}`);
  const Photo = ({ onSelect, children }) => el(MediaUploadCheck, null, el(MediaUpload, { allowedTypes: ["image"], mode: "browse", onSelect, render: ({ open }) => children(open) }));

  const LinkBox = ({ node, change, close, anchor }) => {
    const [url, setUrl] = useState({ url: node.getAttribute("href") || "", opensInNewTab: node.getAttribute("target") === "_blank" });
    return el(Popover, { anchor, placement: "bottom", onClose: close, focusOnMount: "firstElement", shift: true }, el("div", { className: "glf-link" }, el(LinkControl, {
      value: url, forceIsEditingLink: !url.url, onChange: (next) => {
        setUrl(next);
        change((a) => { a.setAttribute("href", store(next.url || "#")); next.opensInNewTab ? (a.setAttribute("target", "_blank"), a.setAttribute("rel", "noopener")) : (a.removeAttribute("target"), a.removeAttribute("rel")); });
      },
    })));
  };

  /* Any color and size, beside the looks of the design. Kept in the style of the part, stronger than the design */
  const styled = (node, name, value) => { value ? node.style.setProperty(name, value, "important") : node.style.removeProperty(name); if (!node.getAttribute("style")) node.removeAttribute("style"); };
  const numberOf = (value) => (value.match(/\d+(\.\d+)?/) || [""])[0];
  const AnyColor = ({ label, value, onChange }) => el("div", { className: "glf-any" },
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

  function Controls({ root, sel, setSel, update }) {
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
    const form = root.querySelector("[data-glf-form]");
    const textPart = real && !photo && !isIcon(real) && real.namespaceURI !== SVG && real.tagName !== "INPUT" ? real : null;
    const field = real && real.tagName === "INPUT" && real.hasAttribute("placeholder") ? real : null;
    const plan = root.querySelector("[data-run]");
    const city = item && item.closest("[data-tz]"), bar = item && item.closest("[data-a]");
    const grid = item && item.parentElement && item.parentElement !== root ? (item.parentElement.getAttribute("class") || "").split(/\s+/).filter((c) => COLUMNS.test(c)).at(-1) : null;
    const hasBanner = /isolate|banner/.test(root.getAttribute("class") || "") || root.querySelector("[data-glf-form]");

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
        root.querySelector("[data-glf-sitemap]") && el(PanelBody, { title: "List of pages" }, el("p", { className: "glf-note" }, "This list makes itself. A new page appears here when it is published and goes when it is deleted. Its category is in the sidebar of that page, under Page.")),
        form && el(PanelBody, { title: "Form" },
          el(SelectControl, { ...more, label: "Which form", value: form.dataset.glfForm, options: Object.entries(GLF.forms).map(([value, { name }]) => ({ value, label: name })), onChange: (id) => change(form, (n) => { n.dataset.glfForm = id; }) }),
          el(Button, { variant: "secondary", href: `${GLF.panel}#forms`, target: "_blank" }, "Change the fields")),

        !real && el(PanelBody, { title: "How to change this section" }, el("p", { className: "glf-note" }, "Click a text and type. Click a photo, icon, button or card to see what you can do with it. The toolbar copies, moves and removes it.")),

        textPart && el(PanelBody, { title: `Selected: ${label(real)}` },
          el(SelectControl, { ...more, label: "Text size", value: current(real, SIZES), options: SIZES, onChange: (v) => change(real, (n) => swap(n, v ? SIZE : /^text-(sm|base|body|lead|xl|2xl|h[1-3])$/, v)) }),
          el(SelectControl, { ...more, label: "Color", value: current(real, TONES), options: TONES, onChange: (v) => change(real, (n) => swap(n, TONE, v)) }),
          el(SelectControl, { ...more, label: "Align", value: current(real, SIDES), options: SIDES, onChange: (v) => change(real, (n) => swap(n, SIDE, v)) }),
          /^H[1-4]$/.test(real.tagName) && el(SelectControl, { ...more, label: "Heading level (for search engines; the look stays)", value: real.tagName, options: ["H1", "H2", "H3", "H4"].map((value) => ({ value, label: value })), onChange: (v) => change(real, (n) => { const next = n.ownerDocument.createElement(v); [...n.attributes].forEach((a) => next.setAttribute(a.name, a.value)); next.append(...n.childNodes); n.replaceWith(next); }) })),

        isBtn(link) && !/max-h-14/.test(link.className) && el(PanelBody, { title: "Button" }, el(SelectControl, { ...more, label: "Look", value: current(link, LOOKS), options: LOOKS, onChange: (v) => change(link, (n) => swap(n, LOOK, v)) })),

        field && el(PanelBody, { title: "Selected: Field" }, el(TextControl, { ...more, label: "Example text in the field", value: field.getAttribute("placeholder"), onChange: (v) => change(field, (n) => n.setAttribute("placeholder", v)) })),

        photo && el(PanelBody, { title: "Selected: Photo" }, el(TextControl, { ...more, label: "Description for search engines and screen readers", help: "Leave empty when the photo is only decoration.", value: photo.getAttribute("alt") || "", onChange: (v) => change(photo, (n) => n.setAttribute("alt", v)) })),

        city && el(PanelBody, { title: "City" },
          el(SelectControl, { ...more, label: "Time zone", value: city.dataset.tz, options: options((ZONES.includes(city.dataset.tz) ? ZONES : [city.dataset.tz, ...ZONES]).map((z) => [z, z.split("/")[1].replace("_", " ")])), onChange: (v) => change(city, (n) => { n.dataset.tz = v; }) }),
          ["Opens at (hour)", "Closes at (hour)"].map((title, k) => el(TextControl, { ...more, key: k, type: "number", min: 0, max: 24, label: title, value: hoursOf(city, twins(city).indexOf(city))[k], onChange: (v) => change(city, (n) => { const hours = hoursOf(n, twins(n).indexOf(n)); hours[k] = Math.max(0, Math.min(24, +v || 0)); n.dataset.hours = hours.join("-"); }) }))),

        plan && el(PanelBody, { title: "Timeline" },
          bar ? [["a", "Starts at (% of the line)"], ["w", "Length (% of the line)"]].map(([key, title]) => el(TextControl, { ...more, key, type: "number", min: 0, max: 100, label: title, help: "The two days are the first 60%.", value: bar.dataset[key], onChange: (v) => change(bar, (n) => {
            n.dataset[key] = Math.max(0, Math.min(100, +v || 0));
            const line = n.querySelector("i:last-child");
            swap(line, /^(ml|w)-\[\d+%\]$/, "");
            line.style.marginLeft = `${n.dataset.a}%`;
            line.style.width = `${n.dataset.w}%`;
          }) })) : el("p", { className: "glf-note" }, "Click a line of the plan to change where it starts and how long it takes."),
          [["hour", "Word before the hour"], ["after", "Text after the two days"], ["ready", "Text at the end"]].map(([key, title]) => el(TextControl, { ...more, key, label: title, value: plan.dataset[key] ?? RUN[key], onChange: (v) => change(plan, (n) => { n.dataset[key] = v; }) }))),

        real && el(AnyLook, { node: real, apply: (run) => change(real, run) }),

        item && el(PanelBody, { title: `${label(item)}: place and devices` },
          grid && el(SelectControl, { ...more, label: "Next to each other on wide screens", value: grid.match(COLUMNS)[1] || grid.match(COLUMNS)[2], options: [1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: String(n) })), onChange: (v) => change(item.parentElement, (n) => swap(n, COLUMNS, `grid-cols-${v}`)) }),
          [["hide-d", "Hide on desktop"], ["hide-t", "Hide on tablet"], ["hide-m", "Hide on phone"]].map(([name, title]) => el(ToggleControl, { __nextHasNoMarginBottom: true, key: name, label: title, checked: item.classList.contains(name), onChange: () => change(item, (n) => n.classList.toggle(name)) }))),

        photos.length > 0 && el(PanelBody, { title: `Photos in this section (${photos.length})`, initialOpen: photos.length < 5 }, photos.map((img, i) => el("div", { key: i, className: "glf-photo" }, el("img", { src: show(img.getAttribute("src")), alt: "" }),
          el(Photo, { onSelect: (media) => update(async (copy) => setPhoto(at(copy, pathOf(root, img)), media)), children: (open) => el(Button, { variant: "secondary", onClick: open }, "Replace") })))),

        el(PanelBody, { title: "Section: look and devices", initialOpen: !real },
          !hasBanner && el(SelectControl, { ...more, label: "Background", value: current(root, groundsFor(root)) || "bg-white", options: groundsFor(root), onChange: (v) => update((copy) => swap(copy, GROUND, v)) }),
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
    const [tab, setTab] = useState(0);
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
        const node = at(copy, path), radio = node.closest("label")?.querySelector("input[type=radio]");
        node.innerHTML = value;
        if (radio) radio.setAttribute("value", node.textContent.trim()); // what is sent is what is written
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
      const choose = node.closest("[data-choose] button");
      if (choose) setTab([...choose.closest("[data-choose]").querySelectorAll("button")].indexOf(choose));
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
    const props = useBlockProps({ ...own, className: `${own.className || ""} glf-section`, onClickCapture: click, onPointerEnter: () => setNear(true), onPointerLeave: () => setNear(false) });
    if (!root) return el("section", props, el("p", { className: "glf-empty" }, "This section is empty. Remove it, or undo."));
    settle(root, props);
    const ctx = { live, sel, tab, write, id: clientId };
    const children = [...root.childNodes].map((child, i) => draw(child, String(i), ctx, i));
    return el(Fragment, null, isSelected && el(Controls, { root, sel, setSel, update }), el("section", props, ...children));
  }

  const box = (d) => el("svg", { viewBox: "0 0 24 24", width: 24, height: 24, stroke: "currentColor", strokeWidth: 1.6, style: { fill: "none" } }, el("path", { d }));
  const ICONS = {
    "glf-top": box("M4 5h16v9H4zM7 9h7M7 11.5h4M4 18h16"), "glf-text": box("M4 6h7v12H4zM14 8h6M14 12h6M14 16h4"), "glf-cards": box("M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z"),
    "glf-data": box("M5 19V11M10 19V5M15 19v-6M20 19V8"), "glf-action": box("M4 8h16v8H4zM8 12h7M13 10l2 2-2 2"),
  };
  registerBlockType("glf/section", {
    apiVersion: 3, title: "Section", category: "glf-text", icon: ICONS["glf-text"], description: "A section of the site. Click a text to type, or a photo, icon or card to change it.",
    attributes: { html: { type: "string", source: "raw" } },
    supports: { html: true, className: false, customClassName: false, renaming: true, inserter: true },
    variations: GLF.library.map((s, i) => ({ name: s.slug, title: s.title, category: s.group, icon: ICONS[s.group], isDefault: i === 0, attributes: { html: s.html, metadata: { name: s.title } }, scope: ["inserter"], example: { attributes: { html: s.html }, viewportWidth: 1280 } })),
    edit: Edit,
    save: ({ attributes }) => el(RawHTML, null, attributes.html),
  });
})(window.wp);
