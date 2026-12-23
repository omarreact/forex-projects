/* Home page of greylabelbroker.com: the visitor's name and colour on every screen, plus the moving sample charts. */
(function () {
  "use strict";
  var root = document.querySelector(".gh");
  if (!root) return;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  /* ---- your brand ---- */
  var input = document.getElementById("gh-name");
  function setName(value) {
    var name = value.trim() || "Your Brand";
    root.querySelectorAll("[data-bn]").forEach(function (el) { el.textContent = name; });
    root.querySelectorAll("[data-bl]").forEach(function (el) { el.textContent = Array.from(name)[0].toUpperCase(); });
  }
  var colour = "#117A45";
  function setColour(btn) {
    colour = btn.getAttribute("data-c");
    root.style.setProperty("--b", colour);
    root.querySelectorAll(".gh-dots button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
    pens.forEach(function (p) { p.draw(); });
  }
  if (input) input.addEventListener("input", function () { setName(input.value); });
  root.querySelectorAll(".gh-dots button").forEach(function (b) { b.addEventListener("click", function () { setColour(b); }); });

  /* ---- sample charts ---- */
  var pens = [];
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  function pen(canvas, draw, step) {
    var g = canvas.getContext("2d");
    var p = { el: canvas, on: false, step: step, draw: function () {
      var w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2);
      if (!w || !h) return;
      if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h);
    } };
    pens.push(p);
    return p;
  }

  root.querySelectorAll("canvas[data-candles]").forEach(function (cv, n) {
    var small = cv.getAttribute("data-candles") === "small", dark = cv.getAttribute("data-candles") === "dark";
    var next = rnd(91 + n * 37), price = 100, bars = [], ticks = 0;
    function bar() { var o = price, c = o + (next() - 0.46) * 5; price = c; return { o: o, c: c, h: Math.max(o, c) + next() * 2.2, l: Math.min(o, c) - next() * 2.2 }; }
    for (var i = 0; i < 90; i++) bars.push(bar());
    // Dark terminal: teal and coral candles, volume, grid and a price tag on the right axis.
    function darkChart(g, w, h) {
      var axis = 58, bw = 13, count = Math.floor((w - axis - 8) / bw), view = bars.slice(-count);
      var hi = Math.max.apply(null, view.map(function (b) { return b.h; })), lo = Math.min.apply(null, view.map(function (b) { return b.l; }));
      var top = 14, bottom = h * 0.78, y = function (v) { return top + (hi - v) / (hi - lo || 1) * (bottom - top); };
      g.fillStyle = "#0A1E17"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 1;
      for (var k = 1; k < 6; k++) { var gy = Math.round(h * k / 6) + 0.5; g.beginPath(); g.moveTo(0, gy); g.lineTo(w - axis, gy); g.stroke(); }
      for (var c = 1; c < 6; c++) { var gx = Math.round((w - axis) * c / 6) + 0.5; g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, h); g.stroke(); }
      g.font = "500 10px 'Poppins',Arial,sans-serif"; g.fillStyle = "rgba(204,224,213,.55)"; g.textAlign = "left";
      for (var t = 0; t < 5; t++) { var v = hi - (hi - lo) * t / 4; g.fillText((1.0843 + (v - 100) / 2000).toFixed(4), w - axis + 8, y(v) + 3); }
      var vmax = 0; view.forEach(function (b) { b.v = b.v || 0.3 + Math.abs(b.c - b.o) + (b.h - b.l) * 0.4; vmax = Math.max(vmax, b.v); });
      view.forEach(function (b, i) {
        var x = i * bw + bw / 2, up = b.c >= b.o, col = up ? "#3EBA49" : "#F0596A";
        g.globalAlpha = 0.22; g.fillStyle = col; var vh = b.v / vmax * h * 0.16; g.fillRect(x - bw * 0.32, h - vh, bw * 0.64, vh); g.globalAlpha = 1;
        g.strokeStyle = g.fillStyle = col; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(x, y(b.h)); g.lineTo(x, y(b.l)); g.stroke();
        g.fillRect(x - bw * 0.32, Math.min(y(b.o), y(b.c)), bw * 0.64, Math.max(1.5, Math.abs(y(b.o) - y(b.c))));
      });
      var ly = y(price); g.setLineDash([3, 4]); g.strokeStyle = "#8CE232"; g.beginPath(); g.moveTo(0, ly); g.lineTo(w - axis, ly); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#8CE232"; g.fillRect(w - axis + 2, ly - 9, axis - 4, 18);
      g.fillStyle = "#0A2018"; g.font = "600 10px 'Poppins',Arial,sans-serif"; g.fillText((1.0843 + (price - 100) / 2000).toFixed(4), w - axis + 8, ly + 3.5);
    }
    pen(cv, function (g, w, h) {
      if (dark) return darkChart(g, w, h);
      var bw = small ? 9 : 15, count = Math.floor((w - (small ? 0 : 20)) / bw), view = bars.slice(-count);
      var hi = Math.max.apply(null, view.map(function (b) { return b.h; })), lo = Math.min.apply(null, view.map(function (b) { return b.l; }));
      var pad = small ? 6 : 22, y = function (v) { return pad + (hi - v) / (hi - lo || 1) * (h - pad * 2); };
      if (!small) { g.strokeStyle = "#EDF1F4"; g.lineWidth = 1; for (var k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, h * k / 5); g.lineTo(w, h * k / 5); g.stroke(); } }
      view.forEach(function (b, i) {
        var x = i * bw + bw / 2, up = b.c >= b.o;
        g.strokeStyle = g.fillStyle = up ? colour : "#B9C5D0"; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x, y(b.h)); g.lineTo(x, y(b.l)); g.stroke();
        g.fillRect(x - bw * 0.31, Math.min(y(b.o), y(b.c)), bw * 0.62, Math.max(1.5, Math.abs(y(b.o) - y(b.c))));
      });
      if (!small) { var ly = y(price); g.setLineDash([4, 4]); g.strokeStyle = colour; g.beginPath(); g.moveTo(0, ly); g.lineTo(w, ly); g.stroke(); g.setLineDash([]); }
    }, function () {
      var b = bars[bars.length - 1];
      price += (next() - 0.48) * 1.3; b.c = price; b.h = Math.max(b.h, price); b.l = Math.min(b.l, price);
      if (++ticks % 7 === 0) { bars.push({ o: price, c: price, h: price, l: price }); bars.shift(); }
    });
  });

  root.querySelectorAll("canvas[data-spark],canvas[data-feed]").forEach(function (cv, n) {
    var feed = cv.hasAttribute("data-feed"), next = rnd(17 + n * 53), v = 50, pts = [];
    function move() { v += (next() - 0.47) * 9; v = Math.max(8, Math.min(92, v)); pts.push(v); }
    for (var i = 0; i < 40; i++) move();
    pen(cv, function (g, w, h) {
      g.lineWidth = 2.5; g.lineJoin = "round"; g.strokeStyle = feed || cv.getAttribute("data-spark") === "dark" ? "#8CE232" : colour; g.beginPath();
      pts.forEach(function (q, i) { var x = i / (pts.length - 1) * w, y = h - 5 - q / 100 * (h - 10); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke(); g.lineTo(w, h); g.lineTo(0, h); g.globalAlpha = 0.13; g.fillStyle = g.strokeStyle; g.fill(); g.globalAlpha = 1;
    }, function () { move(); pts.shift(); });
  });

  /* ---- quotes and order book ---- */
  var jitter = rnd(7);
  function quotes() {
    root.querySelectorAll(".gh-watch li").forEach(function (li) {
      if (jitter() > 0.55) return;
      var d = +li.getAttribute("data-d"), base = +li.getAttribute("data-q"), el = li.querySelector(".gh-px"), was = +el.textContent;
      var now = base * (1 + (jitter() - 0.5) * 0.0009);
      el.textContent = now.toFixed(d); el.className = "gh-px " + (now >= was ? "up" : "dn");
    });
    root.querySelectorAll(".gh-book li").forEach(function (li) { if (jitter() > 0.5) li.style.setProperty("--w", Math.round(35 + jitter() * 60) + "%"); });
  }

  /* ---- banner background: three clips, cross-fading ---- */
  (function () {
    var bg = document.querySelector(".gh-hero-bg"), nav = document.querySelector(".gh-hb-nav");
    if (!bg || calm || (navigator.connection && navigator.connection.saveData)) return;
    var vids = Array.prototype.slice.call(bg.querySelectorAll("video"));
    var dots = nav ? Array.prototype.slice.call(nav.querySelectorAll("button")) : [];
    var small = window.matchMedia && matchMedia("(max-width: 767px)").matches;
    var HOLD = 8000, cur = -1, timer = null, left = HOLD, started = 0, visible = true;
    var load = function (v) {
      if (v.getAttribute("src")) return;
      v.poster = v.getAttribute(small ? "data-poster-m" : "data-poster");
      v.src = v.getAttribute(small ? "data-src-m" : "data-src");
      v.preload = "auto";
    };
    var mark = function (i) { dots.forEach(function (d, k) { if (k === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); }); };
    var schedule = function (ms) { clearTimeout(timer); left = ms; started = Date.now(); timer = setTimeout(function () { show((cur + 1) % vids.length); }, ms); };
    var show = function (i) {
      var v = vids[i];
      load(v);
      try { v.currentTime = 0; } catch (e) {}
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      vids.forEach(function (x, k) {
        if (k === i) return;
        if (x.classList.contains("is-on")) setTimeout(function () { if (cur !== k) x.pause(); }, 1500);
        x.classList.remove("is-on");
      });
      // Start the fade once the clip has a frame to show.
      var on = function () { v.classList.add("is-on"); };
      if (v.readyState >= 2 && !v.seeking) on();
      else { v.addEventListener("playing", on, { once: true }); v.addEventListener("seeked", on, { once: true }); }
      cur = i;
      mark(i);
      if (nav) { nav.style.setProperty("--gh-hb", HOLD / 1000 + "s"); dots.forEach(function (d) { var b = d.querySelector("i"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; }); }
      load(vids[(i + 1) % vids.length]);
      schedule(HOLD);
    };
    var pause = function () {
      if (cur < 0 || !visible) return;
      visible = false; clearTimeout(timer); left = Math.max(800, left - (Date.now() - started));
      vids[cur].pause(); if (nav) nav.classList.add("is-paused");
    };
    var resume = function () {
      if (cur < 0 || visible) return;
      visible = true; var p = vids[cur].play(); if (p && p.catch) p.catch(function () {});
      if (nav) nav.classList.remove("is-paused");
      schedule(left);
    };
    dots.forEach(function (d, k) { d.addEventListener("click", function () { if (k !== cur) show(k); }); });
    document.documentElement.classList.add("gh-hb-live");
    show(0);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) resume(); else pause(); }); }).observe(bg);
    document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); else resume(); });
  })();

  /* ---- tab widgets shared by the launch journey and the level picker ---- */
  function tabWidget(box, tabSel, onShow, hold) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll(tabSel));
    var cur = 0, timer = null, hover = false, seen = false;
    function show(i, focus) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === cur ? "true" : "false"); t.tabIndex = k === cur ? 0 : -1; t.classList.remove("is-run"); });
      void tabs[cur].offsetWidth;
      if (!calm && hold) tabs[cur].classList.add("is-run");
      if (focus) tabs[cur].focus();
      onShow(cur);
    }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { show(k); restart(); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); show(cur + 1, true); restart(); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); show(cur - 1, true); restart(); }
        if (e.key === "Home") { e.preventDefault(); show(0, true); restart(); }
        if (e.key === "End") { e.preventDefault(); show(tabs.length - 1, true); restart(); }
      });
      t.addEventListener("mouseenter", function () { if (box.hasAttribute("data-lv")) { show(k); } });
    });
    box.addEventListener("mouseenter", function () { hover = true; box.classList.add("is-paused"); });
    box.addEventListener("mouseleave", function () { hover = false; box.classList.remove("is-paused"); });
    box.addEventListener("focusin", function () { hover = true; box.classList.add("is-paused"); });
    box.addEventListener("focusout", function () { hover = false; box.classList.remove("is-paused"); });
    function restart() { clearInterval(timer); if (calm || !hold) return; timer = setInterval(function () { if (!hover && seen && !document.hidden) show(cur + 1); }, hold); }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (l) { seen = l[0].isIntersecting; if (seen && hold) show(cur); }, { threshold: 0.35 }).observe(box);
    else seen = true;
    box.style.setProperty("--hold", (hold || 0) + "ms");
    show(0);
    restart();
  }

  var jr = document.querySelector("[data-jr]");
  if (jr) {
    var jrPanels = Array.prototype.slice.call(jr.querySelectorAll(".gh-jr-panel"));
    tabWidget(jr, ".gh-jr-tab", function (i) {
      jrPanels.forEach(function (p, k) { var on = k === i; p.hidden = !on; p.classList.toggle("is-on", false); if (on) { void p.offsetWidth; p.classList.add("is-on"); } });
      jr.style.setProperty("--step", i);
    }, 5200);
  }

  var lv = document.querySelector("[data-lv]");
  if (lv) {
    var lvTabs = Array.prototype.slice.call(lv.querySelectorAll(".gh-lv-tab"));
    var cards = Array.prototype.slice.call(lv.querySelectorAll(".gh-lv-card"));
    var layers = Array.prototype.slice.call(lv.querySelectorAll(".gh-lv-layer"));
    tabWidget(lv, ".gh-lv-tab", function (i) {
      var own = lvTabs[i].getAttribute("data-own").split(",").map(Number);
      layers.forEach(function (l, k) {
        l.classList.toggle("is-own", own.indexOf(k) >= 0);
        l.classList.toggle("is-opt", i === 3 && k === 1);
      });
      cards.forEach(function (c, k) { c.hidden = k !== i; c.classList.toggle("is-on", k === i); });
      lv.style.setProperty("--p", i / (lvTabs.length - 1));
    }, 4800);
  }

  /* ---- run only what is on screen ---- */
  pens.forEach(function (p) { p.draw(); });
  window.addEventListener("resize", function () { pens.forEach(function (p) { p.draw(); }); });
  var reveal = root.querySelectorAll(".gh-plan,.gh-talk");
  if (!("IntersectionObserver" in window) || calm) { reveal.forEach(function (el) { el.classList.add("in"); }); return; }
  var seen = new IntersectionObserver(function (list) { list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }); }, { threshold: 0.25 });
  reveal.forEach(function (el) { seen.observe(el); });
  var live = new IntersectionObserver(function (list) { list.forEach(function (e) { pens.forEach(function (p) { if (p.el === e.target) p.on = e.isIntersecting; }); }); });
  pens.forEach(function (p) { live.observe(p.el); });
  setInterval(function () {
    if (document.hidden) return;
    pens.forEach(function (p) { if (p.on) { p.step(); p.draw(); } });
    quotes();
  }, 650);
})();
