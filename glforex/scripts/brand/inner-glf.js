/* Inner pages of greylabelforex.org: tabs in the banner drawings, the FAQ search, photo reveals, the line beside lists. */
(function () {
  "use strict";
  var $ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); }, BF = window.BF || {}, root = document.documentElement;

  $("[data-pick]").forEach(function (box) {
    var tabs = $("button", box), lists = $("ul", box);
    tabs.forEach(function (b, i) {
      b.addEventListener("click", function () {
        tabs.forEach(function (x, n) { x.setAttribute("aria-pressed", String(n === i)); });
        lists.forEach(function (l, n) { l.hidden = n !== i; });
      });
    });
  });

  // The current page's tab is in view on narrow screens.
  $(".gi-tabs [aria-current]").forEach(function (a) { var u = a.closest("ul"); u.scrollLeft = a.offsetLeft - (u.clientWidth - a.offsetWidth) / 2; });

  // FAQ page: type to keep only the questions that mention every word.
  var find = document.getElementById("gi-find");
  if (find) {
    var same = function (t) { return t.toLowerCase().replace(/licens/g, "licenc"); };
    var note = document.querySelector(".gi-find-n"), qs = $(".gi-q").map(function (q) { return { el: q, text: same(q.textContent) }; });
    find.addEventListener("input", function () {
      var words = same(find.value).split(/\s+/).filter(Boolean), n = 0;
      qs.forEach(function (q) { var hit = words.every(function (w) { return q.text.indexOf(w) >= 0; }); q.el.hidden = !hit; if (hit) n++; });
      $(".gi-faq").forEach(function (s) { s.hidden = !s.querySelector(".gi-q:not([hidden])"); });
      note.textContent = !words.length ? "" : n ? n + (n === 1 ? " answer below" : " answers below") : "No match. Try another word, or contact us.";
    });
    find.addEventListener("keydown", function (e) { if (e.key === "Enter") { var s = document.querySelector(".gi-faq:not([hidden])"); if (s) s.scrollIntoView({ behavior: BF.calm ? "auto" : "smooth" }); } });
  }

  if (BF.calm || !BF.once) return;
  $(".gi-wire-l").forEach(function (l) { BF.scrub(l, 0.85, 0.2, function (p) { l.style.setProperty("--p", p); }); });
  // Photos below the first screen open from the top, once.
  root.classList.add("gi-js");
  $(".gi-pair figure img,.gi-ledge-p img,.gi-idx-p img,.gi-corner-p img,.gi-stage-p img,.gi-twin-p img,.gi-mos-p img").forEach(function (img) {
    if (img.getBoundingClientRect().top < innerHeight) return;
    img.classList.add("gi-wipe");
    BF.once(img.parentNode, function () { img.classList.add("on"); }, { threshold: 0.18 });
  });
})();
