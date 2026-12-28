/**
 * Home page of forexbrokertechnology.com. A supplier page for operations people: ruled ledger
 * lines, real tables and a console, in navy, emerald and royal blue. Every section has its own
 * layout. All copy comes from the Markdown page; illustrations sit in art()/deco().
 */
const { esc, deco, icon, html, blocksOf, listed, art, photo, link, matches } = require("./home-kit");

const WANT = [/Innovation Meets/, /Worldwide Choose/, /Core Strength/, /Our Solutions/, /Measurable Value/, /Performance You Can Trust/, /Technology Partnership/, /Makes Us Different/, /Help You Scale/, /Client Results/, /Pricing Packages/, /You Get$/, /Stronger Brokerage/, /^Forex Broker Technology$/];
const FLOW = [["Price feed", "feed", "Live", "Spiking"], ["Bridge", "bridge", "Routing", "Rerouting"], ["MT4 / MT5 server", "servers", "Synced", "Holding"], ["Risk engine", "risk", "Watching", "Alerting"], ["CRM and payments", "crm", "Connected", "Connected"]];
const GROUP = ["mt", "mt", "mt", "mt", "risk", "risk", "risk", "mt", "web", "web", "web"];
const WHY = ["servers", "feed", "team", "web", "support", "risk"];
const PAGES = [["/mt4-integrations/", "plug"], ["/mt5-integrations/", "platform"], ["/mt5-data-feeds/", "feed"], ["/mt5-manager-api/", "code"], ["/liquidity-solution/", "drop"], ["/risk-management/", "risk"], ["/bridge/", "bridge"], ["/dedicated-server-mt5/", "servers"], ["/forex-web-design/", "web"], ["/logo-design/", "brand"], ["/forex-seo-services/", "search"]];
const STAT = { Years: "clock", Global: "web", Uptime: "servers", Technical: "team", Support: "support" };
const ROLES = ["user", "code", "gauge", "grow"];
const GET = ["layers", "web", "coins", "check", "risk", "grow"];
const GO = [["/get-quote/", "chat"], ["/get-quote/", "play"], ["/get-quote/", "launch"]];

/** "**Name** rest" -> name and rest, words unchanged. */
const bold = (h) => {
  const m = h.replace(/^[^<]*?(?=<strong>)/, "").match(/^<strong>([\s\S]*?)<\/strong>:?\s*([\s\S]*)$/);
  return m ? { name: m[1], rest: m[2] } : { name: h, rest: "" };
};
const tableOf = (s) => blocksOf(s).find((b) => b.t === "table");
const others = (s) => blocksOf(s).filter((b) => b.t !== "table");

