/**
 * Home page of greylabelbroker.com. A grey label is someone else's technology carrying the
 * client's own name, so the page lets visitors do exactly that: the name and colour they pick
 * in the banner appear on every product screen below.
 *
 * All copy comes from the Markdown page, unchanged and in order. The product screens are
 * illustrations with sample data, so they sit in deco() and are hidden from screen readers.
 */
const { esc, deco, parseBlocks, renderBlocks } = require("./shared");
const photos = require("../brand/photos");
const { SYMBOL } = require("../brand/brands");
const megaKit = require("./kovra-mega")({ key: "glb" });
const megaIcon = megaKit.icon;
// A plain paragraph becomes a lead sentence and an icon list (same words).
const asList = (html) => html.replace(/<p>([\s\S]*?)<\/p>/, (m, inner) => megaKit.listify(inner, "gh-lead-p") || m);

const p = (html) => `<p>${html}</p>`;
const md = (t) => renderBlocks(parseBlocks(t), { p, ul: (i) => `<ul>${i.map((x) => `<li>${x}</li>`).join("")}</ul>`, ol: (i) => `<ol>${i.map((x) => `<li>${x}</li>`).join("")}</ol>`, table: () => "" });
const body = (s) => md(s.blocks.join("\n"));
const art = (html) => deco(`<div class="gh-art" aria-hidden="true">${html}</div>`);
// The product screens carry the site's own name and logo.
const SITE = "Grey Label Broker";
const name = `<b data-bn>${SITE}</b>`;
const tile = (cls) => `<i class="gh-tile ${cls || ""}"><img src="/brand/logo-icon-128.png" width="128" height="128" alt=""></i>`;
const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  quote: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
  about: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 6.5a3 3 0 0 1 0 5.6M18 14.5c1.4.7 2.3 2.2 2.5 4.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  server: '<rect x="3.5" y="3.5" width="17" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="17" height="7" rx="1.8"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
  crm: '<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>',
  brand: '<path d="M4 8a4 4 0 0 1 4-4h8l4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><circle cx="15" cy="10" r="1.6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
// Real photos from the shared library (shared/photos, Unsplash), chosen for each spot.
const PH = {
  story: "1768055104895-e6185762f2a9",
  storyInset: "1642052502780-8ee67e3bf930",
  fit: "1758518731462-d091b0b4ed0d",
  who: ["1521791136064-7986c2920216", "1542744173-8e7e53415bb0", "1449157291145-7efd050a4d0e", "1767424412548-1a1ac7f4b9bc", "1600880292203-757bb62b4baf"],
  go: "1626863905121-3b0c0ed7b94c",
};
const photo = (id, cls, sizes, eager) => `<img src="/brand/photos/${id}-1000x750.webp" srcset="/brand/photos/${id}-500x375.webp 500w, /brand/photos/${id}-1000x750.webp 1000w" sizes="${sizes || "(max-width: 767px) 92vw, 640px"}" width="1000" height="750" alt="${esc(photos.alt(id))}" class="${cls}"${eager ? "" : ' loading="lazy"'} decoding="async">`;

// Levels for the "Where do I fit" picker. Lines and who-picks-it notes follow the section copy.
const LEVELS = [
  { name: "Grey label", line: "Costs the least, opens fastest", who: "Most founders start here", href: "/forex-grey-label/", icon: "launch", own: [3] },
  { name: "White label", line: "Direct control of settings", who: "Brokers with steady volume", href: "/forex-white-label/", icon: "code", own: [3, 2] },
  { name: "Admin license", line: "Own the MetaTrader server", who: "Large firms ready to own it", href: "/mt-admin-license/", icon: "servers", own: [3, 2, 1] },
  { name: "Turnkey", line: "Company setup, banking, branding and technology together", who: "Founders who want it handled as one", href: "/forex-broker-turnkey/", icon: "legal", own: [3, 2, 0] },
];
const LAYERS = ["Company setup, banking and branding", "Your own MetaTrader server", "Direct control of your settings", "Shared core systems: platform, CRM, liquidity, hosting"];
const CLIPS = [{ label: "price chart on a tablet" }, { label: "trader at a desk with charts" }, { label: "market chart on a monitor" }];

