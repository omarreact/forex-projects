/**
 * Home page of greylabelforex.org. The market runs on a clock, and this page sells a two-day
 * launch, so time carries the design: a live session clock in the banner and a two-day plan
 * drawn as a schedule. All copy comes from the Markdown page; illustrations sit in art()/deco().
 */
const { esc, deco, icon, html, blocksOf, listed, art, photo, link, named, matches } = require("./home-kit");

const WANT = [/Thinks Like a Broker/, /Needs on Day One/, /Count Every Dollar/, /Start the Conversation/, /^$/];
const CITIES = [["Sydney", "Australia/Sydney"], ["Tokyo", "Asia/Tokyo"], ["London", "Europe/London"], ["New York", "America/New_York"]];

const clock = deco(`<div class="lf-clock" data-clock>
<div class="lf-dial"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="128" class="face"/><g data-ticks></g><g data-arcs></g><g data-hand><path d="M150 150V44" class="hand"/><circle cx="150" cy="44" r="8" class="tip"/><circle cx="150" cy="44" r="26" class="grab" data-grab/></g><circle cx="150" cy="150" r="52" class="hub"/></svg><p class="lf-now"><b data-now>24h</b><span data-zone>Market day</span></p></div>
<div class="lf-cities"><p class="lf-state" data-state>Forex sessions</p><ul>${CITIES.map(([c, z], i) => `<li data-tz="${z}" class="s${i}"><i></i><span>${c}</span><b data-t></b><em data-s></em></li>`).join("")}</ul><small>Typical session hours, shown in your time zone</small></div><div class="lf-turn"><label for="lf-hour">Drag to see any hour</label><button type="button" class="lf-live" data-live hidden>Back to now</button><input id="lf-hour" class="mo-range" type="range" min="0" max="1435" step="5" value="720" data-scrub></div></div>`);

const SLIPS = [["Servers", "servers"], ["Licences", "legal"], ["CRMs", "crm"], ["Bridges", "bridge"], ["Payment gateways", "payments"], ["KYC checks", "id"]];
const PARTS = [["MetaTrader", "platform"], ["CRM", "crm"], ["Liquidity", "drop"], ["Payments", "payments"], ["KYC", "id"], ["Partner tools", "partner"]];
const KIT = ["platform", "crm", "layers", "partner", "drop", "payments", "id"];
const STAIR = [["/forex-grey-label/", "launch"], ["/forex-white-label/", "tune"], ["/mt-admin-license/", "servers"], ["/forex-broker-turnkey/", "layers"]];
// Pictures. Each one sits next to the subject it shows and is used once on the page.
const pic = (id, cls, sizes) => photo(id, cls, sizes || "(max-width: 700px) 92vw, 420px");
const wide = (id, cls, first) => `<img src="/brand/photos/${id}-960x540.webp" srcset="/brand/photos/${id}-960x540.webp 960w, /brand/photos/${id}-1920x1080.webp 1920w" sizes="100vw" width="1920" height="1080" alt="" class="${cls}" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const HERO = "1664353655151-9d94a9170eb0";
const TRIO = ["1758518731462-d091b0b4ed0d", "1563986768711-b3bde3dc821e", "1564457461758-8ff96e439e83"];
const STAIR_PIC = ["1559526324-593bc073d938", "1572044162444-ad60f128bdea", "1584169417032-d34e8d805e8b", "1486406146926-c627a92ad1ab"];
const KIT_PIC = ["1629339942248-45d4b10c8c2f", "1773158742082-6f26389f7492", "1460925895917-afdab827c52f", "1521791136064-7986c2920216", "1611974789855-9c2a0a7236a3", "1698128255721-f9a9ad2da830", "1655722724451-0df658a2ab23"];
const candles = (n, seed) => {
  let y = 60, s = seed, out = "";
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const d = (s / 233280 - 0.44) * 26, o = y, c = Math.max(14, Math.min(104, y - d));
    const top = Math.min(o, c), h = Math.max(3, Math.abs(o - c)), x = 8 + i * 13;
    out += `<path d="M${x + 4} ${(top - 7).toFixed(0)}v${(h + 14).toFixed(0)}"/><rect class="${c < o ? "u" : "d"}" x="${x}" y="${top.toFixed(0)}" width="8" height="${h.toFixed(0)}" rx="1"/>`;
    y = c;
  }
  return `<svg viewBox="0 0 ${n * 13 + 8} 120" preserveAspectRatio="none" class="lf-candles">${out}</svg>`;
};

module.exports = function homeGlf(ctx, h1, intro, sections) {
  if (!matches(sections, WANT)) return null;
  const [think, day, money, talk, faq] = sections;
  if (think.items.length !== 2 || day.items.length !== 1 || money.items.length !== 1) return null;
  const quote = ctx.quote.href;
  const levels = listed(think.items[0]);
  const kit = listed(day);

  return `<div class="lf">
