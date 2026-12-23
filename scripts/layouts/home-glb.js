/**
 * Home page of greylabelbroker.com. A grey label is someone else's technology carrying the
 * client's own name, so the page lets visitors do exactly that: the name and colour they pick
 * in the banner appear on every product screen below.
 *
 * All copy comes from the Markdown page, unchanged and in order. The product screens are
 * illustrations with sample data, so they sit in deco() and are hidden from screen readers.
 */
const { esc, deco, parseBlocks, renderBlocks } = require("./shared");

const p = (html) => `<p>${html}</p>`;
const md = (t) => renderBlocks(parseBlocks(t), { p, ul: (i) => `<ul>${i.map((x) => `<li>${x}</li>`).join("")}</ul>`, ol: (i) => `<ol>${i.map((x) => `<li>${x}</li>`).join("")}</ol>`, table: () => "" });
const body = (s) => md(s.blocks.join("\n"));
const art = (html) => deco(`<div class="gh-art" aria-hidden="true">${html}</div>`);
const name = `<b data-bn>Your Brand</b>`;
const tile = (cls) => `<i class="gh-tile ${cls || ""}" data-bl>Y</i>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

const SYMBOLS = [["EURUSD", 1.0842, 4], ["GBPUSD", 1.2715, 4], ["USDJPY", 151.32, 2], ["XAUUSD", 2384.6, 1], ["US500", 5468.2, 1], ["BTCUSD", 67240, 0]];
const quotes = (n) => SYMBOLS.slice(0, n).map(([s, v, d]) => `<li data-q="${v}" data-d="${d}"><span>${s}</span><span class="gh-px">${v.toFixed(d)}</span></li>`).join("");

const terminal = `<div class="gh-term">
<div class="gh-bar">${tile()}<span class="gh-bn">${name}</span><span class="gh-tabs"><em>Trade</em><span>Portfolio</span><span>Wallet</span><span>Partners</span></span><span class="gh-live"><i></i>Demo</span></div>
<div class="gh-term-in"><ul class="gh-watch">${quotes(6)}</ul>
<div class="gh-chart"><div class="gh-chart-top"><b>EURUSD</b><span>M5</span><span>H1</span><span>D1</span><span class="gh-buy">Buy</span><span class="gh-sell">Sell</span></div><canvas data-candles></canvas></div></div></div>`;

const phone = `<div class="gh-phone"><div class="gh-phone-in"><div class="gh-ph-top">${tile("is-s")}<span>${name}</span></div><small>Wallet</small><canvas data-spark></canvas><div class="gh-ph-btns"><span>Deposit</span><span>Withdraw</span></div><ul><li class="on">Email confirmed</li><li class="on">ID uploaded</li><li>First deposit</li></ul></div></div>`;

// One drawing per audience: a referral network, a broadcast, a second flag, a passed test, a position growing.
const PICS = [
  `<path d="M60 26v22M60 48 24 72M60 48l36 24M60 48v26"/><circle class="f" cx="60" cy="18" r="12"/><circle cx="22" cy="80" r="10"/><circle cx="60" cy="84" r="10"/><circle cx="98" cy="80" r="10"/>`,
  `<path d="M28 88 46 44h28l18 44M36 68h48"/><circle class="f" cx="60" cy="32" r="9"/><path d="M38 14a30 30 0 0 0 0 36M82 14a30 30 0 0 1 0 36M22 4a48 48 0 0 0 0 56M98 4a48 48 0 0 1 0 56"/>`,
  `<path d="M22 92V14h34l-8 13 8 13H22"/><path class="f" d="M72 34h34l-8 12 8 12H72z"/><path d="M72 92V34"/>`,
  `<rect x="18" y="10" width="84" height="80" rx="10"/><path d="m34 36 7 7 13-15M34 64l7 7 13-15M68 38h18M68 66h18"/>`,
  `<path d="M12 90h96"/><rect class="f" x="20" y="60" width="16" height="24" rx="3"/><rect class="f" x="46" y="44" width="16" height="40" rx="3"/><rect class="f" x="72" y="26" width="16" height="58" rx="3"/><path d="M16 42 50 20l18 6 34-20M88 4h16v16"/>`,
];

const VIS = {
  meaning: art(`<div class="gh-curtain"><div class="gh-front"><small>What your clients see</small><div class="gh-front-grid">
