/* ==========================================================================
   Behaviour of the website. One block per feature; each block does nothing
   when its element is not on the page. State is shown with the class "is-on",
   which the Tailwind variants on: / off: / group-on: react to.

   1 Helpers          6 Reveal on scroll      11 Steps
   2 Menu             7 Pointer effects       12 Home page parts
   3 Footer           8 Banner waves          13 Risk rule example
   4 Scroll loop      9 Banner drawings       14 Quote form
   5 Icons and words 10 Slides and tabs
   ========================================================================== */

/* ---------- 1 Helpers ---------- */
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const on = (element, state) => element.classList.toggle("is-on", state);
const press = (buttons, chosen) => buttons.forEach((b) => b.setAttribute("aria-pressed", b === chosen));

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; // visitor asked for less movement
const desktop = matchMedia("(min-width: 1101px)");
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Calls run(true) when the element comes on screen and run(false) when it leaves. */
const watch = (element, run, threshold = 0) =>
  new IntersectionObserver((list) => run(list.at(-1).isIntersecting), { threshold }).observe(element);

/** Calls run() the first time the element is on screen. */
const once = (element, run, threshold = 0.25) => {
  const observer = new IntersectionObserver((list) => {
    if (!list.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    run();
  }, { threshold });
  observer.observe(element);
};

/* ---------- 2 Menu ---------- */
{
  const menu = one("#menu");
  const groups = all("[data-group]", menu);
  const burger = one("[aria-controls=menu]");
  let timer;

  // Mark the page you are on
  all("[data-links] a", menu).filter((a) => a.pathname === location.pathname).forEach((a) => {
    a.setAttribute("aria-current", "page");
    a.closest("[data-group]").setAttribute("data-here", "");
  });

  const setGroup = (group, state) => {
    on(group, state);
    all("button[aria-controls]", group).forEach((b) => b.setAttribute("aria-expanded", state));
  };
  const openOnly = (group) => {
    clearTimeout(timer);
    groups.forEach((g) => setGroup(g, g === group));
  };

  groups.forEach((group) => {
    // Click: open or close. A panel that hovering just opened stays open.
    all("button[aria-controls]", group).forEach((button) => button.addEventListener("click", () => {
      const isOpen = group.classList.contains("is-on") && !group.hovered;
      group.hovered = false;
      openOnly(isOpen ? null : group);
    }));
    // Hover: only on desktop with a mouse
    group.addEventListener("mouseenter", () => {
      if (!desktop.matches || !mouse) return;
      clearTimeout(timer);
      timer = setTimeout(() => { group.hovered = !group.classList.contains("is-on"); openOnly(group); }, 100);
    });
    group.addEventListener("mouseleave", () => {
      if (!desktop.matches || !mouse) return;
      clearTimeout(timer);
      timer = setTimeout(() => { group.hovered = false; openOnly(null); }, 240);
    });
  });

  burger.addEventListener("click", () => {
    const isOpen = !menu.classList.contains("is-on");
    on(menu, isOpen);
    burger.setAttribute("aria-expanded", isOpen);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = groups.find((g) => g.classList.contains("is-on"));
    if (open?.contains(document.activeElement)) one("button[aria-controls]", open).focus();
    openOnly(null);
    if (menu.classList.contains("is-on")) { burger.click(); burger.focus(); }
  });
  document.addEventListener("click", (event) => { if (desktop.matches && !menu.contains(event.target)) openOnly(null); });
  menu.addEventListener("focusout", (event) => {
    if (desktop.matches && event.relatedTarget && !menu.contains(event.relatedTarget)) openOnly(null);
  });
}

/* ---------- 3 Footer: link groups fold up on phones ---------- */
{
  const phone = matchMedia("(max-width: 640px)");
  const fold = () => all("[data-footer-links] details").forEach((group) => { group.open = !phone.matches; });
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
    if (last !== -1 && (bottom < -400 || top > innerHeight + 400)) return;
    const p = clamp((from * innerHeight - top) / ((from - to) * innerHeight));
    if (Math.abs(p - last) > 0.001) run(last = p);
  });
  queueScroll();
};

