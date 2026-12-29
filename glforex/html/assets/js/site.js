/* ==========================================================================
   Behaviour of the website. One block per feature; a block does nothing when
   its element is not on the page. State is shown with classes such as "is-on",
   which the Tailwind variants on: / in-on: / group-not-on: react to.

    1 Helpers                                             11 Inner pages
    2 Menu                                                12 Home
    3 Footer                                              13 Home
    4 Scroll loop                                         14 Home
    5 Icons draw themselves, headings rise word by word   15 Home
    6 Pointer effects                                     16 Home
    7 Questions                                           17 Home
    8 Question search on the FAQ page                     18 Home
    9 Inner pages                                         19 Contact and quote forms
   10 Inner pages
   ========================================================================== */

/* ---------- 1 Helpers ---------- */
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const set = (element, state, yes) => element.classList.toggle(`is-${state}`, yes);

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; // visitor asked for less movement
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Calls run(true) when the element comes on screen and run(false) when it leaves. */
const watch = (element, run) => new IntersectionObserver((list) => run(list.at(-1).isIntersecting)).observe(element);

/** Calls run() the first time the element is on screen. */
const once = (element, run, threshold = 0.25) => {
  const observer = new IntersectionObserver((list) => {
    if (!list.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    run();
  }, { threshold });
  observer.observe(element);
};

/** Adds an element that is only for the eye. */
const decorate = (parent, className, tag = "span") => {
  const element = document.createElement(tag);
  element.className = className;
  element.setAttribute("aria-hidden", "true");
  parent.append(element);
  return element;
};

/* ---------- 2 Menu ---------- */
{
  const header = one("[data-header]"), menu = one("#menu"), burger = one("[data-burger]");
  const groups = all("[data-menu-group]", menu), wide = matchMedia("(min-width: 1024px)");
  const openGroup = () => groups.find((group) => group.classList.contains("is-on"));
  let timer;

  // Mark the page you are on, and the group that holds it
  const here = all("[data-links] a:not([data-extra])", menu).filter((a) => a.pathname === location.pathname);
  here.forEach((a) => a.setAttribute("aria-current", "page"));
  if (here[0]) set(here[0].closest("[data-menu-group]"), "here", true);

  // Clear glass over the dark sections, lighter glass everywhere else and while the phone menu is open
  const dark = all("[data-dark]");
  const tint = () => {
    const over = dark.some((section) => { const { top, bottom } = section.getBoundingClientRect(); return top < 45 && bottom > 60; });
    set(header, "clear", over && !header.classList.contains("is-menu"));
  };
  addEventListener("scroll", tint, { passive: true });
  addEventListener("resize", tint);
  tint();

  const openOnly = (group) => {
    clearTimeout(timer);
    groups.forEach((g) => {
      set(g, "on", g === group);
      all("button[aria-controls]", g).forEach((button) => button.setAttribute("aria-expanded", g === group));
    });
  };
  groups.forEach((group) => {
    // Click: open or close. A panel that hovering just opened stays open.
    all("button[aria-controls]", group).forEach((button) => button.addEventListener("click", () => {
      const close = group.classList.contains("is-on") && !group.hovered;
      group.hovered = false;
      openOnly(close ? null : group);
    }));
    group.addEventListener("mouseenter", () => {
      if (!wide.matches || !mouse) return;
      clearTimeout(timer);
      timer = setTimeout(() => { if (!group.classList.contains("is-on")) group.hovered = true; openOnly(group); }, openGroup() ? 60 : 130);
    });
    group.addEventListener("mouseleave", () => {
      if (!wide.matches || !mouse) return;
      clearTimeout(timer);
      timer = setTimeout(() => { group.hovered = false; openOnly(null); }, 240);
    });
  });

  // Phones: the pages of one service unfold at a time
  const services = all("[data-service]", menu);
  const unfold = (service, state) => services.filter((s) => s.closest("[data-menu-group]") === service.closest("[data-menu-group]")).forEach((s) => {
    set(s, "unfold", state && s === service);
    one("[data-unfold]", s).setAttribute("aria-expanded", state && s === service);
  });
  services.forEach((service) => one("[data-unfold]", service).addEventListener("click", () => unfold(service, !service.classList.contains("is-unfold"))));
  const current = here[0]?.closest("[data-service]");
  if (current) unfold(current, true);

  // The photos in the panels load the first time someone reaches for the menu
  const loadPhotos = () => { if (wide.matches) all("img[data-src]", menu).forEach((img) => { img.src = img.dataset.src; img.removeAttribute("data-src"); }); };
  menu.addEventListener("mouseenter", loadPhotos);
  menu.addEventListener("focusin", loadPhotos);

  const showMenu = (state) => {
    set(header, "menu", state);
    burger.setAttribute("aria-expanded", state);
    tint();
  };
  burger.addEventListener("click", () => showMenu(!header.classList.contains("is-menu")));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (header.classList.contains("is-menu")) { showMenu(false); burger.focus(); }
    const group = openGroup();
    if (!group || !wide.matches) return;
    const inside = group.contains(document.activeElement);
    openOnly(null);
    if (inside) one("button", group).focus();
  });
  document.addEventListener("click", (event) => { if (wide.matches && !menu.contains(event.target)) openOnly(null); });
  menu.addEventListener("focusout", (event) => { if (wide.matches && event.relatedTarget && !menu.contains(event.relatedTarget)) openOnly(null); });
  wide.addEventListener("change", () => openOnly(null));
}