<div class="gh-mini"><div class="gh-mini-h">${tile("is-s")}Terminal</div><canvas data-candles="small"></canvas></div>
<div class="gh-mini"><div class="gh-mini-h">${tile("is-s")}Portal</div><p class="gh-line w8"></p><p class="gh-line w5"></p><span class="gh-pill">Open account</span></div>
<div class="gh-mini"><div class="gh-mini-h">${tile("is-s")}Cashier</div><div class="gh-cards"><i></i><i></i><i></i></div><span class="gh-pill">Deposit</span></div>
<div class="gh-mini"><div class="gh-mini-h">${tile("is-s")}Email</div><p class="gh-mail">Welcome to ${name}</p><p class="gh-line w8"></p><p class="gh-line w6"></p></div></div></div>
<div class="gh-back"><small>What we run</small><div class="gh-racks">${range(3, () => `<div class="gh-rack">${range(4, () => `<span><i></i><i></i><i></i></span>`)}</div>`)}</div><canvas data-feed></canvas></div></div>`),

  included: [
    art(`<div class="gh-dev"><div class="gh-dev-desk"><div class="gh-bar">${tile("is-s")}<span class="gh-bn">${name}</span></div><canvas data-candles="small"></canvas></div><div class="gh-dev-tab"><div class="gh-bar">${tile("is-s")}</div><canvas data-spark></canvas></div><div class="gh-dev-ph"><div class="gh-bar">${tile("is-s")}</div><canvas data-spark></canvas><span class="gh-pill">Trade</span></div></div>`),
    art(`<ol class="gh-steps"><li>Register</li><li>Upload ID</li><li>Fund</li><li>Trade</li></ol>`),
    art(`<div class="gh-table"><div><span>Client 1048</span><em class="ok">Verified</em></div><div><span>Client 1049</span><em class="wait">Checking ID</em></div><div><span>Client 1050</span><em class="ok">Funded</em></div><div><span>Partner 12</span><em class="new">New referral</em></div></div>`),
    art(`<div class="gh-book"><ul>${range(5, (i) => `<li style="--w:${[46, 70, 58, 88, 64][i]}%"><span data-book="${i}">1.084${7 - i}</span></li>`)}</ul><ul class="is-bid">${range(5, (i) => `<li style="--w:${[72, 54, 90, 62, 80][i]}%"><span data-book="${i + 5}">${(1.0842 - i / 10000).toFixed(4)}</span></li>`)}</ul></div>`),
    art(`<div class="gh-pay"><div class="gh-pay-h">${tile("is-s")}<span>${name} cashier</span></div><div class="gh-ways"><span>Card</span><span>Wallet</span><span>Wire</span><span>Regional</span><span>Crypto</span></div><div class="gh-pay-go"><i></i>Deposit received</div></div>`),
  ],

  days: art(`<div class="gh-plan"><div class="gh-plan-h"><b>Day one</b><b>Day two</b><b>After</b></div>
${[["Account groups", 0, 17], ["Your branding", 9, 17], ["Payments connected", 18, 16], ["Every client journey tested", 35, 20], ["Partner commissions", 44, 16], ["Staff training", 52, 15]].map(([t, l, w], i) => `<div class="gh-lane" style="--l:${l}%;--w:${w}%;--d:${i * 0.22}s"><i></i><span>${t}</span></div>`).join("")}
<div class="gh-lane is-long" style="--l:0%;--w:100%;--d:1.5s"><i></i><span>Regulator's review and bank onboarding run in parallel</span></div></div>`),

  levels: art(`<div class="gh-stairs"><div class="gh-stair s1"><b>Grey label</b><span>Costs the least, opens fastest</span></div><div class="gh-stair s2"><b>White label</b><span>Direct control of settings</span></div><div class="gh-stair s3"><b>Admin license</b><span>Own the MetaTrader server</span></div><div class="gh-stair s4"><b>Turnkey</b><span>Company setup, banking, branding and technology together</span></div><div class="gh-core">The same core systems under every level</div><i class="gh-ball"></i></div>`),

  why: art(`<div class="gh-talk"><div class="gh-msg">My stop was filled two pips lower. Why?</div><div class="gh-msg is-us">News spike. Here is the tick log and the fill from the bridge.</div><div class="gh-quote"><div class="gh-pay-h"><b>Your quote</b></div><p><span>Setup</span><i></i></p><p><span>Monthly hosting</span><i></i></p><p><span>CRM and portal</span><i></i></p><p><span>Optional modules</span><i></i></p><em>Every fee listed</em></div></div>`),

  who: deco(`<div class="gh-slabs" aria-hidden="true">${[["Introducing brokers", "Keep the full margin, not a rebate"], ["Educators and signal providers", "Bring a loyal audience"], ["Regional brokers", "Add a second brand"], ["Prop trading firms", "Run evaluations"], ["Investors", "Enter with a clear market thesis"]].map(([a, b], i) => `<div class="gh-slab"><svg viewBox="0 0 120 100">${PICS[i]}</svg><b>${a}</b><span>${b}</span></div>`).join("")}</div>`),

  after: art(`<div class="gh-watchroom">${["Servers", "Tested updates", "Liquidity connections", "Your team's questions"].map((t, i) => `<div><span>${t}</span><svg viewBox="0 0 300 40" preserveAspectRatio="none"><path pathLength="100" style="--d:${i * -0.9}s" d="${["M0 20h60l8-14 10 28 8-14h70l8-14 10 28 8-14h118", "M0 30h70v-8h70v-8h70v-6h90", "M0 20q18-16 37 0t37 0 37 0 37 0 37 0 37 0 38 0 40 0", "M0 24h40v-10h36v10h50v-10h50v10h36v-10h40v10h48"][i]}"/></svg><em>${["Watched", "Applied", "Connected", "Answered"][i]}</em></div>`).join("")}</div>`),

  budget: art(`<div class="gh-receipt"><b>Set aside early</b><p>Payment provider reserves</p><p>Regulator renewal fees</p><p>Partner commissions, first months</p></div>`),
};

