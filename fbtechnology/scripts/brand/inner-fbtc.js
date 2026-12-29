/* Inner pages of forexbrokertechnology.com: features to choose from, and steps that fill with the scroll. Joined to home-fbtc.js. */
(function () {
  var B = window.BF; if (!B) return;
  var $ = B.$, calm = B.calm;

  // One feature is open at a time. On wide screens its text lies on the photo; on phones it unfolds in place.
  $("[data-tabs]").forEach(function (box) {
    var ops = $(".ti-op", box), btns = $(".ti-op button", box), touched = false, seen = false;
    var open = function (k) { ops.forEach(function (o, i) { o.classList.toggle("on", i === k); btns[i].setAttribute("aria-expanded", i === k ? "true" : "false"); }); };
    box.classList.add("live");
    btns.forEach(function (b, k) { b.addEventListener("click", function () { touched = true; open(ops[k].classList.contains("on") && innerWidth <= 900 ? -1 : k); }); });
    // Until the visitor uses it, the list moves on by itself (wide screens only, where nothing shifts).
    if (calm) return;
    var at = 0, over = false;
    B.watch(box, function (on) { seen = on; }, { threshold: 0.4 });
    box.addEventListener("pointerenter", function () { over = true; }); box.addEventListener("pointerleave", function () { over = false; });
    box.addEventListener("focusin", function () { touched = true; });
    var t = setInterval(function () { if (touched) return clearInterval(t); if (seen && !over && !document.hidden && innerWidth > 900) open(at = (at + 1) % ops.length); }, 4500);
  });

  $("[data-steps]").forEach(function (path) {
    if (calm) return;
    var st = $("li", path); path.classList.add("live");
    B.scrub(path, 0.85, 0.35, function (p) { st.forEach(function (s, i) { var f = B.clamp(p * (st.length + 0.2) - i, 0, 1); s.style.setProperty("--f", f.toFixed(3)); s.classList.toggle("lit", f > 0.08); }); });
  });
})();