// Thin progress line at the top of the page
{
  const bar = document.createElement("div");
  bar.className = "pointer-events-none fixed inset-x-0 top-0 z-60 h-[3px] origin-left scale-x-0 bg-emerald";
  document.body.append(bar);
  scrollJobs.push(() => {
    const length = document.documentElement.scrollHeight - innerHeight;
    bar.style.scale = `${length > 0 ? clamp(scrollY / length) : 0} 1`;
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

if (!calm) {
  all("main .icon").forEach((svg) => once(svg, () => drawIcon(svg, 120), 0));

  const splitWords = (node, words = []) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType !== Node.TEXT_NODE) return splitWords(child, words);
      const parts = child.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
        if (!part.trim()) return " ";
        const word = Object.assign(document.createElement("span"), { className: "inline-block", textContent: part });
        words.push(word);
        return word;
      });
      child.replaceWith(...parts);
    });
    return words;
  };
  all("main h1, main section h2").forEach((heading) => {
    const isBanner = heading.tagName === "H1";
    if (heading.closest("[data-slides]") && !isBanner) return;
    if (!isBanner && heading.getBoundingClientRect().top < innerHeight * 0.95) return;
    const words = splitWords(heading);
    const rise = () => words.forEach((word, i) => {
      word.style.opacity = "";
      word.animate(
        [{ opacity: 0, transform: "translateY(.55em) rotate(3deg)" }, { opacity: 1, transform: "none" }],
        { duration: 620, delay: 60 + i * 45, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
      );
    });
    if (isBanner) return rise();
    words.forEach((word) => { word.style.opacity = 0; });
    once(heading, rise, 0.2);
  });
}

/* ---------- 6 Reveal on scroll ---------- */
// [data-reveal]: gets "is-on" when it comes into view
all("[data-reveal]").forEach((element) => (calm ? on(element, true) : once(element, () => on(element, true), 0.2)));

