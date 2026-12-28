/* greylabelforex.org: keeps the glass menu bar on screen. Clear glass over the dark sections, lighter glass everywhere else. */
(function () {
  "use strict";
  var bar = document.querySelector(".tpl-navbar"), dark = [].slice.call(document.querySelectorAll(".lf-hero,.lf-kit,.gi-dark"));
  if (!bar) return;
  document.documentElement.classList.add("nav-fix");
  if (!dark.length) return bar.classList.remove("lf-top");
  var set = function () {
    var over = dark.some(function (s) { var r = s.getBoundingClientRect(); return r.top < 45 && r.bottom > 60; });
    bar.classList.toggle("lf-top", over && !bar.classList.contains("is-open"));
  };
  // Light while the phone menu is open, because the menu itself is white.
  addEventListener("scroll", set, { passive: true });
  addEventListener("resize", set);
  new MutationObserver(set).observe(bar, { attributes: true, attributeFilter: ["class"] });
  set();
})();
