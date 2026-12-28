/* Megamenu of forexbrokertech.net. Hover, click or arrow keys on wide screens; a folding list on phones. */
(function () {
  "use strict";
  var doc = document.documentElement, bar = document.querySelector(".tpl-navbar"), menu = bar && bar.querySelector(".tpl-menu");
  var drops = [].slice.call(document.querySelectorAll(".mg-drop"));
  if (!menu || !drops.length) return;
  doc.classList.add("mm-js"); // the shared menu script steps aside
  var wide = matchMedia("(min-width: 1200px)"), hover = matchMedia("(hover: hover)"), burger = bar.querySelector(".nav-menu-button"), timer;
  var nameOf = function (d) { return d.querySelector(".mg-name"); };
  var opened = function () { return drops.filter(function (d) { return d.classList.contains("is-open"); })[0]; };

  // Mark the page you are on, and the first panel that holds it.
  var here = [].slice.call(menu.querySelectorAll(".mg-panel a")).filter(function (a) { return a.pathname === location.pathname && !a.closest(".mg-foot,.mg-days"); });
  here.forEach(function (a) { a.setAttribute("aria-current", "page"); });
  if (here[0]) here[0].closest(".mg-drop").classList.add("is-here");

  function only(d) {
    clearTimeout(timer);
    var was = opened();
    bar.classList.toggle("mg-swap", !!was && !!d && was !== d); // moving between panels: no second entrance
    drops.forEach(function (x) { x.classList.toggle("is-open", x === d); nameOf(x).setAttribute("aria-expanded", String(x === d)); });
    bar.classList.toggle("mg-on", !!d && wide.matches);
  }
  drops.forEach(function (d, i) {
    var name = nameOf(d);
    name.addEventListener("click", function () {
      // A mouse has already opened the panel by hovering, so the first click keeps it open.
      var close = d.classList.contains("is-open") && !d.byHover;
      d.byHover = false; only(close ? null : d);
      if (!close && !wide.matches) setTimeout(function () { var r = name.getBoundingClientRect(), m = menu.getBoundingClientRect(); menu.scrollBy({ top: r.top - m.top - 12, behavior: "smooth" }); }, 30);
    });
    d.addEventListener("pointerenter", function (e) {
      if (!wide.matches || !hover.matches || e.pointerType === "touch") return;
      clearTimeout(timer);
      timer = setTimeout(function () { if (!d.classList.contains("is-open")) { d.byHover = true; only(d); } }, opened() ? 70 : 130);
    });
    d.addEventListener("pointerleave", function (e) {
      if (!wide.matches || !hover.matches || e.pointerType === "touch") return;
      clearTimeout(timer); timer = setTimeout(function () { d.byHover = false; only(null); }, 260);
    });
    name.addEventListener("keydown", function (e) {
      if (!wide.matches) return;
      var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); var n = drops[(i + step + drops.length) % drops.length]; nameOf(n).focus(); if (opened()) only(n); }
      if (e.key === "ArrowDown") { e.preventDefault(); only(d); var a = d.querySelector(".mg-panel a"); setTimeout(function () { a.focus(); }, 60); }
    });
  });
  document.addEventListener("keydown", function (e) {
    var d = opened();
    if (e.key !== "Escape" || !d || !wide.matches) return;
    var inside = d.contains(document.activeElement); only(null); if (inside) nameOf(d).focus();
  });
  document.addEventListener("click", function (e) {
    if (bar.contains(e.target)) return;
    if (wide.matches) only(null); else if (bar.classList.contains("is-open")) burger.click();
  });
  menu.addEventListener("focusout", function (e) { if (wide.matches && e.relatedTarget && !menu.contains(e.relatedTarget)) only(null); });
  wide.addEventListener("change", function () { only(null); });
  // The page behind the phone menu stays still while it is open.
  new MutationObserver(function () { doc.classList.toggle("mg-lock", bar.classList.contains("is-open") && !wide.matches); }).observe(bar, { attributes: true, attributeFilter: ["class"] });
  wide.addEventListener("change", function () { doc.classList.toggle("mg-lock", bar.classList.contains("is-open") && !wide.matches); });
  var raised = function () { bar.classList.toggle("is-up", scrollY > 12); };
  addEventListener("scroll", raised, { passive: true }); raised();
})();
