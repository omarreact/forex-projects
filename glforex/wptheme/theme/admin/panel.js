/**
 * The Site Panel. Plain JavaScript on the React that WordPress brings.
 *
 *   1 State and saving     2 Fields     3 Lists     4 Preview     5 Tabs     6 The screen
 */
(function (wp) {
  const { createElement: el, Fragment, useState, useEffect, useRef, useContext, createContext, createRoot } = wp.element;
  const { Button, TextControl, TextareaControl, ToggleControl, SelectControl, Dropdown, ColorPicker, RangeControl, Modal, Spinner } = wp.components;
  const GLF = window.GLF;
  const api = (path, options = {}) => wp.apiFetch({ path: `/glf/v1${path}`, ...options });
  const more = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };
  const Panel = createContext();
  const DEVICES = [["d", "Desktop", 1280], ["t", "Tablet", 820], ["m", "Phone", 390]];

  /* ---------- 1 State ---------- */
  const pick = (object, path) => path.split(".").reduce((value, key) => value?.[key], object);
  const put = (object, [key, ...rest], value) => {
    // An empty list from PHP may stand for named values: those need an object
    const copy = Array.isArray(object) && /^\d+$/.test(key) ? [...object] : { ...object };
    copy[key] = rest.length ? put(copy[key] ?? {}, rest, value) : value;
    return copy;
  };
  const show = (url) => (/^\/assets\/(photos|video)\//.test(url) ? GLF.media + url : /^\/assets\//.test(url) ? GLF.theme + url : /^\/(?!\/)/.test(url) ? GLF.base + url : url);
  const store = (url) => { for (const start of [GLF.theme, GLF.home.replace(/\/$/, "")]) if (url.startsWith(start + "/")) return url.slice(start.length); return url; };
  const useField = (path) => { const { settings, set } = useContext(Panel); return [pick(settings, path), (value) => set(path, value)]; };

  /* ---------- 2 Fields ---------- */
  const Text = ({ path, label, help, type, placeholder }) => { const [value, set] = useField(path); return el(TextControl, { ...more, label, help, type, placeholder, value: value ?? "", onChange: set }); };
  const Area = ({ path, label, help, rows = 3 }) => { const [value, set] = useField(path); return el(TextareaControl, { __nextHasNoMarginBottom: true, label, help, rows, value: value ?? "", onChange: set }); };
  const Switch = ({ path, label, help, flip }) => { const [value, set] = useField(path); return el(ToggleControl, { __nextHasNoMarginBottom: true, label, help, checked: flip ? !value : !!value, onChange: (on) => set(flip ? !on : on) }); };
  const Choice = ({ path, label, help, options }) => { const [value, set] = useField(path); return el(SelectControl, { ...more, label, help, value: String(value ?? ""), options: options.map(([value, label]) => ({ value, label })), onChange: set }); };
  const Size = ({ path, label, unit = "px", hint }) => {
    const [value, set] = useField(path);
    return el("div", { className: "glf-size" }, el(TextControl, { ...more, type: "number", label: `${label} (${unit})`, value: value ?? "", placeholder: hint ? String(hint) : "as designed", onChange: set }),
      value !== "" && value != null && el(Button, { size: "small", variant: "link", onClick: () => set("") }, "As designed"));
  };
  const Slide = ({ path, label, min = 0, max = 100 }) => { const [value, set] = useField(path); return el(RangeControl, { ...more, label, min, max, value: Number(value ?? max), onChange: set }); };
  const Color = ({ path, label, start }) => {
    const [value, set] = useField(path);
    return el("div", { className: "glf-color" },
      el(Dropdown, { renderToggle: ({ onToggle, isOpen }) => el("button", { type: "button", onClick: onToggle, "aria-expanded": isOpen, className: "glf-swatch", "aria-label": `Choose: ${label}`, style: { background: value || start || "transparent" } }), renderContent: () => el(ColorPicker, { color: value || start || "#ffffff", enableAlpha: false, onChange: set }) }),
      el("span", null, label, el("small", null, value || start || "as designed")),
      value && value !== start && el(Button, { size: "small", variant: "link", onClick: () => set("") }, "Reset"));
  };
  const chooseFile = (title, type, done) => {
    const frame = wp.media({ title, library: { type }, multiple: false });
    frame.on("select", () => done(frame.state().get("selection").first().toJSON()));
    frame.on("open", () => frame.content.mode("browse"));
    frame.open();
  };
  const Picture = ({ path, label, help, width, height, alt, size }) => {
    const { settings, set } = useContext(Panel);
    const value = pick(settings, path);
    return el("div", { className: "glf-picture" }, el("div", { className: "glf-label" }, label),
      value ? el("img", { src: show(value), alt: "" }) : el("div", { className: "glf-none" }, "No picture"),
      el("div", { className: "glf-row" },
        el(Button, { variant: "secondary", onClick: () => chooseFile(label, "image", (file) => {
          const best = (size && file.sizes?.[size]) || file;
          set({ [path]: store(best.url), ...(width && { [width]: best.width || 0, [height]: best.height || 0 }), ...(alt && file.alt && { [alt]: file.alt }) });
        }) }, value ? "Replace" : "Choose"),
        value && el(Button, { variant: "tertiary", isDestructive: true, onClick: () => set(path, "") }, "Remove")),
      help && el("p", { className: "glf-help" }, help));
  };
  const Icon = ({ path, label = "Icon", empty }) => {
    const [value, set] = useField(path);
    const draw = (name) => el("svg", { width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }, el("use", { href: `${GLF.theme}/assets/icons.svg#${name}` }));
    return el("div", { className: "glf-icon" }, el("div", { className: "glf-label" }, label), el(Dropdown, {
      renderToggle: ({ onToggle, isOpen }) => el(Button, { variant: "secondary", onClick: onToggle, "aria-expanded": isOpen, "aria-label": `Choose icon, now ${value || "none"}` }, value ? draw(value) : "None"),
      renderContent: ({ onClose }) => el("div", { className: "glf-icons" }, empty && el("button", { type: "button", onClick: () => { set(""); onClose(); } }, "–"), GLF.icons.map((name) => el("button", { key: name, type: "button", title: name, "aria-label": name, "aria-pressed": name === value, onClick: () => { set(name); onClose(); } }, draw(name)))),
    }));
  };
  const Link = ({ path, label = "Goes to" }) => {
    const { pages } = useContext(Panel);
    const [value, set] = useField(path);
    return el("div", null, el(TextControl, { ...more, label, list: "glf-addresses", value: value ?? "", placeholder: "/page/ or https://", help: value && /^\/[^/]/.test(value) && pages.length && !/^\/(assets|wp-content)\//.test(value) && !pages.some((p) => store(p.url) === value.replace(/[?#].*$/, "")) ? "There is no page at this address." : undefined, onChange: set }));
  };
  const Hide = ({ path }) => {
    const [value = [], set] = useField(path);
    return el("div", { className: "glf-hide" }, el("div", { className: "glf-label" }, "Show on"), DEVICES.map(([key, name]) => el("label", { key }, el("input", { type: "checkbox", checked: !(value || []).includes(key), onChange: () => set((value || []).includes(key) ? value.filter((d) => d !== key) : [...(value || []), key]) }), name)));
  };
  const Box = ({ title, about, children, open = true }) => { const [on, setOn] = useState(open); return el("section", { className: "glf-box" }, el("h2", null, el("button", { type: "button", "aria-expanded": on, onClick: () => setOn(!on) }, title, el("span", { "aria-hidden": true }, on ? "–" : "+"))), on && el("div", { className: "glf-body" }, about && el("p", { className: "glf-help" }, about), children)); };
  const Pair = ({ children }) => el("div", { className: "glf-pair" }, children);

  /** Settings that differ per device, with the device chosen at the top. The preview follows. */
  const Devices = ({ title, about, children }) => {
    const { device, setDevice } = useContext(Panel);
    return el(Box, { title, about }, el("div", { className: "glf-devices", role: "group", "aria-label": "Device" }, DEVICES.map(([key, name]) => el("button", { key, type: "button", "aria-pressed": key === device, onClick: () => setDevice(key) }, name))), children(device));
  };

  /* ---------- 3 Lists: open, copy, move, remove, add ---------- */
  const Items = ({ path, name, title, fresh, children, max = 99 }) => {
    const [items, set] = useField(path);
    const [open, setOpen] = useState(null);
    const move = (i, step) => { const next = [...items]; [next[i], next[i + step]] = [next[i + step], next[i]]; set(next); setOpen(open === i ? i + step : open); };
    return el("div", { className: "glf-items" },
      items.map((item, i) => el("div", { key: i, className: "glf-item" },
        el("div", { className: "glf-item-head" },
          el("button", { type: "button", className: "glf-item-name", "aria-expanded": open === i, onClick: () => setOpen(open === i ? null : i) }, title(item) || `${name} ${i + 1}`),
          el(Button, { size: "small", icon: "arrow-up-alt2", label: "Move up", disabled: !i, onClick: () => move(i, -1) }),
          el(Button, { size: "small", icon: "arrow-down-alt2", label: "Move down", disabled: i === items.length - 1, onClick: () => move(i, 1) }),
          el(Button, { size: "small", icon: "admin-page", label: "Copy", disabled: items.length >= max, onClick: () => { const next = [...items]; next.splice(i + 1, 0, JSON.parse(JSON.stringify(item))); set(next); setOpen(i + 1); } }),
          el(Button, { size: "small", icon: "trash", label: "Remove", onClick: () => { set(items.filter((_, k) => k !== i)); setOpen(null); } })),
        open === i && el("div", { className: "glf-item-body" }, children(`${path}.${i}`, item)))),
      items.length < max && el(Button, { variant: "secondary", onClick: () => { set([...items, typeof fresh === "function" ? fresh(items) : JSON.parse(JSON.stringify(fresh))]); setOpen(items.length); } }, `Add ${name}`));
  };

  /* ---------- 4 Preview ---------- */
  /** A page of the site in a frame, made small enough to fit. children: buttons for the bar above it. */
  function Screen({ frame, src, onLoad, children }) {
    const { device, setDevice } = useContext(Panel);
    const room = useRef(), [scale, setScale] = useState(1), [height, setHeight] = useState(600);
    const width = DEVICES.find(([key]) => key === device)[2];
    useEffect(() => {
      const fit = () => { const box = room.current.getBoundingClientRect(); setScale(Math.min(1, box.width / width)); setHeight(box.height); };
      fit();
      const watch = new ResizeObserver(fit);
      watch.observe(room.current);
      return () => watch.disconnect();
    }, [width]);
    return el("aside", { className: "glf-preview", "aria-label": "Preview" },
      el("div", { className: "glf-preview-bar" },
        el("div", { className: "glf-devices", role: "group", "aria-label": "Screen" }, DEVICES.map(([key, name]) => el("button", { key, type: "button", "aria-pressed": key === device, onClick: () => setDevice(key) }, name))), children),
      el("div", { className: "glf-screen", ref: room }, el("iframe", { ref: frame, title: "Your site with these settings", src, onLoad, style: { width, height: height / scale, transform: `translateX(-50%) scale(${scale})` } })));
  }

  /** The blog or its newest article. A change loads the page again, at the same place. */
  function BlogPreview({ settings }) {
    const [view, setView] = useState("list"), [src, setSrc] = useState(""), frame = useRef(), place = useRef(0), timer = useRef();
    useEffect(() => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => api("/draft", { method: "POST", data: { settings } }).then(() => {
        place.current = frame.current?.contentWindow?.scrollY || 0;
        setSrc(`${GLF.previewBlog[view]}&t=${Date.now()}`);
      }).catch(() => {}), src ? 500 : 0);
      return () => clearTimeout(timer.current);
    }, [settings, view]);
    const loaded = () => {
      const page = frame.current.contentWindow;
      page.scrollTo(0, place.current);
      page.document.addEventListener("click", (event) => { if (event.target.closest("a")) event.preventDefault(); }, true);
    };
    return el(Screen, { frame, src: src || undefined, onLoad: src ? loaded : undefined }, GLF.previewBlog.post && el("div", { className: "glf-devices", role: "group", "aria-label": "Page" }, [["list", "List"], ["post", "Article"]].map(([key, name]) => el("button", { key, type: "button", "aria-pressed": key === view, onClick: () => { place.current = 0; setView(key); } }, name))));
  }

  function Preview({ part, settings }) {
    const { device } = useContext(Panel);
    const frame = useRef(), timer = useRef();
    const [ready, setReady] = useState(0), [menu, setMenu] = useState(false);

    const fill = (data) => {
      const doc = frame.current?.contentDocument;
      if (!doc?.body) return;
      const swap = (name, html, before) => {
        const old = doc.querySelector(`[data-part=${name}]`);
        const box = doc.createElement("template");
        box.innerHTML = html;
        const fresh = box.content.firstElementChild;
        if (old && fresh) { if (old.outerHTML !== html) old.replaceWith(fresh); } else if (old) old.remove(); else if (fresh) before(fresh);
      };
      swap("header", data.header);
      swap("footer", data.footer);
      swap("legal", data.legal, (node) => doc.querySelector("[data-part=footer]").after(node));
      // Pages have a closing band of their own: the one of the articles is shown while it is worked on
      swap("band", part === "band" ? data.band : "", (node) => doc.querySelector("[data-part=footer]").before(node));
      doc.querySelectorAll("[data-part=header] img[data-src]").forEach((img) => { img.src = img.dataset.src; });
      let own = doc.getElementById("glf-own");
      if (!own) { own = doc.createElement("style"); own.id = "glf-own"; doc.head.append(own); }
      own.textContent = data.css;
      const phone = device === "m";
      doc.querySelectorAll("[data-footer-links] details").forEach((d) => { d.open = !phone; });
      open(menu);
      // The first social link calls for a script that the page did not need when it opened
      if (doc.querySelector("[data-social]") && !doc.getElementById("glf-social")) doc.head.append(Object.assign(doc.createElement("script"), { id: "glf-social", type: "module", src: `${GLF.theme}/assets/js/social.js?v=${GLF.version}` }));
      doc.dispatchEvent(new doc.defaultView.Event("site-header"));
      if (part === "footer" || part === "band") doc.defaultView.scrollTo(0, doc.body.scrollHeight); // changes may make it longer
    };
    const open = (state) => {
      const doc = frame.current?.contentDocument, header = doc?.querySelector("[data-part=header]");
      if (!header) return;
      header.classList.toggle("is-menu", state && device !== "d");
      header.classList.toggle("is-clear", !state && doc.defaultView.scrollY < 24);
      header.querySelectorAll("[data-menu-group]").forEach((group, i) => group.classList.toggle("is-on", state && i === 0));
    };
    useEffect(() => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => api("/draft", { method: "POST", data: { settings } }).then(fill).catch(() => {}), ready ? 250 : 0);
      return () => clearTimeout(timer.current);
    }, [settings, ready, part]);
    useEffect(() => { open(menu); }, [menu, device]);

    // The preview carries the complete design, because a new setting may need a rule the page did not have
    const loaded = () => {
      const doc = frame.current.contentDocument;
      const css = doc.createElement("link");
      css.rel = "stylesheet";
      css.href = `${GLF.theme}/assets/site.css`;
      css.onload = () => setReady((n) => n + 1);
      doc.getElementById("glf-css")?.after(css); // after it: the complete design decides which rule wins
      if (!css.isConnected) doc.head.prepend(css), setReady((n) => n + 1);
      doc.addEventListener("click", (event) => {
        if (event.target.closest("a")) event.preventDefault();
        const group = event.target.closest("[data-menu-group]"), more = event.target.closest("[data-unfold]");
        if (event.target.closest("[data-burger]")) { event.stopPropagation(); setMenu((on) => !on); }
        else if (more) { event.stopPropagation(); more.closest("[data-service]").classList.toggle("is-unfold"); }
        else if (group && event.target.closest("[aria-controls]")) { event.stopPropagation(); const on = !group.classList.contains("is-on"); doc.querySelectorAll("[data-menu-group]").forEach((g) => g.classList.toggle("is-on", g === group && on)); }
      }, true);
      if (part === "footer" || part === "band") doc.defaultView.scrollTo(0, doc.body.scrollHeight);
    };
    useEffect(() => { const w = frame.current?.contentWindow; if (w && ready) w.scrollTo({ top: part === "footer" || part === "band" ? w.document.body.scrollHeight : 0, behavior: "smooth" }); }, [part, ready, device]);

    return el(Screen, { frame, src: GLF.preview, onLoad: loaded },
      part === "header" && el(Button, { size: "small", variant: "secondary", "aria-pressed": menu, onClick: () => setMenu(!menu) }, menu ? "Close the menu" : "Open the menu"));
  }

  /* ---------- 5 Tabs ---------- */
  const Brand = () => {
    const { settings } = useContext(Panel);
    return el(Fragment, null,
      el(Box, { title: "Logo", about: "Used in the header and the footer. Its size per device is under Header and Footer." },
        el(Choice, { path: "brand.type", label: "Kind of logo", options: [["symbol", "Symbol with text"], ["image", "Picture"]] }),
        settings.brand.type === "image" ? el(Pair, null,
          el(Picture, { path: "brand.image", label: "Logo", help: "SVG, PNG or WebP on a transparent background. At least 80 px high.", width: "brand.image_w", height: "brand.image_h" }),
          el(Picture, { path: "brand.dark", label: "Light logo, for on top of photos", help: "The header lies over the photo at the top of a page. Empty: the same logo.", width: "brand.dark_w", height: "brand.dark_h" }))
          : el(Pair, null, el(Text, { path: "brand.first", label: "First words" }), el(Text, { path: "brand.second", label: "Last word, in italics" })),
        el(Text, { path: "brand.alt", label: "Company name for screen readers" })),
      el(Box, { title: "Browser icon and sharing picture" }, el(Pair, null,
        el(Picture, { path: "brand.icon", label: "Browser icon", help: "Square, at least 192 px. Empty: the icon of the design." }),
        el(Picture, { path: "brand.share", label: "Picture when a page is shared", help: "1200 x 630 px. Empty: the picture of the design." }))));
  };

  const links = (path) => el(Items, { path, name: "link", title: (l) => l.label, fresh: { label: "New link", url: "/", hide: [] } }, (link) => el(Fragment, null, el(Pair, null, el(Text, { path: `${link}.label`, label: "Name" }), el(Link, { path: `${link}.url` })), el(Hide, { path: `${link}.hide` })));

  // The number and the name are the same in both places; each place has its own switch
  const Chat = (place, where) => el(Box, { title: "WhatsApp and Telegram", about: "Round buttons that open a chat. An empty field hides its button." },
    el(Pair, null, el(Text, { path: "chat.whatsapp", label: "WhatsApp number", help: "With country code, like +44 7000 000000." }), el(Text, { path: "chat.telegram", label: "Telegram name", help: "Like @name, or the t.me address." })),
    el(Switch, { path: `chat.${place}`, label: `Show in the ${where}` }));

  // Social links: one list for header and footer. An empty icon follows from the address, as in glf_social_name()
  const brandOf = ({ icon, url = "" }) => {
    if (GLF.social[icon]) return icon;
    const at = url.toLowerCase(), host = (at.match(/^https?:\/\/(?:www\.)?([^/?#:]+)/) || [])[1] || "";
    return Object.keys(GLF.social).find((name) => GLF.social[name].at.some((part) => (part.endsWith(":") ? at.startsWith(part) : host === part || host.endsWith(`.${part}`)))) || "link";
  };
  const Badge = ({ name, image }) => {
    const { color, ink = "#fff", box, path } = GLF.social[name];
    return el("span", { className: "glf-badge", style: { background: image ? "#fff" : color, color: ink } }, image ? el("img", { src: show(image), alt: "" }) : el("svg", { viewBox: box, width: 18, height: 18, fill: "currentColor", "aria-hidden": true }, el("path", { d: path })));
  };
  const SocialIcon = ({ path, item }) => {
    const { set } = useContext(Panel), name = brandOf(item);
    const choose = (icon) => set({ [`${path}.icon`]: icon, [`${path}.image`]: "" });
    return el("div", { className: "glf-icon" }, el("div", { className: "glf-label" }, "Icon"), el(Dropdown, {
      renderToggle: ({ onToggle, isOpen }) => el("button", { type: "button", className: "glf-badge-button", onClick: onToggle, "aria-expanded": isOpen }, el(Badge, { name, image: item.image }), item.image ? "Own picture" : GLF.social[item.icon] ? GLF.social[name].label : `Automatic: ${GLF.social[name].label}`),
      renderContent: ({ onClose }) => el("div", { className: "glf-badges" },
        el(Button, { variant: "secondary", size: "small", onClick: () => { choose(""); onClose(); } }, "Automatic, from the address"),
        el("div", null, Object.entries(GLF.social).map(([key, { label }]) => el("button", { key, type: "button", title: label, "aria-label": label, "aria-pressed": key === item.icon && !item.image, onClick: () => { choose(key); onClose(); } }, el(Badge, { name: key }))))),
    }));
  };
  const Social = (place) => el(Box, { title: "Social links, with icons", about: `Round icons beside WhatsApp and Telegram. One list for the header and the footer: each link has a switch for both.${place === "header" ? " Icons that have no room go behind a + button; on phones they are in the menu." : ""}` },
    el(Items, { path: "footer.social", name: "social link", title: (l) => el("span", { className: "glf-badge-name" }, el(Badge, { name: brandOf(l), image: l.image }), l.label || GLF.social[brandOf(l)].label), fresh: { icon: "", label: "", url: "https://", image: "", no_bar: false, no_foot: false } }, (link, item) => el(Fragment, null,
      el(Pair, null, el(SocialIcon, { path: link, item }), el(Link, { path: `${link}.url`, label: "Address" })),
      el(Text, { path: `${link}.label`, label: "Name", placeholder: GLF.social[brandOf(item)].label, help: "Shown when you point at the icon, and read aloud to blind visitors." }),
      el("div", { className: "glf-switches" }, el(Switch, { path: `${link}.no_bar`, label: "Show in the header", flip: true }), el(Switch, { path: `${link}.no_foot`, label: "Show in the footer", flip: true })),
      el(Picture, { path: `${link}.image`, label: "Own picture instead of the icon", help: "For a service that is not in the list. Square, at least 80 x 80.", size: "thumbnail" }))),
    place === "footer" && el(Choice, { path: "footer.social_look", label: "Look in the footer", options: [["", "Icons"], ["named", "Icons with names"], ["text", "Names only"]] }));

  const Header = () => {
    const { settings } = useContext(Panel);
    const image = settings.brand.type === "image";
    return el(Fragment, null,
      el(Box, { title: "Menu", about: "Each item opens a panel: services with a photo and the pages below them, then ordinary links. An item without either is a plain link." },
        el(Items, { path: "header.menu", name: "menu item", title: (g) => g.label, max: 9, fresh: { label: "New item", url: "/", bar: true, services: [], links: [], hide: [] } }, (path, group) => el(Fragment, null,
          el(Pair, null, el(Text, { path: `${path}.label`, label: "Name" }), !(group.services || []).length && !(group.links || []).length && el(Link, { path: `${path}.url` })),
          el("h3", null, "Services, with photo"),
          el(Items, { path: `${path}.services`, name: "service", title: (l) => l.label, max: 4, fresh: { label: "New service", url: "/", icon: "layers", image: "", width: 0, height: 0, links: [], hide: [] } }, (service) => el(Fragment, null,
            el(Pair, null, el(Text, { path: `${service}.label`, label: "Name" }), el(Link, { path: `${service}.url` })),
            el(Pair, null, el(Picture, { path: `${service}.image`, label: "Photo (desktop)", width: `${service}.width`, height: `${service}.height`, size: "medium_large" }), el(Icon, { path: `${service}.icon`, empty: true })),
            el("h3", null, "Pages below it"), links(`${service}.links`), el(Hide, { path: `${service}.hide` }))),
          el("h3", null, "Ordinary links"),
          el(Items, { path: `${path}.links`, name: "link", title: (l) => l.label, fresh: { label: "New link", url: "/", icon: "arrow", text: "", hide: [] } }, (link) => el(Fragment, null,
            el(Pair, null, el(Text, { path: `${link}.label`, label: "Name" }), el(Link, { path: `${link}.url` })),
            el(Text, { path: `${link}.text`, label: "Short description (desktop)" }), el(Pair, null, el(Icon, { path: `${link}.icon`, empty: true }), el(Hide, { path: `${link}.hide` })))),
          el(Switch, { path: `${path}.bar`, label: "Show the line at the bottom of the panel (desktop)" }),
          el(Hide, { path: `${path}.hide` })))),
      el(Box, { title: "Button" }, el(Pair, null, el(Text, { path: "header.button.label", label: "Text (empty: no button)" }), el(Link, { path: "header.button.url" }))),
      el(Box, { title: "Line at the bottom of the menu panels", open: false }, el(Pair, null, el(Text, { path: "header.bar.text", label: "Text" }), el(Text, { path: "header.bar.link", label: "Link in the text" }), el(Link, { path: "header.bar.link_url", label: "Link goes to" }), el(Text, { path: "header.bar.label", label: "Link on the right" }), el(Link, { path: "header.bar.url", label: "Link on the right goes to" }))),
      Chat("bar", "header"),
      Social("header"),
      el(Devices, { title: "Size, place and visibility per device", about: "Empty fields keep the design." }, (d) => { const p = `header.devices.${d}`; return el(Fragment, null,
        el(Pair, null, image ? el(Size, { path: `${p}.height`, label: "Logo height", hint: 44 }) : el(Fragment, null, el(Size, { path: `${p}.icon`, label: "Logo symbol", hint: 30 }), el(Size, { path: `${p}.text`, label: "Logo text", hint: 17 })),
          el(Size, { path: `${p}.pad`, label: "Space above and below", hint: 9 }), el(Size, { path: `${p}.menu`, label: "Menu text", hint: d === "d" ? 17 : 18 }), el(Size, { path: `${p}.gap`, label: d === "d" ? "Space between menu items" : "Height of menu rows, extra", hint: d === "d" ? 30 : 0 }), el(Size, { path: `${p}.button`, label: "Button text", hint: d === "d" ? 20 : 16 })),
        el(Pair, null, el(Color, { path: `${p}.bg`, label: "Background of the bar" }), el(Color, { path: `${p}.color`, label: "Logo and menu text" })),
        el(Pair, null, el(Choice, { path: `${p}.stick`, label: "While scrolling", options: [["", "Stay on top (design)"], ["static", "Scroll away"]] }), d === "d" && el(Choice, { path: `${p}.place`, label: "Menu place", options: [["", "As designed"], ["left", "Next to the logo"], ["center", "Center"], ["right", "Next to the button"]] })),
        el("div", { className: "glf-switches" }, el(Switch, { path: `${p}.hide_icon`, label: image ? "Logo picture" : "Logo symbol", flip: true }), !image && el(Switch, { path: `${p}.hide_text`, label: "Logo text", flip: true }), el(Switch, { path: `${p}.hide_menu`, label: d === "d" ? "Menu" : "Menu button", flip: true }), el(Switch, { path: `${p}.hide_chat`, label: "WhatsApp and Telegram", flip: true }), el(Switch, { path: `${p}.hide_social`, label: "Social links", flip: true }), el(Switch, { path: `${p}.hide_button`, label: "Button", flip: true, help: d === "m" ? "On small phones it is inside the menu." : undefined }))); }));
  };

  const Footer = () => {
    const { settings } = useContext(Panel);
    const image = settings.brand.type === "image";
    return el(Fragment, null,
      el(Box, { title: "Text" }, el(Area, { path: "footer.blurb", label: "Text under the logo" }), el(Pair, null, el(Text, { path: "footer.button.label", label: "Button (empty: no button)" }), el(Link, { path: "footer.button.url", label: "Button goes to" })), el(Text, { path: "footer.copyright", label: "Copyright line", help: "{year} is always the present year." })),
      el(Box, { title: "Link groups" }, el(Items, { path: "footer.groups", name: "group", title: (g) => g.label, fresh: { label: "New group", icon: "layers", links: [], hide: [] } }, (path) => el(Fragment, null, el(Pair, null, el(Text, { path: `${path}.label`, label: "Name" }), el(Icon, { path: `${path}.icon`, empty: true })), links(`${path}.links`), el(Hide, { path: `${path}.hide` })))),
      el(Box, { title: "Legal pages, below the footer", open: false }, el(Text, { path: "footer.legal", label: "Name in front of the links" }), links("footer.links")),
      Chat("foot", "footer"),
      Social("footer"),
      el(Devices, { title: "Size, place and visibility per device", about: "Empty fields keep the design." }, (d) => { const p = `footer.devices.${d}`; return el(Fragment, null,
        el(Pair, null, image ? el(Size, { path: `${p}.height`, label: "Logo height", hint: 44 }) : el(Fragment, null, el(Size, { path: `${p}.icon`, label: "Logo symbol", hint: 30 }), el(Size, { path: `${p}.text`, label: "Logo text", hint: 17 })),
          el(Size, { path: `${p}.size`, label: "Text", hint: 16 }), el(Size, { path: `${p}.columns`, label: "Groups next to each other", unit: "number", hint: { d: 4, t: 4, m: 1 }[d] }), el(Size, { path: `${p}.top`, label: "Space above", hint: d === "m" ? 40 : 80 }), el(Size, { path: `${p}.bottom`, label: "Space below", hint: 32 })),
        el(Pair, null, el(Color, { path: `${p}.bg`, label: "Background", start: "#0A1033" }), el(Color, { path: `${p}.card`, label: "Card", start: "#ffffff" }), el(Color, { path: `${p}.color`, label: "Text on the card" })),
        el(Choice, { path: `${p}.align`, label: "Align", options: [["", "Left"], ["center", "Center"]] }),
        el("div", { className: "glf-switches" }, [["hide_logo", "Logo"], ["hide_blurb", "Text under the logo"], ["hide_button", "Button"], ["hide_groups", "Link groups"], ["hide_chat", "WhatsApp and Telegram"], ["hide_social", "Social links"], ["hide_line", "Copyright line"], ["hide_legal", "Legal pages"]].map(([key, label]) => el(Switch, { key, path: `${p}.${key}`, label, flip: true })))); }));
  };

  const Band = () => {
    const { settings } = useContext(Panel);
    return el(Fragment, null,
      el(Box, { title: "Closing band", about: "Shown at the end of articles and lists of articles. The other pages have their own band at the end: change it in the page itself." },
        el(Switch, { path: "band.show", label: "Show the band" }), el(Text, { path: "band.title", label: "Title" }),
        el(Items, { path: "band.buttons", name: "button", title: (b) => b.label, max: 4, fresh: { label: "New button", url: "/", icon: "arrow", style: "white" } }, (path) => el(Fragment, null, el(Pair, null, el(Text, { path: `${path}.label`, label: "Text" }), el(Link, { path: `${path}.url` })), el(Pair, null, el(Icon, { path: `${path}.icon`, empty: true }), el(Choice, { path: `${path}.style`, label: "Look", options: [["white", "White"], ["outline", "Outline"]] }))))),
      el(Box, { title: "Card with photo" }, el(Switch, { path: "band.card.show", label: "Show the card" }),
        settings.band.card.show && el(Fragment, null, el(Picture, { path: "band.card.image", label: "Photo", size: "large" }), el(Pair, null, el(Text, { path: "band.card.small", label: "Small text" }), el(Text, { path: "band.card.title", label: "Title" }), el(Text, { path: "band.card.text", label: "Text" }), el(Link, { path: "band.card.url" })))));
  };

  const FONTS = [["", "Inter (design)"], ["system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif", "Font of the visitor's device"], ["Arial, Helvetica, sans-serif", "Arial"], ["Verdana, Geneva, sans-serif", "Verdana"], ["\"Trebuchet MS\", sans-serif", "Trebuchet"], ["Georgia, \"Times New Roman\", serif", "Georgia"]];
  const Style = () => {
    const { settings, set } = useContext(Panel);
    const own = settings.style.font_file && settings.style.font_name ? [[`"${settings.style.font_name}", Arial, sans-serif`, settings.style.font_name]] : [];
    return el(Fragment, null,
      el(Box, { title: "Colors", about: "A change here shows on every page, in the header and in the footer." }, el("div", { className: "glf-colors" }, Object.entries(GLF.colors).map(([key, [label, start]]) => el(Color, { key, path: `style.colors.${key}`, label, start })))),
      el(Box, { title: "Fonts" }, el(Pair, null, el(Choice, { path: "style.font", label: "Text", options: [...FONTS, ...own] }), el(Choice, { path: "style.heading_font", label: "Headings", options: [["", "Same as the text"], ...(settings.style.font ? [["Inter, Arial, sans-serif", "Inter"]] : []), ...FONTS.slice(1), ...own] })),
        el("div", { className: "glf-row" }, el(Button, { variant: "secondary", onClick: () => chooseFile("Upload a font (WOFF2)", "font/woff2", (file) => set({ "style.font_file": store(file.url), "style.font_name": (file.title || "My font").replace(/[^\w\s-]/g, " ").trim() })) }, own.length ? "Replace my font" : "Add my own font (WOFF2)"), own.length > 0 && el(Button, { variant: "tertiary", isDestructive: true, onClick: () => set({ "style.font_file": "", "style.font_name": "", "style.font": "", "style.heading_font": "" }) }, "Remove my font")),
        el("p", { className: "glf-help" }, "Fonts are served from your own site, which is faster and more private.")),
      el(Devices, { title: "Text size and space per device", about: "Headings also adapt to the width of the screen by themselves." }, (d) => el(Pair, null,
        el(Size, { path: `style.devices.${d}.body`, label: "Text", hint: 17 }), el(Size, { path: `style.devices.${d}.heading`, label: "Headings", unit: "%", hint: 100 }), el(Size, { path: `style.devices.${d}.space`, label: "Space between sections", unit: "%", hint: 100 }))));
  };

  const Forms = () => {
    const { settings, password, setPassword, hasPassword } = useContext(Panel);
    const [test, setTest] = useState(null);
    const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "field";
    return el(Fragment, null,
      el(Box, { title: "Where enquiries go", about: "Every enquiry is also kept under Enquiries, so none gets lost when an email does not arrive." },
        el(Text, { path: "forms.to", label: "Send to", placeholder: GLF.adminEmail, help: "Several addresses: put a comma between them." }),
        el(Pair, null, el(Text, { path: "forms.from_name", label: "Sender name", placeholder: "Name of the site" }), el(Text, { path: "forms.from_email", label: "Sender address", type: "email", help: "Use an address of your own domain." }))),
      el(Box, { title: "Forms" }, el(Items, { path: "forms.list", name: "form", title: (f) => f.name, fresh: (items) => ({ ...JSON.parse(JSON.stringify(GLF.defaults.forms.list[0])), id: `form-${Date.now().toString(36)}`, name: `Form ${items.length + 1}` }) }, (path) => el(Fragment, null,
        el(Pair, null, el(Text, { path: `${path}.name`, label: "Name (only for you)" }), el(Text, { path: `${path}.subject`, label: "Subject of the email" })),
        el("h3", null, "Fields"),
        el(Items, { path: `${path}.fields`, name: "field", title: (f) => `${f.label}${f.required ? " *" : ""}`, fresh: () => ({ name: `field-${Date.now().toString(36)}`, label: "New field", type: "text", required: false, options: [], wide: false, auto: "" }) }, (field, f) => el(Fragment, null,
          el(Pair, null, el(Text, { path: `${field}.label`, label: "Label" }), el(Choice, { path: `${field}.type`, label: "Kind", options: [["text", "Short text"], ["textarea", "Long text"], ["email", "Email address"], ["tel", "Phone number"], ["url", "Web address"], ["number", "Number"], ["date", "Date"], ["select", "Choose from a list"]] })),
          f.type === "select" && el(Choices, { path: `${field}.options` }),
          el("div", { className: "glf-switches" }, el(Switch, { path: `${field}.required`, label: "Required" }), el(Switch, { path: `${field}.wide`, label: "Full width" })))),
        el(Text, { path: `${path}.button`, label: "Button" }), el(Area, { path: `${path}.consent`, label: "Text next to the tick box (empty: no box)", help: "A link: [privacy policy](/privacy-policy/)" }), el(Pair, null, el(Text, { path: `${path}.ok`, label: "Message when sent" }), el(Text, { path: `${path}.bad`, label: "Message when it failed" }))))),
      el(Box, { title: "Mail server (SMTP)", open: settings.forms.smtp.on, about: "Many hosts send email poorly. With the server of your mailbox, emails arrive reliably." },
        el(Switch, { path: "forms.smtp.on", label: "Send through my mail server" }),
        settings.forms.smtp.on && el(Fragment, null, el(Pair, null, el(Text, { path: "forms.smtp.host", label: "Server", placeholder: "smtp.example.com" }), el(Text, { path: "forms.smtp.port", label: "Port", type: "number" }), el(Choice, { path: "forms.smtp.secure", label: "Security", options: [["tls", "TLS (port 587)"], ["ssl", "SSL (port 465)"], ["none", "None"]] }), el(Text, { path: "forms.smtp.user", label: "User name" })),
          el(TextControl, { ...more, type: "password", label: "Password", autoComplete: "new-password", value: password ?? "", placeholder: hasPassword ? "Saved. Type to replace it." : "", help: "Stored encrypted and never shown again.", onChange: setPassword }))),
      el("div", { className: "glf-row" }, el(Button, { variant: "secondary", isBusy: test === "busy", onClick: () => { setTest("busy"); api("/test-mail", { method: "POST" }).then(setTest).catch((e) => setTest({ error: e.message })); } }, "Send a test email"), test && test !== "busy" && el("span", { role: "status" }, test.sent ? `Sent to ${test.to}. Check the inbox and the spam folder.` : `Not sent. ${test.error || "This server cannot send email. Use your mail server above."}`)),
      el("p", { className: "glf-help" }, "The test uses the saved settings. Save first."));
  };
  const Choices = ({ path }) => { const [value, set] = useField(path); return el(TextareaControl, { __nextHasNoMarginBottom: true, label: "Choices, one per line", rows: 6, value: (value || []).join("\n"), onChange: (text) => set(text.split("\n")) }); };

  const Enquiries = () => {
    const [data, setData] = useState(null), [page, setPage] = useState(1), [search, setSearch] = useState(""), [open, setOpen] = useState(null), [ask, setAsk] = useState(null);
    const load = () => api(`/enquiries?page=${page}&search=${encodeURIComponent(search)}`).then(setData);
    useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [page, search]);
    const download = async () => {
      const { items } = await api("/enquiries?all=1");
      const labels = [...new Set(items.flatMap((i) => (i.lines || []).map((l) => l[0])))];
      // A leading = + - @ would run as a formula in Excel
      const cell = (text) => `"${String(text ?? "").replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`;
      const rows = [["Date", "Form", "Page", ...labels], ...items.map((i) => [i.date, i.form, i.page, ...labels.map((l) => (i.lines || []).find((x) => x[0] === l)?.[1])])];
      const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" })), download: "enquiries.csv" });
      link.click();
    };
    return el(Fragment, null, el("div", { className: "glf-row glf-bar" }, el(TextControl, { ...more, "aria-label": "Search", placeholder: "Search by name", value: search, onChange: (v) => { setPage(1); setSearch(v); } }), el(Button, { variant: "secondary", disabled: !data?.total, onClick: download }, "Download as Excel list (CSV)")),
      !data ? el(Spinner) : !data.items.length ? el("p", null, search ? "Nothing found." : "No enquiries yet. They appear here as soon as someone sends the form.") : data.items.map((item) => el("div", { key: item.id, className: `glf-item${item.new ? " glf-new" : ""}` },
        el("div", { className: "glf-item-head" }, el("button", { type: "button", className: "glf-item-name", "aria-expanded": open === item.id, onClick: () => { setOpen(open === item.id ? null : item.id); if (item.new) api(`/enquiries/${item.id}`, { method: "POST" }).then(() => { item.new = false; setData({ ...data }); }); } }, item.name, el("small", null, `${item.date} · ${item.form || ""}${item.mailed ? "" : " · email not sent"}`)), el(Button, { size: "small", icon: "trash", label: "Remove", onClick: () => setAsk(item) })),
        open === item.id && el("dl", { className: "glf-item-body" }, (item.lines || []).map(([label, value], i) => el("div", { key: i }, el("dt", null, label), el("dd", null, value || "–"))), el("div", null, el("dt", null, "Sent from"), el("dd", null, item.page)), item.email && el(Button, { variant: "primary", href: `mailto:${item.email}` }, "Reply by email")))),
      data?.pages > 1 && el("div", { className: "glf-row" }, el(Button, { variant: "secondary", disabled: page < 2, onClick: () => setPage(page - 1) }, "Newer"), `Page ${page} of ${data.pages}`, el(Button, { variant: "secondary", disabled: page >= data.pages, onClick: () => setPage(page + 1) }, "Older")),
      ask && el(Sure, { text: `Remove the enquiry of ${ask.name}? This cannot be undone.`, yes: "Remove", close: () => setAsk(null), run: () => api(`/enquiries/${ask.id}`, { method: "DELETE" }).then(load) }));
  };
  const Sure = ({ text, yes, run, close }) => el(Modal, { title: "Are you sure?", onRequestClose: close, size: "small" }, el("p", null, text), el("div", { className: "glf-row" }, el(Button, { variant: "primary", isDestructive: true, onClick: () => { close(); run(); } }, yes), el(Button, { variant: "tertiary", onClick: close }, "Cancel")));

  const Pages = () => {
    const { pages, missing, loadPages } = useContext(Panel);
    const [search, setSearch] = useState(""), [adding, setAdding] = useState(false), [title, setTitle] = useState(""), [layout, setLayout] = useState(GLF.layouts[0].slug), [busy, setBusy] = useState(false), [ask, setAsk] = useState(null), [seo, setSeo] = useState(null);
    const make = (data) => { setBusy(true); api("/pages", { method: "POST", data }).then((page) => { location.href = page.edit; }).catch((e) => { setBusy(false); alert(e.message); }); };
    const restore = (key) => api("/pages/restore", { method: "POST", data: { key } });
    const foreign = pages.filter((p) => p.foreign && p.key);
    const list = pages.filter((p) => p.title.toLowerCase().includes(search.toLowerCase())).sort((a, b) => (b.id === GLF.front) - (a.id === GLF.front));
    return el(Fragment, null,
      foreign.length > 0 && el("div", { className: "glf-notice" }, el("p", null, el("strong", null, `${foreign.length} pages were here before this theme and were left as they are: `), foreign.map((p) => p.title).join(", "), "."), el(Button, { variant: "primary", isBusy: busy, onClick: () => setAsk({ text: "Put the pages of the new design in their place? The present content stays in the revisions of each page.", yes: "Replace them", run: async () => { setBusy(true); for (const p of foreign) await restore(p.key); await loadPages(); setBusy(false); } }) }, "Replace them with the new design")),
      el("div", { className: "glf-row glf-bar" }, el(TextControl, { ...more, "aria-label": "Search pages", placeholder: "Search pages", value: search, onChange: setSearch }), el(Button, { variant: "primary", onClick: () => setAdding(true) }, "Add a page"), el(Button, { variant: "secondary", href: `${GLF.admin}edit.php` }, "Articles"), el(Button, { variant: "secondary", href: `${GLF.admin}upload.php` }, "Photos")),
      !pages.length && el(Spinner),
      el("div", { className: "glf-pages" }, list.map((page) => el("div", { key: page.id, className: "glf-page" },
        el("div", null, el("strong", null, page.title), page.id === GLF.front && el("em", null, "Home"), page.id === GLF.posts && el("em", null, "Blog"), page.status !== "publish" && el("em", null, page.status === "draft" ? "Not published" : page.status), page.noindex && el("em", null, "Not in search engines"), el("small", null, page.url.replace(GLF.home, "/"), " · changed ", page.changed)),
        el(Button, { variant: "primary", href: page.edit }, "Edit content"), page.id === GLF.posts && el(Button, { variant: "secondary", href: "#blog" }, "List of articles"),
        el(Button, { variant: "tertiary", onClick: () => setSeo({ ...page }) }, "Name and search engines"),
        el(Button, { variant: "tertiary", href: page.url, target: "_blank" }, "View"),
        page.id !== GLF.posts && el(Button, { variant: "tertiary", onClick: () => make({ title: `${page.title} copy`, copy: page.id }) }, "Copy")))),
      missing.length > 0 && el(Box, { title: `Pages of the design that are not here (${missing.length})`, open: false }, missing.map((page) => el("div", { key: page.key, className: "glf-page" }, el("div", null, el("strong", null, page.title)), el(Button, { variant: "secondary", onClick: () => restore(page.key).then(loadPages) }, "Put it back")))),
      adding && el(Modal, { title: "Add a page", onRequestClose: () => setAdding(false), size: "medium" }, el(TextControl, { ...more, label: "Name of the page", value: title, onChange: setTitle }),
        el("div", { className: "glf-label" }, "Start with"), el("div", { className: "glf-layouts" }, [...GLF.layouts, { slug: "", title: "Empty page", about: "Choose the sections yourself" }].map((l) => el("button", { key: l.slug, type: "button", "aria-pressed": l.slug === layout, onClick: () => setLayout(l.slug) }, el("strong", null, l.title), l.about))),
        el(Button, { variant: "primary", isBusy: busy, disabled: !title.trim(), onClick: () => make({ title, layout }) }, "Make the page and open it")),
      seo && el(Modal, { title: seo.title, onRequestClose: () => setSeo(null), size: "medium" }, el("div", { className: "glf-stack" }, el(TextControl, { ...more, label: "Page name", value: seo.title, onChange: (v) => setSeo({ ...seo, title: v }) }), el(TextControl, { ...more, label: "Title in search engines", help: `${seo.seo_title.length} letters. About 60 is best.`, value: seo.seo_title, onChange: (v) => setSeo({ ...seo, seo_title: v }) }), el(TextareaControl, { __nextHasNoMarginBottom: true, label: "Description in search engines", help: `${seo.description.length} letters. About 155 is best.`, value: seo.description, onChange: (v) => setSeo({ ...seo, description: v }) }), el(ToggleControl, { __nextHasNoMarginBottom: true, label: "Keep this page out of search engines", checked: seo.noindex, onChange: (v) => setSeo({ ...seo, noindex: v }) }),
        el(Button, { variant: "primary", isBusy: busy, onClick: () => { setBusy(true); wp.apiFetch({ path: `/wp/v2/pages/${seo.id}`, method: "POST", data: { title: seo.title, meta: { glf_seo_title: seo.seo_title, glf_description: seo.description, glf_noindex: seo.noindex } } }).then(loadPages).then(() => { setBusy(false); setSeo(null); }).catch((e) => { setBusy(false); alert(e.message); }); } }, "Save"))),
      ask && el(Sure, { ...ask, close: () => setAsk(null) }));
  };

  /** Rows of switches: [[key, name], ...] of one place in the settings. */
  const Switches = ({ at, list }) => el("div", { className: "glf-switches" }, list.map(([key, label]) => el(Switch, { key, path: `${at}.${key}`, label })));
  const DATA = [["image", "Photo"], ["category", "Category"], ["date", "Date"], ["time", "Reading time"], ["author", "Author"], ["excerpt", "Excerpt"], ["tags", "Tags"]];

  const Blog = () => {
    const [said, setSaid] = useState(""), [busy, setBusy] = useState(false);
    const examples = () => { setBusy(true); api("/demo", { method: "POST" }).then(({ made }) => setSaid(made ? `${made} example articles added.` : "The example articles are there already, or in the trash."), (error) => setSaid(error.message)).finally(() => setBusy(false)); };
    return el(Fragment, null,
      el(Box, { title: "Banner", about: "Over the blog, categories, tags, search results and every article." },
        el(Switch, { path: "blog.hero.show", label: "Use this banner on the first page of the blog", help: "Off: the first section of the page Blog is the banner." }),
        el(Text, { path: "blog.title", label: "Title of the blog" }), el(Area, { path: "blog.intro", label: "Text under the title" }),
        el(Pair, null, el(Picture, { path: "blog.photo", label: "Background photo", help: "Wide photo, 1920 px." }), el(Picture, { path: "blog.photo_small", label: "Photo on phones and tablets", help: "About 960 px wide. Empty: the same photo." })),
        el(Pair, null, el(Color, { path: "blog.hero.shade", label: "Color over the photo", start: GLF.defaults.blog.hero.shade }), el(Slide, { path: "blog.hero.strength", label: "Strength of the color (%)" }),
          el(Choice, { path: "blog.hero.shade_style", label: "How the color lies", options: [["side", "Stronger behind the text"], ["even", "Even"]] }), el(Choice, { path: "blog.hero.height", label: "Height", options: [["small", "Small"], ["medium", "Medium"], ["large", "Large"]] }),
          el(Choice, { path: "blog.hero.align", label: "Text", options: [["left", "Left"], ["center", "Center"]] })),
        el(Switches, { at: "blog.hero", list: [["crumbs", "Path: Home / Blog"]] })),
      el(Box, { title: "List of articles", about: "What each article shows in the list." }, el(Switches, { at: "blog", list: [...DATA, ["lead", "First article large"], ["filter", "Categories above the list"], ["search", "Search field"], ["sections", "Sections of the page Blog below"]] }),
        el(Pair, null, el(Text, { path: "blog.name", label: "Name of the blog" }), el(Text, { path: "blog.list", label: "Title above the list" }), el(Choice, { path: "blog.columns", label: "Next to each other on desktop", options: [["1", "1"], ["2", "2"], ["3", "3"]] }), el(Text, { path: "blog.per_page", label: "Articles per page", type: "number" }),
          el(Text, { path: "blog.words", label: "Words in the excerpt", type: "number" }), el(Text, { path: "blog.read", label: "Link text", help: "Empty: no link text." })), el(Text, { path: "blog.empty", label: "When there are no articles" })),
      el(Box, { title: "Article page", about: "What the page of one article shows." }, el(Switches, { at: "blog.post", list: [...DATA, ["updated", "Date of the last change"], ["contents", "Contents list"], ["share", "Share links"], ["author_box", "Box about the author"], ["nav", "Previous and next article"]] }), el("h3", null, "Share links to"), el(Switches, { at: "blog.share_to", list: Object.keys(GLF.defaults.blog.share_to).map((name) => [name, name]) }), el(Switches, { at: "blog", list: [["related", "More articles below"]] }),
        el(Pair, null, el(Text, { path: "blog.back", label: "Link back to the list" }), el(Text, { path: "blog.more", label: "Title above more articles" }))),
      el(Box, { title: "Search results", open: false }, el(Text, { path: "blog.search_title", label: "Title", help: "%s is what the visitor typed." }), el(Text, { path: "blog.search_empty", label: "When nothing is found" })),
      el(Box, { title: "Articles" }, el("div", { className: "glf-row" }, el(Button, { variant: "primary", href: `${GLF.admin}post-new.php` }, "Write an article"), el(Button, { variant: "secondary", href: `${GLF.admin}edit.php` }, "All articles"), GLF.blog && el(Button, { variant: "secondary", href: GLF.blog, target: "_blank" }, "View the blog"), el(Button, { variant: "secondary", isBusy: busy, onClick: examples }, "Add the example articles")), said && el("p", { role: "status" }, said)));
  };

  /** Every fixed word of the theme. Empty: the word of the design. The key is made as in glf_word(). */
  const Words = () => {
    const { settings } = useContext(Panel);
    const [search, setSearch] = useState("");
    const key = (text) => text.replace(/[^A-Za-z0-9]+/g, "-");
    const fits = (text) => `${text} ${settings.words[key(text)] || ""}`.toLowerCase().includes(search.trim().toLowerCase());
    const groups = GLF.words.map(({ title, words, scripts }) => [title, [...words, ...scripts].filter(fits)]).filter(([, list]) => list.length);
    return el(Fragment, null,
      el("p", { className: "glf-help" }, "Small words that stand on more than one page, also for a site in another language. Empty keeps the word of the design. The texts of pages, menu, footer, blog and forms are changed in their own screens."),
      el("div", { className: "glf-row glf-bar" }, el(TextControl, { ...more, "aria-label": "Search words", placeholder: "Search words", value: search, onChange: setSearch })),
      groups.length ? groups.map(([title, list]) => el(Box, { key: title, title }, el(Pair, null, list.map((text) => el(Text, { key: text, path: `words.${key(text)}`, label: text, placeholder: text }))))) : el("p", null, "Nothing found."));
  };

  const Code = () => (!GLF.canCode ? el("p", null, "Your account may not add code. Ask an administrator of this website.") : el("div", { className: "glf-code" },
    el(Box, { title: "Own CSS", about: "For changes in the look that have no field here. It comes after the styles of the design." }, el(Area, { path: "code.css", label: "CSS", rows: 10 })),
    el(Box, { title: "Codes of other services", about: "Google Analytics, Search Console, Meta Pixel, live chat and such. Paste the code as the service gives it, with its <script> tags. It runs for every visitor, so only use code of services you trust." },
      el(Area, { path: "code.head", label: "In the head of every page", help: "Most services ask for this place.", rows: 7 }), el(Area, { path: "code.body", label: "At the start of the page (after <body>)", rows: 4 }), el(Area, { path: "code.end", label: "At the end of the page (before </body>)", rows: 7 }))));

  const Protection = () => el(Box, { title: "Right-click", about: "This keeps casual visitors from copying with the mouse. It cannot stop someone who knows the browser: text and photos on a public page can always be copied." },
    el(Switch, { path: "protect.rightclick", label: "Switch off right-clicking on the website", help: "Form fields keep their menu, so visitors can still paste." }));

  const Speed = () => el(Box, { title: "Speed", about: "The theme is quick as it is. These switches are for special cases." },
    el(Switch, { path: "speed.inline", label: "Send only the styles a page uses, inside the page", help: "Recommended. Switch off only when a cache plugin asks for a separate style file." }),
    el(Switch, { path: "speed.motion", label: "Movement", help: "Text and photos that move in while scrolling." }), el(Switch, { path: "speed.candles", label: "Moving price chart in the banners" }), el(Switch, { path: "speed.film", label: "Film in the home page banner", help: "Only wide screens load it. Off: the photo stays." }),
    el("p", { className: "glf-help" }, "New photos are stored as WebP in several sizes. The rest of the loading time depends on the hosting: choose one with page caching."));

  const Tools = () => {
    const { settings, replace } = useContext(Panel);
    const [history, setHistory] = useState(null), [ask, setAsk] = useState(null);
    useEffect(() => { api("/history").then(setHistory); }, []);
    const file = useRef();
    return el(Fragment, null,
      el(Box, { title: "Earlier versions", about: "The last ten versions of these settings. Going back is not final until you press Save." }, !history ? el(Spinner) : !history.length ? el("p", null, "None yet.") : history.map((item, i) => el("div", { key: i, className: "glf-page" }, el("div", null, el("strong", null, item.time), el("small", null, item.by)), el(Button, { variant: "secondary", onClick: () => replace(item.settings) }, "Go back to this")))),
      el(Box, { title: "Copy settings to another site" }, el("div", { className: "glf-row" }, el(Button, { variant: "secondary", onClick: () => Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([JSON.stringify({ glf: GLF.version, settings }, null, 2)], { type: "application/json" })), download: "site-panel.json" }).click() }, "Download settings"), el(Button, { variant: "secondary", onClick: () => file.current.click() }, "Load settings from a file"),
        el("input", { ref: file, type: "file", accept: ".json", hidden: true, onChange: async (e) => { try { const data = JSON.parse(await e.target.files[0].text()); if (!data.glf || !data.settings) throw 0; replace(data.settings); } catch { alert("This is not a settings file of the Site Panel."); } e.target.value = ""; } }))),
      el(Box, { title: "Where the photos of the design are", open: false, about: "The theme loads them from the address below, so it stays small. Photos you add yourself are in your own Media Library. Copy the photos to another address first, with the same folders, before you change this." }, el(Text, { path: "media", label: "Address", placeholder: GLF.media })),
      el(Box, { title: "Start again" }, el(Button, { variant: "secondary", isDestructive: true, onClick: () => setAsk({ text: "Put all settings of this panel back to the original design? Pages are not changed. It is not final until you press Save.", yes: "Put back", run: () => replace(GLF.defaults) }) }, "Back to the original design")),
      ask && el(Sure, { ...ask, close: () => setAsk(null) }));
  };

  const TABS = [
    ["pages", "Pages", Pages], ["brand", "Brand and logo", Brand, "header"], ["header", "Header", Header, "header"], ["footer", "Footer", Footer, "footer"], ["band", "Closing band", Band, "band"], ["style", "Colors and fonts", Style, "page"],
    ["forms", "Forms", Forms], ["enquiries", "Enquiries", Enquiries], ["blog", "Blog", Blog, "blog"], ["words", "Words", Words], ["code", "Code", Code], ["speed", "Speed", Speed], ["protection", "Protection", Protection], ["tools", "Tools", Tools],
  ];

  /* ---------- 6 The screen ---------- */
  function App() {
    const [settings, setSettings] = useState(GLF.settings), [saved, setSaved] = useState(JSON.stringify(GLF.settings));
    const [tab, setTab] = useState(TABS.some(([key]) => key === location.hash.slice(1)) ? location.hash.slice(1) : "pages");
    const [device, setDevice] = useState("d"), [state, setState] = useState(""), [password, setPassword] = useState(null), [hasPassword, setHas] = useState(GLF.hasPassword), [pages, setPages] = useState([]), [missing, setMissing] = useState([]);
    const loadPages = () => api("/pages").then((data) => { setPages(data.pages); setMissing(data.missing); });
    const changed = JSON.stringify(settings) !== saved || password !== null;
    const set = (path, value) => { setState(""); setSettings((old) => (typeof path === "string" ? [[path, value]] : Object.entries(path)).reduce((all, [key, v]) => put(all, key.split("."), v), old)); };
    const save = () => {
      setState("busy");
      const sent = JSON.stringify(settings);
      api("/settings", { method: "POST", data: { settings, ...(password !== null && { password }) } })
        .then((data) => { setSaved(sent); setHas(data.hasPassword); setPassword(null); setState("done"); setTimeout(() => setState((s) => (s === "done" ? "" : s)), 4000); })
        .catch((error) => setState(`Not saved: ${error.message}`));
    };
    useEffect(() => { loadPages(); const go = () => { const key = location.hash.slice(1); if (TABS.some(([k]) => k === key)) setTab(key); }; addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
    useEffect(() => {
      const leave = (event) => { if (changed) event.preventDefault(); };
      const key = (event) => { if ((event.ctrlKey || event.metaKey) && event.key === "s") { event.preventDefault(); if (changed) save(); } };
      addEventListener("beforeunload", leave); addEventListener("keydown", key);
      return () => { removeEventListener("beforeunload", leave); removeEventListener("keydown", key); };
    });
    const [, title, View, part] = TABS.find(([key]) => key === tab);
    return el(Panel.Provider, { value: { settings, set, replace: (all) => { setState(""); setSettings(all); }, device, setDevice, pages, missing, loadPages, password, setPassword, hasPassword } },
      el("header", { className: "glf-top" }, el("h1", null, "Site Panel"), el("span", { className: "glf-state", role: "status" }, state === "busy" ? "Saving..." : state === "done" ? "Saved. Your site is up to date." : state || (changed ? "Changes not saved yet" : "")),
        el(Button, { variant: "secondary", href: GLF.home, target: "_blank" }, "View site"), el(Button, { variant: "primary", isBusy: state === "busy", disabled: !changed || state === "busy", onClick: save }, "Save")),
      el("div", { className: `glf-main${part ? " glf-with-preview" : ""}` },
        el("nav", { "aria-label": "Site Panel" }, TABS.map(([key, name]) => el("a", { key, href: `#${key}`, "aria-current": key === tab ? "page" : undefined }, name))),
        el("div", { className: "glf-fields", key: tab }, el("h2", { className: "glf-title" }, title), el(View)),
        part && el(part === "blog" ? BlogPreview : Preview, { part, settings })),
      el("datalist", { id: "glf-addresses" }, pages.map((page) => el("option", { key: page.id, value: store(page.url) }, page.title))));
  }
  createRoot(document.getElementById("glf-panel")).render(el(App));
})(window.wp);
