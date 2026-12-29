/**
 * Home page of forexbrokertech.net. The copy sells systems that are already connected, so the
 * page shows them: a slider with the page's headline first (fbt-slider.js), and the stack drawn as an
 * equipment rack. All copy comes from the Markdown page; illustrations sit in art()/deco().
 */
const { esc, deco, icon, html, blocksOf, listed, art, photo, link, matches } = require("./home-kit");
const slider = require("./fbt-slider");
const { FACE, HOME, shot } = require("./fbt-photos");
const ph = (id, w, cls, opt) => deco(`<div class="in-ph${cls ? " " + cls : ""}">${shot(id, w, opt)}</div>`);

const WANT = [/Starting Model/, /Technology Stack/, /Two Day Setup/, /Pick Our Technology/, /Who We Work With/, /Start the Conversation/];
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
${slider(h1, intro.lead)}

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