/* ---------- 3 Footer: link groups fold up on phones ---------- */
{
  const phone = matchMedia("(max-width: 767px)");
  const fold = () => all("[data-fold]").forEach((group) => { group.open = !phone.matches; });
  fold();
  phone.addEventListener("change", fold);
}

/* ---------- 4 Scroll loop: everything that follows the scroll position ---------- */
const scrollJobs = [];
let scrollQueued = false;
const runScrollJobs = () => { scrollQueued = false; scrollJobs.forEach((job) => job()); };
const queueScroll = () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(runScrollJobs); } };
addEventListener("scroll", queueScroll, { passive: true });
addEventListener("resize", queueScroll);

/** run(p): p goes from 0 to 1 while the element's top moves from `from` to `to` (1 = bottom of the screen, 0 = top). */
const follow = (element, from, to, run) => {
  let last = -1;
  scrollJobs.push(() => {
    const { top, bottom } = element.getBoundingClientRect();
    if (last === -1 && (bottom < -400 || top > innerHeight + 400)) return;
    const p = clamp((from * innerHeight - top) / ((from - to) * innerHeight));
    if (Math.abs(p - last) > 0.001) run(last = p);
  });
  queueScroll();
};

// Thin progress line at the top of the page
{
  const bar = decorate(document.body, "pointer-events-none fixed inset-x-0 top-0 z-99999 h-[3px] origin-left bg-cobalt");
  scrollJobs.push(() => {
    const length = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${length > 0 ? clamp(scrollY / length) : 0})`;
  });
}

/* ---------- 5 Icons draw themselves, headings rise word by word ---------- */
const drawIcon = (svg, delay = 0) => {
  if (calm || svg.busy) return;
  svg.busy = true;
  svg.animate(
    [{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }],
    { duration: 800, delay, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" }
  ).onfinish = () => { svg.busy = false; };
};
if (!calm) all("[data-lively] .icon").forEach((svg) => once(svg, () => drawIcon(svg, 120), 0));

/** Puts every word of an element in its own <span> and returns the spans. */
const splitWords = (node, words = []) => {
  [...node.childNodes].forEach((child) => {
    if (child.nodeType === Node.ELEMENT_NODE) return splitWords(child, words);
    if (child.nodeType !== Node.TEXT_NODE) return;
    child.replaceWith(...child.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
      if (!part.trim()) return " ";
      const word = Object.assign(document.createElement("span"), { className: "inline-block", textContent: part });
      words.push(word);
      return word;
    }));
  });
  return words;
};
const riseWords = (words, delay = 0) => words.forEach((word, i) => {
  word.style.opacity = "";
  word.animate(
    [{ opacity: 0, transform: "translateY(.55em) rotate(3deg)" }, { opacity: 1, transform: "none" }],
    { duration: 620, delay: delay + i * 45, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
  );
});
if (!calm) {
  all("[data-lively] h1").forEach((heading) => riseWords(splitWords(heading), 60));
  all("[data-lively] h2, h3[data-rise]").forEach((heading) => {
    if (heading.getBoundingClientRect().top < innerHeight * 0.95) return;
    const words = splitWords(heading);
    words.forEach((word) => { word.style.opacity = 0; });
    once(heading, () => riseWords(words), 0.2);
  });
}

/* ---------- 6 Pointer effects ---------- */
if (!calm) {
  // [data-glow]: a soft light follows the mouse over a card, and its icons draw again
  if (mouse) all("[data-glow]").forEach((card) => {
    let light;
    card.addEventListener("pointerenter", () => {
      light ??= decorate(card, "pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_13rem_at_var(--x)_var(--y),#1438F533,transparent_72%)] opacity-0 transition-opacity duration-300 on:opacity-100");
      if (getComputedStyle(card).position === "static") card.style.position = "relative";
      set(light, "on", true);
      all(".icon", card).slice(0, 4).forEach((svg) => drawIcon(svg));
    });
    card.addEventListener("pointerleave", () => set(light, "on", false));
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      light.style.setProperty("--x", `${event.clientX - box.left}px`);
      light.style.setProperty("--y", `${event.clientY - box.top}px`);
    });
  });

  // Buttons lean towards the mouse
  if (mouse) all("[data-lean]").forEach((button) => {
    button.style.transition = "translate .18s ease-out, background .2s";
    button.addEventListener("pointermove", (event) => {
      const box = button.getBoundingClientRect();
      button.style.translate = `${((event.clientX - box.left) / box.width - 0.5) * 10}px ${((event.clientY - box.top) / box.height - 0.5) * 8}px`;
    });
    button.addEventListener("pointerleave", () => { button.style.translate = ""; });
  });

  // A ring spreads from the place you press
  document.addEventListener("pointerdown", (event) => {
    const target = event.target.closest("[data-lean], [data-wire] button, [data-pick] button[data-v]");
    if (!target) return;
    const box = target.getBoundingClientRect(), size = Math.max(box.width, box.height) * 2;
    if (getComputedStyle(target).position === "static") target.style.position = "relative";
    const frame = decorate(target, "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]");
    const ring = decorate(frame, "absolute animate-[ripple_.6s_ease-out_both] rounded-full bg-current opacity-22");
    ring.style.cssText = `width:${size}px;height:${size}px;left:${event.clientX - box.left - size / 2}px;top:${event.clientY - box.top - size / 2}px`;
    setTimeout(() => frame.remove(), 650);
  }, { passive: true });

  // [data-drift]: a photo that slowly moves inside its frame; "zoom" also makes it settle
  all("[data-drift]").forEach((img) => follow(img, 1, -0.6, (p) => {
    img.style.objectPosition = `50% ${10 + p * 80}%`;
    if (img.dataset.drift === "zoom") img.style.scale = 1.14 - p * 0.1;
  }));
}

/* ---------- 7 Questions: open and close ---------- */
all("[data-faq-q]").forEach((head) => {
  const question = head.parentElement, answer = head.nextElementSibling;
  const toggle = () => {
    const open = !question.classList.contains("is-on");
    head.setAttribute("aria-expanded", open);
    if (open) set(question, "on", true);
    if (calm) return set(question, "on", open);
    const height = `${answer.scrollHeight}px`;
    answer.style.overflow = "hidden";
    answer.animate([{ height: open ? "0px" : height }, { height: open ? height : "0px" }], { duration: 260, easing: "ease-out" }).onfinish = () => {
      answer.style.overflow = "";
      if (head.getAttribute("aria-expanded") === "false") set(question, "on", false);
    };
  };
  head.addEventListener("click", toggle);
  head.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(); } });
});

/* ---------- 8 Question search on the FAQ page: keeps the questions that mention every word ---------- */
{
  const field = one("#gi-find");
  if (field) {
    const same = (text) => text.toLowerCase().replace(/licens/g, "licenc"); // license and licence are the same word
    const note = one("[data-found]"), groups = all("[data-faq]");
    const questions = all("[data-question]").map((element) => ({ element, text: same(element.textContent) }));
    field.addEventListener("input", () => {
      const words = same(field.value).split(/\s+/).filter(Boolean);
      let hits = 0;
      questions.forEach(({ element, text }) => {
        const hit = words.every((word) => text.includes(word));
        element.hidden = !hit;
        if (hit) hits++;
      });
      groups.forEach((group) => { group.hidden = !one("[data-question]:not([hidden])", group); });
      note.textContent = !words.length ? "" : hits ? `${hits} ${hits === 1 ? "answer" : "answers"} below` : "No match. Try another word, or contact us.";
    });
    field.addEventListener("keydown", (event) => {
      if (event.key === "Enter") one("[data-faq]:not([hidden])")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    });
  }
}

/* ---------- 9 Inner pages: candles in the banner ---------- */
all("[data-candle-banner]").forEach((banner) => {
  if (calm) return;
  const canvas = decorate(banner, "pointer-events-none absolute inset-0 z-0 size-full opacity-55 max-[768px]:opacity-38", "canvas");
  banner.prepend(canvas);
  const pen = canvas.getContext("2d");
  let width, height, candles, shift = 0, running = false, last = 0, pointer = null;

  const add = (open) => { // heights are parts of the banner: 0 = top, 1 = bottom
    const close = clamp(open + (Math.random() - 0.5) * 0.11, 0.38, 0.9);
    candles.push({ open, close, high: Math.min(open, close) - Math.random() * 0.05, low: Math.max(open, close) + Math.random() * 0.05 });
    return close;
  };
  const resize = () => {
    const scale = Math.min(devicePixelRatio, 2);
    width = banner.clientWidth;
    height = banner.clientHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    candles = [];
    for (let i = 0, price = 0.62; i < Math.ceil(width / 18) + 3; i++) price = add(price);
  };
  const line = (points, color, dash = []) => {
    pen.setLineDash(dash);
    pen.strokeStyle = color;
    pen.beginPath();
    points.forEach(([x1, y1, x2, y2]) => { pen.moveTo(x1, y1); pen.lineTo(x2, y2); });
    pen.stroke();
  };
  const draw = (now) => {
    if (!running) return;
    shift += Math.min(50, now - last || 16) * 0.014;
    last = now;
    if (shift >= 18) { shift -= 18; candles.shift(); add(candles.at(-1).close); }
    pen.clearRect(0, 0, width, height);
    candles.forEach((candle, i) => {
      const x = i * 18 - shift, near = pointer && Math.abs(pointer - x - 5) < 9, y = candle.close * height;
      const color = candle.close < candle.open ? "#7C93FF" : "#FFB547";
      pen.globalAlpha = near ? 0.95 : 0.1 + 0.22 * (x / width);
      line([[x + 5, candle.high * height, x + 5, candle.low * height]], color);
      pen.fillStyle = color;
      pen.fillRect(x, Math.min(candle.open, candle.close) * height, 10, Math.max(3, Math.abs(candle.open - candle.close) * height));
      if (!near) return;
      // A crosshair reads the candle under the mouse
      pen.globalAlpha = 0.5;
      line([[0, y, width, y], [x + 5, 0, x + 5, height]], "#1438F5", [4, 5]);
      pen.setLineDash([]);
      pen.globalAlpha = 1;
      pen.fillStyle = "#1438F5";
      pen.beginPath();
      pen.arc(x + 5, y, 4, 0, 7);
      pen.fill();
    });
    pen.globalAlpha = 1;
    requestAnimationFrame(draw);
  };
  const point = (event) => { pointer = event.clientX - banner.getBoundingClientRect().left; };
  banner.addEventListener("pointermove", point, { passive: true });
  banner.addEventListener("pointerdown", point, { passive: true });
  banner.addEventListener("pointerleave", () => { pointer = null; });
  resize();
  addEventListener("resize", () => { if (banner.clientWidth !== width || Math.abs(banner.clientHeight - height) > 90) resize(); });
  watch(banner, (visible) => { if (visible && !running) requestAnimationFrame(draw); running = visible; });
});

/* ---------- 10 Inner pages: dots on the right that show where you are ---------- */
{
  const heads = one("[data-lively]") ? [] : all("main section:not([data-cta]) h2").filter((h) => h.offsetParent).slice(0, 12);
  if (heads.length >= 4 && innerWidth >= 1200) {
    const rail = document.createElement("nav");
    rail.className = "invisible fixed top-1/2 right-4 z-60 grid opacity-0 [translate:0_-50%] transition-[opacity,visibility] duration-300 on:visible on:opacity-100";
    rail.setAttribute("aria-label", "On this page");
    const dots = heads.map((head, i) => {
      head.id ||= `part-${i + 1}`;
      const dot = document.createElement("a"), label = document.createElement("span");
      dot.href = `#${head.id}`;
      dot.className = "group relative grid size-7 place-items-center before:size-2 before:rounded-full before:bg-rail before:transition-[transform,background] before:duration-250 hover:before:bg-cobalt hover:before:transform-[scale(1.7)] on:before:bg-cobalt on:before:transform-[scale(1.7)]";
      label.className = "pointer-events-none absolute top-1/2 right-8 w-max max-w-72 rounded-lg bg-[#0E1A3A] px-[.8rem] py-[.45rem] text-[.9rem] leading-[1.3] text-white opacity-0 [translate:.5rem_-50%] transition-[opacity,translate] group-hover:opacity-100 group-hover:[translate:0_-50%] group-focus-visible:opacity-100 group-focus-visible:[translate:0_-50%]";
      label.textContent = head.textContent.trim();
      dot.append(label);
      dot.addEventListener("click", (event) => {
        event.preventDefault();
        scrollTo({ top: head.getBoundingClientRect().top + scrollY - 130, behavior: calm ? "auto" : "smooth" });
        history.replaceState(null, "", dot.hash);
      });
      return dot;
    });
    rail.append(...dots);
    document.body.append(rail);
    scrollJobs.push(() => {
      const current = heads.findLastIndex((head) => head.getBoundingClientRect().top < innerHeight * 0.45);
      dots.forEach((dot, i) => {
        set(dot, "on", i === current);
        i === current ? dot.setAttribute("aria-current", "true") : dot.removeAttribute("aria-current");
      });
      set(rail, "on", scrollY > 320 && scrollY < document.documentElement.scrollHeight - innerHeight - 700);
    });
  }
}