if (!calm) {
  // [data-drift]: a photo that slowly moves inside its frame
  all("[data-drift]").forEach((img) => follow(img, 1, -0.6, (p) => { img.style.objectPosition = `50% ${10 + p * 80}%`; }));

  // [data-open-up]: a wide photo that opens up as it scrolls in
  all("[data-open-up]").forEach((box) => follow(box, 1, 0.35, (p) => {
    box.style.clipPath = `inset(${(1 - p) * 16}% ${(1 - p) * 20}% round 12px)`;
    box.firstElementChild.style.scale = 1.18 - p * 0.18;
  }));

  // [data-count]: a figure that counts up to its value
  all("[data-count]").forEach((element) => {
    const text = element.textContent;
    const parts = text.match(/^(\D*)(\d+(?:\.\d+)?)([^/]*)$/);
    if (!parts) return;
    const [, before, number, after] = parts;
    const decimals = (number.split(".")[1] || "").length;
    once(element, () => {
      const start = performance.now();
      requestAnimationFrame(function step(now) {
        const p = clamp((now - start) / 1300);
        element.textContent = p < 1 ? before + (number * (1 - (1 - p) ** 4)).toFixed(decimals) + after : text;
        if (p < 1) requestAnimationFrame(step);
      });
    }, 0.6);
  });

  // [data-compare]: the last column of a comparison table slides in, row by row
  all("[data-compare]").forEach((table) => {
    const cells = all("tbody td:last-child", table);
    cells.forEach((cell) => { cell.style.opacity = 0; });
    once(table, () => cells.forEach((cell, i) => {
      cell.style.opacity = "";
      cell.animate([{ opacity: 0, translate: "2.5rem 0" }, { opacity: 1, translate: "0" }],
        { duration: 450, delay: i * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    }), 0.2);
  });
}

/* ---------- 7 Pointer effects ---------- */
if (!calm) {
  // [data-glow]: a soft light follows the mouse over a card, and its icon draws again
  if (mouse) all("[data-glow]").forEach((card) => {
    const light = document.createElement("span");
    light.className = "pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_13rem_at_var(--x)_var(--y),#087A5033,transparent_72%)] opacity-0 transition-opacity duration-300 on:opacity-100";
    card.append(light);
    card.addEventListener("pointerenter", () => { on(light, true); all(".icon", card).forEach((svg) => drawIcon(svg)); });
    card.addEventListener("pointerleave", () => on(light, false));
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      light.style.setProperty("--x", `${event.clientX - box.left}px`);
      light.style.setProperty("--y", `${event.clientY - box.top}px`);
    });
  });

  // Buttons lean towards the mouse
  if (mouse) all(".btn").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const box = button.getBoundingClientRect();
      button.style.translate = `${((event.clientX - box.left) / box.width - 0.5) * 10}px ${((event.clientY - box.top) / box.height - 0.5) * 8}px`;
    });
    button.addEventListener("pointerleave", () => { button.style.translate = ""; });
  });

  // A ring spreads from the place you press
  document.addEventListener("pointerdown", (event) => {
    const target = event.target.closest(".btn, .chip, [data-glow]");
    if (!target) return;
    const box = target.getBoundingClientRect();
    const size = Math.max(box.width, box.height) * 2;
    const frame = document.createElement("span");
    frame.className = "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]";
    frame.innerHTML = `<span class="absolute animate-ripple rounded-full bg-current" style="width:${size}px;height:${size}px;left:${event.clientX - box.left - size / 2}px;top:${event.clientY - box.top - size / 2}px"></span>`;
    if (getComputedStyle(target).position === "static") target.style.position = "relative";
    target.append(frame);
    setTimeout(() => frame.remove(), 650);
  }, { passive: true });
}

/* ---------- 8 Banner waves: thin lines that bend around the mouse ---------- */
{
  const banner = one("[data-waves]");
  if (banner && !calm) {
    const canvas = document.createElement("canvas");
    canvas.className = "pointer-events-none absolute inset-0 -z-1 size-full opacity-40 brightness-[2.4] sm:opacity-55";
    canvas.setAttribute("aria-hidden", "true");
    banner.append(canvas);

    const pen = canvas.getContext("2d");
    const colors = ["#087A50", "#2456E8", "#8D97AC"];
    let width, height, time = 0, last = 0, running = false, pointer = null;

    const resize = () => {
      const scale = Math.min(devicePixelRatio, 2);
      width = banner.clientWidth;
      height = banner.clientHeight;
      canvas.width = width * scale;
      canvas.height = height * scale;
      pen.setTransform(scale, 0, 0, scale, 0, 0);
    };
    const draw = (now) => {
      if (!running) return;
      time += Math.min(50, now - last) * 0.00035;
      last = now;
      pen.clearRect(0, 0, width, height);
      for (let line = 0; line < 9; line++) {
        pen.globalAlpha = 0.13 + line * 0.022;
        pen.strokeStyle = colors[line % 3];
        pen.lineWidth = 1.4;
        pen.beginPath();
        for (let x = 0; x <= width; x += 12) {
          let y = height * (0.42 + line * 0.066) + Math.sin(x * 0.0045 + time * 3 + line * 0.5) * 20 + Math.sin(x * 0.011 - time * 2 + line) * 8;
          if (pointer) {
            const dx = x - pointer.x, dy = y - pointer.y;
            y += Math.sign(dy || 1) * Math.exp(-(dx * dx) / 14000 - (dy * dy) / 9000) * 34;
          }
          pen.lineTo(x, y);
        }
        pen.stroke();
      }
      requestAnimationFrame(draw);
    };
    banner.addEventListener("pointermove", (event) => {
      const box = banner.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    }, { passive: true });
    banner.addEventListener("pointerleave", () => { pointer = null; });
    addEventListener("resize", resize);
    new ResizeObserver(resize).observe(banner);
    watch(banner, (visible) => { if (visible && !running) requestAnimationFrame(draw); running = visible; });
  }
}

