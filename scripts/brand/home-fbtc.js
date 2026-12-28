/* forexbrokertechnology.com home page: a console that reacts, a before/after switch, filters and a plan picker. */
(function () {
  var B = window.BF; if (!B) return;
  var $ = B.$, calm = B.calm;
  var press = function (list, on) { list.forEach(function (b) { b.setAttribute("aria-pressed", b === on ? "true" : "false"); }); };

  // ---------- the console: five running lines, and a spike that passes through them ----------
  var con = document.querySelector("[data-con]");
  if (con) {
    var rows = $("li", con).map(function (li, i) { var a = []; for (var k = 0; k < 41; k++) a.push(14); return { li: li, path: li.querySelector("svg:not(.ic) path"), em: li.querySelector("em"), v: a, kick: 0, i: i, s: 0 }; });
    var say = con.querySelector("[data-say]"), btn = con.querySelector("[data-spike]"), tick = 0, timer = 0, busy = 0;
    var value = function (r) {
      tick++; var n = tick / 5;
      var b = [14 + Math.sin(n * 0.9) * 4 + (Math.random() - 0.5) * 9, Math.floor(n / 6) % 2 ? 8 : 18, 16 + (Math.random() - 0.5) * 2 - (Math.floor(n) % 11 === 0 ? 9 : 0), 15 + Math.sin(n * 0.35) * 6, 20 - (Math.floor(n / 5) % 4) * 4][r.i];
      if (r.kick > 0) { r.kick--; b = 14 + (r.i === 0 ? (Math.random() - 0.5) * 30 : r.i === 2 ? (Math.random() - 0.5) * 5 : Math.sin(r.kick * 1.3) * 11); }
      return B.clamp(b, 1, 27);
    };
    var line = function (r) { r.path.setAttribute("d", "M" + r.v.map(function (y, k) { return k * 3 + " " + y.toFixed(1); }).join("L")); };
    rows.forEach(function (r) { for (var k = 0; k < 41; k++) { r.v.shift(); r.v.push(value(r)); } line(r); });
    var beat = function () { rows.forEach(function (r) { r.v.shift(); r.v.push(value(r)); line(r); }); };
    if (!calm) B.watch(con, function (on) { clearInterval(timer); if (on) timer = setInterval(beat, 110); });
    var TELL = ["Prices jump on the feed", "The bridge reroutes orders", "The server keeps trading", "The risk engine alerts your team", "Client accounts stay in step"];
    btn.addEventListener("click", function () {
      if (busy) return; busy = 1; btn.disabled = true; con.classList.add("hot");
      rows.forEach(function (r, i) { setTimeout(function () { r.kick = 26; r.li.classList.add("busy"); r.em.textContent = r.li.getAttribute("data-busy"); say.textContent = TELL[i]; }, i * 850); });
      setTimeout(function () { rows.forEach(function (r) { r.li.classList.remove("busy"); r.em.textContent = r.li.getAttribute("data-calm"); }); con.classList.remove("hot"); say.textContent = "Spike handled. Back to normal"; btn.disabled = false; busy = 0; }, 5 * 850 + 900);
    });
    con.classList.add("ready");
  }

  // ---------- the wide photo opens up as it scrolls in ----------
  var wide = document.querySelector(".tc-meet-ph");
  if (wide && !calm) B.scrub(wide, 1, 0.35, function (p) { wide.style.clipPath = "inset(" + (1 - p) * 16 + "% " + (1 - p) * 20 + "% round 12px)"; wide.firstElementChild.style.scale = 1.18 - p * 0.18; });

  // ---------- separate vendors or one stack ----------
  var mix = document.querySelector("[data-mix]");
  if (mix) {
    var art = document.querySelector(".tc-merge"), texts = $("[data-one]", art), touched = false;
    var join = function (one) { mix.setAttribute("aria-pressed", one ? "true" : "false"); art.classList.toggle("one", one); texts.forEach(function (t) { t.textContent = t.getAttribute(one ? "data-one" : "data-many"); }); };
    mix.addEventListener("click", function () { touched = true; join(mix.getAttribute("aria-pressed") !== "true"); });
    if (!calm) { join(false); B.once(art, function () { setTimeout(function () { if (!touched) join(true); }, 1300); }, { threshold: 0.5 }); }
  }

  // ---------- solutions: show one group, with the cards gliding to their new places ----------
  var filter = document.querySelector("[data-filter]");
  if (filter) {
    var cards = $(".tc-dir a"), tabs = $("button", filter);
    filter.hidden = false;
    tabs.forEach(function (b) { b.addEventListener("click", function () {
      var want = b.getAttribute("data-v"), was = cards.map(function (c) { return c.hidden ? null : c.getBoundingClientRect(); });
      press(tabs, b); cards.forEach(function (c) { c.hidden = want !== "all" && c.getAttribute("data-g") !== want; });
      if (!calm) cards.forEach(function (c, i) {
        if (c.hidden || !c.animate) return; var n = c.getBoundingClientRect(), o = was[i];
        c.animate(o ? [{ transform: "translate(" + (o.left - n.left) + "px," + (o.top - n.top) + "px)" }, { transform: "none" }] : [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
      });
    }); });
  }

  // ---------- figures count up to their value ----------
  $(".tc-perf td").forEach(function (td) {
    var m = td.textContent.match(/^(\D*)(\d+(?:\.\d+)?)([^\/]*)$/); if (!m || calm) return;
    var end = +m[2], dec = (m[2].split(".")[1] || "").length, full = td.textContent;
    td.style.minWidth = td.offsetWidth + "px";
    B.once(td, function () { var t0 = 0; (function go(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - p, 4); td.textContent = p < 1 ? m[1] + (end * e).toFixed(dec) + m[3] : full; if (p < 1) requestAnimationFrame(go); })(performance.now()); }, { threshold: 0.6 });
  });

  // ---------- comparison rows arrive one by one ----------
  var table = document.querySelector(".tc-diff table");
  if (table && !calm) { table.classList.add("wait"); $("tr", table).forEach(function (r, i) { r.style.setProperty("--k", i); }); B.once(table, function () { table.classList.remove("wait"); }, { threshold: 0.2 }); }

  // ---------- the four steps fill with the scroll ----------
  var path = document.querySelector(".tc-scale ol");
  if (path && !calm) { var st = $("li", path); path.classList.add("live"); B.scrub(path, 0.85, 0.3, function (p) { st.forEach(function (s, i) { var f = B.clamp(p * 4.2 - i, 0, 1); s.style.setProperty("--g", f.toFixed(3)); s.classList.toggle("lit", f > 0.12); }); }); }

  // ---------- pick who you are, and the plan for it steps forward ----------
  var pick = document.querySelector("[data-plan]");
  if (pick) {
    var plans = $(".tc-plan"), who = $("button", pick), choose = function (k) { press(who, who[k]); plans.forEach(function (p, i) { p.classList.toggle("p2", i === k); }); };
    pick.hidden = false;
    who.forEach(function (b, k) { b.addEventListener("click", function () { choose(k); if (innerWidth <= 900) plans[k].scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); }); });
    plans.forEach(function (p, k) { p.addEventListener("click", function (e) { if (!e.target.closest("a")) choose(k); }); });
  }

  // ---------- banner slides: tabs, arrows, swipe and a pause button ----------
  var ts = document.querySelector("[data-slides]");
  if (ts) {
    var go = $("[data-go]", ts), now = 0, nowText = ts.querySelector("[data-now]"), auto = ts.querySelector("[data-auto]");
    var show = function (n, tell) {
      n = (n + go.length) % go.length; if (n === now) return;
      ts.style.setProperty("--dir", n > now ? 1 : -1); now = n;
      $("[data-t],[data-v]", ts).forEach(function (e) { e.classList.toggle("is-on", +(e.getAttribute("data-t") || e.getAttribute("data-v")) === n); });
      go.forEach(function (b, k) { if (k === n) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      if (tell) nowText.textContent = "Slide " + (n + 1) + " of " + go.length + ": " + go[n].textContent;
    };
    var play = function (on) { ts.classList.toggle("auto", on); auto.setAttribute("aria-label", on ? "Pause slides" : "Play slides"); };
    // Any choice by the visitor stops the automatic change.
    var pick = function (n) { play(false); show(n, true); };
    go.forEach(function (b, k) { b.addEventListener("click", function () { pick(k); }); });
    $("[data-step]", ts).forEach(function (b) { b.addEventListener("click", function () { pick(now + +b.getAttribute("data-step")); }); });
    auto.addEventListener("click", function () { play(!ts.classList.contains("auto")); });
    // The running bar under the current tab is the clock: when it is full, the next slide comes.
    ts.addEventListener("animationend", function (e) { if (e.animationName === "ts-run") show(now + 1); });
    var why = {}, hold = function (k, v) { why[k] = v; ts.classList.toggle("hold", !!(why.over || why.focus || why.away || why.tab)); };
    var over = ts.querySelector(".ts-g");
    if (matchMedia("(hover: hover)").matches) { over.addEventListener("mouseenter", function () { hold("over", true); }); over.addEventListener("mouseleave", function () { hold("over", false); }); }
    ts.addEventListener("focusin", function (e) { hold("focus", e.target.matches(":focus-visible")); }); ts.addEventListener("focusout", function () { hold("focus", false); });
    document.addEventListener("visibilitychange", function () { hold("tab", document.hidden); });
    B.watch(ts, function (on) { hold("away", !on); });
    if (con) con.querySelector("[data-spike]").addEventListener("click", function () { play(false); });
    var x0 = null, y0 = 0;
    ts.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    ts.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) pick(now + (dx < 0 ? 1 : -1)); }, { passive: true });
    ts.querySelector(".ts-nav").hidden = false;
    play(!calm);
  }
})();