/* ---------- 11 Inner pages: lists to choose from, tabs, photos that open, the line beside a list ---------- */
// [data-choose]: buttons that switch between lists
all("[data-choose]").forEach((box) => {
  const buttons = all("button", box), lists = all("ul", box);
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    buttons.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    lists.forEach((list, n) => { list.hidden = n !== i; });
  }));
});
// The tab of this page is in view on small screens
all("[data-tab-row] [aria-current]").forEach((tab) => {
  const row = tab.closest("[data-tab-row]");
  row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
});
if (!calm) {
  all("[data-wipe]").forEach((img) => {
    if (img.getBoundingClientRect().top < innerHeight) return;
    set(img, "wipe", true);
    once(img.parentElement, () => set(img, "on", true), 0.18);
  });
  all("[data-fill-line]").forEach((list) => follow(list, 0.85, 0.2, (p) => list.style.setProperty("--p", p)));
}

/* ---------- 12 Home: the clock of the trading sessions ---------- */
all("[data-clock]").forEach((clock) => {
  const MINUTE = 60000, HOURS = [[8, 17], [9, 18], [8, 17], [8, 17]]; // opening hours in Sydney, Tokyo, London, New York
  const part = (name) => one(`[data-${name}]`, clock);
  const cities = all("li", clock), dial = part("dial"), arcs = part("arcs"), hand = part("hand"), range = part("scrub"), back = part("live"), grab = part("grab");
  const draw = (parent, name, attributes, text = "") => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    element.textContent = text;
    parent.append(element);
  };
  /** The place of an hour on the dial, r away from the middle. */
  const at = (hour, r) => { const angle = (hour / 24) * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(angle), 150 + r * Math.sin(angle)]; };
  for (let hour = 0; hour < 24; hour++) {
    const [x, y] = at(hour, 140);
    if (hour % 6 === 0) draw(part("ticks"), "text", { x, y }, hour);
    else draw(part("ticks"), "path", { class: "tick", d: `M${at(hour, 122)}L${at(hour, 128)}` });
  }

  const formats = {};
  const timeIn = (date, timeZone) => {
    formats[timeZone] ??= new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23", timeZone });
    const { hour, minute, weekday } = Object.fromEntries(formats[timeZone].formatToParts(date).map((p) => [p.type, p.value]));
    return { hour: (hour % 24) + minute / 60, day: weekday, text: `${hour}:${minute}` };
  };

  let live = true, held = false, sweeping = !calm;
  const show = (date) => {
    const mine = timeIn(date), open = [];
    let weekends = 0;
    cities.forEach((city, i) => {
      const there = timeIn(date, city.dataset.tz), [from, to] = HOURS[i];
      const workday = there.day !== "Sat" && there.day !== "Sun", isOpen = workday && there.hour >= from && there.hour < to;
      if (isOpen) open.push(one("span", city).textContent);
      if (!workday) weekends++;
      set(city, "on", isOpen);
      one("[data-t]", city).textContent = there.text;
      one("[data-s]", city).textContent = isOpen ? (live ? "Open now" : "Open") : workday ? "Closed" : "Weekend";
      if (arcs.children.length <= i) {
        const start = (from + mine.hour - there.hour + 48) % 24, r = 108 - i * 14.5;
        draw(arcs, "path", { class: "arc", d: `M${at(start, r)}A${r} ${r} 0 0 1 ${at(start + to - from, r)}`, stroke: ["#7C93FF", "#38C6E8", "#4F6BFF", "#FFB547"][i] });
      }
      set(arcs.children[i], "on", isOpen);
    });
    hand.setAttribute("transform", `rotate(${mine.hour * 15} 150 150)`);
    range.value = Math.round(mine.hour * 60);
    range.style.setProperty("--f", `${(mine.hour / 24) * 100}%`);
    range.setAttribute("aria-valuetext", mine.text);
    part("now").textContent = mine.text;
    part("zone").textContent = live ? "Your time" : `Your time, ${mine.day}`;
    part("state").textContent = open.length ? `${open.join(" and ")} ${open.length > 1 ? "are" : "is"} open` : weekends === 4 ? "Closed for the weekend" : "Between sessions";
    set(back, "idle", live);
  };

  // Turning the hand, or the slider, shows the same day at another hour
  const turnTo = (minutes) => {
    live = sweeping = false;
    show(new Date(new Date().setHours(0, 0, 0, 0) + minutes * MINUTE));
  };
  range.addEventListener("input", () => turnTo(+range.value));
  back.addEventListener("click", () => { live = true; show(new Date()); });
  grab.addEventListener("pointerdown", (event) => { held = true; sweeping = false; grab.setPointerCapture(event.pointerId); event.preventDefault(); });
  grab.addEventListener("pointermove", (event) => {
    if (!held) return;
    const box = one("svg", dial).getBoundingClientRect();
    const angle = Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) + Math.PI / 2;
    turnTo(Math.round((((angle / (2 * Math.PI)) * 1440 + 1440) % 1440) / 5) * 5);
  });
  ["pointerup", "pointercancel"].forEach((type) => grab.addEventListener(type, () => { held = false; }));

  show(new Date());
  set(clock, "ready", true);
  // On arrival the hand runs through the last twelve hours to now
  let start;
  const sweep = (now) => {
    if (!sweeping) return;
    start ??= now;
    const p = Math.min(1, (now - start) / 1700);
    show(new Date(Date.now() - (1 - p) ** 3 * 720 * MINUTE));
    if (p < 1) requestAnimationFrame(sweep); else sweeping = false;
  };
  requestAnimationFrame(sweep);
  setInterval(() => { if (live && !sweeping) show(new Date()); }, 20000);
});