<section class="section home-hero tpl-home-hero lf-hero">${deco(wide(HERO, "lf-hero-bg", true))}<div class="lf-w lf-hero-g"><div class="lf-hero-t"><h1 class="hero-heading">${esc(h1)}</h1>${intro.lead ? `<p class="tpl-hero-lead">${intro.lead}</p>` : ""}${deco(`<div class="lf-btns"><a class="lf-btn" href="${quote}">${icon("legal")}Get a Quote</a><a class="lf-btn is-line" href="/forex-broker-turnkey/how-it-works/">${icon("clock")}See the 2-day plan</a></div>`)}</div>${clock}</div></section>

<section class="lf-sign"><div class="lf-w lf-sign-g">${art(`<div class="lf-slips">${SLIPS.map(([t, i], k) => `<div class="lf-slip" style="--k:${k}"><i>${icon(i)}</i><span>${t}</span><u></u></div>`).join("")}<div class="lf-slip is-one"><i>${icon("check")}</i><span>One provider</span><small>Platform, portal and payments together</small></div></div>`)}<div class="lf-big">${html(intro.rest)}</div></div></section>

<section class="lf-think"><div class="lf-w"><div class="lf-think-g"><h2>${esc(think.title)}</h2><div class="lf-copy">${html(blocksOf(think))}</div></div>
${deco(`<div class="lf-trio">${TRIO.map((id, k) => `<figure>${pic(id, "", k === 1 ? "(max-width: 700px) 92vw, 620px" : "(max-width: 700px) 46vw, 320px")}</figure>`).join("")}</div>`)}
${deco(`<div class="lf-wire all" role="group" aria-label="Systems, tap to switch on or off">${PARTS.map(([t, i], k) => `<button type="button" class="lf-part" style="--k:${k}" aria-pressed="true"><i>${icon(i)}</i><span>${t}</span></button>`).join("")}<div class="lf-bus" aria-hidden="true"><i></i></div><div class="lf-brand"><img src="/brand/art/symbol.svg" width="34" height="34" alt=""><b>Your brokerage</b><em data-note>Configured and connected</em></div></div>`)}</div></section>

<section class="lf-levels"><div class="lf-w"><div class="lf-levels-h"><h3>${esc(think.items[0].title)}</h3>${html(levels.before)}</div>
${deco(`<div class="lf-climb"><label for="lf-climb">How much do you want included?</label><input id="lf-climb" class="mo-range" type="range" min="0" max="3" step="1" value="0" data-climb></div>`)}<ol class="lf-stairs">${levels.items.map((t, k) => { const n = named(t); return `<li style="--k:${k}"><div class="lf-step">${deco(`<div class="lf-step-ph">${pic(STAIR_PIC[k], "", "(max-width: 700px) 78vw, 320px")}</div>`)}<i class="lf-ic" aria-hidden="true">${icon(STAIR[k][1])}</i><h4>${n.name}</h4><p>${n.rest}</p>${deco(link(STAIR[k][0], `See ${n.name.toLowerCase()}`, "lf-more"))}</div></li>`; }).join("")}</ol>
<div class="lf-levels-e">${html(levels.after)}</div></div></section>

<section class="lf-mt"><div class="lf-w lf-mt-g"><div class="lf-mt-t"><h3>${esc(think.items[1].title)}</h3>${html(blocksOf(think.items[1]))}</div>
${deco(`<div class="lf-desk">${pic("1649003515353-c58a239cf662", "lf-desk-bg", "(max-width: 900px) 92vw, 720px")}<div class="lf-term" data-pick="both"><div class="lf-seg" role="group" aria-label="Show platform"><button type="button" data-v="mt4" aria-pressed="false">MT4</button><button type="button" data-v="mt5" aria-pressed="false">MT5</button><button type="button" data-v="both" aria-pressed="true">Both</button></div><div class="lf-wins" aria-hidden="true"><div class="lf-win w4"><p><b>MT4</b><span>Expert advisors</span></p>${candles(22, 41)}</div><div class="lf-win w5"><p><b>MT5</b><span>Indices, stock CFDs, crypto</span></p>${candles(22, 977)}</div></div><div class="lf-portal" aria-hidden="true">${icon("crm")}<b>One client portal</b><span>For either platform, or both</span></div></div></div>`)}</div></section>

<section class="lf-kit"><div class="lf-w"><div class="lf-kit-h"><h2>${esc(day.title)}</h2>${html(kit.before)}</div><ul class="lf-kit-l">${kit.items.map((t, k) => `<li>${deco(pic(KIT_PIC[k], "lf-kit-ph", k ? "(max-width: 560px) 92vw, 320px" : "(max-width: 700px) 92vw, 640px"))}<i class="lf-ic" aria-hidden="true">${icon(KIT[k])}</i><span>${t}</span>${k === 0 ? art(`<div class="lf-devs"><i>${icon("desktop")}</i><i>${icon("web")}</i><i>${icon("mobile")}</i></div>${candles(30, 311)}`) : ""}</li>`).join("")}</ul><div class="lf-kit-e">${html(kit.after)}</div></div></section>

