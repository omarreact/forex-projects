// Order path on /forex-liquidity/liquidity-bridge/ (forexbrokertech.net).
// First draft written by Grok, corrected and tested before use.
(function () {
  "use strict";
  var root = document.querySelector(".fbt-lbf");
  if (!root) return;
  var steps = [].slice.call(root.querySelectorAll(".fbt-lbf-step"));
  var notes = [].slice.call(root.querySelectorAll("[data-note]"));
  var play = root.querySelector(".fbt-lbf-play");
  var bar = root.querySelector(".fbt-lbf-track");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var now = 0, timer = 0;

  function show(i) {
    now = i;
    steps.forEach(function (b, k) {
      b.classList.toggle("is-active", k === i);
      b.classList.toggle("is-done", k <= i);
      b.setAttribute("aria-pressed", String(k === i));
    });
    notes.forEach(function (n, k) { n.hidden = k !== i; });
    bar.style.setProperty("--p", (i + 1) / steps.length);
  }
  function stop() {
    clearInterval(timer);
    timer = 0;
    play.textContent = calm.matches ? "Next step" : "Play the order";
  }
  steps.forEach(function (b, k) {
    b.addEventListener("click", function () { stop(); show(k); });
  });
  play.addEventListener("click", function () {
    if (calm.matches) { show((now + 1) % steps.length); return; }
    if (timer) { stop(); return; }
    show(0);
    play.textContent = "Pause";
    // Runs through once, then stops on the last step.
    timer = setInterval(function () {
      show(now + 1);
      if (now === steps.length - 1) stop();
    }, 2200);
  });
  stop();
  show(0);
  play.hidden = false;
})();