/* ---------- 13 Home: six contracts slide into one while you scroll ---------- */
if (!calm) all("[data-merge]").forEach((pile) => follow(pile, 0.75, 0.12, (p) => {
  pile.style.setProperty("--p", p.toFixed(3));
  set(pile, "done", p > 0.8);
}));

/* ---------- 14 Home: switch every system on ---------- */
all("[data-wire]").forEach((wire) => {
  const systems = all("button", wire), note = one("[data-note]", wire);
  const turn = (system, state) => {
    system.setAttribute("aria-pressed", state);
    const count = systems.filter((s) => s.getAttribute("aria-pressed") === "true").length;
    note.textContent = count === systems.length ? "Configured and connected" : `${count} of ${systems.length} connected`;
    set(wire, "all", count === systems.length);
  };
  systems.forEach((system) => system.addEventListener("click", () => turn(system, system.getAttribute("aria-pressed") !== "true")));
  if (calm) return;
  systems.forEach((system) => turn(system, false));
  once(wire, () => systems.forEach((system, i) => setTimeout(() => turn(system, true), 350 + i * 330)), 0.4);
});

/* ---------- 15 Home: the slider climbs the stairs of control ---------- */
all("[data-stairs]").forEach((stairs) => {
  const steps = all("li", stairs), slider = one("[data-climb]");
  let picked = false, settle;
  const climb = (k) => {
    steps.forEach((step, i) => set(step, "picked", i === k));
    slider.value = k;
    slider.style.setProperty("--f", `${(k / 3) * 100}%`);
    slider.setAttribute("aria-valuetext", one("h4", steps[k]).textContent);
  };
  const middle = (step) => step.offsetLeft - stairs.offsetLeft + step.offsetWidth / 2;

  slider.addEventListener("input", () => {
    picked = true;
    climb(+slider.value);
    if (stairs.scrollWidth > stairs.clientWidth + 4) stairs.scrollTo({ left: middle(steps[+slider.value]) - stairs.clientWidth / 2, behavior: calm ? "auto" : "smooth" });
  });
  // On phones the steps swipe sideways, and the slider follows
  stairs.addEventListener("scroll", () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      const center = stairs.scrollLeft + stairs.clientWidth / 2, distance = steps.map((step) => Math.abs(middle(step) - center));
      picked = true;
      climb(distance.indexOf(Math.min(...distance)));
    }, 90);
  }, { passive: true });
  steps.forEach((step, i) => step.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { picked = true; climb(i); } }));

  set(one("[data-climber]"), "ready", true);
  climb(0);
  if (calm) return set(stairs, "up", true);
  once(stairs, () => {
    set(stairs, "up", true);
    [0, 1, 2, 3, 0].forEach((k, i) => setTimeout(() => { if (!picked) climb(k); }, 500 + i * 420));
  }, 0.3);
});