<section class="lf-plan"><div class="lf-w"><div class="lf-plan-t"><div><h3>${esc(day.items[0].title)}</h3>${deco(`<div class="lf-plan-ph">${pic("1542744173-8e7e53415bb0")}</div>`)}</div><div class="lf-cols">${html(blocksOf(day.items[0]))}</div></div>
${deco(`<div class="lf-gantt" data-run><div class="mo-run"><button type="button" class="mo-play" data-play aria-label="Play"></button><input class="mo-range" type="range" min="0" max="1000" value="1000" data-range aria-label="Move through the launch plan"><span class="mo-out" data-out>After day 2</span></div><div aria-hidden="true" class="lf-rows"><p class="gh"><span></span><b>Day 1</b><b>Day 2</b><em>Weeks after</em></p>${[["Trading groups", "tune", 0, 24], ["Liquidity connected", "drop", 12, 22], ["Portal branded", "brand", 22, 22], ["Tested with your team", "check", 40, 20]].map((x) => [...x, ""]).concat([["Company registration", "building", 4, 74, "ext"], ["Licences", "legal", 4, 94, "ext"], ["Bank accounts", "bank", 14, 80, "ext"]]).map(([t, i, a, w, c]) => `<p class="${c}" data-a="${a}" data-w="${w}" style="--x:${a}%;--w:${w}%"><span>${icon(i)}${t}</span><i></i></p>`).join("")}<u class="lf-head"></u></div><p class="gk" aria-hidden="true"><span class="a">Our work</span><span class="b">Regulators and banks, run in parallel. Bar lengths are illustrative</span></p></div>`)}</div></section>

<section class="lf-money"><div class="lf-w lf-money-g"><div class="lf-money-ph">${deco(photo("1521791055366-0d553872125f", "", "(max-width: 900px) 92vw, 560px"))}${art(`<div class="lf-spend"><b>Where a new broker's money goes</b><p>${icon("megaphone")}Marketing<em>Now</em></p><p>${icon("risk")}Compliance<em>Now</em></p><p>${icon("user")}Client acquisition<em>Now</em></p><p class="off">${icon("servers")}Enterprise software<em>Later</em></p></div>`)}</div><div class="lf-money-t"><h2>${esc(money.title)}</h2>${html(blocksOf(money))}</div></div></section>

<section class="lf-help"><div class="lf-w lf-help-g"><div><h3>${esc(money.items[0].title)}</h3>${html(blocksOf(money.items[0]))}</div>${deco(`<div class="lf-help-r">${pic("1626863905121-3b0c0ed7b94c", "lf-help-ph", "(max-width: 900px) 92vw, 640px")}<div class="lf-chat" aria-hidden="true">${["Can you add a new symbol?", "Please switch on a payment method.", "This group needs adjusting."].map((q, k) => `<p style="--k:${k}"><i>${icon("user")}</i><span>${q}</span><em><u></u><u></u><u></u><b>${icon("check")}Done</b></em></p>`).join("")}</div></div>`)}</div></section>

<section class="lf-talk">${deco(wide("1575516478880-7dfb1a114073", "lf-talk-bg"))}<div class="lf-w lf-talk-g"><div><h2>${esc(talk.title)}</h2>${html(blocksOf(talk))}</div>
${deco(`<form class="lf-ask" action="${quote}" method="get"><p><label for="lf-where">${icon("web")}Where do you want to operate?</label><input id="lf-where" name="region" type="text" autocomplete="country-name" placeholder="Country or region"></p><fieldset><legend>${icon("platform")}Which platform?</legend><div>${["MT4", "MT5", "Both", "Not sure yet"].map((v, i) => `<label><input type="radio" name="platform" value="${v}"${i === 3 ? " checked" : ""}><span>${v}</span></label>`).join("")}</div></fieldset><fieldset><legend>${icon("clock")}When would you like to launch?</legend><div>${["Within 1 month", "1 to 3 months", "3 to 6 months", "Just researching"].map((v, i) => `<label><input type="radio" name="timeline" value="${v}"${i ? "" : " checked"}><span>${v}</span></label>`).join("")}</div></fieldset><button type="submit" class="lf-btn">Continue to your quote${icon("arrow")}</button></form>`)}</div></section>

<section class="lf-faq"><div class="lf-w lf-faq-g">${deco(`<div class="lf-faq-h"><h2>Frequently asked questions</h2><a href="/faq/" class="lf-more">All questions${icon("arrow")}</a><div class="lf-faq-ph">${pic("1758518730151-cf64fddb4f0a")}</div></div>`)}<div>${faq.items.map((it) => `<div class="lf-q"><div class="lf-q-t" data-faq-q role="button" tabindex="0" aria-expanded="false"><h3>${esc(it.title)}</h3><i aria-hidden="true"></i></div><div class="tpl-faq-a">${html(blocksOf(it))}</div></div>`).join("")}</div></div></section>
</div>`;
};
