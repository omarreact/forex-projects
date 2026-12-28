/**
 * The banner drawing of forexbrokertech.net: the eight systems of a brokerage as small machines
 * on one floor, wired to each other. Drawn here in true isometric projection, so it stays sharp at
 * every size and needs no 3D library. Behaviour is in scripts/brand/home-fbt.js.
 * Inner pages use trio(): the page's own machine in front, two related pages wired behind it.
 * MACHINE_OF (fbt-inner.js) says which page shows which machine.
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

const line = (x, y, w, fill, h) => rect(x, y, w, h || 4, fill, 2);
const word = (x, y, size, txt, fill) => `<text x="${x}" y="${y}" font-family="Space Grotesk,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${txt}</text>`;
const chart = (x, y) => `<g transform="translate(${x} ${y})">${candles.map(([cx, cy, h], i) => rect(cx * 1.35, cy, 6.5, h, i % 3 === 2 ? "#FF7A7A" : "#22D3EE", 1) + rect(cx * 1.35 + 2.7, cy - 5, 1.2, h + 10, i % 3 === 2 ? "#FF7A7A" : "#22D3EE")).join("")}</g>`;
const monitor = (inner) => box(0, 10, 0, 52, 40, 5, "slate") + box(0, 0, 5, 12, 9, 26, "dark") + box(0, 0, 30, 118, 8, 78, "white") + onLeft(-59, 4, 108, rect(5, 5, 108, 66, "#0B1A30", 3) + inner);
const windows = (cols, rows, w) => Array.from({ length: cols * rows }, (_, i) => rect(7 + (i % cols) * w, 9 + Math.floor(i / cols) * 15, w - 6, 8, i % 5 === 1 ? "#8CF0FC" : "#0E2C66", 1, i % 5 === 1 ? `class="led" style="--k:${i}"` : "")).join("");
Object.assign(MACHINES, {
  terminal: () => monitor(chart(14, 12) + line(76, 14, 30, "#5F7BA3") + line(76, 23, 22, "#34465C") + rect(76, 38, 30, 10, "#2E7BFF", 2) + rect(76, 52, 30, 10, "#34465C", 2)),
  mt4: () => monitor(word(12, 48, 36, "MT4", "#fff") + rect(12, 56, 60, 4, "#22D3EE", 2)),
  mt5: () => monitor(word(12, 48, 36, "MT5", "#fff") + rect(12, 56, 60, 4, "#2E7BFF", 2)),
  office: () => monitor([0, 1, 2, 3].map((i) => rect(12, 12 + i * 14, 9, 9, ["#22D3EE", "#2E7BFF", "#5CF2B0", "#7DB0FF"][i], 2) + line(26, 14.5 + i * 14, 34 - i * 4, "#DCE7F5") + rect(82, 12.5 + i * 14, 20, 8, i % 2 ? "#34465C" : "#12805A", 4)).join("")),
  mini: () => { const h = 118; return box(0, 0, 0, 62, 70, h, "slate") + onLeft(-31, 35, h, Array.from({ length: 6 }, (_, i) => rect(6, 8 + i * 18, 50, 13, "#101A28", 2) + rect(11, 13 + i * 18, 20, 2.6, "#7DB0FF", 1) + `<circle cx="42" cy="${14.4 + i * 18}" r="2.3" fill="#5CF2B0" class="led" style="--k:${i}"/><circle cx="49" cy="${14.4 + i * 18}" r="2.3" fill="#22D3EE" class="led" style="--k:${i + 3}"/>`).join("")); },
  site: () => box(0, 14, 0, 70, 34, 5, "slate") + box(0, 0, 5, 120, 8, 92, "white") + onLeft(-60, 4, 97, rect(5, 16, 110, 71, "#0B1A30", 2) + ["#FF7A7A", "#FFC857", "#5CF2B0"].map((c, i) => `<circle cx="${11 + i * 8}" cy="9" r="2.6" fill="${c}"/>`).join("") + rect(12, 25, 50, 6, "#fff", 2) + line(12, 36, 40, "#5F7BA3") + rect(12, 46, 26, 10, "#22D3EE", 2) + rect(70, 25, 38, 31, "#2E7BFF", 3) + [0, 1, 2].map((i) => rect(12 + i * 33, 64, 29, 16, "#1C2F4D", 2)).join("")),
  web: () => box(0, 14, 0, 70, 34, 5, "slate") + box(0, 0, 5, 120, 8, 92, "blue") + onLeft(-60, 4, 97, rect(5, 16, 110, 71, "#0B1A30", 2) + rect(12, 6, 70, 6, "#DCE7F5", 3) + chart(14, 24) + line(80, 26, 28, "#5F7BA3") + line(80, 35, 20, "#34465C") + rect(80, 54, 28, 10, "#22D3EE", 2)),
  doc: () => box(0, 10, 0, 64, 40, 5, "slate") + box(0, 0, 5, 82, 8, 112, "white") + onLeft(-41, 4, 117, rect(12, 13, 40, 7, "#1D62DC", 2) + [0, 1, 2, 3].map((i) => line(12, 30 + i * 10, 58 - (i % 2) * 14, "#A6B8D0")).join("") + `<circle cx="58" cy="88" r="13" fill="#2E7BFF"/><path d="m51.5 88 4.5 4.5 8.5-9" fill="none" stroke="#fff" stroke-width="3" class="tick" style="--k:1"/><path d="M12 94c6-10 9 4 14-4s6 3 10 0" fill="none" stroke="#1C2B42" stroke-width="2"/>`),
  tower: () => box(34, -14, 0, 38, 52, 88, "slate") + onLeft(15, 12, 88, windows(2, 5, 16)) + box(-16, 6, 0, 56, 60, 150, "blue") + onLeft(-44, 36, 150, windows(3, 9, 16)) + onRight(12, 36, 150, windows(3, 9, 17)),
  id: () => box(0, 14, 0, 84, 40, 6, "slate") + `<g class="hover">${box(0, 0, 16, 122, 7, 80, "blue") + onLeft(-61, 3.5, 96, rect(8, 9, 38, 48, "#0E2C66", 4) + `<circle cx="27" cy="27" r="8" fill="#8CF0FC"/><path d="M13 53c1-12 7-16 14-16s13 4 14 16z" fill="#8CF0FC"/>` + rect(55, 12, 52, 6, "#fff", 3) + line(55, 26, 38, "#BFD6FF") + line(55, 36, 44, "#BFD6FF") + `<circle cx="101" cy="62" r="10" fill="#5CF2B0"/><path d="m96 62 3.6 3.6 7-7" fill="none" stroke="#07131C" stroke-width="3" class="tick" style="--k:1"/>` + line(8, 66, 60, "#7DB0FF"))}</g>`,
  days: () => { const cube = (x, y, p, n, ink) => box(x, y, 0, 52, 52, 62, p) + onLeft(x - 26, y + 26, 62, rect(0, 0, 52, 13, ink) + word(17, 52, 38, n, p === "white" ? "#1D62DC" : "#07131C")); return box(0, 0, 0, 112, 104, 5, "dark") + cube(-24, -20, "white", "1", "#1D62DC") + cube(26, 22, "cyan", "2", "#0E5C6E"); },
  chat: () => `<g class="hover">${box(-8, -26, 46, 108, 9, 62, "blue") + onLeft(-62, -21.5, 108, [0, 1, 2].map((i) => `<circle cx="${32 + i * 22}" cy="31" r="6" fill="#fff" class="led" style="--k:${i * 2}"/>`).join("") + `<path d="M18 61v16l16-16z" fill="#2E7BFF"/>`)}</g>` + box(16, 24, 10, 88, 8, 50, "white") + onLeft(-28, 28, 60, line(11, 13, 62, "#1D62DC", 5) + line(11, 25, 46, "#A6B8D0") + line(11, 35, 54, "#A6B8D0") + `<path d="M58 49.500v13l14-13z" fill="#DCE7F5"/>`),
  coins: () => [[-26, -26, 9], [26, -24, 6], [-24, 26, 4], [26, 26, 2]].map(([x, y, n]) => Array.from({ length: n }, (_, i) => drum(x, y, i * 11, 23, 9.5, i % 2 ? "white" : "cyan")).join("")).join(""),
  steps: () => box(-37, 0, 0, 34, 84, 32, "slate") + box(0, 0, 0, 38, 84, 74, "blue") + box(38, 0, 0, 34, 84, 122, "cyan") + onLeft(24, 42, 122, `<path d="M17 40V16M9 24l8-9 8 9" fill="none" stroke="#07131C" stroke-width="4"/>`),
  stack: () => ["dark", "slate", "blue", "white"].map((p, i) => box(0, 0, i * 24, 104, 92, 13, p)).join("") + `<g class="hover">${box(0, 0, 100, 104, 92, 13, "cyan") + onTop(-52, -46, 113, `<path d="m34 46 13 13 24-26" transform="rotate(-45 52 46)" fill="none" stroke="#07131C" stroke-width="8"/>`)}</g>`,
  bank: () => box(0, 0, 0, 116, 92, 8, "slate") + box(0, 0, 8, 104, 80, 7, "slate") + box(0, -8, 15, 82, 52, 62, "dark") + [-38, -13, 13, 38].map((x) => box(x, 30, 15, 11, 11, 62, "white")).join("") + box(0, 0, 77, 110, 84, 9, "white") + box(0, 0, 86, 84, 62, 9, "blue") + box(0, 0, 95, 52, 40, 8, "cyan"),
  router: () => box(0, -28, 0, 92, 42, 58, "blue") + onLeft(-46, -7, 58, rect(8, 8, 76, 20, "#0E2C66", 3) + `<path d="M46 18H20M46 18H72M26 12l-7 6 7 6M66 12l7 6-7 6" fill="none" stroke="#8CF0FC" stroke-width="3"/>`) + drum(-30, 30, 0, 25, 44, "cyan") + drum(32, 30, 0, 25, 26, "white"),
  tree: () => { const j = (x, y) => { const [a, b] = P(0, -16), [c, d] = P(x, y); return `<path d="M${a} ${b}L${c} ${d}" stroke="#22D3EE" stroke-width="4"/>`; }; return j(-42, 30) + j(4, 44) + j(46, 14) + drum(0, -16, 0, 27, 78, "blue") + drum(46, 14, 0, 16, 34, "cyan") + drum(-42, 30, 0, 16, 34, "cyan") + drum(4, 44, 0, 16, 34, "white"); },
  modules: () => box(0, 0, 0, 112, 104, 14, "slate") + [[-28, -26, 74, "blue"], [28, -26, 44, "slate"], [-28, 26, 36, "white"], [28, 26, 58, "cyan"]].map(([x, y, h, p], i) => `<g${i === 3 ? ' class="hover"' : ""}>${box(x, y, i === 3 ? 26 : 14, 42, 40, h - 14, p)}</g>`).join(""),
  copy: () => [[-34, "slate"], [-4, "slate"], [26, "blue"]].map(([y, p], i) => box(0, y, 0, 66, 11, 116, p) + (i === 2 ? onLeft(-33, y + 5.5, 116, rect(4, 5, 58, 106, "#0B1624", 5) + `<g transform="translate(6 16)">${candles.map(([x, cy, h], k) => rect(x, cy, 5, h, k % 3 === 2 ? "#FF7A7A" : "#22D3EE", 1)).join("")}</g>` + rect(9, 82, 48, 12, "#22D3EE", 3)) : "")).join(""),
  swatch: () => ["dark", "slate", "white", "cyan", "blue"].map((p, i) => box(0, -36 + i * 18, 0, 86, 8, 124 - i * 13, p)).join("") + onLeft(-43, 40, 72, `<circle cx="43" cy="35" r="16" fill="none" stroke="#fff" stroke-width="6"/><circle cx="43" cy="35" r="5" fill="#22D3EE"/>`),
  news: () => box(0, 14, 0, 74, 44, 5, "slate") + box(0, 0, 5, 100, 8, 108, "white") + onLeft(-50, 4, 113, rect(9, 11, 82, 9, "#1D62DC", 2) + rect(9, 28, 40, 34, "#2E7BFF", 3) + `<path d="m13 56 10-12 8 7 12-15" fill="none" stroke="#fff" stroke-width="3"/>` + [0, 1, 2].map((i) => line(56, 30 + i * 11, 35 - (i % 2) * 8, "#A6B8D0")).join("") + [0, 1, 2].map((i) => line(9, 72 + i * 10, 82 - i * 14, "#A6B8D0")).join("")),
});

const PAD_ART = (cls) => poly([P(-PAD, PAD, 0), P(PAD, PAD, 0), P(PAD, PAD, -10), P(-PAD, PAD, -10)], "#0C1420") + poly([P(PAD, PAD, 0), P(PAD, -PAD, 0), P(PAD, -PAD, -10), P(PAD, PAD, -10)], "#080E17") + poly([P(-PAD, -PAD), P(PAD, -PAD), P(PAD, PAD), P(-PAD, PAD)], "#16222F", `class="${cls || "pad"}"`);
/** Inner pages. main: machine name; sides: up to two [machine, label, href, icon]. */
function trio(main, sides) {
  const V = { x: -300, y: -262, w: 600, h: 366 }, spots = [[-1, 0], [0, -1]];
  const unit = (m, x, y, k, on, o) => `<g transform="translate(${x} ${y})${k !== 1 ? ` scale(${k})` : ""}"><g class="u${on ? " on" : ""}" style="--o:${o}"><ellipse class="glow" rx="170" ry="98" fill="url(#ing)"/>${PAD_ART()}<g class="m">${MACHINES[m]()}</g></g></g>`;
  const runs = sides.map((_, i) => { const [dx, dy] = spots[i], [ax, ay] = P(dx * PAD * 1.3, dy * PAD * 1.3), [bx, by] = P(dx * (S - PAD), dy * (S - PAD)); return `<path class="duct" d="M${bx} ${by}L${ax} ${ay}"/><path class="w on" d="M${bx} ${by}L${ax} ${ay}"/><path class="fl" d="M${bx} ${by}L${ax} ${ay}" pathLength="100" style="--k:${i * 2}"/>`; }).join("");
  const svg = `<svg class="bt-iso" viewBox="${V.x} ${V.y} ${V.w} ${V.h}" aria-hidden="true" focusable="false"><defs><radialGradient id="ing"><stop offset="0" stop-color="#22D3EE" stop-opacity=".5"/><stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></radialGradient><radialGradient id="inf" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="820" gradientTransform="matrix(1 0 0 .55 0 0)"><stop offset="0" stop-color="#4C8DFF" stop-opacity=".36"/><stop offset="1" stop-color="#4C8DFF" stop-opacity="0"/></radialGradient></defs><path class="floor" d="${floorLines(-900, 700, -1100, 1100)}" fill="none" stroke="url(#inf)"/><g class="wires">${runs}</g>${sides.map(([m], i) => { const [x, y] = P(spots[i][0] * S, spots[i][1] * S); return unit(m, x, y, 1, false, i + 1); }).join("")}${unit(main, 0, 0, 1.3, true, 0)}</svg>`;
  const tags = sides.map(([, label, href, ic], i) => { const [, y] = P(spots[i][0] * S, spots[i][1] * S); return `<a class="bt-node" href="${href}" style="${i ? "right" : "left"}:1%;top:${f(((y + PAD + 6 - V.y) / V.h) * 100)}%"><i>${icon(ic)}</i><span>${label}</span></a>`; }).join("");
  return `<div class="bt-scene in-scene">${svg}<div class="bt-tags">${tags}</div></div>`;
}
/** One machine alone, for the closing band. */
const solo = (m) => `<svg class="bt-iso in-solo" viewBox="-130 -190 260 270" aria-hidden="true" focusable="false"><g class="u">${PAD_ART("pad lit")}<g class="m">${MACHINES[m]()}</g></g></svg>`;
// Plain lines, not an SVG pattern or mask: WordPress strips those.
function floorLines(x0, x1, y0, y1) {
  let d = "";
  for (let c = Math.ceil(y0 / 50) * 50 - 25; c <= y1; c += 50) d += `M${x0} ${f(c + x0 * 0.57735)}L${x1} ${f(c + x1 * 0.57735)}M${x0} ${f(c - x0 * 0.57735)}L${x1} ${f(c - x1 * 0.57735)}`;
  return d;
}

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
  // Plain lines, not an SVG pattern or mask: WordPress strips those.
  const floor = Array.from({ length: 58 }, (_, i) => { const y = i * 50 - 1425; return `M-900 ${f(y - 519.6)}L960 ${f(y + 554.3)}M-900 ${f(y + 519.6)}L960 ${f(y - 554.3)}`; }).join("");
  const svg = `<svg class="bt-iso" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" aria-hidden="true" focusable="false"><defs><radialGradient id="btg"><stop offset="0" stop-color="#22D3EE" stop-opacity=".55"/><stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></radialGradient><radialGradient id="btf" gradientUnits="userSpaceOnUse" cx="60" cy="40" r="900" gradientTransform="matrix(1 0 0 .62 0 15)"><stop offset="0" stop-color="#4C8DFF" stop-opacity=".36"/><stop offset=".45" stop-color="#4C8DFF" stop-opacity=".2"/><stop offset="1" stop-color="#4C8DFF" stop-opacity="0"/></radialGradient></defs>` +
    `<path class="floor" d="${floor}" fill="none" stroke="url(#btf)"/>` +
    `<g class="wires">${runs.map((r, i) => `<path class="duct" d="${r.d}"/><path class="w" id="bw${i}" data-a="${r.a}" data-b="${r.b}" d="${r.d}"/><path class="fl" d="${r.d}" pathLength="100" style="--k:${i}"/>`).join("")}</g><g data-dots></g>${units}</svg>`;
  const tags = list.map((n) => {
    const [x, y] = at(n);
    return `<button type="button" class="bt-node" data-n="${n.id}" aria-pressed="${n.id === "server"}" style="left:${f(((x - VB.x) / VB.w) * 100)}%;top:${f(((y + (UP[n.id] || PAD + 4) - VB.y) / VB.h) * 100)}%"><i>${icon(n.ic)}</i><span class="lg">${n.label}</span><span class="sm" aria-hidden="true">${n.short}</span></button>`;
  }).join("");
  return `<div class="bt-scene">${svg}<div class="bt-tags" role="group" aria-label="System map">${tags}</div></div>`;
};

module.exports.trio = trio;
module.exports.solo = solo;
module.exports.MACHINES = MACHINES;
