/* Custom home pages: starts drawings when they scroll into view, plus each page's own controls. */
(function () {
  var $ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Drawings. Without this script they simply show finished.
  var seen = $("[data-in]");
  if (calm || !("IntersectionObserver" in window)) seen.forEach(function (e) { e.classList.add("in"); });
  else {
    document.documentElement.classList.add("js");
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    seen.forEach(function (e) { io.observe(e); });
  }
  // Button groups that switch a picture: [data-pick] holds the current value.
  $("[data-pick]").forEach(function (box) {
    var btns = $("button[data-v]", box);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        box.setAttribute("data-pick", b.getAttribute("data-v"));
        btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
  });

  // ---------- greylabelforex.org: which forex sessions are open right now ----------
  var clock = document.querySelector("[data-clock]");
  if (clock && window.Intl) {
    var NS = "http://www.w3.org/2000/svg";
    var rows = $("li[data-tz]", clock), arcs = clock.querySelector("[data-arcs]"), ticks = clock.querySelector("[data-ticks]");
    var hand = clock.querySelector("[data-hand]"), OPEN = [8, 9, 8, 8], CLOSE = [17, 18, 17, 17];
    var el = function (n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
    var at = function (h, r) { var a = (h / 24) * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
    for (var h = 0; h < 24; h++) {
      if (h % 6 === 0) { var q = at(h, 140); ticks.appendChild(el("text", { x: q[0], y: q[1] }, String(h))); }
      else { var p1 = at(h, 122), p2 = at(h, 128); ticks.appendChild(el("path", { class: "tick", d: "M" + p1 + "L" + p2 })); }
    }
    // Hours and weekday in a time zone.
    var inZone = function (d, tz) {
      var o = { hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }; if (tz) o.timeZone = tz;
      var m = {}; new Intl.DateTimeFormat("en-GB", o).formatToParts(d).forEach(function (x) { m[x.type] = x.value; });
      return { h: (+m.hour % 24) + +m.minute / 60, day: m.weekday, text: m.hour + ":" + m.minute };
    };
    var drawn = false;
    var tick = function () {
      var now = new Date(), me = inZone(now), names = [];
      rows.forEach(function (li, i) {
        var z = inZone(now, li.getAttribute("data-tz")), shift = me.h - z.h;
        var weekday = z.day !== "Sat" && z.day !== "Sun", open = weekday && z.h >= OPEN[i] && z.h < CLOSE[i];
        var city = li.querySelector("span").textContent;
        if (open) names.push(city);
        li.classList.toggle("on", open);
        li.querySelector("[data-t]").textContent = z.text;
        li.querySelector("[data-s]").textContent = open ? "Open now" : weekday ? "Closed" : "Weekend";
        if (!drawn) {
          var a = (OPEN[i] + shift + 48) % 24, len = CLOSE[i] - OPEN[i], r = 108 - i * 14.5, s = at(a, r), e = at(a + len, r);
          arcs.appendChild(el("path", { class: "arc s" + i, d: "M" + s + "A" + r + " " + r + " 0 " + (len > 12 ? 1 : 0) + " 1 " + e, style: "stroke:var(--s)" }));
        }
        arcs.children[i].classList.toggle("on", open);
      });
      drawn = true;
      hand.setAttribute("transform", "rotate(" + (me.h / 24) * 360 + " 150 150)");
      clock.querySelector("[data-now]").textContent = me.text;
      clock.querySelector("[data-zone]").textContent = "Your time";
      clock.querySelector("[data-state]").textContent = names.length ? names.join(" and ") + (names.length > 1 ? " are open" : " is open") : rows.every(function (r) { return !r.classList.contains("on"); }) && /Weekend/.test(clock.textContent) ? "Markets are closed for the weekend" : "Between sessions";
    };
    try { tick(); setInterval(tick, 20000); } catch (e) {}
  }

  // ---------- forexbrokertech.net: wires between the systems, drawn from their real positions ----------
  var map = document.querySelector("[data-wires]");
  if (map) {
    var svg = map.querySelector("svg"), nodes = {}, wires = map.getAttribute("data-wires").split(",").map(function (w) { return w.split("-"); });
    $("[data-n]", map).forEach(function (n) { nodes[n.getAttribute("data-n")] = n; });
    var current = "server";
    var paint = function () {
      var near = {};
      $(".w", svg).forEach(function (p) {
        var on = p.getAttribute("data-a") === current || p.getAttribute("data-b") === current;
        p.classList.toggle("on", on);
        if (on) near[p.getAttribute("data-a")] = near[p.getAttribute("data-b")] = 1;
      });
      for (var k in nodes) { nodes[k].setAttribute("aria-pressed", k === current ? "true" : "false"); nodes[k].classList.toggle("near", !!near[k] && k !== current); }
      $("[data-for]", map).forEach(function (p) { p.hidden = p.getAttribute("data-for") !== current; });
    };
    var draw = function () {
      var box = map.getBoundingClientRect(), out = "";
      var mid = function (el) { var r = el.getBoundingClientRect(); return { x: r.left - box.left - map.clientLeft + r.width / 2, y: r.top - box.top - map.clientTop + r.height / 2, w: r.width / 2, h: r.height / 2 }; };
      wires.forEach(function (w, i) {
        var a = mid(nodes[w[0]]), b = mid(nodes[w[1]]), dx = b.x - a.x, dy = b.y - a.y, d;
        if (Math.abs(dy) < 6) { var s = dx > 0 ? 1 : -1; d = "M" + (a.x + s * a.w) + " " + a.y + "H" + (b.x - s * b.w); }
        else if (Math.abs(dx) < 6) { var v = dy > 0 ? 1 : -1; d = "M" + a.x + " " + (a.y + v * a.h) + "V" + (b.y - v * b.h); }
        else { var g = dy > 0 ? 1 : -1, m = a.y + g * a.h + (dy - g * (a.h + b.h)) / 2; d = "M" + (a.x + (dx > 0 ? 12 : -12)) + " " + (a.y + g * a.h) + "V" + m + "H" + (b.x - (dx > 0 ? 12 : -12)) + "V" + (b.y - g * b.h); }
        out += '<path class="w" id="bw' + i + '" data-a="' + w[0] + '" data-b="' + w[1] + '" d="' + d + '"/>';
        if (!calm) out += '<circle r="3.5"><animateMotion dur="' + (2.6 + (i % 4) * 0.7) + 's" begin="' + i * 0.35 + 's" repeatCount="indefinite"><mpath href="#bw' + i + '"/></animateMotion></circle>';
      });
      svg.setAttribute("viewBox", "0 0 " + map.clientWidth + " " + map.clientHeight);
      svg.innerHTML = out;
      paint();
    };
    for (var id in nodes) (function (k) { nodes[k].addEventListener("click", function () { current = k; paint(); }); })(id);
    draw();
    if (window.ResizeObserver) { var last = 0; new ResizeObserver(function () { if (map.clientWidth !== last) { last = map.clientWidth; draw(); } }).observe(map); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }
})();
