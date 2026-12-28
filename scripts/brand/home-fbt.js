/* forexbrokertech.net home page: run a trade through the systems, find your model, power the rack, play the 48 hours. */
(function () {
  var B = window.BF; if (!B) return;
  var $ = B.$, calm = B.calm;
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

  // ---------- follow one trade, one deposit or one alert through the map ----------
  if (map) {
    var STORY = {
      trade: [["apps", "A trader taps Buy in your branded app"], ["server", "The MT4 or MT5 server checks margin and accepts the order"], ["bridge", "The bridge picks a route and passes it on"], ["liq", "The liquidity provider fills it, and the price returns to the trader"]],
      deposit: [["apps", "A trader opens the deposit screen"], ["crm", "The client portal confirms who they are"], ["pay", "The payment provider approves the money"], ["server", "The trading account is credited, with no manual step"]],
      risk: [["liq", "The market moves quickly"], ["bridge", "The bridge sees positions building on one side"], ["risk", "Risk monitoring flags the exposure to your dealing team"]],
    };
    var story = map.querySelector("[data-story]"), text = story.querySelector("p"), pills = $("button", story), token = 0;
    var wireOf = function (a, b) { return $(".w", svg).filter(function (p) { var x = p.getAttribute("data-a"), y = p.getAttribute("data-b"); return (x === a && y === b) || (x === b && y === a); })[0]; };
    var travel = function (a, b, mine, done) {
      var w = wireOf(a, b); if (!w) return done();
      var len = w.getTotalLength(), back = w.getAttribute("data-a") !== a, dot = document.createElementNS("http://www.w3.org/2000/svg", "circle"), t0 = 0;
      dot.setAttribute("r", "8"); dot.setAttribute("class", "big"); svg.appendChild(dot); w.classList.add("hot");
      (function go(t) {
        if (mine !== token) return dot.remove();
        t0 = t0 || t || performance.now(); var p = Math.min(1, ((t || t0) - t0) / 650), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, q = w.getPointAtLength((back ? 1 - e : e) * len);
        dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y);
        if (p < 1) requestAnimationFrame(go); else { dot.remove(); done(); }
      })();
    };
    var clear = function () { $(".hot", svg).forEach(function (w) { w.classList.remove("hot"); }); for (var k in nodes) nodes[k].classList.remove("hit"); map.classList.remove("telling"); };
    var tell = function (name, btn) {
      var mine = ++token, steps = STORY[name], i = 0; clear(); map.classList.add("telling");
      pills.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      (function next() {
        if (mine !== token) return;
        var s = steps[i]; nodes[s[0]].classList.add("hit"); text.textContent = i + 1 + " of " + steps.length + ": " + s[1]; current = s[0]; paint();
        if (++i < steps.length) setTimeout(function () { if (mine === token) travel(steps[i - 1][0], steps[i][0], mine, next); }, calm ? 1400 : 1150);
        else setTimeout(function () { if (mine === token) pills.forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); }, 1600);
      })();
    };
    pills.forEach(function (b) { b.addEventListener("click", function () { tell(b.getAttribute("data-tell"), b); }); });
    for (var nid in nodes) nodes[nid].addEventListener("click", function () { token++; clear(); pills.forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); });
    story.hidden = false; draw();
    if (!calm) B.once(map, function () { var at = token; setTimeout(function () { if (token === at) tell("trade", pills[0]); }, 900); }, { threshold: 0.35 });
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
  $(".bt-bento>div,.bt-get").forEach(function (b) {
    if (calm) return;
    b.classList.add("idle"); B.once(b, function () { b.classList.remove("idle"); }, { threshold: 0.4 });
    b.addEventListener("pointerup", function () { b.classList.add("idle"); requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.remove("idle"); }); }); });
  });
})();