/* ---------- 9 Banner drawings: each one has step(), which moves it along ---------- */

/** Moves the white dot of a drawing along path(p) -> [x%, y%]. */
const moveDot = (dot, duration, path, done) => {
  const start = performance.now();
  dot.style.opacity = 1;
  requestAnimationFrame(function step(now) {
    const p = clamp((now - start) / duration);
    const [x, y] = path(p);
    dot.style.left = `${x}%`;
    dot.style.top = `${y}%`;
    if (p < 1) return requestAnimationFrame(step);
    dot.style.opacity = 0;
    done?.();
  });
};

// [data-stack]: five running lines; now and then a signal passes through them
all("[data-stack]").forEach((list) => {
  const rows = all("li", list).map((row, i) => ({ row, i, path: one("path", one("svg:not(.icon)", row)), word: one("em", row), values: Array(41).fill(14), signal: 0 }));
  const noise = (size) => (Math.random() - 0.5) * size;
  let time = 0, timer, busy = false;

  const nextValue = (r) => {
    time += 0.2;
    if (r.signal > 0) { r.signal--; return 14 + [noise(30), Math.sin(r.signal * 1.3) * 11, noise(5), Math.sin(r.signal * 1.3) * 11, Math.sin(r.signal * 1.3) * 11][r.i]; }
    return [
      14 + Math.sin(time * 0.9) * 4 + noise(9),
      Math.floor(time / 6) % 2 ? 8 : 18,
      16 + noise(2) - (Math.floor(time) % 11 ? 0 : 9),
      15 + Math.sin(time * 0.35) * 6,
      20 - (Math.floor(time / 5) % 4) * 4,
    ][r.i];
  };
  const tick = () => rows.forEach((r) => {
    r.values.shift();
    r.values.push(clamp(nextValue(r), 1, 27));
    r.path.setAttribute("d", "M" + r.values.map((y, x) => `${x * 3} ${y.toFixed(1)}`).join("L"));
  });
  for (let i = 0; i < 41; i++) tick();
  if (!calm) watch(list, (visible) => { clearInterval(timer); if (visible) timer = setInterval(tick, 110); });

  list.step = () => {
    if (busy) return;
    busy = true;
    rows.forEach((r) => setTimeout(() => { r.signal = 26; on(r.row, true); r.word.textContent = r.row.dataset.busy; }, r.i * 600));
    setTimeout(() => rows.forEach((r) => { on(r.row, false); r.word.textContent = r.row.dataset.calm; }), 3700);
    setTimeout(() => { busy = false; }, 8700);
  };
});

// [data-hub]: four systems; the chosen one sends a dot to the center
all("[data-hub]").forEach((hub) => {
  const buttons = all("button", hub), wires = all("svg:not(.icon) path", hub), center = one("[data-center]", hub), dot = one("[data-dot]", hub);
  let current = -1, run = 0;

  const connect = (k) => {
    const id = ++run, x = +buttons[k].dataset.x, y = +buttons[k].dataset.y;
    current = k;
    press(buttons, buttons[k]);
    wires.forEach((wire, i) => on(wire, i === k));
    if (calm) return;
    moveDot(dot, 750, (p) => {
      if (id !== run) return [50, 50];
      const eased = 1 - (1 - p) ** 2;
      return [x + (50 - x) * eased, y + (50 - y) * eased];
    }, () => { if (id === run) { on(center, true); setTimeout(() => on(center, false), 400); } });
  };
  buttons.forEach((button, k) => button.addEventListener("click", () => connect(k)));
  if (calm) connect(0);
  hub.step = () => connect((current + 1) % buttons.length);
});