/** Splits the H1 into two lines of similar length, preferring a break before "and". */
function twoLines(h1) {
  const w = h1.split(/\s+/);
  let best = 1, score = Infinity;
  for (let i = 2; i < w.length - 1; i++) {
    const a = w.slice(0, i).join(" ").length, b = w.slice(i).join(" ").length;
    const s = Math.abs(a - b) + (/^and$/i.test(w[i]) ? -10 : 0);
    if (s < score) { score = s; best = i; }
  }
  return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

const SYMBOLS = [["EURUSD", 1.0842, 4, 0.42], ["GBPUSD", 1.2715, 4, -0.18], ["USDJPY", 151.32, 2, 0.27], ["XAUUSD", 2384.6, 1, 1.12], ["US500", 5468.2, 1, -0.35], ["BTCUSD", 67240, 0, 2.41], ["ETHUSD", 3512.4, 1, 1.86]];
const pct = (c) => `<small class="gh-pct ${c >= 0 ? "up" : "dn"}">${c >= 0 ? "+" : "−"}${Math.abs(c).toFixed(2)}%</small>`;
const quotes = (n) => SYMBOLS.slice(0, n).map(([s, v, d, c]) => `<li data-q="${v}" data-d="${d}"><span class="gh-sym"><b>${s}</b>${pct(c)}</span><span class="gh-px">${v.toFixed(d)}</span></li>`).join("");

// Dark trading terminal in the site's own colours (navy, mint, steel blue), shown on the MacBook.
const terminal = `<div class="gh-term is-dark">
<div class="gh-bar">${tile()}<span class="gh-bn">${name}</span><span class="gh-tabs"><em>Trade</em><span>Portfolio</span><span>Wallet</span><span>Partners</span></span><span class="gh-acct"><small>Equity</small><b>$48,210.75</b></span><span class="gh-live"><i></i>Demo</span></div>
<div class="gh-term-in"><div class="gh-watch-w"><p class="gh-wl-h"><span>Market watch</span><span>Bid</span></p><ul class="gh-watch">${quotes(7)}</ul></div>
<div class="gh-chart"><div class="gh-chart-top"><b>EURUSD</b>${pct(0.42)}<span class="gh-tf">M5</span><span class="gh-tf is-on">H1</span><span class="gh-tf">D1</span><span class="gh-sell"><small>Sell</small>1.0841</span><span class="gh-buy"><small>Buy</small>1.0843</span></div><canvas data-candles="dark"></canvas>
<div class="gh-pos"><p><span>Open positions</span><span>P/L</span></p><div><span><i class="up">Buy</i>EURUSD · 1.00 lot</span><em class="up">+$214.30</em></div><div><span><i class="dn">Sell</i>XAUUSD · 0.50 lot</span><em class="dn">−$38.10</em></div></div></div></div></div>`;

const mac = `<div class="gh-mac"><div class="gh-mac-lid"><div class="gh-mac-screen"><i class="gh-mac-cam"></i>${terminal}</div></div><div class="gh-mac-base"><i></i></div></div>`;

const status = `<div class="gh-ios-bar"><span>9:41</span><i class="gh-island"></i><span class="gh-ios-ic"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2.5" y="2.5" width="15" height="7" rx="1.6"/><rect x="23.8" y="4" width="1.7" height="4" rx=".8"/></svg></span></div>`;
const phone = `<div class="gh-iphone"><i class="gh-btn-a"></i><i class="gh-btn-b"></i><div class="gh-iphone-in is-dark">${status}<div class="gh-ph-top">${tile("is-s")}<span>${name}</span></div><small>Wallet balance</small><p class="gh-ph-bal">$12,480.<span>50</span></p><p class="gh-ph-chg">${pct(2.4)} this week</p><canvas data-spark="dark"></canvas><div class="gh-ph-btns"><span>Deposit</span><span>Withdraw</span></div><div class="gh-ph-q"><span><b>EURUSD</b><small>1.0843</small></span><i class="dn">Sell</i><i class="up">Buy</i></div><ul><li class="on">Email confirmed</li><li class="on">ID uploaded</li><li>First deposit</li></ul><i class="gh-home-ind"></i></div></div>`;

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

  // Launch journey: three phases you can click through; tasks tick off as each phase plays.
  days: deco(`<div class="gh-jr" data-jr>
<div class="gh-jr-rail" role="tablist" aria-label="Launch plan">${[["Day one", "Build", "launch"], ["Day two", "Test and train", "risk"], ["In parallel", "Outside our walls", "legal"]].map(([t, s, ic], i) => `<button type="button" role="tab" class="gh-jr-tab" id="jr-t${i}" aria-controls="jr-p${i}" aria-selected="${i ? "false" : "true"}"><span class="gh-jr-node">${megaIcon(ic)}</span><span class="gh-jr-lbl"><b>${t}</b><small>${s}</small></span><i class="gh-jr-bar"><i></i></i></button>`).join("")}</div>
<div class="gh-jr-panels">${[[["Account groups", "crm"], ["Your branding", "brand"], ["Payments connected", "payments"]], [["Every client journey tested", "risk"], ["Partner commissions", "partner"], ["Staff training", "support"]], [["Regulator's review", "legal"], ["Bank onboarding", "payments"]]].map((tasks, i) => `<div role="tabpanel" class="gh-jr-panel${i ? "" : " is-on"}" id="jr-p${i}" aria-labelledby="jr-t${i}"${i ? " hidden" : ""}><ol class="gh-jr-tasks${i === 2 ? " is-parallel" : ""}">${tasks.map(([t, ic], k) => `<li style="--k:${k}"><i class="gh-jr-ic">${megaIcon(ic)}</i><span>${t}</span><em class="gh-jr-ok" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="m5.5 10.5 3 3 6-7"/></svg></em></li>`).join("")}</ol>${i === 2 ? `<p class="gh-jr-note">Started early, so they run in parallel with day one and day two.</p>` : ""}</div>`).join("")}</div>
</div>`),

  // Level picker: what you own at each level, on top of the same core systems.
  levels: deco(`<div class="gh-lv" data-lv>
<div class="gh-lv-tabs" role="tablist" aria-label="Brokerage levels"><i class="gh-lv-fill" aria-hidden="true"></i>${LEVELS.map((l, i) => `<button type="button" role="tab" class="gh-lv-tab" id="lv-t${i}" aria-controls="lv-p" aria-selected="${i ? "false" : "true"}" data-i="${i}" data-own="${l.own.join(",")}"><span class="gh-lv-n">${megaIcon(l.icon)}</span><b>${l.name}</b><small>${l.line}</small></button>`).join("")}</div>
<div class="gh-lv-body" id="lv-p" role="tabpanel" aria-live="polite">
<div class="gh-lv-stack" aria-hidden="true">${LAYERS.map((t, k) => `<div class="gh-lv-layer" data-k="${k}"><i>${megaIcon(["brand", "servers", "code", "platform"][k])}</i><span>${t}</span><em></em></div>`).join("")}</div>
<div class="gh-lv-info">${LEVELS.map((l, i) => `<div class="gh-lv-card${i ? "" : " is-on"}" data-i="${i}"${i ? " hidden" : ""}><small>${l.who}</small><b>${l.name}</b><p>${l.line}</p><a href="${l.href}" class="gh-lv-go">Explore ${l.name.toLowerCase()} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>`).join("")}</div>
</div>
<div class="gh-core">The same core systems under every level</div>
</div>`),

  why: art(`<div class="gh-talk"><div class="gh-msg">My stop was filled two pips lower. Why?</div><div class="gh-msg is-us">News spike. Here is the tick log and the fill from the bridge.</div><div class="gh-quote"><div class="gh-pay-h"><b>Your quote</b></div><p><span>Setup</span><i></i></p><p><span>Monthly hosting</span><i></i></p><p><span>CRM and portal</span><i></i></p><p><span>Optional modules</span><i></i></p><em>Every fee listed</em></div></div>`),

  who: deco(megaKit.carousel("gh-slabs", `${[["Introducing brokers", "Keep the full margin, not a rebate"], ["Educators and signal providers", "Bring a loyal audience"], ["Regional brokers", "Add a second brand"], ["Prop trading firms", "Run evaluations"], ["Investors", "Enter with a clear market thesis"]].map(([a, b], i) => `<div class="gh-slab"><span class="gh-slab-ph">${photo(PH.who[i], "", "(max-width: 767px) 92vw, 320px")}</span><svg viewBox="0 0 120 100">${PICS[i]}</svg><b>${a}</b><span>${b}</span></div>`).join("")}`, "Who typically signs up", true)),

  after: art(`<div class="gh-watchroom">${["Servers", "Tested updates", "Liquidity connections", "Your team's questions"].map((t, i) => `<div><span><i class="gh-li">${megaIcon(["servers", "code", "liquidity", "support"][i])}</i>${t}</span><svg viewBox="0 0 300 40" preserveAspectRatio="none"><path pathLength="100" style="--d:${i * -0.9}s" d="${["M0 20h60l8-14 10 28 8-14h70l8-14 10 28 8-14h118", "M0 30h70v-8h70v-8h70v-6h90", "M0 20q18-16 37 0t37 0 37 0 37 0 37 0 37 0 38 0 40 0", "M0 24h40v-10h36v10h50v-10h50v10h36v-10h40v10h48"][i]}"/></svg><em>${["Watched", "Applied", "Connected", "Answered"][i]}</em></div>`).join("")}</div>`),

  budget: art(`<div class="gh-receipt"><b>Set aside early</b><p><i class="gh-li">${megaIcon("payments")}</i>Payment provider reserves</p><p><i class="gh-li">${megaIcon("legal")}</i>Regulator renewal fees</p><p><i class="gh-li">${megaIcon("partner")}</i>Partner commissions, first months</p></div>`),
};

