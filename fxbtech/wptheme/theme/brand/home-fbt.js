/* forexbrokertech.net, home page and inner pages: run a trade through the systems, find your model, power the rack, play the 48 hours. */
(function () {
  var B = window.BF; if (!B) return;
  var $ = B.$, calm = B.calm;
  // ---------- banner slider: tabs, arrows, keys, swipe; moves on by itself until paused ----------
  var hs = document.querySelector("[data-hs]");
  if (hs) {
    var slides = $(".hs-s", hs), pics = $(".hs-ph", hs), tabs = $(".hs-tab", hs), stop = hs.querySelector(".hs-stop"), wrap = hs.querySelector(".hs-w"), now = 0, startX = null, moved = 0;
    var show = function (n, byHand) {
      n = (n + slides.length) % slides.length;
      if (n === now) return;
      var back = n < now && !(now === slides.length - 1 && n === 0) || (now === 0 && n === slides.length - 1);
      hs.style.setProperty("--dir", back ? -1 : 1);
      [slides, pics, tabs].forEach(function (set) { set[now].classList.remove("on"); set[n].classList.add("on"); });
      slides.forEach(function (s, i) { s.inert = i !== n; });
      tabs[now].removeAttribute("aria-current"); tabs[n].setAttribute("aria-current", "true");
      if (byHand) wrap.setAttribute("aria-live", "polite"); else wrap.removeAttribute("aria-live");
      now = n;
    };
    slides.forEach(function (s, i) { s.inert = i !== 0; });
    var pause = function (on) { hs.classList.toggle("is-paused", on); stop.setAttribute("aria-label", on ? "Play the slider" : "Pause the slider"); };
    hs.classList.add("is-live"); pause(calm);
    // The line on the open tab fills up; when it is full the next slide comes.
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i, true); });
      t.querySelector("u").addEventListener("animationend", function () { if (i === now) show(now + 1); });
    });
    stop.addEventListener("click", function () { pause(!hs.classList.contains("is-paused")); });
    hs.querySelector(".is-prev").addEventListener("click", function () { show(now - 1, true); });
    hs.querySelector(".is-next").addEventListener("click", function () { show(now + 1, true); });
    hs.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(now + d, true); if (tabs.indexOf(document.activeElement) > -1) tabs[now].focus(); } });
    // Swipe or drag: the words follow the hand, then the slide changes.
    hs.addEventListener("pointerdown", function (e) { if (e.button || e.target.closest("button")) return; startX = e.clientX; moved = 0; });
    addEventListener("pointermove", function (e) { if (startX === null) return; moved = e.clientX - startX; if (Math.abs(moved) > 6) { hs.classList.add("is-drag"); wrap.style.transform = "translateX(" + moved * 0.35 + "px)"; } }, { passive: true });
    var drop = function (e) { if (startX === null) return; startX = null; hs.classList.remove("is-drag"); wrap.style.transform = ""; if (e.type === "pointerup" && Math.abs(moved) > 60) show(now + (moved < 0 ? 1 : -1), true); };
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    hs.addEventListener("click", function (e) { if (Math.abs(moved) > 10 && e.target.closest("a")) e.preventDefault(); moved = 0; }, true);
    hs.addEventListener("dragstart", function (e) { e.preventDefault(); });
    B.watch(hs, function (on) { hs.classList.toggle("is-away", !on); });
    if (B.fine && !calm) hs.addEventListener("pointermove", function (e) { hs.style.setProperty("--px", ((e.clientX / innerWidth - 0.5) * -26).toFixed(1) + "px"); hs.style.setProperty("--py", ((e.clientY / innerHeight - 0.5) * -16).toFixed(1) + "px"); }, { passive: true });
  }

  // ---------- the opening statement lights up as it is read ----------
  var say = document.querySelector(".bt-say p");
  if (say && !calm) { var ws = B.words(say); B.scrub(say, 0.92, 0.38, function (p) { ws.forEach(function (w, i) { w.style.opacity = B.clamp(p * ws.length * 1.15 - i, 0.3, 1); }); }); }

  // ---------- model finder ----------
  var find = document.querySelector("[data-find]");
  if (find) {
    var cols = $(".bt-col"), chips = $("button", find), res = find.querySelector("[data-res]");
    var match = function () {
      var want = chips.filter(function (c) { return c.getAttribute("aria-pressed") === "true"; }).map(function (c) { return +c.getAttribute("data-c"); }), hits = [];
      cols.forEach(function (c) { var has = c.getAttribute("data-has").split(",").map(Number), ok = want.every(function (w) { return has.indexOf(w) >= 0; }); c.classList.toggle("fit", ok && want.length > 0); c.classList.toggle("dim", !ok); if (ok) hits.push(c.querySelector("h3").textContent); });
      res.textContent = !want.length ? "Tap what you need and the matching models light up." : hits.length ? "Fits: " + hits.join(", ") : "No single model lists all of these. Ask us about a custom setup.";
    };
    chips.forEach(function (c) { c.addEventListener("click", function () { c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true"); match(); }); });
    find.hidden = false;
  }

  // ---------- rack power ----------
  var rack = document.querySelector(".bt-rack"), power = document.querySelector("[data-power]");
  if (rack && power) {
    var units = $("li", rack), say2 = power.querySelector("span"), jobs = [];
    var turn = function (on) {
      jobs.forEach(clearTimeout); power.setAttribute("aria-pressed", on ? "true" : "false"); jobs = [];
      units.forEach(function (u, i) { jobs.push(setTimeout(function () { u.classList.toggle("live", on); say2.textContent = on ? (i < units.length - 1 ? i + 1 + " of " + units.length + " online" : "All systems online") : "Powered off. Switch on"; }, calm ? 0 : i * (on ? 230 : 60))); });
    };
    power.hidden = false; power.addEventListener("click", function () { turn(power.getAttribute("aria-pressed") !== "true"); });
    if (calm) turn(true); else { rack.classList.add("wait"); B.once(rack, function () { rack.classList.remove("wait"); turn(true); }, { threshold: 0.25 }); }
  }

  // ---------- forty-eight hours ----------
  var days = document.querySelector(".bt-days");
  if (days) {
    var tasks = $("li[data-h]", days), out = days.querySelector("[data-out]");
    B.runner(days, 8, function (t) {
      var h = t * 48, now = "";
      tasks.forEach(function (l) { var a = +l.getAttribute("data-h"), b = a + +l.getAttribute("data-d"); l.style.setProperty("--g", B.clamp((h - a) / (b - a), 0, 1).toFixed(3)); l.classList.toggle("ok", h >= b); if (h >= a && h < b) now = l.querySelector("span").textContent; });
      days.style.setProperty("--t", t.toFixed(4));
      out.textContent = "Hour " + Math.round(h) + (now ? ": " + now : t >= 1 ? ": ready" : "");
      return out.textContent;
    });
  }

  // ---------- small drawings that play when seen, and again when tapped ----------
  $(".bt-bento>div,.bt-get,.in-play").forEach(function (b) {
    if (calm) return;
    b.classList.add("idle"); B.once(b, function () { b.classList.remove("idle"); }, { threshold: Math.min(0.4, 260 / Math.max(1, b.offsetHeight)) });
    if (!b.classList.contains("in-play")) b.addEventListener("pointerup", function () { b.classList.add("idle"); requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.remove("idle"); }); }); });
  });

  // ---------- inner pages: drawings rest off screen, the contents list follows the reading ----------
  $(".in-scene,.in-close-art").forEach(function (s) { B.watch(s, function (on) { s.classList.toggle("rest", !on); }); });
  var toc = $(".in-toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var parts = toc.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var mark = function () { var k = -1; parts.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < innerHeight * 0.35) k = i; }); toc.forEach(function (a, i) { a.classList.toggle("on", i === Math.max(0, k)); }); };
    addEventListener("scroll", mark, { passive: true }); mark();
  }
})();
