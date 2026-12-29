/* ==========================================================================
   Behaviour of the website. One block per feature; a block does nothing when
   its element is not on the page. State is shown with classes such as "is-on",
   which the Tailwind variants on: / in-on: / group-not-on: react to.

    1 Helpers                                              8 Statement that lights up as it is read
    2 Menu                                                 9 Model finder
    3 Scroll loop                                         10 Equipment rack
    4 Icons draw themselves, headings rise word by word   11 Two-day timeline
    5 Pointer effects                                     12 List of contents
    6 Drawings                                            13 Order path on the liquidity bridge page
    7 Banner slider                                       14 Contact and quote forms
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
  const groups = all("[data-menu-group]", menu), wide = matchMedia("(min-width: 1200px)");
  const nameOf = (group) => one("button", group);
  const openGroup = () => groups.find((group) => group.classList.contains("is-on"));
  let timer;

  // Mark the page you are on, and the first group that holds it
  const here = all("[data-links] a:not([data-extra] *)", menu).filter((a) => a.pathname === location.pathname);
  here.forEach((a) => a.setAttribute("aria-current", "page"));
  if (here[0]) set(here[0].closest("[data-menu-group]") || menu, "here", true);

  // The bar gets a solid background while you scroll or a panel is open
  const raise = () => set(header, "raised", scrollY > 12 || (wide.matches && Boolean(openGroup())));
  addEventListener("scroll", raise, { passive: true });

  const openOnly = (group) => {
    clearTimeout(timer);
    const before = openGroup();
    set(header, "swap", Boolean(before && group && before !== group)); // from panel to panel: no second entrance
    groups.forEach((g) => {
      set(g, "on", g === group);
      nameOf(g).setAttribute("aria-expanded", g === group);
    });
    raise();
  };
  const byMouse = (event) => wide.matches && mouse && event.pointerType !== "touch";

  groups.forEach((group, i) => {
    const name = nameOf(group);
    // Click: open or close. A panel that hovering just opened stays open.
    name.addEventListener("click", () => {
      const close = group.classList.contains("is-on") && !group.hovered;
      group.hovered = false;
      openOnly(close ? null : group);
      if (!close && !wide.matches) setTimeout(() => menu.scrollBy({ top: name.getBoundingClientRect().top - menu.getBoundingClientRect().top - 12, behavior: "smooth" }), 30);
    });
    group.addEventListener("pointerenter", (event) => {
      if (!byMouse(event)) return;
      clearTimeout(timer);
      timer = setTimeout(() => { if (!group.classList.contains("is-on")) { group.hovered = true; openOnly(group); } }, openGroup() ? 70 : 130);
    });
    group.addEventListener("pointerleave", (event) => {
      if (!byMouse(event)) return;
      clearTimeout(timer);
      timer = setTimeout(() => { group.hovered = false; openOnly(null); }, 260);
    });
    // Arrow keys: left and right between the names, down into the panel
    name.addEventListener("keydown", (event) => {
      if (!wide.matches) return;
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step) {
        event.preventDefault();
        const next = groups[(i + step + groups.length) % groups.length];
        nameOf(next).focus();
        if (openGroup()) openOnly(next);
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        openOnly(group);
        setTimeout(() => one("[data-links] a", group).focus(), 60);
      }
    });
  });

  // Phones and tablets: the menu button. The page behind stays still while the menu is open.
  const showMenu = (state) => {
    set(header, "menu", state);
    burger.setAttribute("aria-expanded", state);
    document.documentElement.style.overflow = state && !wide.matches ? "hidden" : "";
  };
  const isMenuOpen = () => header.classList.contains("is-menu");
  burger.addEventListener("click", () => showMenu(!isMenuOpen()));

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (isMenuOpen()) { showMenu(false); burger.focus(); }
    const group = openGroup();
    if (!group || !wide.matches) return;
    const inside = group.contains(document.activeElement);
    openOnly(null);
    if (inside) nameOf(group).focus();
  });
  document.addEventListener("click", (event) => {
    if (header.contains(event.target)) return;
    if (wide.matches) openOnly(null); else if (isMenuOpen()) showMenu(false);
  });
  menu.addEventListener("focusout", (event) => { if (wide.matches && event.relatedTarget && !menu.contains(event.relatedTarget)) openOnly(null); });
  wide.addEventListener("change", () => { openOnly(null); showMenu(isMenuOpen()); });
  raise();
}

/* ---------- 3 Scroll loop: everything that follows the scroll position ---------- */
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
  const bar = decorate(document.body, "pointer-events-none fixed inset-x-0 top-0 z-99999 h-[3px] origin-left bg-cyan");
  scrollJobs.push(() => {
    const length = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${length > 0 ? clamp(scrollY / length) : 0})`;
  });
}

/* ---------- 4 Icons draw themselves, headings rise word by word ---------- */
const drawIcon = (svg, delay = 0) => {
  if (calm || svg.busy) return;
  svg.busy = true;
  svg.animate(
    [{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }],
    { duration: 800, delay, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" }
  ).onfinish = () => { svg.busy = false; };
};
if (!calm) all("main .icon").forEach((svg) => once(svg, () => drawIcon(svg, 120), 0));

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
  all("main h1:not([data-slides] h1)").forEach((heading) => riseWords(splitWords(heading), 60));
  all("main section h2").forEach((heading) => {
    if (heading.getBoundingClientRect().top < innerHeight * 0.95) return;
    const words = splitWords(heading);
    words.forEach((word) => { word.style.opacity = 0; });
    once(heading, () => riseWords(words), 0.2);
  });
}

/* ---------- 5 Pointer effects ---------- */
if (!calm) {
  // [data-glow]: a soft light follows the mouse over a card, and its icons draw again
  if (mouse) all("[data-glow]").forEach((card) => {
    let light;
    card.addEventListener("pointerenter", () => {
      light ??= decorate(card, "pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_13rem_at_var(--x)_var(--y),#22D3EE33,transparent_72%)] opacity-0 transition-opacity duration-300 on:opacity-100");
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
  if (mouse) all(".btn").forEach((button) => {
    button.style.transition = "translate .18s ease-out, background .2s";
    button.addEventListener("pointermove", (event) => {
      const box = button.getBoundingClientRect();
      button.style.translate = `${((event.clientX - box.left) / box.width - 0.5) * 10}px ${((event.clientY - box.top) / box.height - 0.5) * 8}px`;
    });
    button.addEventListener("pointerleave", () => { button.style.translate = ""; });
  });

  // A ring spreads from the place you press
  document.addEventListener("pointerdown", (event) => {
    const target = event.target.closest(".btn, .tag, .chip, [data-rack] li");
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

/* ---------- 6 Drawings: they play when seen, and rest off screen ---------- */
// [data-reveal] and [data-replay]: parts come in one after the other. Tap a [data-replay] to see it again.
if (!calm) all("[data-reveal], [data-replay]").forEach((box) => {
  set(box, "idle", true);
  once(box, () => set(box, "idle", false), Math.min(0.4, 260 / Math.max(1, box.offsetHeight)));
  if (!box.hasAttribute("data-replay")) return;
  box.addEventListener("pointerup", () => {
    set(box, "idle", true);
    requestAnimationFrame(() => requestAnimationFrame(() => set(box, "idle", false)));
  });
});
// [data-scene]: the machines
all("[data-scene]").forEach((scene) => watch(scene, (visible) => set(scene, "rest", !visible)));

/* ---------- 7 Banner slider: tabs, arrows, keys, swipe ---------- */
all("[data-slides]").forEach((slider) => {
  const slides = all("[data-slide]", slider), photos = all("[data-photo]", slider), tabs = all("[data-go]", slider);
  const words = one("[data-words]", slider), pause = one("[data-pause]", slider), holds = {};
  let current = 0, startX = null, moved = 0;

  const show = (next, byHand) => {
    next = (next + slides.length) % slides.length;
    if (next === current) return;
    const last = slides.length - 1;
    const back = (next < current && !(current === last && next === 0)) || (current === 0 && next === last);
    slider.style.setProperty("--dir", back ? -1 : 1);
    [slides, photos, tabs].forEach((group) => { set(group[current], "on", false); set(group[next], "on", true); });
    slides.forEach((slide, i) => { slide.inert = i !== next; });
    tabs[current].removeAttribute("aria-current");
    tabs[next].setAttribute("aria-current", "true");
    byHand ? words.setAttribute("aria-live", "polite") : words.removeAttribute("aria-live");
    current = next;
  };
  slides.forEach((slide, i) => { slide.inert = i !== 0; });

  const setPaused = (state) => {
    set(slider, "paused", state);
    pause.setAttribute("aria-label", state ? "Play the slider" : "Pause the slider");
  };
  setPaused(calm);
  pause.addEventListener("click", () => setPaused(!slider.classList.contains("is-paused")));

  // The line on the open tab is the clock: when it is full, the next slide comes.
  // It waits while the visitor points at a button, uses the keyboard, drags, or looks elsewhere.
  const hold = (reason, state) => { holds[reason] = state; set(slider, "held", Object.values(holds).some(Boolean)); };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(i, true));
    one("u", tab).addEventListener("animationend", () => { if (i === current) show(current + 1); });
  });
  slider.addEventListener("pointerover", (event) => hold("mouse", mouse && Boolean(event.target.closest("[data-tabs], [data-slide] a"))));
  slider.addEventListener("pointerleave", () => hold("mouse", false));
  slider.addEventListener("focusin", (event) => hold("focus", event.target.matches(":focus-visible")));
  slider.addEventListener("focusout", () => hold("focus", false));
  watch(slider, (visible) => hold("away", !visible));

  all("[data-step]", slider).forEach((arrow) => arrow.addEventListener("click", () => show(current + +arrow.dataset.step, true)));
  slider.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(current + step, true);
    if (tabs.includes(document.activeElement)) tabs[current].focus();
  });

  // Swipe or drag: the words follow the hand, then the slide changes
  slider.addEventListener("pointerdown", (event) => {
    if (event.button || event.target.closest("button")) return;
    startX = event.clientX;
    moved = 0;
  });
  addEventListener("pointermove", (event) => {
    if (startX === null) return;
    moved = event.clientX - startX;
    if (Math.abs(moved) < 7) return;
    set(slider, "drag", true);
    hold("drag", true);
    words.style.transform = `translateX(${moved * 0.35}px)`;
  }, { passive: true });
  const drop = (event) => {
    if (startX === null) return;
    startX = null;
    set(slider, "drag", false);
    hold("drag", false);
    words.style.transform = "";
    if (event.type === "pointerup" && Math.abs(moved) > 60) show(current + (moved < 0 ? 1 : -1), true);
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
  slider.addEventListener("click", (event) => { if (Math.abs(moved) > 10 && event.target.closest("a")) event.preventDefault(); moved = 0; }, true);
  slider.addEventListener("dragstart", (event) => event.preventDefault());

  // The photo moves a little with the mouse
  if (mouse && !calm) slider.addEventListener("pointermove", (event) => {
    slider.style.setProperty("--px", `${((event.clientX / innerWidth - 0.5) * -26).toFixed(1)}px`);
    slider.style.setProperty("--py", `${((event.clientY / innerHeight - 0.5) * -16).toFixed(1)}px`);
  }, { passive: true });
});

/* ---------- 8 Statement that lights up as it is read ---------- */
if (!calm) all("[data-read]").forEach((text) => {
  const words = splitWords(text);
  follow(text, 0.92, 0.38, (p) => words.forEach((word, i) => { word.style.opacity = clamp(p * words.length * 1.15 - i, 0.3, 1); }));
});

/* ---------- 9 Model finder: tap what you need, matching models light up ---------- */
all("[data-find]").forEach((finder) => {
  const chips = all("button", finder), answer = one("[data-res]", finder), models = all("[data-has]");
  const match = () => {
    const wanted = chips.filter((chip) => chip.getAttribute("aria-pressed") === "true").map((chip) => chip.dataset.c);
    const fits = models.filter((model) => wanted.every((need) => model.dataset.has.split(",").includes(need)));
    models.forEach((model) => {
      set(model, "fit", wanted.length > 0 && fits.includes(model));
      set(model, "dim", !fits.includes(model));
    });
    answer.textContent = !wanted.length ? "Tap what you need and the matching models light up."
      : fits.length ? `Fits: ${fits.map((model) => one("h3", model).textContent).join(", ")}`
      : "No single model lists all of these. Ask us about a custom setup.";
  };
  chips.forEach((chip) => chip.addEventListener("click", () => {
    chip.setAttribute("aria-pressed", chip.getAttribute("aria-pressed") !== "true");
    match();
  }));
  finder.hidden = false;
});

/* ---------- 10 Equipment rack: the power switch starts the units one by one ---------- */
all("[data-rack]").forEach((rack) => {
  const units = all("li", rack), button = one("[data-power]"), label = one("span", button);
  let timers = [];
  const power = (state) => {
    timers.forEach(clearTimeout);
    button.setAttribute("aria-pressed", state);
    timers = units.map((unit, i) => setTimeout(() => {
      set(unit, "live", state);
      label.textContent = !state ? "Powered off. Switch on" : i < units.length - 1 ? `${i + 1} of ${units.length} online` : "All systems online";
    }, calm ? 0 : i * (state ? 230 : 60)));
  };
  button.hidden = false;
  button.addEventListener("click", () => power(button.getAttribute("aria-pressed") !== "true"));
  if (calm) return power(true);
  set(rack, "wait", true);
  once(rack, () => { set(rack, "wait", false); power(true); });
});

/* ---------- 11 Two-day timeline: play it or drag the slider ---------- */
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

all("[data-run]").forEach((days) => {
  const tasks = all("[data-h]", days), output = one("[data-out]", days);
  runner(days, 8, (t) => {
    const hour = t * 48;
    let now = "";
    tasks.forEach((task) => {
      const start = +task.dataset.h, end = start + +task.dataset.d; // data-h: first hour, data-d: how many hours
      task.style.setProperty("--g", clamp((hour - start) / (end - start)).toFixed(3));
      set(task, "ok", hour >= end);
      if (hour >= start && hour < end) now = one("span", task).textContent;
    });
    days.style.setProperty("--time", t.toFixed(4));
    return (output.textContent = `Hour ${Math.round(hour)}${now ? `: ${now}` : t >= 1 ? ": ready" : ""}`);
  });
});

/* ---------- 12 List of contents: follows your reading ---------- */
all("[data-contents]").forEach((list) => {
  const links = all("a", list), parts = links.map((a) => document.getElementById(a.hash.slice(1)));
  const mark = () => {
    const current = Math.max(0, parts.findLastIndex((part) => part && part.getBoundingClientRect().top < innerHeight * 0.35));
    links.forEach((a, i) => set(a, "on", i === current));
  };
  scrollJobs.push(mark);
  mark();
});

/* ---------- 13 Order path on the liquidity bridge page ---------- */
all("[data-order]").forEach((demo) => {
  const steps = all("button:not([data-next])", demo), notes = all("[data-note]", demo), play = one("[data-next]", demo), bar = one("[data-bar]", demo);
  let current = 0, timer = 0;

  const show = (next) => {
    current = next;
    steps.forEach((step, i) => {
      set(step, "now", i === next);
      set(step, "done", i <= next);
      step.setAttribute("aria-pressed", i === next);
    });
    notes.forEach((note, i) => { note.hidden = i !== next; });
    bar.style.setProperty("--fill", (next + 1) / steps.length);
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    play.textContent = calm ? "Next step" : "Play the order";
  };
  steps.forEach((step, i) => step.addEventListener("click", () => { stop(); show(i); }));
  play.addEventListener("click", () => {
    if (calm) return show((current + 1) % steps.length);
    if (timer) return stop();
    show(0);
    play.textContent = "Pause";
    timer = setInterval(() => { // runs through once, then stops on the last step
      show(current + 1);
      if (current === steps.length - 1) stop();
    }, 2200);
  });
  stop();
  show(0);
  play.hidden = false;
});

/* ---------- 14 Contact and quote forms ---------- */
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