// Banner slides after the first one. Each has its own picture: a hub, a route and a list of places.
const SLIDES = [
  { tab: "Integrations", title: "Connect MT4 and MT5 to everything you run", text: "CRM, payments, price feeds and liquidity work with your trading servers, so your team stops copying data between systems.", go: ["/mt5-integrations/", "See MT5 integrations"], also: ["/mt4-integrations/", "MT4 integrations"], photo: "1558494949-ef010cbdcc31",
    card: `<div class="ts-hub"><b>MT4 / MT5</b>${[["CRM", "crm"], ["Payments", "payments"], ["Price feed", "feed"], ["Liquidity", "drop"]].map(([t, i], k) => `<span style="--k:${k}">${icon(i)}${t}</span>`).join("")}</div>` },
  { tab: "Liquidity and risk", title: "Route every order and watch the risk", text: "The bridge sends orders to your liquidity providers while group rules and alerts keep your exposure in view.", go: ["/bridge/", "See the bridge"], also: ["/risk-management/", "Try a risk rule"], photo: "1451187580459-43490279c0fa",
    card: `<ol class="ts-route">${[["Trader places an order", "user"], ["Bridge routes it", "bridge"], ["Provider fills it", "drop"], ["Risk rules keep watch", "risk"]].map(([t, i], k) => `<li style="--k:${k}"><i>${icon(i)}</i>${t}</li>`).join("")}</ol>` },
  { tab: "Company formation", title: "Set up the company behind your brokerage", text: "Get help with incorporation, licensing steps and ongoing corporate services in the jurisdiction you choose.", go: ["/company-formation/", "See company formation"], also: ["/get-quote/", "Ask a question"], photo: "1521791055366-0d553872125f",
    card: `<ul class="ts-places">${[["Saint Lucia", "/saintlucia-company-formation/"], ["Comoros", "/comoros-company-formation/"], ["Mauritius", "/mauritius-company-formation/"]].map(([t, h]) => `<li><a href="${h}">${icon("building")}${t}${icon("arrow")}</a></li>`).join("")}</ul>` },
];
const TABS = ["One ecosystem", ...SLIDES.map((s) => s.tab)];
const slideText = (s, i) => `<div class="ts-t" data-t="${i + 1}"><h2 class="ts-h">${s.title}</h2><p>${s.text}</p><div class="tc-btns"><a class="tc-btn" href="${s.go[0]}">${s.go[1]}${icon("arrow")}</a><a class="tc-btn is-line" href="${s.also[0]}">${s.also[1]}</a></div></div>`;
const slidePic = (s, i) => `<div class="ts-v ts-pic" data-v="${i + 1}">${photo(s.photo, "", "(max-width: 900px) 92vw, 600px")}<div class="ts-card">${s.card}</div></div>`;
const controls = `<div class="ts-nav" hidden><div class="ts-tabs" role="group" aria-label="Choose a slide">${TABS.map((t, i) => `<button type="button" data-go="${i}"${i ? "" : ' aria-current="true"'}><i><u></u></i><span>${t}</span></button>`).join("")}</div><div class="ts-btns"><button type="button" data-step="-1" aria-label="Previous slide">${icon("arrow")}</button><button type="button" data-auto aria-label="Pause slides"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="on" d="M9 6v12M15 6v12"/><path class="off" d="M8 5l11 7-11 7z"/></svg></button><button type="button" data-step="1" aria-label="Next slide">${icon("arrow")}</button></div><p class="tc-sr" aria-live="polite" data-now></p></div>`;