// [data-route]: a dot travels past four stops and draws the line behind it
all("[data-route]").forEach((route) => {
  const stops = all("li", route), way = one("[data-way]", route), trail = one("[data-trail]", route), length = way.getTotalLength();
  let busy = false;

  const drawTo = (part) => {
    const points = [];
    for (let k = 0; k <= Math.ceil(part * 60); k++) {
      const { x, y } = way.getPointAtLength(Math.min(part, k / 60) * length);
      points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    trail.setAttribute("d", "M" + points.join("L"));
    stops.forEach((stop, i) => on(stop, i < 1 + Math.floor(part * 3 + 0.02)));
  };
  if (calm) drawTo(1);
  route.step = () => {
    if (busy) return;
    busy = true;
    moveDot(one("[data-dot]", route), 3900, (p) => {
      // The dot waits a moment at every stop
      const leg = Math.min(2, Math.floor(p * 3)), t = clamp((p * 3 - leg - 0.3) / 0.7);
      const part = (leg + t * t * (3 - 2 * t)) / 3, { x, y } = way.getPointAtLength(part * length);
      drawTo(part);
      return [x, y];
    }, () => { drawTo(1); setTimeout(() => { busy = false; }, 2200); });
  };
});

// [data-places]: places on the map. A number, as in data-places="1", keeps that place marked.
all("[data-places]").forEach((map) => {
  const places = all("a", map), fixed = map.dataset.places;
  let current = fixed ? +fixed : 0;
  const mark = (k) => { current = k; places.forEach((place, i) => on(place, i === k)); };
  places.forEach((place, k) => ["mouseenter", "focus"].forEach((type) => place.addEventListener(type, () => mark(k))));
  mark(current);
  if (!fixed) map.step = () => mark((current + 1) % places.length);
});

// The drawing on show moves by itself, until the visitor points at it
all("[data-drawing]").forEach((frame) => {
  if (calm) return;
  let visible = false, held = false;
  watch(frame, (state) => { visible = state; });
  ["pointerenter", "pointerdown", "focusin"].forEach((type) => frame.addEventListener(type, () => { held = true; }));
  frame.addEventListener("pointerleave", () => { held = false; });
  setInterval(() => {
    if (!visible || held || document.hidden) return;
    const slide = one("[data-slide].is-on", frame) || frame;
    one("[data-stack], [data-hub], [data-route], [data-places]", slide)?.step?.();
  }, 1900);
});

/* ---------- 10 Slides and tabs ---------- */

// [data-slides]: banner slides with tabs, arrows, swipe and a pause button
all("[data-slides]").forEach((slides) => {
  const tabs = all("[data-go]", slides), pause = one("[data-pause]", slides), holds = {};
  let current = 0;

  const show = (next, announce) => {
    next = (next + tabs.length) % tabs.length;
    if (next === current) return;
    slides.style.setProperty("--dir", next > current ? 1 : -1);
    current = next;
    all("[data-slide]", slides).forEach((part) => on(part, +part.dataset.slide === current));
    tabs.forEach((tab, i) => (i === current ? tab.setAttribute("aria-current", "true") : tab.removeAttribute("aria-current")));
    if (announce) one("[data-now]", slides).textContent = `Slide ${current + 1} of ${tabs.length}: ${tabs[current].textContent.trim()}`;
  };
  const play = (state) => {
    slides.toggleAttribute("data-auto", state);
    pause.setAttribute("aria-label", state ? "Pause slides" : "Play slides");
  };
  const choose = (next) => { play(false); show(next, true); };
  const hold = (reason, state) => { holds[reason] = state; slides.toggleAttribute("data-hold", Object.values(holds).some(Boolean)); };

  tabs.forEach((tab, i) => tab.addEventListener("click", () => choose(i)));
  all("[data-step]", slides).forEach((arrow) => arrow.addEventListener("click", () => choose(current + +arrow.dataset.step)));
  pause.addEventListener("click", () => play(!slides.hasAttribute("data-auto")));
  // The line above the active tab is the clock: when it is full, the next slide comes
  slides.addEventListener("animationend", (event) => { if (event.animationName === "slide-clock") show(current + 1); });

  // The clock waits while the visitor reads, uses the keyboard, or looks elsewhere
  if (mouse) {
    slides.addEventListener("mouseenter", () => hold("mouse", true));
    slides.addEventListener("mouseleave", () => hold("mouse", false));
  }
  slides.addEventListener("focusin", (event) => hold("focus", event.target.matches(":focus-visible")));
  slides.addEventListener("focusout", () => hold("focus", false));
  document.addEventListener("visibilitychange", () => hold("tab", document.hidden));
  watch(slides, (visible) => hold("away", !visible));

  // Swipe
  let startX, startY;
  slides.addEventListener("touchstart", (event) => { ({ clientX: startX, clientY: startY } = event.touches[0]); }, { passive: true });
  slides.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - startX, dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(current - Math.sign(dx));
  }, { passive: true });

  // The other photos load after the page itself
  const loadPhotos = () => all("picture[hidden]", slides).forEach((picture) => { picture.hidden = false; });
  document.readyState === "complete" ? loadPhotos() : addEventListener("load", loadPhotos);
  play(!calm);
});

