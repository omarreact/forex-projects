/**
 * Original SVG illustrations for the four brands, drawn from a palette.
 * Every mock-up carries an "Illustrative" tag and holds no names, prices or market data.
 */

function svg(w, h, p, body, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}" font-family="${p.font}">` +
    `<title>${title}</title>${body}</svg>`;
}

function tag(p, x, y) {
  return `<g transform="translate(${x} ${y})"><rect width="92" height="22" rx="11" fill="${p.chip}" stroke="${p.line}"/><text x="46" y="15" text-anchor="middle" font-size="11" fill="${p.muted}">Illustrative</text></g>`;
}

function frame(p, w, h) {
  return `<rect width="${w}" height="${h}" rx="${p.r * 2}" fill="${p.bg}"/>` + (p.grid ? grid(p, w, h) : "");
}

function grid(p, w, h) {
  let dots = "";
  for (let x = 24; x < w; x += 32) for (let y = 24; y < h; y += 32) dots += `<circle cx="${x}" cy="${y}" r="1.2" fill="${p.grid}"/>`;
  return dots;
}

function box(p, x, y, w, h, label, sub, accent) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${p.r}" fill="${p.panel}" stroke="${accent || p.line}" stroke-width="${accent ? 2 : 1}"/>` +
    `<text x="${x + w / 2}" y="${y + h / 2 + (sub ? -2 : 5)}" text-anchor="middle" font-size="15" font-weight="600" fill="${p.text}">${label}</text>` +
    (sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 16}" text-anchor="middle" font-size="11" fill="${p.muted}">${sub}</text>` : "") + `</g>`;
}

