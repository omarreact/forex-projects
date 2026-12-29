/* Megamenu of greylabelforex.org and forexbrokertechnology.com. Hover or click on wide screens, folding list on phones. */
(function () {
  "use strict";
  var doc = document.documentElement, menu = document.querySelector(".tpl-menu");
  var drops = [].slice.call(document.querySelectorAll(".fm-drop"));
  if (!menu || !drops.length) return;
  doc.classList.add("mm-js"); // the shared menu script steps aside
  var wide = matchMedia("(min-width: " + (menu.getAttribute("data-wide") || 1101) + "px)"), hover = matchMedia("(hover: hover)");
  var openT, closeT;

  // Card photos marked data-src are fetched the first time someone reaches for the menu.
  var fetchCards = function () {
    if (!wide.matches) return;
    [].forEach.call(menu.querySelectorAll("img[data-src]"), function (i) { i.src = i.getAttribute("data-src"); i.removeAttribute("data-src"); });
  };
  menu.addEventListener("mouseenter", fetchCards);
  menu.addEventListener("focusin", fetchCards);

  function set(d, on) {
    d.classList.toggle("is-open", on);
    [].forEach.call(d.querySelectorAll("button[aria-controls]"), function (b) { b.setAttribute("aria-expanded", String(on)); });
  }
  function only(d) {
    clearTimeout(openT); clearTimeout(closeT);
    drops.forEach(function (x) { if (x !== d) set(x, false); });
    if (d) set(d, true);
    doc.classList.toggle("fm-open", !!d && wide.matches);
  }
  drops.forEach(function (d) {
    [].forEach.call(d.querySelectorAll("button[aria-controls]"), function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        // On a mouse the panel is already open from hovering, so the first click keeps it open.
        var open = d.classList.contains("is-open") && !d.hovered;
        d.hovered = false;
        only(open ? null : d);
      });
    });
    d.addEventListener("mouseenter", function () {
      if (!wide.matches || !hover.matches) return;
      clearTimeout(closeT); clearTimeout(openT);
      var any = drops.some(function (x) { return x.classList.contains("is-open"); });
      openT = setTimeout(function () { if (!d.classList.contains("is-open")) d.hovered = true; only(d); }, any ? 60 : 130);
    });
    d.addEventListener("mouseleave", function () {
      if (!wide.matches || !hover.matches) return;
      clearTimeout(openT); clearTimeout(closeT);
      closeT = setTimeout(function () { d.hovered = false; only(null); }, 240);
    });
  });
  document.addEventListener("keydown", function (e) {
    var open = drops.filter(function (d) { return d.classList.contains("is-open"); })[0];
    if (e.key !== "Escape" || !open || !wide.matches) return;
    var inside = open.contains(document.activeElement);
    only(null);
    if (inside) open.querySelector(".nav-drop-toggle").focus();
  });
  document.addEventListener("click", function (e) { if (wide.matches && !menu.contains(e.target)) only(null); });
  menu.addEventListener("focusout", function (e) { if (wide.matches && e.relatedTarget && !menu.contains(e.relatedTarget)) only(null); });
  wide.addEventListener("change", function () { only(null); });
})();