/* ---------- 16 Home: MT4 and MT5 windows with candles that keep trading ---------- */
all("[data-pick]").forEach((box) => {
  const buttons = all("button", box), windows = all("[data-window]", box);
  buttons.forEach((button) => button.addEventListener("click", () => {
    buttons.forEach((b) => b.setAttribute("aria-pressed", b === button));
    windows.forEach((w) => set(w, "dim", button.dataset.v !== "both" && w.dataset.window !== button.dataset.v));
  }));
});
if (!calm) all("[data-candles]").forEach((svg, n) => {
  const COUNT = 22, keep = (y) => clamp(y, 14, 106), candles = [];
  let price = 60, beat = 0, timer = 0;
  for (let i = 0; i < COUNT; i++) {
    const open = price;
    price = keep(price - (Math.random() - 0.5) * 52 - (price - 60) * 0.12);
    candles.push({ open, close: price, high: Math.min(open, price) - Math.random() * 8, low: Math.max(open, price) + Math.random() * 8 });
  }
  const draw = () => {
    svg.innerHTML = candles.map(({ open, close, high, low }, i) => {
      const x = 8 + i * 13;
      return `<path d="M${x + 4} ${high.toFixed(1)}V${low.toFixed(1)}"/><rect class="${close < open ? "up" : "down"}" x="${x}" y="${Math.min(open, close).toFixed(1)}" width="8" height="${Math.max(2, Math.abs(open - close)).toFixed(1)}" rx="1"/>`;
    }).join("") + `<path class="price" d="M0 ${candles.at(-1).close.toFixed(1)}H294"/>`;
  };
  const trade = () => {
    const last = candles.at(-1);
    if (++beat % 7 === 0) {
      candles.shift();
      candles.push({ open: last.close, close: last.close, high: last.close, low: last.close });
    } else {
      last.close = keep(last.close + (Math.random() - 0.5) * 17);
      last.high = Math.min(last.high, last.close);
      last.low = Math.max(last.low, last.close);
    }
    draw();
  };
  draw();
  watch(svg, (visible) => { clearInterval(timer); if (visible) timer = setInterval(trade, 260 + n * 60); });
});