function link(p, x1, y1, x2, y2, packet) {
  const mx = (x1 + x2) / 2;
  const d = `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  return `<path d="${d}" fill="none" stroke="${p.a1}" stroke-width="2"/>` + (packet ? `<circle r="4" fill="${p.a2}"><animateMotion dur="3.2s" repeatCount="indefinite" path="${d}"/></circle>` : "");
}

/* A trading terminal: sidebar, a generic trend line, order panel and status rows. No figures. */
function terminal(p) {
  const w = 800, h = 600;
  let rows = "";
  for (let i = 0; i < 4; i++) rows += `<rect x="560" y="${250 + i * 46}" width="196" height="34" rx="${p.r / 2}" fill="${p.panel2}"/><rect x="574" y="${263 + i * 46}" width="${60 + i * 14}" height="8" rx="4" fill="${p.muted}" opacity=".55"/><circle cx="738" cy="${267 + i * 46}" r="5" fill="${i % 2 ? p.a1 : p.a2}"/>`;
  const line = "M80 420 C140 400 170 330 230 340 S330 420 380 360 S470 250 520 230";
  return svg(w, h, p,
    frame(p, w, h) +
    `<rect x="40" y="40" width="720" height="520" rx="${p.r * 1.5}" fill="${p.panel}" stroke="${p.line}"/>` +
    `<rect x="40" y="40" width="720" height="52" rx="${p.r * 1.5}" fill="${p.panel2}"/><circle cx="72" cy="66" r="6" fill="${p.a1}"/><rect x="92" y="60" width="120" height="12" rx="6" fill="${p.muted}" opacity=".5"/>` +
    `<rect x="64" y="116" width="464" height="330" rx="${p.r}" fill="${p.panel2}"/>` +
    `<path d="${line} L520 446 L80 446 Z" fill="${p.a1}" opacity=".12"/><path d="${line}" fill="none" stroke="${p.a1}" stroke-width="3"/>` +
    [160, 230, 300, 370].map((y) => `<line x1="80" x2="512" y1="${y}" y2="${y}" stroke="${p.line}" stroke-dasharray="4 6"/>`).join("") +
    `<rect x="560" y="116" width="196" height="116" rx="${p.r}" fill="${p.panel2}"/><rect x="576" y="134" width="80" height="10" rx="5" fill="${p.muted}" opacity=".55"/>` +
    `<rect x="576" y="186" width="78" height="32" rx="${p.r / 2}" fill="${p.a1}"/><rect x="664" y="186" width="78" height="32" rx="${p.r / 2}" fill="${p.a3}"/>` +
    `<text x="615" y="207" text-anchor="middle" font-size="12" font-weight="600" fill="${p.onA1}">Buy</text><text x="703" y="207" text-anchor="middle" font-size="12" font-weight="600" fill="${p.onA3}">Sell</text>` +
    rows +
    `<rect x="64" y="470" width="464" height="66" rx="${p.r}" fill="${p.panel2}"/>` +
    [0, 1, 2].map((i) => `<rect x="${84 + i * 150}" y="492" width="110" height="10" rx="5" fill="${p.muted}" opacity=".45"/><rect x="${84 + i * 150}" y="510" width="70" height="8" rx="4" fill="${p.muted}" opacity=".3"/>`).join("") +
    tag(p, 668, 506), "Illustrative trading terminal");
}

/* Liquidity flow: platform to bridge to several liquidity providers. */
function flow(p) {
  const w = 800, h = 600;
  return svg(w, h, p,
    frame(p, w, h) +
    box(p, 60, 250, 170, 100, "Trading platform", "MT4 / MT5") +
    box(p, 315, 250, 170, 100, "Bridge", "Routing rules", p.a1) +
    box(p, 570, 110, 170, 80, "Provider A", "Liquidity") +
    box(p, 570, 260, 170, 80, "Provider B", "Liquidity") +
    box(p, 570, 410, 170, 80, "Provider C", "Liquidity") +
    link(p, 230, 300, 315, 300, p.motion) + link(p, 485, 300, 570, 150, p.motion) + link(p, 485, 300, 570, 300, p.motion) + link(p, 485, 300, 570, 450, p.motion) +
    tag(p, 60, 520), "Illustrative liquidity flow from platform through bridge to providers");
}

/* CRM / back office table with status pills, no names. */
function crm(p) {
  const w = 800, h = 600;
  let rows = "";
  const st = [p.a1, p.a2, p.a3, p.a1, p.a2, p.a1];
  for (let i = 0; i < 6; i++) {
    const y = 176 + i * 58;
    rows += `<line x1="64" x2="736" y1="${y - 12}" y2="${y - 12}" stroke="${p.line}"/><circle cx="92" cy="${y + 12}" r="14" fill="${p.panel2}" stroke="${p.line}"/>` +
      `<rect x="120" y="${y + 2}" width="${110 + (i % 3) * 30}" height="10" rx="5" fill="${p.muted}" opacity=".55"/><rect x="120" y="${y + 18}" width="80" height="8" rx="4" fill="${p.muted}" opacity=".3"/>` +
      `<rect x="390" y="${y + 4}" width="90" height="10" rx="5" fill="${p.muted}" opacity=".4"/>` +
      `<rect x="560" y="${y}" width="86" height="24" rx="12" fill="${st[i]}" opacity=".18"/><circle cx="576" cy="${y + 12}" r="4" fill="${st[i]}"/><rect x="586" y="${y + 8}" width="48" height="8" rx="4" fill="${st[i]}" opacity=".8"/>`;
  }
  return svg(w, h, p,
    frame(p, w, h) +
    `<rect x="40" y="56" width="720" height="500" rx="${p.r * 1.5}" fill="${p.panel}" stroke="${p.line}"/>` +
    `<text x="64" y="100" font-size="20" font-weight="600" fill="${p.text}">Client accounts</text>` +
    `<rect x="560" y="80" width="176" height="34" rx="${p.r / 2}" fill="${p.a1}"/><text x="648" y="102" text-anchor="middle" font-size="13" font-weight="600" fill="${p.onA1}">Approve KYC</text>` +
    `<text x="64" y="146" font-size="12" fill="${p.muted}">Client</text><text x="390" y="146" font-size="12" fill="${p.muted}">Account type</text><text x="560" y="146" font-size="12" fill="${p.muted}">Status</text>` +
    rows + tag(p, 644, 520), "Illustrative CRM client list with KYC status");
}

/* Payments: deposit methods into a payment gateway and wallet. */
function payments(p) {
  const w = 800, h = 600;
  const m = ["Cards", "Bank transfer", "E-wallets"];
  return svg(w, h, p,
    frame(p, w, h) +
    m.map((t, i) => box(p, 60, 120 + i * 130, 190, 80, t)).join("") +
    box(p, 330, 250, 170, 100, "Payment gateway", "Routing", p.a1) +
    box(p, 580, 250, 170, 100, "Client wallet", "Trading account") +
    m.map((_, i) => link(p, 250, 160 + i * 130, 330, 300, p.motion)).join("") +
    link(p, 500, 300, 580, 300, p.motion) + tag(p, 640, 520), "Illustrative payment flow from deposit methods to client wallet");
}

/* Risk: exposure bars and a gauge. */
function risk(p) {
  const w = 800, h = 600;
  const bars = [0.55, 0.8, 0.35, 0.65, 0.45];
  return svg(w, h, p,
    frame(p, w, h) +
    `<rect x="40" y="56" width="720" height="500" rx="${p.r * 1.5}" fill="${p.panel}" stroke="${p.line}"/>` +
    `<text x="72" y="104" font-size="20" font-weight="600" fill="${p.text}">Exposure by instrument group</text>` +
    bars.map((v, i) => `<rect x="72" y="${140 + i * 62}" width="380" height="16" rx="8" fill="${p.panel2}"/><rect x="72" y="${140 + i * 62}" width="${380 * v}" height="16" rx="8" fill="${v > 0.7 ? p.a3 : p.a1}"/><rect x="72" y="${166 + i * 62}" width="90" height="8" rx="4" fill="${p.muted}" opacity=".4"/>`).join("") +
    `<g transform="translate(610 260)"><path d="M-110 0 A110 110 0 0 1 110 0" fill="none" stroke="${p.panel2}" stroke-width="22"/><path d="M-110 0 A110 110 0 0 1 55 -95" fill="none" stroke="${p.a1}" stroke-width="22"/>` +
    `<line x1="0" y1="0" x2="48" y2="-82" stroke="${p.text}" stroke-width="4" stroke-linecap="round"/><circle r="10" fill="${p.text}"/><text y="44" text-anchor="middle" font-size="13" fill="${p.muted}">Margin level</text></g>` +
    tag(p, 644, 520), "Illustrative risk dashboard with exposure bars and margin gauge");
}

/* Servers: a rack with status lights and a region strip. */
function servers(p) {
  const w = 800, h = 600;
  let rack = "";
  for (let i = 0; i < 5; i++) rack += `<rect x="90" y="${110 + i * 76}" width="300" height="60" rx="${p.r / 1.5}" fill="${p.panel}" stroke="${p.line}"/>` +
    [0, 1, 2].map((k) => `<rect x="${110 + k * 26}" y="${132 + i * 76}" width="16" height="16" rx="3" fill="${p.panel2}"/>`).join("") +
    `<rect x="210" y="${134 + i * 76}" width="110" height="10" rx="5" fill="${p.muted}" opacity=".4"/><circle cx="360" cy="${140 + i * 76}" r="7" fill="${i === 3 ? p.a2 : p.a1}"/>`;
  const regions = ["Region 1", "Region 2", "Region 3"];
  return svg(w, h, p,
    frame(p, w, h) + rack +
    regions.map((r, i) => box(p, 470, 130 + i * 120, 230, 84, r, "Primary and backup")).join("") +
    regions.map((_, i) => link(p, 390, 140 + i * 152, 470, 172 + i * 120, p.motion)).join("") +
    tag(p, 470, 520), "Illustrative dedicated server rack across regions");
}

/* Launch track: stages from the launch process page. */
function launch(p, stages) {
  const w = 800, h = 600;
  const s = stages || ["Before the clock starts", "Day one", "Day two", "Week two"];
  let g = `<line x1="120" y1="130" x2="120" y2="${130 + (s.length - 1) * 110}" stroke="${p.line}" stroke-width="4"/>` +
    `<line x1="120" y1="130" x2="120" y2="${130 + 1.5 * 110}" stroke="${p.a2}" stroke-width="4"/>`;
  s.forEach((t, i) => {
    const y = 130 + i * 110, done = i < 2, now = i === 2;
    g += `<circle cx="120" cy="${y}" r="16" fill="${done ? p.a2 : p.panel}" stroke="${done || now ? p.a2 : p.line}" stroke-width="3"/>` +
      (done ? `<path d="M112 ${y} l6 6 l11 -12" fill="none" stroke="${p.onA2}" stroke-width="3"/>` : "") +
      `<rect x="170" y="${y - 38}" width="540" height="76" rx="${p.r}" fill="${p.panel}" stroke="${now ? p.a1 : p.line}" stroke-width="${now ? 2 : 1}"/>` +
      `<text x="196" y="${y - 6}" font-size="18" font-weight="600" fill="${p.text}">${t}</text><rect x="196" y="${y + 10}" width="${180 + i * 40}" height="9" rx="4.5" fill="${p.muted}" opacity=".4"/>`;
  });
  return svg(w, h, p, frame(p, w, h) + `<text x="96" y="72" font-size="13" letter-spacing="1.5" fill="${p.muted}">LAUNCH TRACK</text>` + g + tag(p, 618, 540), "Illustrative brokerage launch track");
}

/* 24-hour ring with the four forex trading sessions. */
function sessions(p) {
  const w = 800, h = 600, cx = 400, cy = 300, r = 200;
  const arc = (a0, a1, col, wd) => {
    const rad = (a) => ((a - 90) * Math.PI) / 180;
    const x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0)), x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
    return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"/>`;
  };
  const S = [["Sydney", 330, 75, p.a1], ["Tokyo", 15, 135, p.a3], ["London", 120, 255, p.a1], ["New York", 195, 330, p.a2]];
  const lab = (name, a, col) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return `<text x="${(cx + (r + 54) * Math.cos(rad)).toFixed(0)}" y="${(cy + (r + 54) * Math.sin(rad) + 5).toFixed(0)}" text-anchor="middle" font-size="16" font-weight="600" fill="${col}">${name}</text>`;
  };
  let ticks = "";
  for (let k = 0; k < 24; k++) {
    const rad = ((k * 15 - 90) * Math.PI) / 180;
    ticks += `<line x1="${(cx + (r - 32) * Math.cos(rad)).toFixed(1)}" y1="${(cy + (r - 32) * Math.sin(rad)).toFixed(1)}" x2="${(cx + (r - (k % 6 ? 26 : 20)) * Math.cos(rad)).toFixed(1)}" y2="${(cy + (r - (k % 6 ? 26 : 20)) * Math.sin(rad)).toFixed(1)}" stroke="${p.muted}" stroke-width="${k % 6 ? 1 : 2}"/>`;
  }
  return svg(w, h, p,
    frame(p, w, h) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.panel2}" stroke-width="34"/>` + ticks +
    S.map(([n, a0, a1, c], i) => (r === 200 ? arc(a0 > a1 ? a0 - 360 : a0, a1, c, i % 2 ? 14 : 22) : "")).join("") +
    S.map(([n, a0, a1, c]) => lab(n, ((a0 > a1 ? a0 - 360 : a0) + a1) / 2, p.text)).join("") +
    `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="44" font-weight="600" fill="${p.text}">24h</text><text x="${cx}" y="${cy + 24}" text-anchor="middle" font-size="15" fill="${p.muted}">forex sessions</text>` +
    tag(p, 680, 552), "Illustration of the four forex trading sessions around a 24-hour clock");
}

