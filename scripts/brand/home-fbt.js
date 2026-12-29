/* forexbrokertech.net, home page and inner pages: run a trade through the systems, find your model, power the rack, play the 48 hours. */
(function () {
  var B = window.BF; if (!B) return;
  var $ = B.$, calm = B.calm;
  // ---------- banner: pick a system, or follow one trade, deposit or alert through them ----------
  var map = document.querySelector(".bt-scene"), desk = document.querySelector("[data-desk]");
  if (map && desk) {
    var svg = map.querySelector("svg"), dots = svg.querySelector("[data-dots]"), story = desk.querySelector("[data-story]"), pills = $("button", story), read = desk.querySelector(".bt-read"), bar = desk.querySelector(".bt-desk-bar");
    var nodes = {}, rigs = {}, notes = {}, plain = {}, token = 0;
    $("[data-n]", map).forEach(function (n) { nodes[n.getAttribute("data-n")] = n; });
    $("[data-u]", svg).forEach(function (u) { rigs[u.getAttribute("data-u")] = u; });
    $("[data-for]", desk).forEach(function (p) { var k = p.getAttribute("data-for"); notes[k] = p; plain[k] = p.querySelector("[data-say]").textContent; });
    var STORY = {
      trade: [["apps", "A trader taps Buy in your branded app"], ["server", "The MT4 or MT5 server checks margin and accepts the order"], ["bridge", "The bridge picks a route and passes it on"], ["liq", "The liquidity provider fills it, and the price returns to the trader"]],
      deposit: [["apps", "A trader opens the deposit screen"], ["crm", "The client portal confirms who they are"], ["pay", "The payment provider approves the money"], ["server", "The trading account is credited, with no manual step"]],
      risk: [["liq", "The market moves quickly"], ["bridge", "The bridge passes the new prices on"], ["server", "Open positions on your server change in value"], ["risk", "Risk monitoring flags the exposure to your dealing team"]],
    };
    var show = function (k, line) {
      for (var n in nodes) {
        nodes[n].setAttribute("aria-pressed", n === k ? "true" : "false"); rigs[n].classList.toggle("on", n === k); notes[n].hidden = n !== k;
        notes[n].querySelector("[data-say]").textContent = n === k && line ? line : plain[n];
      }
      $(".w", svg).forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-a") === k || p.getAttribute("data-b") === k); });
    };
    var wireOf = function (a, b) { return $(".w", svg).filter(function (p) { var x = p.getAttribute("data-a"), y = p.getAttribute("data-b"); return (x === a && y === b) || (x === b && y === a); })[0]; };
    var travel = function (a, b, mine, done) {
      var w = wireOf(a, b); if (!w || calm) return done();
      var len = w.getTotalLength(), back = w.getAttribute("data-a") !== a, dot = document.createElementNS("http://www.w3.org/2000/svg", "ellipse"), t0 = 0;
      dot.setAttribute("rx", "13"); dot.setAttribute("ry", "8"); dot.setAttribute("class", "packet"); dots.appendChild(dot); w.classList.add("hot");
      (function go(t) {
        if (mine !== token) return dot.remove();
        t0 = t0 || t || performance.now(); var p = Math.min(1, ((t || t0) - t0) / 620), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, q = w.getPointAtLength((back ? 1 - e : e) * len);
        dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y);
        if (p < 1) requestAnimationFrame(go); else { dot.remove(); done(); }
      })();
    };
    var clear = function () {
      token++; map.classList.remove("telling"); bar.style.transform = "";
      $(".hot", svg).forEach(function (w) { w.classList.remove("hot"); }); for (var k in rigs) rigs[k].classList.remove("hit");
      pills.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    };
    var tell = function (name, btn) {
      clear(); var mine = token, steps = STORY[name], i = 0; map.classList.add("telling"); btn.setAttribute("aria-pressed", "true");
      (function next() {
        if (mine !== token) return;
        var s = steps[i++]; rigs[s[0]].classList.add("hit"); show(s[0], s[1]); bar.style.transform = "scaleX(" + i / steps.length + ")";
        setTimeout(function () {
          if (mine !== token) return;
          if (i < steps.length) travel(s[0], steps[i][0], mine, next);
          else { map.classList.remove("telling"); btn.setAttribute("aria-pressed", "false"); }
        }, i < steps.length ? 1500 : 2600);
      })();
    };
    // Speak the text only once the visitor has asked for something, not during the opening run.
    var asked = function () { read.setAttribute("aria-live", "polite"); };
    pills.forEach(function (b) { b.addEventListener("click", function () { asked(); tell(b.getAttribute("data-tell"), b); }); });
    Object.keys(nodes).forEach(function (k) {
      var pick = function () { asked(); clear(); show(k); };
      nodes[k].addEventListener("click", pick); rigs[k].addEventListener("click", pick);
      rigs[k].addEventListener("pointerenter", function () { nodes[k].classList.add("over"); }); rigs[k].addEventListener("pointerleave", function () { nodes[k].classList.remove("over"); });
    });
    story.hidden = false; show("server");
    B.watch(map, function (on) { map.classList.toggle("rest", !on); });
    if (!calm) {
      B.once(map, function () { var was = token; setTimeout(function () { if (token === was) tell("trade", pills[0]); }, 2300); }, { threshold: 0.35 });
      // The floor shifts a little under the pointer.
      if (B.fine) { var hero = map.closest(".bt-hero"); hero.addEventListener("pointermove", function (e) { map.style.setProperty("--px", ((e.clientX / innerWidth - 0.5) * -18).toFixed(1) + "px"); map.style.setProperty("--py", ((e.clientY / innerHeight - 0.5) * -12).toFixed(1) + "px"); }, { passive: true }); }
    }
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