/* ---------- 17 Home: the two-day plan, hour by hour ---------- */
/**
 * [data-run]: a drawing with its own clock, a play button and a slider.
 * show(t) draws the moment t (0 to 1) and returns a sentence for it. Plays once by itself when it comes on screen.
 */
const runner = (root, seconds, show) => {
  const range = one("[data-range]", root), button = one("[data-play]", root);
  let time = 1, frame = 0, before = 0;

  const go = (t) => {
    time = clamp(t);
    range.value = Math.round(time * 1000);
    range.style.setProperty("--f", `${time * 100}%`);
    range.setAttribute("aria-valuetext", show(time) || "");
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    button.setAttribute("aria-label", "Play");
    set(button, "on", false);
  };
  const step = (now) => {
    go(time + Math.min((now - before) / 1000 / seconds, 0.05));
    before = now;
    if (time >= 1) stop(); else frame = requestAnimationFrame(step);
  };
  const play = () => {
    if (time >= 1) go(0);
    before = performance.now();
    button.setAttribute("aria-label", "Pause");
    set(button, "on", true);
    frame = requestAnimationFrame(step);
  };

  button.addEventListener("click", () => (frame ? stop() : play()));
  range.addEventListener("input", () => { if (frame) stop(); go(range.value / 1000); });
  set(root, "ready", true);
  go(1);
  if (!calm) { go(0); once(root, () => { if (time === 0) play(); }, 0.35); }
};

