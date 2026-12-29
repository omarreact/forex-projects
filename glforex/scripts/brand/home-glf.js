/* greylabelforex.org home page: a clock you can turn, contracts that merge, switches, live candles, a playable plan. */
(function () {
  var B = window.BF; if (!B) return;
  var $ = B.$, calm = B.calm;

  // ---------- session clock ----------
  var clock = document.querySelector("[data-clock]");
  if (clock && window.Intl) try {
    var NS = "http://www.w3.org/2000/svg", MIN = 60000;
    var rows = $("li[data-tz]", clock), q = function (s) { return clock.querySelector(s); };
    var arcs = q("[data-arcs]"), ticks = q("[data-ticks]"), hand = q("[data-hand]"), dial = q(".lf-dial svg"), range = q("[data-scrub]"), back = q("[data-live]");
    var OPEN = [8, 9, 8, 8], CLOSE = [17, 18, 17, 17];
    var el = function (n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
    var at = function (h, r) { var a = (h / 24) * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
    for (var h = 0; h < 24; h++) {
      if (h % 6 === 0) { var c = at(h, 140); ticks.appendChild(el("text", { x: c[0], y: c[1] }, String(h))); }
      else ticks.appendChild(el("path", { class: "tick", d: "M" + at(h, 122) + "L" + at(h, 128) }));
    }
    var fmt = {}, inZone = function (d, tz) {
      var o = { hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }; if (tz) o.timeZone = tz;
      var f = fmt[tz || ""] || (fmt[tz || ""] = new Intl.DateTimeFormat("en-GB", o)), m = {};
      f.formatToParts(d).forEach(function (x) { m[x.type] = x.value; });
      return { h: (+m.hour % 24) + +m.minute / 60, day: m.weekday, text: m.hour + ":" + m.minute };
    };
    var live = true, drawn = false;
    var show = function (d) {
      var me = inZone(d), names = [], weekend = 0;
      rows.forEach(function (li, i) {
        var z = inZone(d, li.getAttribute("data-tz")), wd = z.day !== "Sat" && z.day !== "Sun", open = wd && z.h >= OPEN[i] && z.h < CLOSE[i];
        if (open) names.push(li.querySelector("span").textContent);
        if (!wd) weekend++;
        li.classList.toggle("on", open);
        li.querySelector("[data-t]").textContent = z.text;
        li.querySelector("[data-s]").textContent = open ? (live ? "Open now" : "Open") : wd ? "Closed" : "Weekend";
        if (!drawn) {
          var a = (OPEN[i] + me.h - z.h + 48) % 24, len = CLOSE[i] - OPEN[i], r = 108 - i * 14.5;
          arcs.appendChild(el("path", { class: "arc s" + i, d: "M" + at(a, r) + "A" + r + " " + r + " 0 0 1 " + at(a + len, r), style: "stroke:var(--s)" }));
        }
        arcs.children[i].classList.toggle("on", open);
      });
      drawn = true;
      hand.setAttribute("transform", "rotate(" + me.h * 15 + " 150 150)");
      range.value = Math.round(me.h * 60); range.style.setProperty("--f", (me.h / 24) * 100 + "%"); range.setAttribute("aria-valuetext", me.text);
      q("[data-now]").textContent = me.text;
      q("[data-zone]").textContent = live ? "Your time" : "Your time, " + me.day;
      q("[data-state]").textContent = names.length ? names.join(" and ") + (names.length > 1 ? " are open" : " is open") : weekend === 4 ? "Closed for the weekend" : "Between sessions";
      back.hidden = live;
    };
    // Turning the hand looks at the same day at another hour.
    var turn = function (min) { live = false; var d = new Date(); d.setHours(0, 0, 0, 0); show(new Date(+d + min * MIN)); };
    range.addEventListener("input", function () { sweep = 0; turn(+range.value); });
    back.addEventListener("click", function () { live = true; show(new Date()); });
    var grab = q("[data-grab]"), held = false;
    grab.addEventListener("pointerdown", function (e) { held = true; sweep = 0; grab.setPointerCapture(e.pointerId); e.preventDefault(); });
    grab.addEventListener("pointermove", function (e) {
      if (!held) return; var r = dial.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) + Math.PI / 2;
      turn(Math.round((((a / (2 * Math.PI)) * 1440 + 1440) % 1440) / 5) * 5);
    });
    ["pointerup", "pointercancel"].forEach(function (n) { grab.addEventListener(n, function () { held = false; }); });
    show(new Date()); clock.classList.add("ready");
    // On arrival the hand runs through the last twelve hours to now.
    var sweep = 1, t0 = 0, spin = function (t) {
      if (!sweep) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / 1700), e = 1 - Math.pow(1 - p, 3);
      show(new Date(Date.now() - (1 - e) * 720 * MIN)); if (p < 1) requestAnimationFrame(spin); else sweep = 0;
    };
    if (!calm) requestAnimationFrame(spin);
    setInterval(function () { if (live && !sweep) show(new Date()); }, 20000);
  } catch (e) {}

  // ---------- six contracts slide into one as you scroll ----------
  var slips = document.querySelector(".lf-slips");
  if (slips && !calm) B.scrub(slips, 0.75, 0.12, function (p) { slips.style.setProperty("--p", p.toFixed(3)); slips.classList.toggle("done", p > 0.8); });

  // ---------- switch every system on ----------
  var wire = document.querySelector(".lf-wire");
  if (wire) {
    var parts = $(".lf-part", wire), note = wire.querySelector("[data-note]");
    var count = function () {
      var n = parts.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; }).length;
      note.textContent = n === parts.length ? "Configured and connected" : n + " of " + parts.length + " connected"; wire.classList.toggle("all", n === parts.length);
    };
    var flip = function (b, on) { b.setAttribute("aria-pressed", on ? "true" : "false"); count(); };
    parts.forEach(function (b) { b.addEventListener("click", function () { flip(b, b.getAttribute("aria-pressed") !== "true"); }); });
    if (!calm) { parts.forEach(function (b) { flip(b, false); }); B.once(wire, function () { parts.forEach(function (b, i) { setTimeout(function () { flip(b, true); }, 350 + i * 330); }); }, { threshold: 0.4 }); }
  }

  // ---------- how much control: the slider climbs the stairs ----------
  var stairs = document.querySelector(".lf-stairs"), lift = document.querySelector("[data-climb]");
  if (stairs && lift) {
    var steps = $("li", stairs), climb = function (k) { steps.forEach(function (s, i) { s.classList.toggle("sel", i === k); }); lift.style.setProperty("--f", (k / 3) * 100 + "%"); lift.value = k; lift.setAttribute("aria-valuetext", steps[k].querySelector("h4").textContent); };
    lift.addEventListener("input", function () {
      stairs.classList.add("picked"); climb(+lift.value);
      if (stairs.scrollWidth > stairs.clientWidth + 4) { var s = steps[+lift.value]; stairs.scrollTo({ left: s.offsetLeft - stairs.offsetLeft - (stairs.clientWidth - s.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" }); }
    });
    // On phones the steps swipe sideways, and the slider follows the swipe.
    var settle = 0; stairs.addEventListener("scroll", function () {
      clearTimeout(settle); settle = setTimeout(function () {
        var mid = stairs.scrollLeft + stairs.clientWidth / 2, best = 0, near = 1e9;
        steps.forEach(function (s, i) { var d = Math.abs(s.offsetLeft - stairs.offsetLeft + s.offsetWidth / 2 - mid); if (d < near) { near = d; best = i; } });
        stairs.classList.add("picked"); climb(best);
      }, 90);
    }, { passive: true });
    steps.forEach(function (s, i) { s.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { stairs.classList.add("picked"); climb(i); } }); });
    lift.closest(".lf-climb").classList.add("ready");
    climb(0);
    if (!calm) B.once(stairs, function () { stairs.classList.add("up"); [0, 1, 2, 3, 0].forEach(function (k, i) { setTimeout(function () { if (!stairs.classList.contains("picked")) climb(k); }, 500 + i * 420); }); }, { threshold: 0.3 }); else stairs.classList.add("up");
  }

  // ---------- candles that keep trading ----------
  $(".lf-term .lf-candles").forEach(function (svg, w) {
    if (calm) return;
    var N = 22, y = 60, data = [], next = function () { var o = y, v = (Math.random() - 0.5) * 52 + (y - 60) * 0.12; y = B.clamp(y - v, 14, 106); return { o: o, c: y, h: Math.min(o, y) - Math.random() * 8, l: Math.max(o, y) + Math.random() * 8 }; };
    for (var i = 0; i < N; i++) data.push(next());
    var beat = 0, timer = 0, draw = function () {
      var out = "";
      data.forEach(function (d, i) { var x = 8 + i * 13, up = d.c < d.o; out += '<path d="M' + (x + 4) + " " + d.h.toFixed(1) + "V" + d.l.toFixed(1) + '"/><rect class="' + (up ? "u" : "d") + '" x="' + x + '" y="' + Math.min(d.o, d.c).toFixed(1) + '" width="8" height="' + Math.max(2, Math.abs(d.o - d.c)).toFixed(1) + '" rx="1"/>'; });
      svg.innerHTML = out + '<path class="px" d="M0 ' + data[N - 1].c.toFixed(1) + 'H294"/>';
    };
    var go = function () { beat++; var d = data[N - 1]; if (beat % 7 === 0) { y = d.c; data.shift(); data.push({ o: y, c: y, h: y, l: y }); } else { d.c = B.clamp(d.c + (Math.random() - 0.5) * 17, 14, 106); d.h = Math.min(d.h, d.c, d.o); d.l = Math.max(d.l, d.c, d.o); } draw(); };
    draw(); B.watch(svg, function (on) { clearInterval(timer); if (on) timer = setInterval(go, 260 + w * 60); });
  });

  // ---------- the two-day plan, hour by hour ----------
  var plan = document.querySelector(".lf-gantt");
  if (plan) {
    var bars = $("p[data-a]", plan).map(function (p) { return { p: p, a: +p.getAttribute("data-a") / 100, w: +p.getAttribute("data-w") / 100, ext: p.classList.contains("ext"), name: p.querySelector("span").textContent }; }), out = plan.querySelector("[data-out]");
    B.runner(plan, 7, function (t) {
      var now = [];
      bars.forEach(function (b) { var f = B.clamp((t - b.a) / b.w, 0, 1); b.p.style.setProperty("--g", f.toFixed(3)); b.p.classList.toggle("ok", f === 1); b.p.classList.toggle("now", f > 0 && f < 1); if (f > 0 && f < 1 && !b.ext) now.push(b.name); });
      plan.style.setProperty("--t", t.toFixed(4));
      var hr = Math.round((t / 0.6) * 48), when = t >= 0.6 ? "After day 2" : "Hour " + hr;
      out.textContent = when + (now.length ? ": " + now[now.length - 1] : t >= 0.6 ? ": technology ready" : "");
      return out.textContent;
    });
  }

  // ---------- support messages: tap one to send it again ----------
  $(".lf-chat p").forEach(function (p, i, all) {
    var send = function () { p.classList.remove("sent"); p.classList.add("typing"); setTimeout(function () { p.classList.remove("typing"); p.classList.add("sent"); }, 1100); };
    if (calm) return p.classList.add("sent");
    p.addEventListener("click", send);
    if (i === 0) B.once(p.parentNode, function () { all.forEach(function (x, k) { setTimeout(function () { x.classList.add("typing"); setTimeout(function () { x.classList.remove("typing"); x.classList.add("sent"); }, 1100); }, k * 1000); }); }, { threshold: 0.5 });
  });
})();
