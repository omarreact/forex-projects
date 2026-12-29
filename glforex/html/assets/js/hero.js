/* ==========================================================================
   Banner of the home page: a film of a moving market, with a drawing on top
   that lines up with it. The drawing lights up candles under the mouse, sends
   a light along the price line and shows which trading sessions are open.
   Loaded by html/pages/home.html only. Uses the helpers of site.js.
   Visitors who asked for less movement keep the photo behind it.
   ========================================================================== */
{
  const banner = one("[data-market]"), stage = one("[data-stage]", banner);
  const video = one("video", stage), canvas = one("canvas", stage), pen = canvas.getContext("2d");
  const hero = banner.closest("section");

  /* ---------- What the film shows. The film was made from these numbers, so keep them together ---------- */
  const LOOP = 24; // seconds
  const PRICES = [-0.323, -0.4541, -0.6159, -0.743, -0.769, -0.6638, -0.6331, -0.7129, -0.6492, -0.581, -0.6568, -0.587, -0.4719, -0.5907, -0.6253, -0.4016, -0.2069, -0.0903, 0.0167, 0.0441, 0.0057, -0.0304, 0.0232, 0.1725, 0.2116, 0.1124, 0.0895, 0.1298, 0.1149, 0.1148, 0.1832, 0.2438, 0.214, 0.1173, 0.0549, 0.0075, -0.1381, -0.3408, -0.41, -0.2761, -0.1361, -0.0973, 0.0655, 0.365, 0.4988, 0.4386, 0.2626, 0.019, 0.024, 0.2431, 0.2494, 0.2392, 0.4916, 0.6644, 0.7173, 0.8844, 0.996, 1, 0.9619, 0.7224, 0.4123, 0.2397, 0.0421, -0.1888];
  const FILMS = {
    wide: { files: ["/assets/video/hero.webm", "/assets/video/hero.mp4"], width: 1600, height: 900, step: 30, base: 540, swing: 198, ring: [1280, 378], radii: [300, 252, 204, 156], at: [0.7, 0.5] },
    phone: { files: ["/assets/video/hero-phone.webm", "/assets/video/hero-phone.mp4"], width: 540, height: 960, step: 20, base: 480, swing: 124.8, ring: [334.8, 768], radii: [230, 192, 154, 116], at: [0.5, 1] },
  };
  const SESSIONS = [["Sydney", "Australia/Sydney", 7, 16], ["Tokyo", "Asia/Tokyo", 9, 18], ["London", "Europe/London", 8, 17], ["New York", "America/New_York", 8, 17]];
  const BLUE = "40,107,255", AMBER = "255,181,71", CYAN = "55,217,255", FULL = Math.PI * 2;

  /* ---------- Film and size ---------- */
  let film, small, width, height, sharp, scale, left, top, dust;

  const chooseFilm = () => {
    small = hero.clientWidth <= 900;
    const next = small ? FILMS.phone : FILMS.wide;
    if (next === film) return;
    film = next;
    set(banner, "playing", false);
    if (navigator.connection?.saveData) return;
    video.replaceChildren(...film.files.map((src) => Object.assign(document.createElement("source"), { src, type: `video/${src.split(".").pop()}` })));
    video.muted = true;
    video.load();
  };
  const resize = () => {
    const box = stage.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    sharp = Math.min(devicePixelRatio, small ? 1.25 : 1.5);
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    // The same sums as object-fit: cover, so the drawing sits exactly on the film
    scale = Math.max(width / film.width, height / film.height);
    left = (width - film.width * scale) * film.at[0];
    top = (height - film.height * scale) * film.at[1];
    dust = Array.from({ length: small ? 14 : 38 }, (_, i) => ({ x: Math.random() * width, y: Math.random() * height, depth: [0.35, 0.65, 1][i % 3], size: 0.6 + Math.random() * 1.6, speed: 4 + Math.random() * 10, phase: Math.random() * FULL }));
  };
  const toX = (x) => left + x * scale, toY = (y) => top + y * scale;

  /* ---------- Mouse: nx and ny go from -1 to 1 across the banner ---------- */
  const pointer = { x: 0, y: 0, nx: 0, ny: 0, on: false }, lean = { nx: 0, ny: 0 };
  const point = (event) => {
    const box = stage.getBoundingClientRect(), frame = hero.getBoundingClientRect();
    Object.assign(pointer, { on: true, x: event.clientX - box.left, y: event.clientY - box.top, nx: ((event.clientX - frame.left) / frame.width) * 2 - 1, ny: ((event.clientY - frame.top) / frame.height) * 2 - 1 });
  };

  /* ---------- Drawing helpers ---------- */
  const glow = (x, y, r, rgb, strength) => {
    if (strength <= 0.003 || r <= 0) return;
    const light = pen.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, `rgba(${rgb},${strength})`);
    light.addColorStop(1, `rgba(${rgb},0)`);
    pen.fillStyle = light;
    pen.beginPath();
    pen.arc(x, y, r, 0, FULL);
    pen.fill();
  };
  const box = (x, y, w, h, r) => { pen.beginPath(); pen.roundRect(x, y, w, h, r); };
  const price = (i) => film.base - film.swing * PRICES[((i % 64) + 64) % 64];
  /** Height of the price line at x. */
  const heightAt = (line, x) => {
    const i = line.findIndex((p, n) => n && p[0] >= x);
    if (i < 1) return null;
    const [[x1, y1], [x2, y2]] = [line[i - 1], line[i]];
    return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1 || 1);
  };

  /* ---------- Candles near the mouse, with a crosshair ---------- */
  const drawPointer = (line, first, offset, count) => {
    const { step } = film, half = Math.max(3, step * 0.3) * scale, reach = small ? 50 : 110;
    for (let k = -1; k <= count; k++) {
      const x = k * step - offset, screenX = toX(x), distance = Math.abs(screenX - pointer.x);
      if (distance > reach) continue;
      const open = price(k + first - 1), grown = clamp((film.width - x) / (film.width * 0.16));
      const close = open + (price(k + first) - open) * (0.35 + 0.65 * grown);
      const from = toY(Math.min(open, close) - 18), to = toY(Math.max(open, close) + 14), rgb = close <= open ? CYAN : AMBER;
      const light = pen.createLinearGradient(0, from, 0, to);
      light.addColorStop(0, `rgba(${rgb},0)`);
      light.addColorStop(0.5, `rgba(${rgb},${0.35 * (1 - distance / reach)})`);
      light.addColorStop(1, `rgba(${rgb},0)`);
      pen.fillStyle = light;
      pen.fillRect(screenX - half - 3, from, half * 2 + 6, to - from);
      if (distance >= step * scale * 0.5) continue;
      pen.strokeStyle = "rgba(255,255,255,.85)";
      pen.lineWidth = 1.5;
      box(screenX - half - 2, toY(Math.min(open, close)) - 2, half * 2 + 4, Math.max(5, Math.abs(close - open) * scale) + 4, 2);
      pen.stroke();
    }
    pen.strokeStyle = "rgba(255,255,255,.16)";
    pen.lineWidth = 1;
    pen.setLineDash([4, 6]);
    pen.beginPath();
    pen.moveTo(pointer.x, 0);
    pen.lineTo(pointer.x, height);
    pen.moveTo(0, pointer.y);
    pen.lineTo(width, pointer.y);
    pen.stroke();
    pen.setLineDash([]);
    const y = heightAt(line, pointer.x);
    if (y !== null) glow(pointer.x, y, 20, AMBER, 0.55);
  };

  /* ---------- A light runs along the price line every few seconds ---------- */
  let light = null, lastLight = 0;
  const drawLight = (line, seconds, now) => {
    if (light === null && now - lastLight > 3800) { light = 0; lastLight = now; }
    if (light === null) return;
    light += seconds / 2.2;
    for (let tail = 0; tail < 14; tail++) {
      const x = light * width - tail * 9, y = heightAt(line, x);
      if (y !== null) glow(x, y, 16 - tail * 0.8, tail ? AMBER : "255,240,210", 0.75 * (1 - tail / 14));
    }
    if (light >= 1.1) light = null;
  };

  /* ---------- One ring per trading session: open ones breathe, the one under the mouse lights up ---------- */
  const strength = [0, 0, 0, 0];
  let open = [], checked = -Infinity;
  const checkSessions = () => SESSIONS.map(([, timeZone, from, to]) => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(new Date());
    const hour = +parts.find((p) => p.type === "hour").value, day = parts.find((p) => p.type === "weekday").value;
    return day !== "Sat" && day !== "Sun" && hour >= from && hour < to;
  });
  const drawRings = (seconds, now) => {
    if (now - checked > 30000) { open = checkSessions(); checked = now; }
    const x = toX(film.ring[0]), y = toY(film.ring[1]);
    pen.font = `${small ? 10 : 11}px Inter, system-ui, sans-serif`;
    pen.textBaseline = "middle";
    film.radii.forEach((radius, i) => {
      const r = radius * scale;
      const near = pointer.on ? Math.max(0, 1 - Math.abs(Math.hypot(pointer.x - x, pointer.y - y) - r) / 26) : 0;
      const wanted = Math.max(near, open[i] ? 0.35 + 0.15 * Math.sin(now / 900 + i) : 0);
      const a = strength[i] += (wanted - strength[i]) * Math.min(1, seconds * 5);
      if (a < 0.02) return;
      const rgb = [BLUE, CYAN, AMBER, CYAN][i];
      [[7, 0.1], [2, 0.55]].forEach(([line, part]) => {
        pen.lineWidth = line;
        pen.strokeStyle = `rgba(${rgb},${part * a})`;
        pen.beginPath();
        pen.arc(x, y, r, 0, FULL);
        pen.stroke();
      });
      const angle = i * 0.09 - 2.45, dotX = x + r * Math.cos(angle), dotY = y + r * Math.sin(angle);
      const label = SESSIONS[i][0] + (open[i] ? " · open" : ""), wide = pen.measureText(label).width + 14;
      pen.globalAlpha = Math.min(1, a * 1.6);
      glow(dotX, dotY, 10, rgb, 0.9);
      pen.fillStyle = "rgba(8,13,36,.8)";
      box(dotX - wide - 8, dotY - 10, wide, 20, 10);
      pen.fill();
      pen.fillStyle = "#fff";
      pen.fillText(label, dotX - wide - 1, dotY + 0.5);
      pen.globalAlpha = 1;
    });
  };

  /* ---------- Dust that floats up ---------- */
  const drawDust = (seconds, now) => dust.forEach((speck) => {
    speck.y -= speck.speed * speck.depth * seconds;
    if (speck.y < -10) { speck.y = height + 10; speck.x = Math.random() * width; }
    const x = speck.x - lean.nx * 18 * speck.depth, y = speck.y - lean.ny * 12 * speck.depth;
    const a = (0.18 + 0.22 * (0.5 + 0.5 * Math.sin(now / 900 + speck.phase))) * speck.depth;
    glow(x, y, speck.size * 4 * speck.depth + 1, CYAN, a * 0.5);
    pen.fillStyle = `rgba(${CYAN},${Math.min(1, a * 1.6)})`;
    pen.beginPath();
    pen.arc(x, y, speck.size * speck.depth, 0, FULL);
    pen.fill();
  });

  /* ---------- The loop. It rests while the banner is off screen or the tab is hidden ---------- */
  let frame = 0, last = 0, visible = false;
  const draw = (now) => {
    frame = requestAnimationFrame(draw);
    if (small && now - last < 32) return; // 30 pictures a second are plenty on a phone
    const seconds = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;

    lean.nx += (pointer.nx - lean.nx) * Math.min(1, seconds * 4);
    lean.ny += (pointer.ny - lean.ny) * Math.min(1, seconds * 4);
    stage.style.transform = `translate3d(${-lean.nx * 14}px,${-lean.ny * 10}px,0) rotateY(${lean.nx * 3}deg) rotateX(${-lean.ny * 2.4}deg)`;

    const playing = banner.classList.contains("is-playing") && !video.paused;
    const moved = ((playing ? video.currentTime : now / 1000) % LOOP) / LOOP * 64 * film.step;
    const first = Math.floor(moved / film.step), offset = moved % film.step, count = Math.ceil(film.width / film.step) + 2;
    // The price line is the average of six candles
    const line = Array.from({ length: count + 2 }, (_, i) => [toX((i - 1) * film.step - offset), toY([0, 1, 2, 3, 4, 5].reduce((sum, j) => sum + price(i - 1 + first - j), 0) / 6 - 4)]);

    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.clearRect(0, 0, width, height);
    if (pointer.on) drawPointer(line, first, offset, count);
    drawLight(line, seconds, now);
    drawRings(seconds, now);
    drawDust(seconds, now);
  };
  const update = () => {
    const run = visible && !document.hidden;
    cancelAnimationFrame(frame);
    if (!run) return video.pause();
    last = 0;
    frame = requestAnimationFrame(draw);
    if (video.childElementCount) video.play().catch(() => {});
  };

  if (!calm) {
    chooseFilm();
    resize();
    video.addEventListener("playing", () => set(banner, "playing", true));
    video.addEventListener("play", () => { if (!visible) video.pause(); });
    hero.addEventListener("pointermove", point, { passive: true });
    hero.addEventListener("pointerdown", point, { passive: true });
    hero.addEventListener("pointerleave", () => Object.assign(pointer, { on: false, nx: 0, ny: 0 }));
    document.addEventListener("visibilitychange", update);
    watch(hero, (on) => { visible = on; update(); });
    let timer;
    addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { chooseFilm(); resize(); if (visible) update(); }, 150);
    });
  }
}