all("[data-run]").forEach((plan) => {
  const output = one("[data-out]", plan);
  const bars = all("[data-a]", plan).map((bar) => ({ bar, start: bar.dataset.a / 100, length: bar.dataset.w / 100, ours: !bar.hasAttribute("data-external"), name: one("span", bar).textContent.trim() }));
  runner(plan, 7, (t) => {
    let now = "";
    bars.forEach(({ bar, start, length, ours, name }) => {
      const done = clamp((t - start) / length);
      bar.style.setProperty("--g", done.toFixed(3));
      set(bar, "ok", done === 1);
      set(bar, "now", done > 0 && done < 1);
      if (done > 0 && done < 1 && ours) now = name;
    });
    plan.style.setProperty("--time", t.toFixed(4));
    const ready = t >= 0.6; // the two days take the first 60% of the plan
    return (output.textContent = `${ready ? "After day 2" : `Hour ${Math.round((t / 0.6) * 48)}`}${now ? `: ${now}` : ready ? ": technology ready" : ""}`);
  });
});

/* ---------- 18 Home: support messages. Tap one to send it again ---------- */
all("[data-chat]").forEach((chat) => {
  const messages = all("p", chat);
  const send = (message) => {
    set(message, "sent", false);
    set(message, "typing", true);
    setTimeout(() => { set(message, "typing", false); set(message, "sent", true); }, 1100);
  };
  if (calm) return messages.forEach((message) => set(message, "sent", true));
  messages.forEach((message) => message.addEventListener("click", () => send(message)));
  once(chat, () => messages.forEach((message, i) => setTimeout(() => send(message), i * 1000)), 0.5);
});