/* Architecture: trader apps, platform server, bridge, providers, with CRM, payments and risk modules. */
function architecture(p) {
  const w = 1000, h = 520;
  return svg(w, h, p,
    frame(p, w, h) +
    box(p, 30, 210, 170, 100, "Trader apps", "Web, mobile, desktop") +
    box(p, 290, 210, 180, 100, "MT4 / MT5 server", "Your brand", p.a1) +
    box(p, 560, 210, 160, 100, "Bridge", "Routing") +
    box(p, 800, 210, 170, 100, "Liquidity", "Providers") +
    box(p, 290, 40, 180, 80, "CRM", "Client portal") +
    box(p, 290, 400, 180, 80, "Payments", "Gateways") +
    box(p, 560, 400, 160, 80, "Risk", "Monitoring") +
    link(p, 200, 260, 290, 260, p.motion) + link(p, 470, 260, 560, 260, p.motion) + link(p, 720, 260, 800, 260, p.motion) +
    `<path d="M380 120 V210 M380 310 V400 M470 440 H560" stroke="${p.a1}" stroke-width="2" fill="none"/>` +
    tag(p, 878, 480), "Illustrative forex brokerage technology architecture");
}

/* Stack: four infrastructure layers. */
function stack(p) {
  const w = 800, h = 600;
  const L = [["Trading platform", "MT4 / MT5, manager tools", p.a2], ["Bridge and liquidity", "Aggregation, routing", p.a1], ["Payments and CRM", "Deposits, KYC, portal", p.a1], ["Hosting", "Dedicated servers", p.text]];
  return svg(w, h, p,
    frame(p, w, h) +
    L.map(([t, s, c], i) => {
      const y = 96 + i * 110;
      return `<rect x="${110 + i * 18}" y="${y}" width="${580 - i * 36}" height="86" rx="${p.r}" fill="${p.panel}" stroke="${p.line}"/><rect x="${110 + i * 18}" y="${y}" width="8" height="86" fill="${c}"/>` +
        `<text x="${144 + i * 18}" y="${y + 38}" font-size="20" font-weight="600" fill="${p.text}">${t}</text><text x="${144 + i * 18}" y="${y + 62}" font-size="13" fill="${p.muted}">${s}</text>`;
    }).join("") + tag(p, 600, 548), "Illustration of a forex broker technology stack in four layers");
}