// [data-tabs]: features to choose from. They move on by themselves until the visitor uses them.
all("[data-tabs]").forEach((box) => {
  const features = all(".group", box), buttons = all("button", box), wide = matchMedia("(min-width: 901px)");
  let current = 0, visible = false, held = false;

  const open = (next) => {
    current = next;
    features.forEach((feature, i) => { on(feature, i === next); buttons[i].setAttribute("aria-expanded", i === next); });
  };
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    clearInterval(timer);
    open(!wide.matches && i === current ? -1 : i); // on phones a second tap closes it
  }));
  watch(box, (state) => { visible = state; }, 0.4);
  box.addEventListener("pointerenter", () => { held = true; });
  box.addEventListener("pointerleave", () => { held = false; });
  const timer = calm ? 0 : setInterval(() => {
    if (visible && !held && wide.matches && !document.hidden) open((current + 1) % features.length);
  }, 4500);
});

/* ---------- 11 Steps that fill while you scroll ---------- */
all("[data-steps]").forEach((list) => {
  if (calm) return;
  const steps = [...list.children];
  follow(list, 0.85, 0.33, (p) => steps.forEach((step, i) => {
    const fill = clamp(p * (steps.length + 0.2) - i);
    step.style.setProperty("--fill", fill.toFixed(3));
    on(step, fill > 0.1);
  }));
});

/* ---------- 12 Home page parts ---------- */

// [data-vendors]: separate vendors or one stack
all("[data-vendors]").forEach((box) => {
  const button = one("button", box);
  let touched = false;
  const join = (state) => {
    on(box, state);
    button.setAttribute("aria-pressed", state);
    all("[data-one]", box).forEach((text) => { text.textContent = state ? text.dataset.one : text.dataset.many; });
  };
  button.addEventListener("click", () => { touched = true; join(!box.classList.contains("is-on")); });
  if (calm) return;
  join(false);
  once(box, () => setTimeout(() => { if (!touched) join(true); }, 1300), 0.5);
});

