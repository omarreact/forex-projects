/**
 * Home page of forexbrokertech.net. The copy sells systems that are already connected, so the
 * page shows them: the systems as small wired machines in the banner (fbt-scene.js), and the stack drawn as an
 * equipment rack. All copy comes from the Markdown page; illustrations sit in art()/deco().
 */
const { esc, deco, icon, html, blocksOf, listed, art, photo, link, matches } = require("./home-kit");
const scene = require("./fbt-scene");
const { FACE, HOME, shot } = require("./fbt-photos");
const ph = (id, w, cls, opt) => deco(`<div class="in-ph${cls ? " " + cls : ""}">${shot(id, w, opt)}</div>`);

const WANT = [/Starting Model/, /Technology Stack/, /Two Day Setup/, /Pick Our Technology/, /Who We Work With/, /Start the Conversation/];
// id, label, short label for phones, icon, column, row, what it does (from the stack list), page
const NODES = [
  ["apps", "Trader apps", "Apps", "mobile", 2, 3, "MT4 and MT5 on browser, phone and desktop under your brand", "/trading-platforms/"],
  ["server", "MT4 / MT5 server", "Server", "servers", 2, 2, "Your branded trading environment, with groups and instruments loaded", "/forex-white-label/"],
  ["bridge", "Bridge", "Bridge", "bridge", 3, 2, "Links your server to tier 1 and prime of prime liquidity", "/forex-liquidity/liquidity-bridge/"],
  ["liq", "Liquidity", "Liquidity", "drop", 3, 1, "Pricing and execution from tier 1 and prime of prime providers", "/forex-liquidity/"],
  ["crm", "CRM and portals", "CRM", "crm", 1, 3, "Client portal, IB portal, back office and verification", "/forex-crm/"],
  ["pay", "Payments", "Payments", "payments", 1, 2, "Automated deposits and withdrawals across multiple providers", "/forex-crm/payments-automation/"],
  ["risk", "Risk monitoring", "Risk", "risk", 3, 3, "Server plugins and exposure monitoring", "/tools-for-brokers/risk-management/"],
  ["rep", "Reports", "Reports", "report", 2, 1, "Business reports alongside your plugins and exposure monitoring", "/tools-for-brokers/reports/"],
];
const WIRES = ["apps-server", "server-bridge", "bridge-liq", "apps-crm", "crm-pay", "pay-server", "server-rep", "bridge-risk"];
const STORIES = [["trade", "grow", "Place a trade"], ["deposit", "payments", "Make a deposit"], ["risk", "risk", "Move the market"]];
const map = deco(scene(NODES, WIRES));
// The console under the drawing: pick a story, read what each system does.
const desk = deco(`<div class="bt-desk" data-desk><i class="bt-desk-bar" aria-hidden="true"></i><div class="mo-chips" data-story hidden>${STORIES.map(([k, ic, t]) => `<button type="button" class="mo-chip" data-tell="${k}" aria-pressed="false">${icon(ic)}${t}</button>`).join("")}</div><div class="bt-read">${NODES.map(([id, t, , ic, , , d, href]) => `<p data-for="${id}"${id === "server" ? "" : " hidden"}><i>${icon(ic)}</i><span><b>${t}</b><span data-say>${d}</span></span><a href="${href}" aria-label="${t}: details">Details${icon("arrow")}</a></p>`).join("")}</div></div>`);

