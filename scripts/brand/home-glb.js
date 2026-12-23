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
  var colour = "#2F62D9";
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
    var small = cv.getAttribute("data-candles") === "small";
    var next = rnd(91 + n * 37), price = 100, bars = [], ticks = 0;
    function bar() { var o = price, c = o + (next() - 0.46) * 5; price = c; return { o: o, c: c, h: Math.max(o, c) + next() * 2.2, l: Math.min(o, c) - next() * 2.2 }; }
    for (var i = 0; i < 90; i++) bars.push(bar());
    pen(cv, function (g, w, h) {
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
      g.lineWidth = 2.5; g.lineJoin = "round"; g.strokeStyle = feed ? "#8CE8DA" : colour; g.beginPath();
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