/** Returns the page's <main> content, or null when the copy no longer has the expected sections. */
module.exports = function homeGlb(ctx, h1, intro, sections) {
  const want = [/Actually Mean/, /Included From Day One/, /in 2 Days/, /Where Do I Fit/, /Why Work With/, /Signs Up/, /After Launch/, /Jargon/, /Budget/, /Get Started/];
  if (sections.length !== want.length || !want.every((re, i) => re.test(sections[i].title)) || sections[1].items.length !== 5) return null;
  const [mean, inc, days, fit, why, who, after, jargon, budget, start] = sections;
  // Each heading gets a gradient subheading with an icon (decoration, not page copy).
  const SUB = {
    mean: ["Your name on the front, our engineers behind it", "brand"],
    inc: ["Platforms, client area, staff tools, market access and payments", "servers"],
    days: ["From signed paperwork to your first client", "launch"],
    fit: ["Four levels, one core system underneath", "platform"],
    why: ["Dealing-desk experience and every fee in writing", "partner"],
    who: ["Five kinds of founders, one shared goal", "crm"],
    after: ["We keep watching, so you can keep selling", "servers"],
    jargon: ["Three terms you will hear in your first week", "support"],
    budget: ["The costs that surprise first-time founders", "payments"],
    start: ["One short call, then a written plan", "launch"],
  };
  const keyOf = new Map([[mean, "mean"], [inc, "inc"], [days, "days"], [fit, "fit"], [why, "why"], [who, "who"], [after, "after"], [jargon, "jargon"], [budget, "budget"], [start, "start"]]);
  const sub = (k) => deco(`<p class="gh-sub"><i>${megaIcon(SUB[k][1])}</i><span>${esc(SUB[k][0])}</span></p>`);
  const h2 = (s) => `<h2>${esc(s.title)}</h2>${sub(keyOf.get(s))}`;
  const btnIcon = [ICO.quote, ICO.about];
  const btns = deco(`<div class="gh-btns">${ctx.heroLinks.map((l, i) => `<a href="${l.href}" class="gh-btn${i ? " is-ghost" : ""}"><i class="gh-btn-ic">${ico(btnIcon[i] || ICO.arrow)}</i><span>${esc(l.label)}</span><i class="gh-btn-go">${ico(ICO.arrow)}</i></a>`).join("")}</div>`);
  const [l1, l2] = twoLines(h1);
  const quote = ctx.heroLinks[0];

  // "Perhaps you have spent years..." gets its own section: photo collage beside the copy.
  const story = `<section class="gh-story"><div class="gh-w gh-story-g">
<div class="gh-story-img">${photo(PH.story, "gh-story-main", "(max-width: 991px) 92vw, 620px")}${deco(`<div class="gh-story-inset" aria-hidden="true">${photo(PH.storyInset, "", "220px")}</div><div class="gh-story-chip" aria-hidden="true"><i>${ico(ICO.clock)}</i><span><b>Days, not months</b><small>From signed plan to first client</small></span></div>`)}</div>
<div class="gh-story-t">${deco(`<h2 class="gh-story-h">Why a Grey Label?</h2><p class="gh-sub"><i>${megaIcon("platform")}</i><span>Borrow proven infrastructure, keep your own brand</span></p>`)}${renderBlocks(intro.rest, { p })}${deco(`<ul class="gh-pts" aria-hidden="true"><li><i>${ico(ICO.server)}</i>Proven MetaTrader servers</li><li><i>${ico(ICO.crm)}</i>Ready CRM and live pricing</li><li><i>${ico(ICO.brand)}</i>Your own brand on every screen</li></ul>`)}${quote ? deco(`<a href="${quote.href}" class="gh-txt-link">${esc(quote.label)} ${ico(ICO.arrow)}</a>`) : ""}</div>
</div></section>`;

  // Banner background: three trading clips (Pexels) that cross-fade; the first poster paints at once.
  const heroBg = deco(`<div class="gh-hero-bg" aria-hidden="true"><picture class="gh-hb-poster"><source media="(max-width: 767px)" srcset="/brand/hero-bg-1-poster-m.webp"><img src="/brand/hero-bg-1-poster.webp" alt="" width="1600" height="900" fetchpriority="high"></picture>${CLIPS.map((c, i) => `<video muted playsinline preload="none" disablepictureinpicture disableremoteplayback tabindex="-1" data-src="/brand/hero-bg-${i + 1}.mp4" data-src-m="/brand/hero-bg-${i + 1}-m.mp4" data-poster="/brand/hero-bg-${i + 1}-poster.webp" data-poster-m="/brand/hero-bg-${i + 1}-poster-m.webp"></video>`).join("")}<div class="gh-hb-shade"></div></div>`);
  return `<div class="gh">
<section class="section-hero tpl-home-hero gh-hero">${heroBg}<div class="gh-hero-in"><div class="gh-hero-copy"><h1><span class="gh-l">${esc(l1)}</span> <span class="gh-l">${esc(l2)}</span></h1>${intro.lead ? `<p class="gh-lead">${intro.lead}</p>` : ""}</div>${btns}${deco(`<div class="gh-hb-nav" role="group" aria-label="Banner video">${CLIPS.map((c, i) => `<button type="button" aria-label="Show video ${i + 1}: ${c.label}"${i ? "" : ' aria-current="true"'}><i></i></button>`).join("")}</div>`)}</div></section>
<section class="gh-stage">${art(`<div class="gh-devices">${mac}${phone}</div>`)}${deco(`<p class="gh-note">Illustration with sample prices</p>`)}</section>
${story}
<section class="gh-mean"><div class="gh-w gh-2"><div class="gh-t">${h2(mean)}${asList(body(mean))}</div>${VIS.meaning}</div></section>
<section class="gh-inc"><div class="gh-w">${h2(inc)}<div class="gh-bento">${inc.items.map((it, i) => `<div class="gh-cell c${i + 1}"><div class="gh-cell-t"><h3><i class="gh-h3-ic" aria-hidden="true">${megaIcon(["platform", "crm", "support", "liquidity", "payments"][i])}</i>${esc(it.title)}</h3>${md(it.body)}</div>${VIS.included[i]}</div>`).join("")}</div></div></section>
<section class="gh-days"><div class="gh-w"><div class="gh-days-t">${h2(days)}<div>${asList(body(days))}</div></div>${VIS.days}</div></section>
<section class="gh-fit"><div class="gh-w"><div class="gh-fit-g"><div class="gh-fit-t">${h2(fit)}${body(fit)}</div>${deco(`<div class="gh-fit-ph" aria-hidden="true">${photo(PH.fit, "", "(max-width: 991px) 92vw, 560px")}<span class="gh-fit-tag"><i>${ico(ICO.brand)}</i>Same core systems at every level</span></div>`)}</div>${VIS.levels}</div></section>
<section class="gh-why"><div class="gh-w gh-2 is-rev">${VIS.why}<div class="gh-t">${h2(why)}${asList(body(why))}</div></div></section>
<section class="gh-who"><div class="gh-w"><div class="gh-days-t">${h2(who)}<div>${body(who)}</div></div>${VIS.who}</div></section>
<section class="gh-after bf-globe-host"><div class="gh-w gh-2"><div class="gh-t">${h2(after)}${asList(body(after))}</div>${VIS.after}</div></section>
<section class="gh-jar"><div class="gh-w">${h2(jargon)}<div class="gh-chain">${jargon.items.map((it, i) => `<div><h3><i class="gh-h3-ic" aria-hidden="true">${megaIcon(["liquidity", "crm", "partner"][i] || "legal")}</i>${esc(it.title)}</h3>${md(it.body)}</div>`).join("")}</div></div></section>
<section class="gh-last"><div class="gh-w gh-last-g"><div class="gh-bud"><div class="gh-t">${h2(budget)}${body(budget)}</div>${VIS.budget}</div><div class="gh-go"><div class="gh-t">${h2(start)}${body(start)}</div>${deco(`<div class="gh-go-ph" aria-hidden="true">${photo(PH.go, "", "(max-width: 991px) 92vw, 640px")}<span class="gh-sign">${tile("is-l")}${name}</span></div>`)}</div></div></section>
</div>`;
};
