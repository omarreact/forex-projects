/**
 * The home banner of forexbrokertech.net: a slider with centred words over full-width photos.
 * The first slide carries the page's own headline; the others are short cuts to what the page
 * covers, so they are wrapped in deco(). Behaviour: scripts/brand/home-fbt.js. Styles: "banner
 * slider" in scripts/brand/home-fbt.css. Photos: refarence/photos, 1920x1080 and 960x540.
 */
const { esc, deco } = require("./shared");
const { icon } = require("./icons");

// tab name, tab icon, headline, text, [button, page, icon] twice
const SLIDES = [
  { tab: "Move fast", ic: "launch", btns: [["Get a Quote", "/get-quote/", "legal"], ["Ask for a live demo", "/contact/", "play"]] },
  { tab: "2 day launch", ic: "clock", title: "Your Brokerage, Set Up in Two Days", text: "Day one we build and brand your environment. Day two we test every client journey and hand over access.", btns: [["See the process", "/forex-broker-turnkey/how-it-works/", "clock"], ["Get a Quote", "/get-quote/", "legal"]] },
  { tab: "Four models", ic: "layers", title: "Start With the Model That Fits You", text: "Grey label, white label, your own admin license or a full turnkey brokerage. Upgrade without starting over.", btns: [["Compare the labels", "/forex-white-label/vs-grey-label/", "scale"], ["See pricing", "/pricing/", "coins"]] },
  { tab: "All connected", ic: "liquidity", title: "Every System, Already Connected", text: "MT4 and MT5, liquidity, CRM, payments and risk tools that share data from the first day.", btns: [["Trading platforms", "/trading-platforms/", "platform"], ["Forex CRM", "/forex-crm/", "crm"]] },
];
const PICS = ["1758260193408-3d7164c318b0", "1621831337128-35676ca30868", "1554469384-e58fac16e23a", "1655993810480-c15dccf9b3a0"];

const photo = (id, first) => `<img src="/brand/photos/${id}-1920x1080.webp" srcset="/brand/photos/${id}-960x540.webp 960w, /brand/photos/${id}-1920x1080.webp 1920w" sizes="(max-width: 640px) 150vw, 100vw" width="1920" height="1080" alt="" class="hs-img"${first ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
const buttons = (list) => `<div class="bt-btns">${list.map(([t, h, i], k) => `<a class="bt-btn${k ? " is-line" : ""}" href="${h}">${icon(i)}${t}</a>`).join("")}</div>`;

module.exports = (h1, lead) => {
  const n = SLIDES.length;
  const words = (s, k) => k ? deco(`<p class="hs-h">${s.title}</p><p class="hs-p">${s.text}</p>${buttons(s.btns)}`) : `<h1 class="hs-h">${esc(h1)}</h1>${lead ? `<p class="hs-p">${lead}</p>` : ""}${deco(buttons(s.btns))}`;
  return `<section class="hs" data-hs role="region" aria-roledescription="carousel" aria-label="Highlights">` +
    deco(`<div class="hs-bg" aria-hidden="true">${SLIDES.map((s, k) => `<div class="hs-ph${k ? "" : " on"}">${photo(PICS[k], !k)}</div>`).join("")}</div>`) +
    `<div class="bt-w hs-w">${SLIDES.map((s, k) => `<div class="hs-s${k ? "" : " on"}" role="group" aria-roledescription="slide" aria-label="${k + 1} of ${n}">${words(s, k)}</div>`).join("")}</div>` +
    deco(`<button type="button" class="hs-ar is-prev" aria-label="Previous slide">${icon("arrow")}</button><button type="button" class="hs-ar is-next" aria-label="Next slide">${icon("arrow")}</button>` +
      `<div class="bt-w hs-nav"><div class="hs-tabs">${SLIDES.map((s, k) => `<button type="button" class="hs-tab${k ? "" : " on"}" aria-label="Slide ${k + 1}: ${s.tab}"${k ? "" : ' aria-current="true"'}><u></u>${icon(s.ic)}<span>${s.tab}</span></button>`).join("")}</div><button type="button" class="hs-stop" aria-label="Pause the slider"><i></i></button></div>`) +
    `</section>`;
};
