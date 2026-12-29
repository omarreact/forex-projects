/*
 * Interactive layer for the home banner background videos
 * (Grey Label Broker globe, Grey Label Forex market).
 *
 * The video carries the heavy, continuous animation. This script adds what a
 * video cannot do: parallax and perspective that follow the pointer, and a
 * transparent canvas whose effects react to the cursor. The canvas reads the
 * same geometry the video was rendered from (written by render-hero-video.py, inlined into
 * the page), and the video's own clock, so the two stay lined up.
 *
 * Plain JavaScript, no libraries. It does nothing for people who prefer
 * reduced motion (they keep the still poster) and pauses whenever the banner
 * is off screen or the tab is hidden.
 */
(function () {
  "use strict";
  var root = document.querySelector(".bf-hero-video");
  var dataEl = document.getElementById("bf-motion-data");
  if (!root || !dataEl || !window.requestAnimationFrame) return;

  var M;
  try { M = JSON.parse(dataEl.textContent); } catch (err) { return; /* bad data: leave the poster */ }
  var mq = function (q) { return window.matchMedia ? window.matchMedia(q).matches : false; };
  if (mq("(prefers-reduced-motion: reduce)")) return; // poster only
  var saveData = navigator.connection && navigator.connection.saveData;

  var hero = root.closest("section") || root.parentElement;
  var stage = root.querySelector(".bf-hv-stage");
  var video = root.querySelector("video");
  var canvas = root.querySelector("canvas");
  var ctx = canvas && canvas.getContext("2d");
  if (!stage || !video || !ctx) return;

  var TAU = Math.PI * 2;
  var touch = mq("(hover: none)");
  var variant, V, posX, posY, small;

  function pickVariant() {
    small = hero.clientWidth <= 900;
    variant = small ? "mobile" : "desktop";
    V = M.variants[variant];
    posX = small ? 0.5 : 0.7;
    posY = small ? 1 : 0.5;
    video.style.objectPosition = posX * 100 + "% " + posY * 100 + "%";
  }
  pickVariant();

  /* ---------------------------------------------------------- video */
  var sources = {};
  try { sources = JSON.parse(root.getAttribute("data-sources") || "{}"); } catch (err) { sources = {}; }
  var videoReady = false;
  function loadVideo() {
    var list = sources[small ? "mobile" : "desktop"];
    if (saveData || !list) return;
    video.innerHTML = "";
    list.forEach(function (src) {
      var s = document.createElement("source");
      s.src = src;
      s.type = /\.webm$/.test(src) ? "video/webm" : "video/mp4";
      video.appendChild(s);
    });
    video.muted = true;
    video.load();
  }
  video.addEventListener("playing", function () { videoReady = true; root.classList.add("is-playing"); });
  // autoplay can start after the banner has scrolled away; keep it paused then
  video.addEventListener("play", function () { if (!running) video.pause(); });
  loadVideo();

  /* ---------------------------------------------------------- sizing */
  var cw = 0, ch = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
  function resize() {
    var r = stage.getBoundingClientRect();
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    // Same maths as object-fit: cover with the object-position above
    scale = Math.max(cw / V.w, ch / V.h);
    ox = (cw - V.w * scale) * posX;
    oy = (ch - V.h * scale) * posY;
  }
  function toScreen(x, y) { return [ox + x * scale, oy + y * scale]; }

  /* ---------------------------------------------------------- pointer */
  var ptr = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
  var eased = { nx: 0, ny: 0 };
  function onMove(e) {
    var r = stage.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    var hr = hero.getBoundingClientRect();
    ptr.nx = ((e.clientX - hr.left) / hr.width) * 2 - 1;
    ptr.ny = ((e.clientY - hr.top) / hr.height) * 2 - 1;
    ptr.active = true;
  }
  hero.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("pointerdown", onMove, { passive: true });
  hero.addEventListener("pointerleave", function () { ptr.active = false; ptr.nx = 0; ptr.ny = 0; });

  /* ---------------------------------------------------------- clock */
  var startWall = performance.now();
  function clock() {
    var film = window.__bfMotionFilm;
    if (film && typeof film.t === "number") return film.t;
    if (videoReady && video.readyState >= 2 && !video.paused) return video.currentTime % M.loop;
    return ((performance.now() - startWall) / 1000) % M.loop;
  }

  /* ---------------------------------------------------------- particles (both scenes) */
  var particles = [];
  function seedParticles() {
    particles = [];
    var count = small ? 14 : 38;
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * cw, y: Math.random() * ch,
        depth: [0.35, 0.65, 1][i % 3],
        r: 0.6 + Math.random() * 1.6,
        vy: -(4 + Math.random() * 10),
        ph: Math.random() * TAU
      });
    }
  }
  function drawParticles(dt, now, rgb) {
    for (var i = 0; i < particles.length; i++) {
      var q = particles[i];
      q.y += q.vy * q.depth * dt;
      if (q.y < -10) { q.y = ch + 10; q.x = Math.random() * cw; }
      var px = q.x - eased.nx * 18 * q.depth, py = q.y - eased.ny * 12 * q.depth;
      var a = (0.18 + 0.22 * (0.5 + 0.5 * Math.sin(now / 900 + q.ph))) * q.depth;
      dot(px, py, q.r * 4 * q.depth + 1, rgb, a * 0.5);
      ctx.fillStyle = "rgba(" + rgb + "," + Math.min(1, a * 1.6) + ")";
      ctx.beginPath(); ctx.arc(px, py, q.r * q.depth, 0, TAU); ctx.fill();
    }
  }
  function dot(x, y, r, rgb, a) {
    if (a <= 0.003 || r <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }

  /* ================================================================ Grey Label Broker */
  var glb = (function () {
    if (M.kind !== "glb") return null;
    var TEAL = "0,213,192", CYAN = "54,207,255";
    var rad = Math.PI / 180;
    var hubs = M.hubs.map(function (h) { return { name: h[0], lat: h[1] * rad, lon: h[2] * rad, act: 0, sx: 0, sy: 0, z: 0 }; });
    var pulses = [];
    var autoIdx = 0, autoNext = 0;

    function project(lat, lon, rot, tilt) {
      var lo = lon + rot;
      var x = Math.cos(lat) * Math.sin(lo), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lo);
      var ct = Math.cos(tilt), st = Math.sin(tilt);
      return [x, y * ct - z * st, y * st + z * ct];
    }
    function vec(lat, lon) { return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]; }
    function arcPoints(a, b, rot, tilt, cx, cy, R) {
      var va = vec(a.lat, a.lon), vb = vec(b.lat, b.lon);
      var d = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
      var om = Math.acos(d), so = Math.sin(om) || 1, pts = [];
      for (var i = 0; i <= 32; i++) {
        var u = i / 32, k1 = Math.sin((1 - u) * om) / so, k2 = Math.sin(u * om) / so;
        var v = [va[0] * k1 + vb[0] * k2, va[1] * k1 + vb[1] * k2, va[2] * k1 + vb[2] * k2];
        var h = 1 + 0.16 * om / Math.PI * 2 * Math.sin(Math.PI * u);
        var lat = Math.asin(Math.max(-1, Math.min(1, v[1]))), lon = Math.atan2(v[0], v[2]);
        var p = project(lat, lon, rot, tilt);
        var vis = p[2] > 0 || (p[0] * p[0] + p[1] * p[1]) * h * h > 1;
        var s = toScreen(cx + p[0] * h * R, cy - p[1] * h * R);
        pts.push([s[0], s[1], vis]);
      }
      return pts;
    }

    return function (t, dt, now) {
      var L = V, cx = L.cx * L.w, cy = L.cy * L.h, R = L.rPx;
      var rot = -M.startLon * rad + TAU * (t / M.loop);
      var tilt = M.tilt * rad;
      var Rs = R * scale;
      var c0 = toScreen(cx, cy);

      // Pointer near the Earth brightens the atmosphere a little
      if (ptr.active) {
        var dg = Math.hypot(ptr.x - c0[0], ptr.y - c0[1]) / Rs;
        if (dg < 1.4) dot(ptr.x, ptr.y, Rs * 0.55, CYAN, 0.06 * (1.4 - dg));
      }

      // Hub positions and activation
      var target = -1;
      if (!ptr.active && touch) {
        if (now > autoNext) { autoIdx = (autoIdx + 1) % hubs.length; autoNext = now + 3200; }
        target = autoIdx;
      }
      var reach = small ? 70 : 150;
      hubs.forEach(function (h, i) {
        var p = project(h.lat, h.lon, rot, tilt);
        var s = toScreen(cx + p[0] * R, cy - p[1] * R);
        h.sx = s[0]; h.sy = s[1]; h.z = p[2];
        var want = 0;
        if (h.z > 0.08) {
          if (ptr.active) want = Math.max(0, 1 - Math.hypot(ptr.x - h.sx, ptr.y - h.sy) / reach);
          if (i === target) want = Math.max(want, 0.9);
        }
        var prev = h.act;
        h.act += (want - h.act) * Math.min(1, dt * 6);
        if (h.act > 0.55 && prev <= 0.55) spawnPulses(i); // just switched on
      });

      // Routes from active hubs light up
      M.routes.forEach(function (r) {
        var a = hubs[r[0]], b = hubs[r[1]];
        var act = Math.max(a.act, b.act);
        if (act < 0.04) return;
        var pts = arcPoints(a, b, rot, tilt, cx, cy, R);
        ctx.lineCap = "round";
        [[6, 0.10], [2, 0.65]].forEach(function (s) {
          ctx.lineWidth = s[0];
          ctx.strokeStyle = "rgba(" + TEAL + "," + s[1] * act + ")";
          ctx.beginPath();
          var pen = false;
          for (var i = 0; i < pts.length; i++) {
            if (pts[i][2]) { if (pen) ctx.lineTo(pts[i][0], pts[i][1]); else { ctx.moveTo(pts[i][0], pts[i][1]); pen = true; } }
            else pen = false;
          }
          ctx.stroke();
        });
      });

      // Travelling pulses
      pulses = pulses.filter(function (q) { return q.u < 1; });
      pulses.forEach(function (q) {
        q.u += dt / q.dur;
        var pts = arcPoints(hubs[q.a], hubs[q.b], rot, tilt, cx, cy, R);
        var k = Math.min(pts.length - 1, Math.floor(q.u * (pts.length - 1)));
        for (var j = 0; j < 6; j++) {
          var kk = Math.max(0, k - j);
          if (pts[kk][2]) dot(pts[kk][0], pts[kk][1], (small ? 7 : 10) - j, j ? TEAL : "255,255,255", 0.8 * (1 - j / 6));
        }
      });

      // Hubs: rings and names when active
      ctx.font = (small ? 11 : 12) + "px " + (getComputedStyle(document.body).fontFamily || "system-ui, sans-serif");
      ctx.textBaseline = "middle";
      var placed = []; // label boxes already drawn this frame, so names never overlap
      hubs.slice().sort(function (a, b) { return b.act - a.act; }).forEach(function (h) {
        if (h.z <= 0.05) return;
        var a = h.act;
        if (a > 0.02) {
          dot(h.sx, h.sy, 26 + 22 * a, TEAL, 0.35 * a);
          ctx.strokeStyle = "rgba(" + CYAN + "," + 0.8 * a + ")";
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(h.sx, h.sy, 7 + 10 * a + 3 * Math.sin(now / 260), 0, TAU); ctx.stroke();
        }
        if (a > 0.35) {
          var label = h.name.toUpperCase();
          var w = ctx.measureText(label).width + 16;
          var lx = h.sx + 14, ly = h.sy - 18;
          var clash = placed.some(function (b) { return lx < b[0] + b[2] && lx + w > b[0] && ly - 11 < b[1] + 22 && ly + 11 > b[1]; });
          if (clash) return;
          placed.push([lx, ly - 11, w]);
          ctx.globalAlpha = Math.min(1, (a - 0.35) * 2.5) * Math.min(1, h.z * 3);
          ctx.fillStyle = "rgba(7,20,38,0.82)";
          roundRect(lx, ly - 11, w, 22, 11); ctx.fill();
          ctx.strokeStyle = "rgba(" + TEAL + ",0.55)"; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.fillText(label, lx + 8, ly + 0.5);
          ctx.globalAlpha = 1;
        }
      });

      drawParticles(dt, now, CYAN);
    };

    function spawnPulses(i) {
      M.routes.forEach(function (r) {
        if (r[0] === i) pulses.push({ a: r[0], b: r[1], u: 0, dur: 1.4 + Math.random() * 0.6 });
        else if (r[1] === i) pulses.push({ a: r[1], b: r[0], u: 0, dur: 1.4 + Math.random() * 0.6 });
      });
      if (pulses.length > 24) pulses.splice(0, pulses.length - 24);
    }
  })();

  /* ================================================================ Grey Label Forex */
  var glf = (function () {
    if (M.kind !== "glf") return null;
    var BLUE = "40,107,255", AMBER = "255,181,71", CYAN = "55,217,255";
    var n = M.n, S = M.series;
    var lastPulse = 0, pulse = null, ringAct = [0, 0, 0, 0];
    // Session hours in each city's local time (Sydney 7-16, Tokyo 9-18, London 8-17, New York 8-17)
    var SESS = [["Australia/Sydney", 7, 16], ["Asia/Tokyo", 9, 18], ["Europe/London", 8, 17], ["America/New_York", 8, 17]];
    var openCache = { at: 0, v: [0, 0, 0, 0] };
    function sessionsOpen(now) {
      if (now - openCache.at < 30000) return openCache.v;
      var d = new Date();
      openCache.v = SESS.map(function (s) {
        try {
          var parts = new Intl.DateTimeFormat("en-GB", { timeZone: s[0], hour: "numeric", hour12: false, weekday: "short" }).formatToParts(d);
          var hour = +parts.filter(function (p) { return p.type === "hour"; })[0].value % 24;
          var wd = parts.filter(function (p) { return p.type === "weekday"; })[0].value;
          return wd !== "Sat" && wd !== "Sun" && hour >= s[1] && hour < s[2] ? 1 : 0;
        } catch (err) { return 0; }
      });
      openCache.at = now;
      return openCache.v;
    }

    return function (t, dt, now) {
      var L = V, step = L.step, p = t / M.loop;
      var off = p * n * step, base = L.base * L.h, amp = L.amp * L.h;
      var price = function (i) { return base - amp * S[((i % n) + n) % n]; };
      var first = Math.floor(off / step);
      var maPts = [];
      for (var k = -1; k <= Math.ceil(L.w / step) + 2; k++) {
        var idx = k + first, x = k * step - (off % step), m = 0;
        for (var j = 0; j < 6; j++) m += price(idx - j);
        var s = toScreen(x, m / 6 - 4);
        maPts.push(s);
      }

      // Candle highlights near the pointer
      if (ptr.active) {
        var halfW = Math.max(3, step * 0.3) * scale, form = L.w * 0.16;
        for (var k2 = -1; k2 <= Math.ceil(L.w / step) + 2; k2++) {
          var idx2 = k2 + first, xv = k2 * step - (off % step);
          var sx = toScreen(xv, 0)[0];
          var d = Math.abs(sx - ptr.x);
          var reach = small ? 50 : 110;
          if (d > reach) continue;
          var o = price(idx2 - 1), cf = price(idx2);
          var grow = Math.max(0, Math.min(1, (L.w - xv) / form));
          var c = o + (cf - o) * (0.35 + 0.65 * grow);
          var top = toScreen(xv, Math.min(o, c) - 18)[1], bot = toScreen(xv, Math.max(o, c) + 14)[1];
          var a = 1 - d / reach, bull = c <= o;
          var g = ctx.createLinearGradient(0, top, 0, bot);
          g.addColorStop(0, "rgba(" + (bull ? CYAN : AMBER) + "," + 0.0 + ")");
          g.addColorStop(0.5, "rgba(" + (bull ? CYAN : AMBER) + "," + 0.35 * a + ")");
          g.addColorStop(1, "rgba(" + (bull ? CYAN : AMBER) + "," + 0.0 + ")");
          ctx.fillStyle = g;
          ctx.fillRect(sx - halfW - 3, top, halfW * 2 + 6, bot - top);
          if (d < step * scale * 0.5) {
            ctx.strokeStyle = "rgba(255,255,255," + 0.85 + ")";
            ctx.lineWidth = 1.5;
            roundRect(sx - halfW - 2, toScreen(xv, Math.min(o, c))[1] - 2, halfW * 2 + 4, Math.max(5, Math.abs(c - o) * scale) + 4, 2);
            ctx.stroke();
          }
        }
        // Crosshair
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath(); ctx.moveTo(ptr.x, 0); ctx.lineTo(ptr.x, ch); ctx.moveTo(0, ptr.y); ctx.lineTo(cw, ptr.y); ctx.stroke();
        ctx.setLineDash([]);
        // Where the crosshair meets the price line
        var my = lineY(maPts, ptr.x);
        if (my != null) dot(ptr.x, my, 20, AMBER, 0.55);
      }

      // Price line light pulses, every few seconds
      if (!pulse && now - lastPulse > 3800) { pulse = { u: 0 }; lastPulse = now; }
      if (pulse) {
        pulse.u += dt / 2.2;
        var px = pulse.u * cw;
        for (var tr = 0; tr < 14; tr++) {
          var xx = px - tr * 9, yy = lineY(maPts, xx);
          if (yy != null) dot(xx, yy, 16 - tr * 0.8, tr ? AMBER : "255,240,210", 0.75 * (1 - tr / 14));
        }
        if (pulse.u >= 1.1) pulse = null;
      }

      // Session rings: open sessions breathe; the ring under the pointer lights up
      var open = sessionsOpen(now);
      var c0 = toScreen(L.ring[0] * L.w, L.ring[1] * L.h);
      ctx.font = (small ? 10 : 11) + "px Inter, system-ui, sans-serif";
      ctx.textBaseline = "middle";
      L.radii.forEach(function (r0, i) {
        var r = r0 * scale;
        var near = ptr.active ? Math.max(0, 1 - Math.abs(Math.hypot(ptr.x - c0[0], ptr.y - c0[1]) - r) / 26) : 0;
        var want = Math.max(near, open[i] ? 0.35 + 0.15 * Math.sin(now / 900 + i) : 0);
        ringAct[i] += (want - ringAct[i]) * Math.min(1, dt * 5);
        var a = ringAct[i];
        if (a < 0.02) return;
        var col = i === 2 ? AMBER : (i % 2 ? CYAN : BLUE);
        [[7, 0.10], [2, 0.55]].forEach(function (s) {
          ctx.lineWidth = s[0];
          ctx.strokeStyle = "rgba(" + col + "," + s[1] * a + ")";
          ctx.beginPath(); ctx.arc(c0[0], c0[1], r, 0, TAU); ctx.stroke();
        });
        var ang = -2.45 + i * 0.09;
        var lx = c0[0] + r * Math.cos(ang), ly = c0[1] + r * Math.sin(ang);
        ctx.globalAlpha = Math.min(1, a * 1.6);
        dot(lx, ly, 10, col, 0.9);
        var label = M.sessions[i] + (open[i] ? " · open" : "");
        var w = ctx.measureText(label).width + 14;
        ctx.fillStyle = "rgba(8,13,36,0.80)";
        roundRect(lx - w - 8, ly - 10, w, 20, 10); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.fillText(label, lx - w - 1, ly + 0.5);
        ctx.globalAlpha = 1;
      });

      drawParticles(dt, now, CYAN);
    };

    function lineY(pts, x) {
      for (var i = 1; i < pts.length; i++) {
        if (pts[i][0] >= x) {
          var a = pts[i - 1], b = pts[i], u = (x - a[0]) / ((b[0] - a[0]) || 1);
          return a[1] + (b[1] - a[1]) * u;
        }
      }
      return null;
    }
  })();

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  var scene = glb || glf;
  if (!scene) return;

  /* ---------------------------------------------------------- loop */
  var running = false, raf = 0, last = 0, visible = false;
  var frameGap = small ? 1000 / 30 : 0; // mobile: 30 fps is plenty
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (frameGap && now - last < frameGap - 1) return;
    var film = window.__bfMotionFilm;
    var dt = film && film.dt ? film.dt : Math.min(0.1, (now - (last || now)) / 1000);
    if (film && typeof film.now === "number") now = film.now;
    last = performance.now();
    if (film && film.ptr) { ptr.x = film.ptr[0]; ptr.y = film.ptr[1]; ptr.nx = film.ptr[2]; ptr.ny = film.ptr[3]; ptr.active = true; }

    // Parallax and perspective
    var k = Math.min(1, dt * 4);
    eased.nx += (ptr.nx - eased.nx) * k;
    eased.ny += (ptr.ny - eased.ny) * k;
    var tiltY = M.kind === "glf" ? 3 : 2.2, tiltX = M.kind === "glf" ? 2.4 : 1.6;
    stage.style.transform = "translate3d(" + (-eased.nx * 14).toFixed(2) + "px," + (-eased.ny * 10).toFixed(2) + "px,0) " +
      "rotateY(" + (eased.nx * tiltY).toFixed(3) + "deg) rotateX(" + (-eased.ny * tiltX).toFixed(3) + "deg)";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    scene(clock(), dt, now);
  }
  function start() {
    if (running) return;
    running = true; last = 0;
    if (video.paused && video.querySelector("source")) { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); }
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    if (!video.paused) video.pause();
  }
  function update() { if (visible && !document.hidden) start(); else stop(); }

  resize();
  seedParticles();
  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var was = variant;
      pickVariant(); resize(); seedParticles();
      if (variant !== was) { videoReady = false; root.classList.remove("is-playing"); loadVideo(); if (visible) update(); }
    }, 150);
  });
  document.addEventListener("visibilitychange", update);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; update(); }, { threshold: 0.01 }).observe(hero);
  } else { visible = true; update(); }
})();