const COVERS = ["Your brand", "Pricing and execution control", "Own server and license", "Company and banking", "Website and branding"];
const MODEL = [["tune", "/forex-white-label/", [0, 1]], ["launch", "/forex-grey-label/", [0]], ["servers", "/mt-admin-license/", [0, 1, 2]], ["layers", "/forex-broker-turnkey/", [0, 1, 3, 4]]];
const RACK = [["platform", "/trading-platforms/"], ["bridge", "/forex-liquidity/liquidity-bridge/"], ["crm", "/forex-crm/"], ["payments", "/forex-crm/payments-automation/"], ["plug", "/tools-for-brokers/mt-plugins/"], ["copy", "/tools-for-brokers/copy-trading/"], ["building", "/forex-company-license/"], ["megaphone", "/branding-marketing/"]];
const TASKS = [[["Brand the environment", "brand"], ["Load instruments and groups", "tune"], ["Connect liquidity", "drop"], ["Link the CRM", "crm"]], [["Test every client journey", "check"], ["Hand over access", "lock"], ["Train your team", "team"]]];
const WHYS = [
  `<div class="bt-bill"><p><span>Setup</span><i></i></p><p><span>Hosting</span><i></i></p><p><span>CRM</span><i></i></p><p><span>Liquidity</span><i></i></p><b>Every line listed</b></div>`,
  `<div class="bt-loop"><span>${icon("platform")}Platform</span><u></u><span>${icon("crm")}CRM</span><u></u><span>${icon("payments")}Payments</span></div>`,
  `<div class="bt-roles"><span>${icon("report")}Dealing</span><span>${icon("risk")}Compliance</span><span>${icon("tune")}Operations</span></div>`,
  `<div class="bt-up"><span>Grey label</span><span>White label</span><span>Your own license</span></div>`,
];

