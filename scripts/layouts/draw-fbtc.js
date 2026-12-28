/**
 * Banner drawings of forexbrokertechnology.com: they lie straight on the photo, without a frame.
 * scripts/brand/home-fbtc.js makes them move. Decoration only, so callers wrap them in deco().
 */
const { icon } = require("./icons");
const dotmap = require("../brand/dotmap-fbtc");

/** Four systems around one: center name and icon, then [name, icon] for each corner. */
const CORNERS = [[18, 14], [82, 14], [18, 86], [82, 86]];
const hub = (center, centerIcon, systems) =>
  `<div class="ts-hub" data-hub><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${CORNERS.map(([x, y]) => `<path d="M${x} ${y}L50 50"/>`).join("")}</svg><b>${icon(centerIcon)}${center}</b>${systems
    .map(([t, i], k) => `<button type="button" aria-pressed="false" style="left:${CORNERS[k][0]}%;top:${CORNERS[k][1]}%" data-x="${CORNERS[k][0]}" data-y="${CORNERS[k][1]}">${icon(i)}${t}</button>`)
    .join("")}<i class="ts-dot" aria-hidden="true"></i></div>`;

/** Four steps along a wave: [name, icon]. */
const STOPS = [[13, 24], [38, 64], [62, 24], [87, 64]];
const WAVE = "M13 24C25.5 24 25.5 64 38 64S50 24 62 24S74.5 64 87 64";
const route = (steps) =>
  `<div class="ts-route" data-route><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${WAVE}"/><path class="run" d="M13 24"/></svg><ol>${steps
    .map(([t, i], k) => `<li style="left:${STOPS[k][0]}%;top:${STOPS[k][1]}%"><i>${icon(i)}</i><span>${t}</span></li>`)
    .join("")}</ol><i class="ts-dot" aria-hidden="true"></i></div>`;

/** Up to five running lines: [name, icon, usual state, state while a signal passes]. calm: the signal is good news. */
const stack = (rows, calm) =>
  `<ol class="ts-con${calm ? " is-ok" : ""}" data-con aria-hidden="true">${rows
    .map(([t, i, s, w]) => `<li data-calm="${s}" data-busy="${w}"><i>${icon(i)}</i><b>${t}</b><svg viewBox="0 0 120 28" preserveAspectRatio="none"><path d="M0 14H120"/></svg><em>${s}</em></li>`)
    .join("")}</ol>`;

/** The three jurisdictions on a dotted map (66 x 33 grid). only: the page's own place stays marked. */
const PLACES = [["Saint Lucia", "/saintlucia-company-formation/", 15.6, 13.9], ["Comoros", "/comoros-company-formation/", 53.6, 23.2], ["Mauritius", "/mauritius-company-formation/", 58.8, 26.3]];
const places = (only) =>
  `<div class="ts-map" data-places${only === undefined ? "" : ` data-only="${only}"`}><div><svg viewBox="-.5 -.5 66 33" aria-hidden="true"><path d="${dotmap}"/></svg>${PLACES.map(([t, h, x, y], k) => `<a class="p${k + 1}" href="${h}"${k === only ? ' aria-current="page"' : ""} style="left:${((x + 0.5) / 0.66).toFixed(1)}%;top:${((y + 0.5) / 0.33).toFixed(1)}%"><i></i><b>${t}</b></a>`).join("")}</div></div>`;

module.exports = { hub, route, stack, places };