module.exports = function homeFbtc(ctx, h1, intro, sections) {
  if (!matches(sections, WANT)) return null;
  const [meet, why, core, sol, value, perf, partner, diff, scale, results, price, get, ready, last] = sections;
  const quote = ctx.quote.href;
  const l = { why: listed(why, "ul"), core: listed(core, "ul"), value: listed(value, "ul"), partner: listed(partner, "ul"), results: listed(results, "ol"), get: listed(get, "ul"), ready: listed(ready, "ol") };
  const stats = tableOf(perf), versus = tableOf(diff), plans = tableOf(price);
  const items = sol.items.length === 1 ? blocksOf(sol.items[0]).filter((b) => b.t === "p").map((b) => bold(b.html)) : [];
  const isStep = (b) => b.t === "p" && /<strong>/.test(b.html) && /^\d/.test(b.html.trim());
  const steps = blocksOf(scale).filter(isStep);
  if (!stats || !versus || !plans || items.length !== 11 || steps.length !== 4 || l.ready.items.length !== 3 || !l.results.items.length) return null;
  const scaleEnd = blocksOf(scale).filter((b) => !isStep(b));

  return `<div class="tc">
<section class="tc-hero ts" data-slides aria-label="Highlights" aria-roledescription="carousel"><div class="tc-w ts-g"><div class="ts-texts"><div class="ts-t is-on" data-t="0"><h1>${esc(h1).replace(/\S+-\S+/g, '<span class="tc-nb">$&</span>')}</h1>${intro.lead ? `<p>${intro.lead}</p>` : ""}${deco(`<div class="tc-btns"><a class="tc-btn" href="${quote}">${icon("legal")}Get a Quote</a><a class="tc-btn is-line" href="/our-solution/">${icon("layers")}See our solutions</a></div>`)}</div>${deco(SLIDES.map(slideText).join(""))}</div>
${deco(controls)}
<div class="ts-pics">${deco(`<div class="ts-v is-on" data-v="0"><div class="tc-con" data-con><div class="tc-con-h"><img src="/brand/art/symbol.svg" width="26" height="26" alt=""><b>Operations</b><span>Illustration</span></div><ol aria-hidden="true">${FLOW.map(([t, i, s, w], k) => `<li data-calm="${s}" data-busy="${w}"><i>${icon(i)}</i><b>${t}</b><svg viewBox="0 0 120 28" preserveAspectRatio="none"><path d="M0 14H120"/></svg><em>${s}</em></li>`).join("")}</ol><div class="tc-con-f"><p aria-live="polite" data-say>One unified ecosystem</p><button type="button" data-spike>${icon("feed")}Send a market spike</button></div></div></div>${SLIDES.map(slidePic).join("")}`)}</div></div></section>
${intro.rest.length ? `<div class="tc-w">${html(intro.rest)}</div>` : ""}
<section class="tc-meet"><div class="tc-w tc-meet-g"><h2>${esc(meet.title)}</h2><div>${html(blocksOf(meet))}</div></div><div class="tc-w">${deco(`<div class="tc-meet-ph">${photo("1564457461758-8ff96e439e83", "", "(max-width: 1300px) 92vw, 1280px", true)}</div>`)}</div></section>

<section class="tc-why"><div class="tc-w"><h2>${esc(why.title)}</h2>${html(l.why.before)}<ul>${l.why.items.map((t, k) => `<li><i aria-hidden="true">${icon(WHY[k % 6])}</i>${t}</li>`).join("")}</ul><div class="tc-end">${html(l.why.after)}</div></div></section>

<section class="tc-core"><div class="tc-w tc-core-g"><div><h2>${esc(core.title)}</h2>${html(l.core.before)}<ul>${l.core.items.map((t, k) => `<li>${art(icon(["launch", "grow", "target", "report"][k % 4]), "tc-in")}${t}</li>`).join("")}</ul>${html(l.core.after)}</div>
${deco(`<div class="tc-mix"><button type="button" class="tc-sw" data-mix aria-pressed="true"><span>Separate vendors</span><i></i><span>One stack</span></button><div class="tc-merge one" aria-hidden="true"><div class="tc-loose">${[["Feeds", "feed"], ["Hosting", "servers"], ["Website", "web"], ["Bridge", "bridge"]].map(([t, i], k) => `<span style="--k:${k}">${icon(i)}${t}</span>`).join("")}</div><svg viewBox="0 0 400 150" preserveAspectRatio="none"><path d="M50 0v55q0 20 20 20h110q20 0 20 20v55"/><path d="M150 0v45q0 20 20 20h10q20 0 20 20v65"/><path d="M250 0v45q0 20-20 20h-10q-20 0-20 20v65"/><path d="M350 0v55q0 20-20 20H220q-20 0-20 20v55"/></svg><div class="tc-one"><img src="/brand/art/symbol.svg" width="30" height="30" alt=""><b data-one="One unified stack" data-many="Your team in the middle">One unified stack</b><small data-one="One team responsible for all of it" data-many="Four vendors, four contracts">One team responsible for all of it</small></div></div></div>`)}</div></section>

<section class="tc-sol"><div class="tc-w"><div class="tc-sol-h"><h2>${esc(sol.title)}</h2><h3>${esc(sol.items[0].title)}</h3></div>${deco(`<div class="tc-pick mo-chips" data-filter role="group" aria-label="Show solutions" hidden>${[["all", "All"], ["mt", "MT4 and MT5"], ["risk", "Liquidity and risk"], ["web", "Website and brand"]].map(([v, n], i) => `<button type="button" class="mo-chip" data-v="${v}" aria-pressed="${i ? "false" : "true"}">${n}</button>`).join("")}</div>`)}<div class="tc-dir">${items.map((it, k) => `<a href="${PAGES[k][0]}" data-g="${GROUP[k]}"><i aria-hidden="true">${icon(PAGES[k][1])}</i><h4>${it.name}</h4><p>${it.rest}</p>${art(icon("arrow"), "tc-go")}</a>`).join("")}</div></div></section>

<section class="tc-val"><div class="tc-w tc-val-g"><div><h2>${esc(value.title)}</h2>${html(l.value.before)}</div><ul data-in>${l.value.items.map((t, k) => `<li style="--k:${k}">${art(`<svg viewBox="0 0 90 40"><path d="${k === 2 ? "M3 5l20 9 18-3 18 14 26 9" : ["M3 36l20-8 18 3 18-14L85 5", "M3 34h22l14-12h20L85 6", "", "M3 36c30 0 34-4 48-14S70 5 85 5"][k]}"/></svg>`, "tc-tr")}<span>${t}</span></li>`).join("")}</ul><div class="tc-end">${html(l.value.after)}</div></div></section>

<section class="tc-perf"><div class="tc-w"><div class="tc-perf-h"><h2>${esc(perf.title)}</h2>${html(others(perf))}</div><table><thead><tr>${stats.head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${stats.rows.map((r) => `<tr><th scope="row"><i aria-hidden="true">${icon(STAT[r[0].split(" ")[0]] || "check")}</i>${r[0]}</th><td>${r[1]}</td></tr>`).join("")}</tbody></table></div></section>

<section class="tc-part"><div class="tc-w tc-part-g"><div class="tc-part-ph">${deco(photo("1522071820081-009f0129c71c", "", "(max-width: 900px) 92vw, 620px"))}</div><div><h2>${esc(partner.title)}</h2>${html(l.partner.before)}<ul>${l.partner.items.map((t, k) => `<li><i aria-hidden="true">${icon(ROLES[k % 4])}</i>${t}</li>`).join("")}</ul>${html(l.partner.after)}</div></div></section>

<section class="tc-diff"><div class="tc-w"><h2>${esc(diff.title)}</h2><table><thead><tr>${versus.head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${versus.rows.map((r) => `<tr><td><i class="no" aria-hidden="true"></i>${r[0]}</td><td>${art(icon("check"), "tc-in")}${r[1]}</td></tr>`).join("")}</tbody></table><div class="tc-end">${html(others(diff))}</div></div></section>

<section class="tc-scale"><div class="tc-w"><h2>${esc(scale.title)}</h2><ol data-in>${steps.map((s, k) => { const b = bold(s.html); return `<li style="--k:${k}"><b aria-hidden="true" class="tc-no">${k + 1}</b><div><h3>${b.name}</h3><p>${b.rest}</p></div></li>`; }).join("")}</ol><div class="tc-end">${html(scaleEnd)}</div></div></section>

<section class="tc-res"><div class="tc-w"><div class="tc-res-h"><h2>${esc(results.title)}</h2>${html(l.results.before)}</div><ol>${l.results.items.map((t, k) => { const b = bold(t); return `<li><i aria-hidden="true">${icon(["servers", "gauge", "partner"][k % 3])}</i><h3>${b.name}</h3><p>${b.rest}</p></li>`; }).join("")}</ol><div class="tc-end">${html(l.results.after)}</div></div></section>

<section class="tc-price"><div class="tc-w"><h2>${esc(price.title)}</h2>${html(others(price).slice(0, 1))}${deco(`<div class="tc-pick mo-chips" data-plan role="group" aria-label="Who is it for?" hidden>${plans.rows.map((r, k) => `<button type="button" class="mo-chip" data-v="${k}" aria-pressed="${k === 1 ? "true" : "false"}">${r[1]}</button>`).join("")}</div>`)}<div class="tc-plans">${deco(`<p class="tc-sr">${plans.head.join(", ")}</p>`)}${plans.rows.map((r, k) => `<div class="tc-plan p${k + 1}"><h3>${r[0]}</h3><p class="tc-for">${k ? deco(plans.head[1]) : plans.head[1]} <b>${r[1]}</b></p><ul>${r[2].split(/\s*\+\s*/).map((x) => `<li>${art(icon("check"), "tc-in")}${x}</li>`).join("")}</ul>${deco(link(quote, "Ask for this plan", "tc-more"))}</div>`).join("")}</div><div class="tc-end">${html(others(price).slice(1))}</div></div></section>

<section class="tc-get"><div class="tc-w tc-get-g"><div><h2>${esc(get.title)}</h2>${html(l.get.before)}<div class="tc-end">${html(l.get.after)}</div></div><ul>${l.get.items.map((t, k) => `<li><i aria-hidden="true">${icon(GET[k % 6])}</i>${t}</li>`).join("")}</ul></div></section>

<section class="tc-ready"><div class="tc-w tc-ready-g"><div><h2>${esc(ready.title)}</h2>${html(l.ready.before)}</div><div class="tc-acts">${l.ready.items.map((t, k) => { const b = bold(t); return `<a href="${GO[k][0]}"><i aria-hidden="true">${icon(GO[k][1])}</i><span><b>${b.name}</b> ${b.rest}</span>${art(icon("arrow"), "tc-go")}</a>`; }).join("")}</div></div></section>

<section class="tc-last">${deco(`<div class="tc-last-bg" aria-hidden="true">${photo("1449157291145-7efd050a4d0e", "", "100vw", true)}</div>`)}<div class="tc-w"><h2>${esc(last.title)}</h2>${html(blocksOf(last))}</div></section>
</div>`;
};
