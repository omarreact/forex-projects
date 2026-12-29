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
})();
