/**
 * The banner drawing of forexbrokertech.net: the eight systems of a brokerage as small machines
 * on one floor, wired to each other. Drawn here in true isometric projection, so it stays sharp at
 * every size and needs no 3D library. Behaviour is in scripts/brand/home-fbt.js.
 */
const { icon } = require("./icons");

const S = 200, PAD = 56, C = 0.866, H = 0.5; // grid step, half a pad, and the projection
const f = (n) => +n.toFixed(1);
const P = (x, y, z) => [f((x - y) * C), f((x + y) * H - (z || 0))];
const poly = (pts, fill, extra) => `<path d="M${pts.map((p) => p.join(" ")).join("L")}Z" fill="${fill}"${extra ? " " + extra : ""}/>`;

const PAINT = {
  slate: ["#4A648A", "#2C4060", "#1C2B42"],
  dark: ["#2A3C57", "#182537", "#101A28"],
  blue: ["#7DB0FF", "#2E7BFF", "#1A50B8"],
  cyan: ["#8CF0FC", "#22D3EE", "#1290A8"],
  white: ["#FFFFFF", "#DCE7F5", "#A6B8D0"],
};
/** A block: centre (x, y) on the pad, base height z, size w (x) by d (y) by h. */
function box(x, y, z, w, d, h, paint) {
  const [t, l, r] = PAINT[paint], a = x - w / 2, b = x + w / 2, c = y - d / 2, e = y + d / 2, k = z + h;
  return poly([P(a, e, k), P(b, e, k), P(b, e, z), P(a, e, z)], l) + poly([P(b, e, k), P(b, c, k), P(b, c, z), P(b, e, z)], r) + poly([P(a, c, k), P(b, c, k), P(b, e, k), P(a, e, k)], t);
}
// Flat drawings laid on a face: across the front-left side, the front-right side, or the top.
const onLeft = (x, y, z, inner) => `<g transform="matrix(.866 .5 0 1 ${P(x, y, z).join(" ")})">${inner}</g>`;
const onRight = (x, y, z, inner) => `<g transform="matrix(.866 -.5 0 1 ${P(x, y, z).join(" ")})">${inner}</g>`;
const onTop = (x, y, z, inner) => `<g transform="matrix(.866 .5 -.866 .5 ${P(x, y, z).join(" ")})">${inner}</g>`;
const rect = (x, y, w, h, fill, rx, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${rx ? ` rx="${rx}"` : ""}${extra ? " " + extra : ""}/>`;
/** A drum standing on the pad. */
function drum(x, y, z, r, h, paint, extra) {
  const [t, l, d] = PAINT[paint], [cx, cy] = P(x, y, z), rx = f(r * 1.2247), ry = f(r * 0.7071);
  const side = (from, to, fill) => `<path d="M${f(from)} ${f(cy - h)}V${cy}${from < cx ? `A${rx} ${ry} 0 0 0 ${cx} ${f(cy + ry)}V${f(cy + ry - h)}` : ""}${from < cx ? `A${rx} ${ry} 0 0 1 ${f(from)} ${f(cy - h)}Z` : `A${rx} ${ry} 0 0 1 ${cx} ${f(cy + ry)}V${f(cy + ry - h)}A${rx} ${ry} 0 0 0 ${f(from)} ${f(cy - h)}Z`}" fill="${fill}"/>`;
  return `<g${extra ? " " + extra : ""}>${side(cx - rx, cx, l)}${side(cx + rx, cx, d)}<ellipse cx="${cx}" cy="${f(cy - h)}" rx="${rx}" ry="${ry}" fill="${t}"/></g>`;
}

const candles = [[4, 40, 14], [12, 32, 16], [20, 36, 10], [28, 24, 16], [36, 16, 16], [44, 20, 9]];
const MACHINES = {
  // A phone with a chart and two buttons.
  apps: () => box(0, 4, 0, 66, 14, 124, "slate") + onLeft(-33, 11, 124, rect(4, 5, 58, 113, "#0B1624", 5) + rect(24, 9, 18, 3, "#34465C", 1.5) + `<g transform="translate(6 20)">${candles.map(([x, y, h], i) => rect(x, y, 5, h, i % 3 === 2 ? "#FF7A7A" : "#22D3EE", 1) + rect(x + 2, y - 5, 1, h + 10, i % 3 === 2 ? "#FF7A7A" : "#22D3EE")).join("")}</g>` + rect(9, 88, 22, 13, "#2E7BFF", 3, 'class="tapbtn"') + rect(35, 88, 22, 13, "#34465C", 3) + rect(22, 110, 22, 2.5, "#46566B", 1)),
  // Two server racks.
  server: () => {
    const rack = (x, h, rows) => box(x, 0, 0, 42, 74, h, "blue") + onLeft(x - 21, 37, h, Array.from({ length: rows }, (_, i) => rect(4, 7 + i * 18, 34, 13, "#0E2C66", 2) + rect(8, 12 + i * 18, 13, 2.6, "#7DB0FF", 1) + `<circle cx="28" cy="${13.4 + i * 18}" r="2.1" fill="#5CF2B0" class="led" style="--k:${i + (x > 0 ? 2 : 0)}"/><circle cx="33.5" cy="${13.4 + i * 18}" r="2.1" fill="#22D3EE" class="led" style="--k:${i * 2 + 1}"/>`).join(""));
    return rack(-24, 150, 8) + rack(24, 116, 6) + onRight(45, 37, 116, Array.from({ length: 5 }, (_, i) => rect(10, 14 + i * 9, 54, 3, "#0F3A8C", 1.5)).join(""));
  },
  // A suspension bridge along the order route.
  bridge: () => {
    const leg = (x, y) => box(x, y, 0, 9, 7, 88, "white"), ends = (y) => {
      const a = P(-54, y, 34), t1 = P(-24, y, 86), t2 = P(24, y, 86), m = P(0, y, 40), b = P(54, y, 34);
      return `<path d="M${a.join(" ")}Q${P(-34, y, 50).join(" ")} ${t1.join(" ")}Q${P(-2, y, 20).join(" ")} ${t2.join(" ")}Q${P(34, y, 50).join(" ")} ${b.join(" ")}" fill="none" stroke="#22D3EE" stroke-width="2.4"/>` + [-40, -12, 0, 12, 40].map((x) => { const top = Math.abs(x) > 24 ? 56 : x ? 58 : 54, p = P(x, y, top), q = P(x, y, 32); return `<path d="M${p.join(" ")}L${q.join(" ")}" stroke="#22D3EE" stroke-width="1.4" opacity=".75"/>`; }).join("");
    };
    return leg(-24, -21) + leg(24, -21) + ends(-21) + box(0, 0, 24, 112, 36, 9, "slate") + onTop(-56, -18, 33, `<path d="M4 18H108" stroke="#fff" stroke-width="2.4" stroke-dasharray="9 7" class="lane"/>`) + box(-24, 0, 82, 7, 36, 5, "white") + box(24, 0, 82, 7, 36, 5, "white") + leg(-24, 21) + leg(24, 21) + ends(21);
  },
  // A glass tank, part full.
  liq: () => {
    const [, y] = P(0, 0, 58), rx = f(44 * 1.2247), ry = f(44 * 0.7071);
    return drum(0, 0, 0, 48, 10, "slate") + drum(0, 0, 10, 44, 48, "cyan") + `<g fill="none" stroke="#fff" stroke-width="1.8"><ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" class="ripple"/><ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" class="ripple r2"/></g>` + `<path d="M${-rx} ${y}V${y - 34}A${rx} ${ry} 0 0 1 ${rx} ${y - 34}V${y}A${rx} ${ry} 0 0 1 ${-rx} ${y}Z" fill="#BFEFFF" opacity=".16"/><ellipse cx="0" cy="${y - 34}" rx="${rx}" ry="${ry}" fill="none" stroke="#C9F6FF" stroke-width="2.4" opacity=".85"/><path d="M${f(-rx * 0.72)} ${f(y - 8)}v46" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>`;
  },
  // A client list on a screen.
  crm: () => box(0, 12, 0, 92, 60, 9, "slate") + onTop(-40, 4, 9, rect(8, 2, 62, 24, "#1C2B42", 3) + rect(12, 6, 54, 3, "#5F7BA3", 1) + rect(12, 12, 54, 3, "#5F7BA3", 1) + rect(12, 18, 54, 3, "#5F7BA3", 1)) + box(0, -24, 9, 92, 8, 84, "white") + onLeft(-46, -20, 93, rect(5, 5, 82, 72, "#10233F", 3) + [0, 1, 2].map((i) => `<circle cx="18" cy="${20 + i * 21}" r="7" fill="${["#22D3EE", "#7DB0FF", "#5CF2B0"][i]}"/>` + rect(30, 14.5 + i * 21, 30 - i * 4, 4, "#fff", 2) + rect(30, 21.5 + i * 21, 20 + i * 3, 3, "#5F7BA3", 1.5) + `<path d="m70 ${20 + i * 21} 3.4 3.4 6-6.6" fill="none" stroke="#5CF2B0" stroke-width="2.4" class="tick" style="--k:${i}"/>`).join("")),
  // Coins under a bank card.
  pay: () => {
    const pile = (x, y, n) => Array.from({ length: n }, (_, i) => drum(x, y, i * 9, 19, 7.6, i % 2 ? "white" : "cyan")).join("");
    return pile(-22, -22, 3) + pile(24, -20, 5) + pile(-20, 24, 2) + pile(22, 24, 4) + `<g class="hover">${box(0, 0, 66, 100, 64, 5, "blue")}${onTop(-50, -32, 71, rect(0, 10, 100, 12, "#0E2C66") + rect(9, 32, 17, 12, "#8CF0FC", 2.5) + rect(9, 51, 40, 4, "#D6E5FF", 2) + `<circle cx="78" cy="48" r="8" fill="#fff" opacity=".9"/><circle cx="87" cy="48" r="8" fill="#22D3EE" opacity=".85"/>`)}</g>`;
  },
  // A radar that sweeps for exposure.
  risk: () => drum(0, 0, 0, 52, 14, "slate") + drum(0, 0, 14, 45, 7, "dark") + onTop(0, 0, 21, `<g fill="none" stroke="#2E7BFF" stroke-width="1.6"><circle r="41"/><circle r="27"/><circle r="13"/><path d="M-41 0H41M0-41V41"/></g><g class="sweep"><path d="M0 0V-41A41 41 0 0 1 35.5-20.5Z" fill="#22D3EE" opacity=".42"/><path d="M0 0 35.5-20.5" stroke="#8CF0FC" stroke-width="2.4"/></g><circle cx="17" cy="-22" r="4" fill="#FFC857" class="blip"/><circle cx="-24" cy="9" r="3.4" fill="#5CF2B0" class="blip b2"/>`),
  // A bar chart.
  rep: () => box(0, 0, 0, 104, 48, 8, "slate") + [[-37, 30, "blue"], [-12, 52, "blue"], [13, 42, "blue"], [38, 88, "cyan"]].map(([x, h, p]) => box(x, 0, 8, 18, 28, h, p)).join(""),
};

