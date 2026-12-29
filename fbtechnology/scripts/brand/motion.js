/**
 * Motion and touch feedback on every page of greylabelforex.org, forexbrokertech.net and
 * forexbrokertechnology.com. Nothing here hides content for good: without this script, or with
 * "reduce motion" switched on, pages show finished. window.BF is used by the home page scripts.
 */
(function () {
  var site = (document.currentScript && document.currentScript.getAttribute("data-site")) || "glf";
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var make = function (tag, cls) { var e = document.createElement(tag); e.className = cls; e.setAttribute("aria-hidden", "true"); return e; };
  var IO = "IntersectionObserver" in window;

  // Calls on(true/false) as an element enters and leaves the screen.
  function watch(el, on, opts) {
    if (!IO) return on(true);
    new IntersectionObserver(function (l) { l.forEach(function (e) { on(e.isIntersecting); }); }, opts || {}).observe(el);
  }
  function once(el, run, opts) {
    if (!IO) return run();
    var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); run(); } }); }, opts || { threshold: 0.25 });
    io.observe(el);
  }

  // ---------- one scroll loop for everything tied to scrolling ----------
  var jobs = [], queued = false;
  var bar = make("div", "mo-bar"); document.body.appendChild(bar);
  function frame() {
    queued = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? clamp(scrollY / max, 0, 1) : 0) + ")";
    for (var i = 0; i < jobs.length; i++) jobs[i]();
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  /** run(p): 0 when the element's top reaches `from` of the screen height, 1 at `to`. */
  function scrub(el, from, to, run) {
    var last = -1;
    jobs.push(function () {
      var r = el.getBoundingClientRect();
      if (r.bottom < -400 || r.top > innerHeight + 400) { if (last === -1) return; }
      var p = clamp((from * innerHeight - r.top) / ((from - to) * innerHeight), 0, 1);
      if (Math.abs(p - last) > 0.001) { last = p; run(p); }
    });
    ask();
  }

  // ---------- icons draw themselves, and again when their card is touched ----------
  var ICONS = ".sec-ic .ic,.has-ic .ic,.lf .ic,.bt .ic,.tc .ic";
  function drawIcon(svg, delay) {
    if (calm || !svg.animate || svg._t > Date.now()) return;
    svg._t = Date.now() + 700;
    $("path,circle,rect,ellipse", svg).forEach(function (s, i) {
      s.setAttribute("pathLength", "1");
      s.animate([{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }], { duration: 750, delay: (delay || 0) + i * 110, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" });
    });
  }
  if (!calm && IO) {
    var iio = new IntersectionObserver(function (l) {
      l.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) { iio.unobserve(e.target); drawIcon(e.target, 120 + i * 70); });
    }, { rootMargin: "0px 0px -6% 0px" });
    $(ICONS).forEach(function (s) { iio.observe(s); });
  }

  // ---------- cards: a light follows the pointer; buttons lean towards it ----------
  var CARDS = ".features-card,.feature-under-card,.why-card,.benefit-card,.tpl-point-card,.tpl-card,.tpl-split-card,.value-content-card,.problem-card,.tpl-row,.tpl-duo-card,.lf-step,.lf-kit-l li,.lf-ask,.lf-clock,.bt-col,.bt-bento>div,.bt-rack li,.tc-dir a,.tc-plan,.tc-get li,.tc-acts a,.tc-res li,.tc-con";
  var BTNS = ".lf-btn,.bt-btn,.tc-btn,main a[class*=button],.cta a[class*=button],.cta-section a[class*=button]";
  if (fine && !calm) {
    var held = null;
    document.addEventListener("pointermove", function (e) {
      if (!e.target.closest) return;
      var c = e.target.closest(CARDS);
      if (c) {
        if (!c._spot) { c._spot = make("i", "mo-spot"); if (getComputedStyle(c).position === "static") c.style.position = "relative"; c.appendChild(c._spot); }
        var r = c.getBoundingClientRect();
        c._spot.style.setProperty("--mx", e.clientX - r.left + "px"); c._spot.style.setProperty("--my", e.clientY - r.top + "px");
      }
      if (c !== held) { if (held && held._spot) held._spot.classList.remove("on"); if (c) { c._spot.classList.add("on"); $(".ic", c).slice(0, 4).forEach(function (s) { drawIcon(s); }); } held = c; }
    }, { passive: true });
    $(BTNS).forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left) / r.width - 0.5) * 10 + "px " + ((e.clientY - r.top) / r.height - 0.5) * 8 + "px"; });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
      b.classList.add("mo-lean");
    });
  }
  // A ring spreads from the finger or pointer on every button and card link.
  if (!calm) document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(BTNS + ",.lf-part,.bt-node,.mo-btn,.mo-chip,.lf-seg button,.tc-acts a,.tc-dir a,.bt-rack li");
    if (!b) return;
    var r = b.getBoundingClientRect(), s = make("i", "mo-ring"), box = make("i", "mo-ringbox");
    s.style.left = e.clientX - r.left + "px"; s.style.top = e.clientY - r.top + "px"; s.style.setProperty("--d", Math.max(r.width, r.height) * 2 + "px");
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    box.appendChild(s); b.appendChild(box); setTimeout(function () { box.remove(); }, 650);
  }, { passive: true });

  // ---------- headings on the custom home pages rise word by word ----------
  function words(el) {
    var out = [];
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) return f.appendChild(document.createTextNode(" "));
            var s = document.createElement("span"); s.className = "mo-w"; s.textContent = w; f.appendChild(s); out.push(s);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
    return out;
  }
  var rise = function (el, delay) {
    var w = words(el);
    if (!el.animate) return function () {};
    w.forEach(function (s) { s.style.opacity = 0; });
    return function () {
      w.forEach(function (s, i) {
        s.style.opacity = "";
        s.animate([{ opacity: 0, transform: "translateY(.55em) rotate(3deg)" }, { opacity: 1, transform: "none" }], { duration: 620, delay: (delay || 0) + i * 45, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
      });
    };
  };
  if (!calm && IO) {
    $(".lf-hero h1,.bt-hero h1,.tc-hero h1").forEach(function (h) { rise(h, 60)(); });
    $(".lf h2,.lf-levels h3,.lf-mt h3,.lf-plan h3,.lf-help h3,.bt section h2,.tc section h2").forEach(function (h) {
      if (h.getBoundingClientRect().top > innerHeight * 0.95) once(h, rise(h), { threshold: 0.2 });
    });
  }

  // ---------- slow drift for wide photos ----------
  if (!calm) $(".bt-who-bg img,.tc-last-bg img,.lf-money-ph>img,.bt-lead-ph img,.tc-part-ph img").forEach(function (img) {
    var full = /-bg$/.test(img.parentNode.className); scrub(img, 1, -0.6, function (p) { img.style.objectPosition = "50% " + (10 + p * 80) + "%"; if (full) img.style.scale = 1.14 - p * 0.1; });
  });

  // ---------- long inner pages: a rail that shows where you are ----------
  var heads = $("main .section h2, main section h2").filter(function (h) { return h.offsetParent && !h.closest(".lf,.bt,.tc"); });
  if (heads.length >= 4 && innerWidth >= 1200) {
    var rail = document.createElement("nav"); rail.className = "mo-rail"; rail.setAttribute("aria-label", "On this page");
    heads.slice(0, 12).forEach(function (h, i) {
      if (!h.id) h.id = "part-" + (i + 1);
      var a = document.createElement("a"), s = document.createElement("span"); a.href = "#" + h.id; s.textContent = h.textContent.trim(); a.appendChild(s); rail.appendChild(a);
      a.addEventListener("click", function (e) { e.preventDefault(); scrollTo({ top: h.getBoundingClientRect().top + scrollY - 130, behavior: calm ? "auto" : "smooth" }); history.replaceState(null, "", "#" + h.id); });
    });
    document.body.appendChild(rail);
    var links = $("a", rail);
    jobs.push(function () {
      var k = -1; heads.slice(0, 12).forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * 0.45) k = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === k); if (i === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      rail.classList.toggle("show", scrollY > 320 && scrollY < document.documentElement.scrollHeight - innerHeight - 700);
    });
  }

  // ---------- living banner background, one drawing per site ----------
  var hero = document.querySelector("main .tpl-inner-hero, main .tpl-hero, .tc-hero");
  if (hero && !calm) {
    var cv = make("canvas", "mo-canvas"); hero.insertBefore(cv, hero.firstChild); hero.classList.add("mo-live");
    var g = cv.getContext("2d"), W = 0, H = 0, P = { x: -1, y: -1, on: 0 }, run = false, last = 0;
    var size = function () { var d = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); seed(); };
    var hit = function (e) { var r = cv.getBoundingClientRect(); P.x = e.clientX - r.left; P.y = e.clientY - r.top; P.on = 1; };
    hero.addEventListener("pointermove", hit, { passive: true }); hero.addEventListener("pointerdown", hit, { passive: true });
    hero.addEventListener("pointerleave", function () { P.on = 0; });
    var bars = [], dots = [], seed = function () {
      var i;
      if (site === "glf") { bars = []; var y = 0.62; for (i = 0; i < Math.ceil(W / 18) + 3; i++) y = push(y); }
      if (site === "fbt") { dots = []; var n = clamp(Math.round((W * H) / 15000), 18, 70); for (i = 0; i < n; i++) dots.push({ x: Math.random() * W, y: Math.random() * H, a: (Math.random() - 0.5) * 0.35, b: (Math.random() - 0.5) * 0.35 }); }
    };
    var push = function (y) { var c = clamp(y + (Math.random() - 0.5) * 0.11, 0.38, 0.9); bars.push({ o: y, c: c, h: Math.min(y, c) - Math.random() * 0.05, l: Math.max(y, c) + Math.random() * 0.05 }); return c; };
    var shift = 0;
    var paint = {
      // Candles roll by; a crosshair reads the one under the pointer.
      glf: function (dt) {
        shift += dt * 0.014; if (shift >= 18) { shift -= 18; bars.shift(); push(bars[bars.length - 1].c); }
        bars.forEach(function (b, i) {
          var x = i * 18 - shift, up = b.c < b.o, near = P.on && Math.abs(P.x - x - 5) < 9, fade = 0.10 + 0.22 * (x / W);
          g.globalAlpha = near ? 0.95 : fade; g.strokeStyle = g.fillStyle = up ? "#7C93FF" : "#FFB547";
          g.beginPath(); g.moveTo(x + 5, b.h * H); g.lineTo(x + 5, b.l * H); g.stroke();
          g.fillRect(x, Math.min(b.o, b.c) * H, 10, Math.max(3, Math.abs(b.o - b.c) * H));
          if (near) { g.globalAlpha = 0.5; g.setLineDash([4, 5]); g.strokeStyle = "#1438F5"; g.beginPath(); g.moveTo(0, b.c * H); g.lineTo(W, b.c * H); g.moveTo(x + 5, 0); g.lineTo(x + 5, H); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = "#1438F5"; g.beginPath(); g.arc(x + 5, b.c * H, 4, 0, 7); g.fill(); }
        });
      },
      // Servers drift; links form between neighbours and to the pointer.
      fbt: function (dt) {
        dots.forEach(function (d) { d.x += d.a * dt * 0.06; d.y += d.b * dt * 0.06; if (d.x < 0 || d.x > W) d.a *= -1; if (d.y < 0 || d.y > H) d.b *= -1; });
        g.lineWidth = 1;
        for (var i = 0; i < dots.length; i++) {
          var a = dots[i];
          for (var j = i + 1; j < dots.length; j++) { var b = dots[j], q = Math.hypot(a.x - b.x, a.y - b.y); if (q < 120) { g.globalAlpha = (1 - q / 120) * 0.3; g.strokeStyle = "#5C97FF"; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } }
          var m = P.on ? Math.hypot(a.x - P.x, a.y - P.y) : 999;
          if (m < 190) { g.globalAlpha = 1 - m / 190; g.strokeStyle = "#22D3EE"; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(P.x, P.y); g.stroke(); }
          g.globalAlpha = m < 190 ? 1 : 0.55; g.fillStyle = m < 190 ? "#22D3EE" : "#5C97FF"; g.beginPath(); g.arc(a.x, a.y, m < 190 ? 3 : 2, 0, 7); g.fill();
        }
      },
      // Order-flow lines that bend around the pointer.
      fbtc: function (dt) {
        shift += dt * 0.00035;
        for (var k = 0; k < 9; k++) {
          var base = H * (0.42 + k * 0.066); g.globalAlpha = 0.13 + k * 0.022; g.strokeStyle = k % 3 === 1 ? "#2456E8" : k % 3 ? "#8D97AC" : "#087A50"; g.lineWidth = 1.4; g.beginPath();
          for (var x = 0; x <= W; x += 12) {
            var y = base + Math.sin(x * 0.0045 + shift * 3 + k * 0.5) * 20 + Math.sin(x * 0.011 - shift * 2 + k) * 8;
            if (P.on) { var dx = x - P.x, dy = y - P.y, f = Math.exp(-(dx * dx) / 14000) * Math.exp(-(dy * dy) / 9000); y += (dy >= 0 ? 1 : -1) * f * 34; }
            x ? g.lineTo(x, y) : g.moveTo(x, y);
          }
          g.stroke();
        }
      },
    }[site];
    var loop = function (t) { if (!run) return; var dt = Math.min(50, t - last || 16); last = t; g.clearRect(0, 0, W, H); paint(dt); g.globalAlpha = 1; requestAnimationFrame(loop); };
    size(); addEventListener("resize", function () { if (hero.clientWidth !== W || Math.abs(hero.clientHeight - H) > 90) size(); });
    watch(hero, function (on) { if (on && !run) { run = true; requestAnimationFrame(loop); } else if (!on) run = false; });
  }

  /**
   * A drawing with its own clock: a play button and a slider in [data-run].
   * show(t) gets 0..1. It plays once by itself when it comes into view.
   */
  function runner(root, seconds, show) {
    var range = root.querySelector("[data-range]"), btn = root.querySelector("[data-play]"), t = 1, raf = 0, prev = 0;
    var set = function (v) { t = clamp(v, 0, 1); range.value = Math.round(t * 1000); range.style.setProperty("--f", t * 100 + "%"); range.setAttribute("aria-valuetext", show(t) || ""); };
    var stop = function () { cancelAnimationFrame(raf); raf = 0; btn.setAttribute("aria-label", "Play"); btn.classList.remove("on"); };
    var step = function (now) { var d = (now - prev) / 1000 / seconds; prev = now; set(t + Math.min(d, 0.05)); if (t >= 1) stop(); else raf = requestAnimationFrame(step); };
    var play = function () { if (t >= 1) set(0); prev = performance.now(); btn.setAttribute("aria-label", "Pause"); btn.classList.add("on"); raf = requestAnimationFrame(step); };
    btn.addEventListener("click", function () { raf ? stop() : play(); });
    range.addEventListener("input", function () { if (raf) stop(); set(range.value / 1000); });
    root.classList.add("ready"); set(1);
    if (!calm) { set(0); once(root, function () { if (t === 0) play(); }, { threshold: 0.35 }); }
  }

  window.BF = { $: $, calm: calm, fine: fine, clamp: clamp, watch: watch, once: once, scrub: scrub, runner: runner, words: words, make: make };
  frame();
})();