/* ---------- 19 Contact and quote forms ---------- */
all("[data-form]").forEach((form) => {
  const fields = all("input:not([name=botcheck]), select, textarea", form);
  const button = one("[type=submit]", form), status = one("[data-status]", form), label = button.textContent;

  // A link such as /get-quote/?service=Liquidity fills in the form
  const wanted = new URLSearchParams(location.search);
  fields.forEach((field) => {
    if (field.tagName === "SELECT" && [...field.options].some((o) => o.value === wanted.get(field.name))) field.value = wanted.get(field.name);
  });
  if (wanted.get("region") && !form.message.value) form.message.value = `Where I want to operate: ${wanted.get("region").slice(0, 80)}`;

  const problem = (field) => {
    const value = field.value.trim();
    if (field.type === "checkbox") return field.required && !field.checked ? "Please tick this box to continue." : "";
    if (field.required && !value) return "This field is required.";
    if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Enter a valid email address, like name@company.com.";
    if (field.type === "tel" && value && !/^[+()\d\s.-]{6,20}$/.test(value)) return "Enter a valid phone number.";
    return "";
  };
  const check = (field) => {
    const message = problem(field);
    document.getElementById(field.getAttribute("aria-describedby")).textContent = message;
    message ? field.setAttribute("aria-invalid", "true") : field.removeAttribute("aria-invalid");
    return !message;
  };
  const say = (state, text) => {
    set(status, "good", state === "good");
    set(status, "bad", state === "bad");
    status.textContent = text;
  };

  fields.forEach((field) => {
    field.addEventListener(field.matches("select, [type=checkbox]") ? "change" : "blur", () => check(field));
    field.addEventListener("input", () => { if (field.hasAttribute("aria-invalid")) check(field); });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    say("", "");
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length) { wrong[0].focus(); return say("bad", "Please fix the highlighted fields."); }
    if (form.botcheck.checked) return; // only robots tick this hidden box
    if (!form.dataset.key) return say("bad", "Online sending is not switched on yet. Please try again later.");

    const data = { access_key: form.dataset.key, subject: form.dataset.subject, from_name: form.dataset.from, page: location.pathname };
    fields.forEach((field) => { if (field.type !== "checkbox") data[field.name] = field.value.trim(); });
    button.disabled = true;
    button.textContent = "Sending...";
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok || !(await response.json()).success) throw new Error("not sent");
      form.reset();
      say("good", "Thank you. Your message has been sent and we will reply soon.");
    } catch {
      say("bad", "Sorry, the message could not be sent. Please try again in a few minutes.");
    }
    button.disabled = false;
    button.textContent = label;
  });
});