const at = (n) => P((n.c - 2) * S, (n.r - 2) * S);
const UP = { crm: -156 }; // this label sits above its machine, clear of the server
const VB = { x: -300, y: -350, w: 780, h: 660 };
/** nodes: [id, label, short label, column, row]; wires: "a-b" pairs. */
module.exports = function scene(nodes, wires) {
  const list = nodes.map(([id, label, short, ic, c, r]) => ({ id, label, short, ic, c, r }));
  const by = Object.fromEntries(list.map((n) => [n.id, n]));
  const runs = wires.map((w) => {
    const [a, b] = w.split("-").map((k) => by[k]), dx = Math.sign(b.c - a.c), dy = Math.sign(b.r - a.r), [ax, ay] = at(a), [bx, by2] = at(b), [ox, oy] = P(dx * PAD, dy * PAD);
    return { a: a.id, b: b.id, d: `M${f(ax + ox)} ${f(ay + oy)}L${f(bx - ox)} ${f(by2 - oy)}` };
  });
  const pad = poly([P(-PAD, PAD, 0), P(PAD, PAD, 0), P(PAD, PAD, -10), P(-PAD, PAD, -10)], "#0C1420") + poly([P(PAD, PAD, 0), P(PAD, -PAD, 0), P(PAD, -PAD, -10), P(PAD, PAD, -10)], "#080E17") + poly([P(-PAD, -PAD), P(PAD, -PAD), P(PAD, PAD), P(-PAD, PAD)], "#16222F", 'class="pad"');
  const units = [...list].sort((m, n) => m.c + m.r - n.c - n.r).map((n) => {
    const [x, y] = at(n);
    return `<g transform="translate(${x} ${y})"><g class="u" data-u="${n.id}" style="--o:${n.c + n.r - 2}"><ellipse class="glow" rx="150" ry="86" fill="url(#btg)"/>${pad}<g class="m">${MACHINES[n.id]()}</g></g></g>`;
  }).join("");
  const svg = `<svg class="bt-iso" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" aria-hidden="true" focusable="false"><defs><radialGradient id="btg"><stop offset="0" stop-color="#22D3EE" stop-opacity=".55"/><stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></radialGradient><radialGradient id="btf" gradientUnits="userSpaceOnUse" cx="60" cy="40" r="900" gradientTransform="matrix(1 0 0 .62 0 15)"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><pattern id="btp" width="86.6" height="50" patternUnits="userSpaceOnUse"><path d="M0 25 43.3 0 86.6 25 43.3 50Z" fill="none" stroke="#4C8DFF" stroke-opacity=".34" stroke-width="1"/></pattern><mask id="btm" maskUnits="userSpaceOnUse" x="-1300" y="-700" width="2600" height="1500"><rect x="-1300" y="-700" width="2600" height="1500" fill="url(#btf)"/></mask></defs>` +
    `<rect class="floor" x="-1300" y="-700" width="2600" height="1500" fill="url(#btp)" mask="url(#btm)"/>` +
    `<g class="wires">${runs.map((r, i) => `<path class="duct" d="${r.d}"/><path class="w" id="bw${i}" data-a="${r.a}" data-b="${r.b}" d="${r.d}"/><path class="fl" d="${r.d}" pathLength="100" style="--k:${i}"/>`).join("")}</g><g data-dots></g>${units}</svg>`;
  const tags = list.map((n) => {
    const [x, y] = at(n);
    return `<button type="button" class="bt-node" data-n="${n.id}" aria-pressed="${n.id === "server"}" style="left:${f(((x - VB.x) / VB.w) * 100)}%;top:${f(((y + (UP[n.id] || PAD + 4) - VB.y) / VB.h) * 100)}%"><i>${icon(n.ic)}</i><span class="lg">${n.label}</span><span class="sm" aria-hidden="true">${n.short}</span></button>`;
  }).join("");
  return `<div class="bt-scene">${svg}<div class="bt-tags" role="group" aria-label="System map">${tags}</div></div>`;
};
