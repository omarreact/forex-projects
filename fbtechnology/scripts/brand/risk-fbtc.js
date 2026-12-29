// Risk rule tester on /risk-management/ (forexbrokertechnology.com).
// First draft written by Grok, corrected and tested before use.
// All thresholds are made-up examples. The page says so.
(function () {
  "use strict";
  var GROUPS = {
    Standard: { alert: 3, control: 6 },
    Pro: { alert: 4, control: 7 },
    VIP: { alert: 5, control: 8 }
  };
  var COLORS = ["#087A50", "#9A5B00", "#B3261E"];
  var TEXT = [
    "Normal: the rules are watching and nothing has been triggered.",
    "Alert sent: your team is told before the limit is reached.",
    "Automatic control applied: the group's limit was reached, so its rule acts at once."
  ];
  var root = document.querySelector(".fbtc-rrt");
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var buttons = [].slice.call(root.querySelectorAll(".fbtc-rrt-group"));
  var stages = [].slice.call(root.querySelectorAll(".fbtc-rrt-stages li"));
  var slider = $(".fbtc-rrt-slider"), status = $(".fbtc-rrt-status");
  var from = function (n) { return "From " + (n === 8 ? "an " : "a ") + n + "% move"; };
  var group = "Standard", last = -1;

  function update() {
    var move = Number(slider.value), g = GROUPS[group];
    var stage = move >= g.control ? 2 : move >= g.alert ? 1 : 0;
    // The bar empties faster for groups with tighter limits.
    var margin = Math.max(5, Math.round(100 - (move / g.control) * 75));
    $("output").textContent = move.toFixed(1) + "%";
    slider.setAttribute("aria-valuetext", move.toFixed(1) + " percent");
    $(".fbtc-rrt-bar i").style.width = margin + "%";
    $("[data-alert]").textContent = from(g.alert);
    $("[data-control]").textContent = from(g.control);
    root.style.setProperty("--s", COLORS[stage]);
    stages.forEach(function (li, k) { li.classList.toggle("is-now", k === stage); });
    // Screen readers hear a change of stage, not every small movement.
    if (stage !== last) { status.textContent = TEXT[stage]; last = stage; }
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      group = b.getAttribute("data-group");
      buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      update();
    });
  });
  slider.addEventListener("input", update);
  root.classList.add("is-live"); // the controls stay hidden without JavaScript
  update();
})();