// [data-filter]: show one group of solutions; the cards glide to their new places
all("[data-filter]").forEach((box) => {
  const buttons = all("[data-show]", box), cards = all("[data-group]", box);
  buttons.forEach((button) => button.addEventListener("click", () => {
    const before = cards.map((card) => (card.hidden ? null : card.getBoundingClientRect()));
    press(buttons, button);
    cards.forEach((card) => { card.hidden = button.dataset.show !== "all" && card.dataset.group !== button.dataset.show; });
    if (calm) return;
    cards.forEach((card, i) => {
      if (card.hidden) return;
      const now = card.getBoundingClientRect(), was = before[i];
      const from = was ? { translate: `${was.left - now.left}px ${was.top - now.top}px` } : { opacity: 0, translate: "0 18px" };
      card.animate([from, { opacity: 1, translate: "0" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
  }));
});

// [data-plans]: choose who you are, and the plan for it steps forward
all("[data-plans]").forEach((box) => {
  const buttons = all("button", box), plans = all("[data-plan]", box);
  const choose = (k) => { press(buttons, buttons[k]); plans.forEach((plan, i) => on(plan, i === k)); };
  buttons.forEach((button, k) => button.addEventListener("click", () => {
    choose(k);
    if (innerWidth <= 900) plans[k].scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }));
  plans.forEach((plan, k) => plan.addEventListener("click", () => choose(k)));
});

/* ---------- 13 Risk rule example. All limits are made up; the page says so. ---------- */
all("[data-risk]").forEach((box) => {
  const limits = [{ alert: 3, control: 6 }, { alert: 4, control: 7 }, { alert: 5, control: 8 }]; // Standard, Pro, VIP
  const stages = [
    { color: "#087A50", text: "Normal: the rules are watching and nothing has been triggered." },
    { color: "#9A5B00", text: "Alert sent: your team is told before the limit is reached." },
    { color: "#B3261E", text: "Automatic control applied: the group's limit was reached, so its rule acts at once." },
  ];
  const buttons = all("button", box), slider = one("input", box), cards = all("li", box), status = one("[data-status]", box);
  const from = (n) => `From ${n === 8 ? "an" : "a"} ${n}% move`;
  let group = 0;

  const update = () => {
    const move = +slider.value, { alert, control } = limits[group];
    const stage = move >= control ? 2 : move >= alert ? 1 : 0;
    box.style.setProperty("--stage", stages[stage].color);
    one("output", box).textContent = `${move.toFixed(1)}%`;
    slider.setAttribute("aria-valuetext", `${move.toFixed(1)} percent`);
    one("[data-margin]", box).style.width = `${Math.max(5, Math.round(100 - (move / control) * 75))}%`;
    one("span", cards[1]).textContent = from(alert);
    one("span", cards[2]).textContent = from(control);
    cards.forEach((card, i) => on(card, i === stage));
    if (status.textContent !== stages[stage].text) status.textContent = stages[stage].text; // read aloud only when it changes
  };
  buttons.forEach((button, k) => button.addEventListener("click", () => { group = k; press(buttons, button); update(); }));
  slider.addEventListener("input", update);
  update();
});

/* ---------- 14 Quote form ---------- */
all("[data-form]").forEach((form) => {
  const fields = all("input:not([name=botcheck]), select, textarea", form);
  const button = one("[type=submit]", form), status = one("[data-status]", form), label = button.textContent;

  // A link such as /get-quote/?service=Data+feeds fills in the form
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
  const say = (state, text) => { status.dataset.state = state; status.textContent = text; };

  fields.forEach((field) => {
    field.addEventListener(field.matches("select, [type=checkbox]") ? "change" : "blur", () => check(field));
    field.addEventListener("input", () => { if (field.hasAttribute("aria-invalid")) check(field); });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    say("", "");
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length) { wrong[0].focus(); return say("bad", "Please fix the highlighted fields."); }
    if (form.botcheck.checked) return;
    if (!form.dataset.key) return say("bad", "Online sending is not switched on yet. Please try again later.");

    const data = { access_key: form.dataset.key, subject: form.dataset.subject, from_name: "Forex Broker Technology website", page: location.pathname };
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
      say("ok", "Thank you. Your message has been sent and we will reply soon.");
    } catch {
      say("bad", "Sorry, the message could not be sent. Please try again in a few minutes.");
    }
    button.disabled = false;
    button.textContent = label;
  });
});