/* Map outline with marked jurisdictions (no flags). */
function jurisdictions(p, names) {
  const w = 800, h = 600;
  const pts = [[250, 290], [520, 360], [560, 410]];
  return svg(w, h, p,
    frame(p, w, h) +
    `<path d="M120 200 C200 150 300 160 360 210 S470 230 520 200 S650 170 700 230 S690 360 640 400 S500 470 420 430 S260 440 200 390 S80 260 120 200Z" fill="${p.panel2}" stroke="${p.line}"/>` +
    (names || ["Saint Lucia", "Comoros", "Mauritius"]).map((n, i) => `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="9" fill="${p.a2}"/><circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="20" fill="none" stroke="${p.a2}" opacity=".5"/>` +
      `<rect x="${pts[i][0] + 16}" y="${pts[i][1] - 38 + i * 6}" width="${n.length * 9 + 24}" height="30" rx="${p.r / 2}" fill="${p.panel}" stroke="${p.line}"/><text x="${pts[i][0] + 28}" y="${pts[i][1] - 18 + i * 6}" font-size="14" font-weight="600" fill="${p.text}">${n}</text>`).join("") +
    tag(p, 650, 540), "Map outline marking company formation jurisdictions");
}

/* Blog cover: geometric pattern by category. */
function cover(p, k, label) {
  const w = 768, h = 512;
  let shapes = "";
  for (let i = 0; i < 7; i++) {
    const x = 60 + ((i * 97 + k * 53) % 600), y = 70 + ((i * 61 + k * 37) % 330), s = 40 + ((i * 29 + k * 17) % 90);
    shapes += (i + k) % 3 === 0
      ? `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="none" stroke="${i % 2 ? p.a1 : p.a2}" stroke-width="3"/>`
      : `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${p.r / 2}" fill="${i % 2 ? p.a1 : p.panel2}" opacity="${i % 2 ? 0.85 : 1}"/>`;
  }
  return svg(w, h, p, frame(p, w, h) + shapes + `<rect x="32" y="440" width="${label.length * 9 + 32}" height="40" rx="20" fill="${p.panel}" stroke="${p.line}"/><text x="48" y="466" font-size="16" font-weight="600" fill="${p.text}">${label}</text>`, label + " cover");
}

