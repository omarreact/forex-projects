/* greylabelbroker.com on every page: megamenu, header state on scroll, and the scroll animations. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var MOTION = __MOTION__;

  /* ---------- megamenu ---------- */
  var bar = document.querySelector(".mm.tpl-navbar");
  var wide = window.matchMedia ? matchMedia("(min-width: 1280px)") : { matches: true };
  if (bar) {
    doc.classList.add("mm-js");
    var drops = Array.prototype.slice.call(bar.querySelectorAll(".mm-item"));
    var menu = bar.querySelector(".tpl-menu");
    var ind = bar.querySelector(".mm-ind");
    var openTimer, closeTimer, current = null;

    var moveInd = function (drop) {
      if (!ind) return;
      if (!drop || !wide.matches) { ind.style.opacity = "0"; return; }
      var t = drop.querySelector(".mm-trigger"), r = t.getBoundingClientRect(), m = bar.getBoundingClientRect();
      ind.style.width = r.width + "px";
      ind.style.transform = "translateX(" + (r.left - m.left) + "px)";
      ind.style.opacity = "1";
    };
    var setOpen = function (drop, open) {
      drop.classList.toggle("is-open", open);
      drop.querySelectorAll("[aria-expanded]").forEach(function (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); });
    };
    var show = function (drop) {
      clearTimeout(closeTimer);
      if (current && current !== drop) setOpen(current, false);
      current = drop;
      setOpen(drop, true);
      if (wide.matches) doc.classList.add("mm-open");
      moveInd(drop);
    };
    var hide = function () {
      if (current) setOpen(current, false);
      current = null;
      doc.classList.remove("mm-open");
      moveInd(null);
    };

    drops.forEach(function (drop) {
      var toggle = drop.querySelector(".nav-drop-toggle");
      var trigger = drop.querySelector(".mm-trigger");
      // Pointer: open after a short pause, so moving across the bar does not flash every panel.
      drop.addEventListener("mouseenter", function () {
        if (!wide.matches) return;
        clearTimeout(closeTimer); clearTimeout(openTimer);
        openTimer = setTimeout(function () { show(drop); }, current ? 0 : 90);
      });
      drop.addEventListener("mouseleave", function () {
        if (!wide.matches) return;
        clearTimeout(openTimer);
        closeTimer = setTimeout(hide, 180);
      });
      var flip = function (e) {
        e.preventDefault(); e.stopPropagation();
        if (drop.classList.contains("is-open")) { if (wide.matches) hide(); else setOpen(drop, false); }
        else if (wide.matches) show(drop);
        else setOpen(drop, true);
      };
      if (toggle) toggle.addEventListener("click", flip, true);
      if (trigger && trigger.tagName === "BUTTON") trigger.addEventListener("click", flip);

      // The photo card previews whichever link is under the pointer or keyboard focus.
      var photo = drop.querySelector("[data-mm-photo]");
      var ft = drop.querySelector("[data-mm-ft]"), fd = drop.querySelector("[data-mm-fd]");
      if (!photo) return;
      var base = { src: photo.getAttribute("src"), alt: photo.getAttribute("alt"), t: ft.textContent, d: fd.textContent };
      var swapTo = function (src, alt, t, d) {
        ft.textContent = t; fd.textContent = d;
        if (photo.getAttribute("src") === src) return;
        photo.classList.add("is-swap");
        var im = new Image();
        im.onload = im.onerror = function () { photo.setAttribute("src", src); photo.setAttribute("alt", alt); photo.classList.remove("is-swap"); };
        im.src = src;
      };
      drop.querySelectorAll(".mm-link").forEach(function (a) {
        var on = function () {
          drop.querySelectorAll(".mm-link.is-hot").forEach(function (x) { x.classList.remove("is-hot"); });
          a.classList.add("is-hot");
          swapTo(a.getAttribute("data-mm-img"), a.getAttribute("data-mm-alt"), a.getAttribute("data-mm-title"), a.getAttribute("data-mm-desc"));
        };
        a.addEventListener("mouseenter", on);
        a.addEventListener("focus", on);
      });
      drop.querySelector(".mm-links").addEventListener("mouseleave", function () {
        drop.querySelectorAll(".mm-link.is-hot").forEach(function (x) { x.classList.remove("is-hot"); });
        swapTo(base.src, base.alt, base.t, base.d);
      });
    });

    // Keyboard: Escape closes; leaving the menu with Tab closes.
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && current) {
        var t = current.querySelector(".nav-drop-toggle");
        hide();
        if (t && wide.matches) t.focus();
      }
    });
    bar.addEventListener("focusout", function (e) {
      if (wide.matches && current && !bar.contains(e.relatedTarget)) hide();
    });
    var scrim = document.querySelector(".mm-scrim");
    if (scrim) scrim.addEventListener("click", hide);
    if (wide.addEventListener) wide.addEventListener("change", hide);
    window.addEventListener("resize", function () { if (current) moveInd(current); });
  }

  /* ---------- single blog post: reading progress, contents highlight, copy link, comment form ---------- */
  (function () {
    var art = document.querySelector(".ps-article");
    if (!art) return;
    var bar = document.querySelector(".ps-progress");
    var links = Array.prototype.slice.call(document.querySelectorAll(".ps-toc a"));
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var tick = false;
    var update = function () {
      tick = false;
      var r = art.getBoundingClientRect(), total = r.height - window.innerHeight * 0.6;
      var p = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
      if (bar) bar.style.setProperty("--p", p.toFixed(3));
      var on = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 160) on = i; });
      links.forEach(function (a, i) { a.classList.toggle("is-on", i === on); });
    };
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    document.querySelectorAll("[data-copy-link]").forEach(function (b) {
      b.addEventListener("click", function () {
        var done = function () { b.classList.add("is-done"); b.setAttribute("aria-label", "Link copied"); setTimeout(function () { b.classList.remove("is-done"); b.setAttribute("aria-label", "Copy link"); }, 1800); };
        try { navigator.clipboard.writeText(location.href).then(done, done); } catch (e) { done(); }
      });
    });
    var form = document.querySelector("[data-comment-form]");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = form.querySelector(".ps-form-msg");
      if (!form.checkValidity()) { form.reportValidity(); return; }
      msg.hidden = false;
      msg.textContent = "Thanks. Comments are saved once this layout runs as the WordPress theme.";
    });
  })();

  /* ---------- two-column sections: fill the column that ends far short of the other ---------- */
  (function () {
    var fills = Array.prototype.slice.call(document.querySelectorAll(".gap-fill"));
    if (!fills.length) return;
    var homeOf = new Map(), moved = new Map();
    var keep = function (n) { if (!moved.has(n)) moved.set(n, { p: n.parentNode, n: n.nextSibling }); };
    fills.forEach(function (f) { homeOf.set(f, f.parentNode); });
    // A picture that changes columns has not been counted by the scroll animations: it is shown at once.
    var shown = function (n) { n.classList.add("mo-in", "mo-done"); return n; };
    var bottom = function (col) {
      var b = col.getBoundingClientRect().top;
      Array.prototype.forEach.call(col.children, function (c) {
        if (c.classList.contains("gap-fill") || getComputedStyle(c).display === "none") return;
        b = Math.max(b, c.getBoundingClientRect().bottom);
      });
      return b;
    };
    var run = function () {
      // Put back any picture moved on an earlier pass, then decide again.
      // Put everything moved on an earlier pass back, last moved first, then decide again.
      Array.from(moved.entries()).reverse().forEach(function (e) { e[1].p.insertBefore(e[0], e[1].n && e[1].n.parentNode === e[1].p ? e[1].n : null); });
      moved.clear();
      fills.forEach(function (f) {
        // Start from scratch each time: park the spare back in its section, hidden.
        if (f.parentNode !== homeOf.get(f)) homeOf.get(f).appendChild(f);
        Array.prototype.forEach.call(homeOf.get(f).querySelectorAll(".gf-sticky"), function (c) { c.classList.remove("gf-sticky"); });
        f.hidden = true; f.style.height = "";
        if (window.innerWidth < 992) return;
        var sec = homeOf.get(f).closest("section") || homeOf.get(f);
        var grid = sec.querySelector(".split-sticky");
        if (!grid) return;
        var cols = Array.prototype.filter.call(grid.children, function (c) { return c.offsetHeight > 0; });
        if (cols.length !== 2) return;
        var a = cols[0].getBoundingClientRect(), b = cols[1].getBoundingClientRect();
        if (b.left < a.right - 4) return; // stacked, not side by side
        var ba = bottom(cols[0]), bb = bottom(cols[1]);
        var gap = Math.abs(ba - bb);
        if (gap < 150) return;
        var short = ba < bb ? cols[0] : cols[1];
        // Calmer pages: a section that already shows a picture gets no second one; the short side follows the reader.
        if (sec.classList.contains("is-calm") && sec.querySelector(".sv-fig:not(.gf-fig), .bf-photo, .feature-visual")) {
          // Calmer pages add no second picture. Try the section's own picture on the other side, and
          // for a short text beside a heading-and-picture column, the text under the heading instead;
          // keep whichever leaves the smallest gap.
          var long = short === cols[0] ? cols[1] : cols[0];
          var fig = long.querySelector(":scope > .sv-fig:not(.gf-fig)");
          if (fig) {
            var fh = fig.getBoundingClientRect().height + 24;
            var sh = bottom(short) - short.getBoundingClientRect().top;
            var headInLong = !!long.querySelector(":scope > h2");
            var gB = Math.abs(gap - 2 * fh);
            var gC = headInLong ? Math.abs((bottom(long) - long.getBoundingClientRect().top - fh + sh) - fh) : 1e9;
            if (Math.min(gB, gC) < gap) {
              keep(fig);
              if (gC < gB) {
                var anchor = long.querySelector(":scope > .tpl-sub") ? long.querySelector(":scope > .tpl-sub").nextSibling : long.querySelector(":scope > h2").nextSibling;
                Array.prototype.slice.call(short.children).forEach(function (c) { if (c !== f && !c.classList.contains("gap-fill")) { keep(c); long.insertBefore(c, anchor); } });
              }
              short.appendChild(shown(fig));
            }
          }
          var ha = bottom(cols[0]) - cols[0].getBoundingClientRect().top, hb = bottom(cols[1]) - cols[1].getBoundingClientRect().top;
          if (Math.abs(ha - hb) >= 150) (ha < hb ? cols[0] : cols[1]).classList.add("gf-sticky");
          return;
        }
        short.appendChild(shown(f));
        f.hidden = false;
        f.style.height = Math.min(gap - 28, 560) + "px";
        // Still far shorter: the column travels with the reader instead of leaving a block of white.
        if (gap - 28 > 560) short.classList.add("gf-sticky");
      });
    };
    var t = 0, later = function () { clearTimeout(t); t = setTimeout(run, 120); };
    run();
    window.addEventListener("load", run);
    window.addEventListener("resize", later);
    // Lazy pictures change a column's height when they arrive: measure again then.
    document.addEventListener("load", function (e) {
      if (e.target && e.target.tagName === "IMG" && e.target.closest(".split-sticky")) later();
    }, true);
  })();

  /* ---------- interactive cards: tilt toward the pointer, spotlight, gradient ring ---------- */
  (function () {
    var CARDS = ".detail-card,.cap-card,.value-card,.plan-card,.gh-cell,.gh-slab,.gh-chain>div,.gh-bud,.gh-go,.gh-mini,.mm-feat,.sv-dpanel";
    var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
    var calmCards = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll(CARDS).forEach(function (card) {
      card.classList.add("ix");
      var glow = document.createElement("i"); glow.className = "ix-glow"; glow.setAttribute("aria-hidden", "true");
      var ring = document.createElement("i"); ring.className = "ix-ring"; ring.setAttribute("aria-hidden", "true");
      card.appendChild(glow); card.appendChild(ring);
      // The card's own icon, large and faint, as its background mark.
      var ic = card.classList.contains("sv-dpanel") || card.classList.contains("mm-feat") ? null : card.querySelector(".value-ic svg, .tpl-h-ic svg, .gh-ic svg, .gh-c-ic svg, .gh-lv-n svg, i[class$='-ic'] svg, .feature-icon img, .card-icon img, .icon-wrap img");
      if (ic && !card.querySelector(".card-wm")) {
        var wm = document.createElement("i"); wm.className = "card-wm"; wm.setAttribute("aria-hidden", "true");
        var copy = ic.cloneNode(true); if (copy.tagName === "IMG") { copy.removeAttribute("loading"); copy.removeAttribute("width"); copy.removeAttribute("height"); copy.alt = ""; wm.classList.add("is-img"); }
        wm.appendChild(copy); card.insertBefore(wm, card.firstChild);
      }
      if (!fine) return;
      var raf = 0, px = 0.5, py = 0.5;
      var paint = function () {
        raf = 0;
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (!calmCards && !card.classList.contains("ix-flat")) {
          card.style.setProperty("--rx", ((0.5 - py) * 5).toFixed(2) + "deg");
          card.style.setProperty("--ry", ((px - 0.5) * 6).toFixed(2) + "deg");
        }
      };
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height;
        if (!raf) raf = requestAnimationFrame(paint);
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
      });
    });
  })();

  /* ---------- carousels ---------- */
  (function () {
    var calmCr = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-cr]").forEach(function (cr) {
      var track = cr.querySelector(".cr-track"), prev = cr.querySelector(".cr-prev"), next = cr.querySelector(".cr-next"), dotsBox = cr.querySelector(".cr-dots");
      var slides = Array.prototype.slice.call(track.children);
      if (!slides.length) return;
      var step = function () { return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth; };
      var perView = function () { return Math.max(1, Math.round(track.clientWidth / step())); };
      var pages = function () { return Math.max(1, slides.length - perView() + 1); };
      var current = function () { return Math.round(track.scrollLeft / step()); };
      var go = function (i) { var n = pages(); i = (i + n) % n; track.scrollTo({ left: i * step(), behavior: calmCr ? "auto" : "smooth" }); };
      var dots = [];
      var buildDots = function () {
        dotsBox.innerHTML = ""; dots = [];
        for (var i = 0; i < pages(); i++) {
          var d = document.createElement("button");
          d.type = "button"; d.setAttribute("role", "tab"); d.setAttribute("aria-label", "Show card " + (i + 1));
          (function (k) { d.addEventListener("click", function () { go(k); }); })(i);
          dotsBox.appendChild(d); dots.push(d);
        }
        cr.classList.toggle("cr-static", pages() < 2);
        sync();
      };
      var sync = function () {
        var c = Math.min(current(), dots.length - 1);
        dots.forEach(function (d, k) { d.setAttribute("aria-selected", k === c ? "true" : "false"); });
        prev.disabled = track.scrollLeft < 4;
        next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
      };
      prev.addEventListener("click", function () { go(current() - 1); restart(); });
      next.addEventListener("click", function () { go(current() + 1); restart(); });
      var ticking = false;
      track.addEventListener("scroll", function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { sync(); ticking = false; }); }, { passive: true });
      cr.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
      });
      // Drag with a mouse (touch already swipes natively).
      var down = false, startX = 0, startLeft = 0, moved = false;
      track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft; track.classList.add("is-drag"); });
      window.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - startX; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = startLeft - dx; });
      window.addEventListener("pointerup", function () { if (!down) return; down = false; track.classList.remove("is-drag"); go(current()); });
      track.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      // Gentle autoplay while on screen; it stops on hover, focus or interaction.
      var timer = null, hover = false, seen = false;
      var tick = function () { if (hover || !seen || document.hidden) return; var c = current(); go(c + 1 >= pages() ? 0 : c + 1); };
      var restart = function () { if (calmCr) return; clearInterval(timer); timer = setInterval(tick, 5500); };
      cr.addEventListener("mouseenter", function () { hover = true; });
      cr.addEventListener("mouseleave", function () { hover = false; });
      cr.addEventListener("focusin", function () { hover = true; });
      cr.addEventListener("focusout", function () { hover = false; });
      if ("IntersectionObserver" in window) new IntersectionObserver(function (l) { seen = l[0].isIntersecting; }, { threshold: 0.4 }).observe(cr);
      window.addEventListener("resize", buildDots);
      buildDots();
      restart();
    });
  })();

  /* ---------- call-to-action banner: spotlight, parallax chips, magnetic buttons ---------- */
  (function () {
    var fineCta = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
    var calmCta = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-cta]").forEach(function (panel) {
      if (!fineCta || calmCta) return;
      var btns = Array.prototype.slice.call(panel.querySelectorAll(".hero-buttons a"));
      var raf = 0, ev = null;
      var paint = function () {
        raf = 0;
        var r = panel.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        panel.style.setProperty("--cx", (x * 100).toFixed(1) + "%");
        panel.style.setProperty("--cy", (y * 100).toFixed(1) + "%");
        panel.style.setProperty("--px", (x - 0.5).toFixed(3));
        panel.style.setProperty("--py", (y - 0.5).toFixed(3));
        btns.forEach(function (b) {
          var br = b.getBoundingClientRect(), dx = ev.clientX - (br.left + br.width / 2), dy = ev.clientY - (br.top + br.height / 2), d = Math.hypot(dx, dy);
          var pull = d < 160 ? (1 - d / 160) : 0;
          b.style.setProperty("--mx", (dx * pull * 0.25).toFixed(1) + "px");
          b.style.setProperty("--my", (dy * pull * 0.35).toFixed(1) + "px");
        });
      };
      panel.addEventListener("pointermove", function (e) { ev = e; panel.classList.add("is-live"); if (!raf) raf = requestAnimationFrame(paint); });
      panel.addEventListener("pointerleave", function () {
        panel.classList.remove("is-live");
        panel.style.setProperty("--px", 0); panel.style.setProperty("--py", 0);
        btns.forEach(function (b) { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
      });
    });
  })();

  /* ---------- header shadow once the page scrolls ---------- */
  var ticking = false;
  var onScroll = function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { doc.classList.toggle("mm-scrolled", window.scrollY > 8); ticking = false; });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- scroll animations ---------- */
  window.__mo = true;
  if (!doc.classList.contains("mo")) return;
  if (!("IntersectionObserver" in window)) { doc.classList.remove("mo"); return; }
  var dur = { fade: 800, stagger: 800, scale: 1000, zoom: 1200, rise: 1200, hero: 800 };
  var kindOf = new Map();
  Object.keys(MOTION).forEach(function (kind) {
    MOTION[kind].forEach(function (sel) {
      try { document.querySelectorAll(sel).forEach(function (el) { if (!kindOf.has(el)) kindOf.set(el, kind); }); } catch (e) {}
    });
  });
  var finish = function (el, wait) { setTimeout(function () { el.classList.add("mo-done"); el.style.removeProperty("--mo-d"); }, wait); };
  var batch = [], flushing = false;
  var flush = function () {
    flushing = false;
    // Items that enter together are staggered 0.12s apart, in page order.
    batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 2 ? 1 : -1; });
    var n = 0;
    batch.forEach(function (el) {
      var kind = kindOf.get(el);
      var delay = kind === "stagger" || kind === "hero" ? Math.min(n++ * 120, 600) : 0;
      if (delay) el.style.setProperty("--mo-d", delay / 1000 + "s");
      el.classList.add("mo-in");
      finish(el, delay + dur[kind] + 80);
    });
    batch = [];
  };
  // A moved SVG child (the footer wordmark) is watched through its <svg>, which does not move.
  var watch = new Map();
  kindOf.forEach(function (kind, el) {
    var t = el.ownerSVGElement || el;
    if (!watch.has(t)) watch.set(t, []);
    watch.get(t).push(el);
  });
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (!e.isIntersecting || !pending.has(e.target)) return;
      io.unobserve(e.target); pending.delete(e.target);
      batch.push.apply(batch, watch.get(e.target) || []);
    });
    if (batch.length && !flushing) { flushing = true; requestAnimationFrame(flush); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
  watch.forEach(function (els, t) { io.observe(t); });
  // A fast scroll or a jump can carry an element from below the screen to above it between two frames,
  // and the observer then never sees it on screen: anything the reader has already passed is shown too.
  var pending = new Set(watch.keys()), swTick = false;
  var sweep = function () {
    swTick = false;
    var lim = window.innerHeight * 0.92, got = false;
    pending.forEach(function (t) {
      if (t.getBoundingClientRect().top < lim) {
        pending.delete(t); io.unobserve(t);
        batch.push.apply(batch, watch.get(t) || []); got = true;
      }
    });
    if (got && !flushing) { flushing = true; requestAnimationFrame(flush); }
    if (!pending.size) window.removeEventListener("scroll", onScroll);
  };
  var onScroll = function () { if (!swTick) { swTick = true; requestAnimationFrame(sweep); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", onScroll);
  // Anything still hidden after a jump (anchor link, print, restored scroll) is shown at once.
  window.addEventListener("beforeprint", function () { doc.classList.remove("mo"); });
})();