module.exports = function homeFbt(ctx, h1, intro, sections) {
  if (!matches(sections, WANT)) return null;
  const [model, stack, setup, why, who, talk] = sections;
  if (model.items.length !== 4 || setup.items.length !== 2 || why.items.length !== 4) return null;
  const quote = ctx.quote.href;
  const rack = listed(stack);
  const dayTwo = blocksOf(setup.items[1]);
  const [first, ...more] = intro.rest;

  return `<div class="bt">
<section class="bt-hero"><div class="bt-w bt-hero-g"><div class="bt-hero-t"><h1>${esc(h1)}</h1>${intro.lead ? `<p>${intro.lead}</p>` : ""}${deco(`<div class="bt-btns"><a class="bt-btn" href="${quote}">${icon("legal")}Get a Quote</a><a class="bt-btn is-line" href="/forex-broker-turnkey/how-it-works/">${icon("clock")}Launch in 2 days</a></div><ul class="bt-have"><li>${icon("platform")}MT4 and MT5</li><li>${icon("coins")}Itemized quotes</li><li>${icon("play")}Live demo</li></ul>`)}</div>${map}</div><div class="bt-w">${desk}</div></section>

<section class="bt-lead"><div class="bt-w bt-lead-g"><div class="bt-lead-ph">${deco(photo("1762163516269-3c143e04175c", "", "(max-width: 900px) 92vw, 520px"))}</div><div><div class="bt-say">${html([first])}</div>${html(more)}</div></div></section>

<section class="bt-model"><div class="bt-w"><h2>${esc(model.title)}</h2>${deco(`<div class="bt-find" data-find hidden><p>What do you need?</p><div class="mo-chips">${COVERS.map((c, i) => `<button type="button" class="mo-chip" data-c="${i}" aria-pressed="false">${c}</button>`).join("")}</div><p data-res aria-live="polite">Tap what you need and the matching models light up.</p></div>`)}<div class="bt-frame">${model.items.map((it, k) => `<div class="bt-col" data-has="${MODEL[k][2].join(",")}">${ph(FACE[MODEL[k][1]], 320, "is-card", { half: true })}<i class="bt-ic" aria-hidden="true">${icon(MODEL[k][0])}</i><h3>${esc(it.title)}</h3>${html(blocksOf(it))}${deco(`<ul class="bt-leds">${COVERS.map((c, i) => `<li class="${MODEL[k][2].includes(i) ? "on" : ""}"><i></i>${c}${MODEL[k][2].includes(i) ? "" : `<span class="bt-sr"> not included</span>`}</li>`).join("")}</ul>${link(MODEL[k][1], "See this model", "bt-more")}`)}</div>`).join("")}</div></div></section>

<section class="bt-stack"><div class="bt-w bt-stack-g"><div class="bt-stack-h"><h2>${esc(stack.title)}</h2>${deco(`<p>Eight units, wired together before you arrive. Pick one to see its page.</p><button type="button" class="bt-power" data-power aria-pressed="false" hidden><i></i><span>Powered off. Switch on</span></button>`)}${ph(HOME.stack, 480, "is-tall")}</div><div class="bt-rack"><ul>${rack.items.map((t, k) => `<li style="--k:${k}"><i class="bt-ear" aria-hidden="true"></i><i class="bt-ic" aria-hidden="true">${icon(RACK[k][0])}</i><a href="${RACK[k][1]}">${t}</a><span class="bt-blink" aria-hidden="true"><i></i><i></i><i></i></span><i class="bt-ear" aria-hidden="true"></i></li>`).join("")}</ul></div></div></section>

<section class="bt-setup"><div class="bt-w"><div class="bt-setup-h"><h2>${esc(setup.title)}</h2>${html(blocksOf(setup))}</div>
<div class="bt-days" data-run>${deco(`<div class="mo-run"><button type="button" class="mo-play" data-play aria-label="Play"></button><input class="mo-range" type="range" min="0" max="1000" value="1000" data-range aria-label="Move through the 48 hours"><span class="mo-out" data-out>Hour 48: ready</span></div>`)}${art(`<div class="bt-rule">${[0, 12, 24, 36, 48].map((h) => `<span style="left:${(h / 48) * 100}%">${h}h</span>`).join("")}<i></i></div>`)}${setup.items.map((it, k) => `<div class="bt-day">${ph(HOME[k ? "day2" : "day1"], 620, "is-wide")}<h3>${esc(it.title)}</h3>${html(k ? dayTwo.slice(0, 1) : blocksOf(it))}${art(`<ul>${TASKS[k].map(([t, i], n) => `<li data-h="${k ? 24 + n * 8 : n * 6}" data-d="${k ? 8 : 6}">${icon(i)}<span>${t}</span><b>${icon("check")}</b></li>`).join("")}</ul>`)}</div>`).join("")}</div>
<div class="bt-ext">${art(`<div class="bt-hatch"><span>${icon("building")}Legal entity</span><span>${icon("legal")}License</span><span>${icon("bank")}Bank accounts</span></div>`)}${html(dayTwo.slice(1))}</div></div></section>

<section class="bt-why"><div class="bt-w"><h2>${esc(why.title)}</h2><div class="bt-bento">${why.items.map((it, k) => `<div class="b${k + 1}"><div><h3>${esc(it.title)}</h3>${html(blocksOf(it))}</div>${art(WHYS[k])}${k === 2 ? ph(HOME.team, 700, "is-back") : ""}</div>`).join("")}</div></div></section>

<section class="bt-who">${deco(`<div class="bt-who-bg" aria-hidden="true">${photo("1451187580459-43490279c0fa", "", "100vw", true)}</div>`)}<div class="bt-w"><h2>${esc(who.title)}</h2>${html(blocksOf(who))}${art(`<ul>${[["New founders", "launch", "founders"], ["Introducing brokers", "partner", "brokers"], ["Fintech teams", "code", "fintech"], ["Prop firms", "target", "prop"], ["Established brokers", "building", "established"]].map(([t, i, p]) => `<li><span class="in-ph">${shot(HOME[p], 250, { mute: true, half: true })}</span><b>${icon(i)}${t}</b></li>`).join("")}</ul>`)}</div></section>

<section class="bt-talk"><div class="bt-w bt-talk-g"><div><h2>${esc(talk.title)}</h2>${html(blocksOf(talk))}${deco(`<div class="bt-btns"><a class="bt-btn" href="/contact/">${icon("chat")}Ask for a live demo</a></div>`)}</div>${art(`<ol class="bt-get"><li><i>${icon("tune")}</i><b>A proposed setup</b><span>Built around your goals</span></li><li><i>${icon("coins")}</i><b>A transparent quote</b><span>Itemized before you sign</span></li><li><i>${icon("play")}</i><b>A live demo</b><span>The technology, running</span></li></ol>`)}</div></section>
</div>`;
};