/* Small square chip used as a card accent. */
function chip(p, k) {
  const w = 400, h = 400;
  const icons = [
    `<path d="M120 260 L180 200 L230 240 L290 150" fill="none" stroke="${p.a1}" stroke-width="10" stroke-linecap="round"/>`,
    `<rect x="120" y="130" width="160" height="140" rx="16" fill="none" stroke="${p.a1}" stroke-width="10"/><path d="M120 180 H280" stroke="${p.a1}" stroke-width="10"/>`,
    `<circle cx="200" cy="200" r="80" fill="none" stroke="${p.a1}" stroke-width="10"/><path d="M200 140 V200 L240 230" stroke="${p.a2}" stroke-width="10" stroke-linecap="round" fill="none"/>`,
    `<path d="M200 120 L270 150 V210 C270 250 240 275 200 290 C160 275 130 250 130 210 V150 Z" fill="none" stroke="${p.a1}" stroke-width="10"/>`,
  ];
  return svg(w, h, p, `<rect width="${w}" height="${h}" rx="${p.r * 2}" fill="${p.panel}" stroke="${p.line}"/>` + icons[k % icons.length], "Decorative icon");
}

module.exports = { terminal, flow, crm, payments, risk, servers, launch, sessions, architecture, stack, jurisdictions, cover, chip };