/** Returns the page's <main> content, or null when the copy no longer has the expected sections. */
module.exports = function homeGlb(ctx, h1, intro, sections) {
  const want = [/Actually Mean/, /Included From Day One/, /in 2 Days/, /Where Do I Fit/, /Why Work With/, /Signs Up/, /After Launch/, /Jargon/, /Budget/, /Get Started/];
  if (sections.length !== want.length || !want.every((re, i) => re.test(sections[i].title)) || sections[1].items.length !== 5) return null;
  const [mean, inc, days, fit, why, who, after, jargon, budget, start] = sections;
  const h2 = (s) => `<h2>${esc(s.title)}</h2>`;
  const btns = deco(`<div class="gh-btns">${ctx.heroLinks.map((l, i) => `<a href="${l.href}" class="gh-btn${i ? " is-ghost" : ""}">${esc(l.label)}</a>`).join("")}</div>`);
  const kit = deco(`<div class="gh-kit"><label for="gh-name">Put your name on it</label><input id="gh-name" type="text" maxlength="20" placeholder="Your brokerage name" autocomplete="off" spellcheck="false"><div class="gh-dots" role="group" aria-label="Brand colour">${[["Blue", "#2F62D9"], ["Mint", "#0B8F82"], ["Coral", "#D9502F"], ["Violet", "#6B3FD4"], ["Night", "#0A1628"]].map(([n, c], i) => `<button type="button" data-c="${c}" style="--c:${c}" aria-label="${n}" aria-pressed="${i ? "false" : "true"}"></button>`).join("")}</div></div>`);

  return `<div class="gh">
<section class="section-hero tpl-home-hero gh-hero"><div class="gh-hero-in"><div class="gh-hero-copy"><h1>${esc(h1)}</h1>${intro.lead ? `<p class="gh-lead">${intro.lead}</p>` : ""}</div><div class="gh-act">${btns}${kit}</div></div></section>
<section class="gh-stage">${art(terminal + phone)}${deco(`<p class="gh-note">Illustration with sample prices</p>`)}<div class="gh-w gh-intro">${renderBlocks(intro.rest, { p })}</div></section>
<section class="gh-mean"><div class="gh-w gh-2"><div class="gh-t">${h2(mean)}${body(mean)}</div>${VIS.meaning}</div></section>
<section class="gh-inc"><div class="gh-w">${h2(inc)}<div class="gh-bento">${inc.items.map((it, i) => `<div class="gh-cell c${i + 1}"><div class="gh-cell-t"><h3>${esc(it.title)}</h3>${md(it.body)}</div>${VIS.included[i]}</div>`).join("")}</div></div></section>
<section class="gh-days"><div class="gh-w"><div class="gh-days-t">${h2(days)}<div>${body(days)}</div></div>${VIS.days}</div></section>
<section class="gh-fit"><div class="gh-w"><div class="gh-fit-t">${h2(fit)}${body(fit)}</div>${VIS.levels}</div></section>
<section class="gh-why"><div class="gh-w gh-2 is-rev">${VIS.why}<div class="gh-t">${h2(why)}${body(why)}</div></div></section>
<section class="gh-who"><div class="gh-w"><div class="gh-days-t">${h2(who)}<div>${body(who)}</div></div>${VIS.who}</div></section>
<section class="gh-after"><div class="gh-w gh-2"><div class="gh-t">${h2(after)}${body(after)}</div>${VIS.after}</div></section>
<section class="gh-jar"><div class="gh-w">${h2(jargon)}<div class="gh-chain">${jargon.items.map((it) => `<div><h3>${esc(it.title)}</h3>${md(it.body)}</div>`).join("")}</div></div></section>
<section class="gh-last"><div class="gh-w gh-last-g"><div class="gh-bud"><div class="gh-t">${h2(budget)}${body(budget)}</div>${VIS.budget}</div><div class="gh-go"><div class="gh-t">${h2(start)}${body(start)}</div>${art(`<div class="gh-sign">${tile("is-l")}${name}</div>`)}</div></div></section>
</div>`;
};
