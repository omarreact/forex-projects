/**
 * Real photography for this site, following the ForexGreyLabel.io build
 * (omarreact/ForexGreyLabel.io). Files live in refarence/photos/ as <id>-<w>x<h>.webp;
 * catalog.json holds each photo's alt text and sizes. File names are Unsplash photo IDs.
 *
 * pick(topic, brandKey, used) returns the photo whose subject matches the section's topic,
 * offset per brand so the four sites do not show the same picture for the same topic,
 * and avoiding photos already used on the page.
 */
const path = require("path");
const CAT = require(path.join(__dirname, "..", "..", "refarence", "photos", "catalog.json"));

/** True when the catalog lists this size of the photo. */
const hasSize = (id, size) => !!CAT[id] && CAT[id].sizes.includes(size);
const CAT_BIG = (id) => hasSize(id, "1920x1080");

const P = {
  platform: ["1768055104895-e6185762f2a9", "1611974789855-9c2a0a7236a3", "1767424412548-1a1ac7f4b9bc", "1689732888407-310424e3a372", "1563986768711-b3bde3dc821e", "1590283603385-17ffb3a7f29f", "1649003515353-c58a239cf662", "1768055104929-cf2317674a80", "1629339942248-45d4b10c8c2f"],
  mobile: ["1642052502780-8ee67e3bf930", "1645226880663-81561dcab0ae", "1612178991541-b48cc8e92a4d"],
  crm: ["1551288049-bebda4e38f71", "1460925895917-afdab827c52f", "1526628953301-3e589a6a8b74", "1504868584819-f8e8b4b6d7e3", "1579226905180-636b76d96082"],
  liquidity: ["1451187580459-43490279c0fa", "1612178991541-b48cc8e92a4d", "1590283603385-17ffb3a7f29f", "1645226880663-81561dcab0ae"],
  payments: ["1556740714-a8395b3bf30f", "1559526324-593bc073d938", "1563013544-824ae1b704d3"],
  risk: ["1614064641938-3bbee52942c7", "1550751827-4bd374c3f58b", "1526628953301-3e589a6a8b74"],
  servers: ["1762163516269-3c143e04175c", "1584169417032-d34e8d805e8b", "1564457461758-8ff96e439e83", "1558494949-ef010cbdcc31"],
  launch: ["1522071820081-009f0129c71c", "1517048676732-d65bc937f952", "1542744173-8e7e53415bb0", "1600880292203-757bb62b4baf"],
  legal: ["1450101499163-c8848c66ca85", "1758518731462-d091b0b4ed0d", "1521791055366-0d553872125f", "1449157291145-7efd050a4d0e"],
  support: ["1626863905121-3b0c0ed7b94c", "1553775282-20af80779df7"],
  brand: ["1467232004584-a241de8bcf5d", "1572044162444-ad60f128bdea", "1499951360447-b19be8fe80f5", "1555949963-ff9fe0c870eb"],
  partner: ["1521791136064-7986c2920216", "1600880292203-757bb62b4baf", "1517048676732-d65bc937f952", "1542744173-8e7e53415bb0"],
  code: ["1555949963-ff9fe0c870eb", "1550751827-4bd374c3f58b", "1499951360447-b19be8fe80f5"],
};

// Photos added for greylabelbroker.com so no page repeats a picture: catalog.json holds each one's topic.
// (Only the one-photo-once sites use them; the other sites keep their original pools.)
const PX = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.slice()]));
for (const [id, v] of Object.entries(CAT)) if (v.topic && v.topic !== "wide" && PX[v.topic] && !PX[v.topic].includes(id)) PX[v.topic].push(id);
// Wide pictures (skylines, buildings, networks) for page and section backgrounds: every photo with a 1920 file.
const WIDE = Object.keys(CAT).filter((id) => CAT[id].topic === "wide").concat(Object.keys(CAT).filter((id) => CAT[id].topic !== "wide" && CAT_BIG(id)));

const TOPICS = [
  [/liquidit|bridge|a-book|b-book|hybrid|prime of prime|\bpop\b|execution|aggregat|spread/i, "liquidity"],
  [/payment|deposit|withdraw|\bpsp|gateway|merchant|wallet|card/i, "payments"],
  [/risk|exposure|margin|security|secure|fraud|protect/i, "risk"],
  [/licen[cs]e|regulat|jurisdiction|company formation|offshore|incorporat|legal|terms|privacy|disclosure|saint lucia|comoros|mauritius|compliance|kyc/i, "legal"],
  [/crm|client|portal|back.?office|admin|\bib\b|affiliate|report|analytic|dashboard|account/i, "crm"],
  [/server|hosting|infrastructure|uptime|data.?feed|latency|cloud|scal|datacent|redundan/i, "servers"],
  [/plugin|\bapi\b|integration|manager api|code|developer|copy trading|pamm|mam/i, "code"],
  [/mobile|ios|android|\bapp\b|phone/i, "mobile"],
  [/brand|logo|website|web design|seo|marketing|design/i, "brand"],
  [/support|contact|help|team|talk|quote|consult/i, "support"],
  [/launch|day|week|step|process|setup|start|timeline|onboard|how it works|get started|turnkey/i, "launch"],
  [/partner|about|why choose|who we|testimonial|review|trust/i, "partner"],
  [/platform|mt4|mt5|metatrader|ctrader|terminal|trader|trading|white label|grey label|forex/i, "platform"],
];

const OFFSET = {
  glb: 0
};

function topicOf(text) {
  for (const [re, k] of TOPICS) if (re.test(text || "")) return k;
  return "platform";
}

/** Small stable number from a page address, so each page starts at a different photo. */
function seed(href) {
  let h = 0;
  for (const c of String(href || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 97;
}

function pick(text, brandKey, used, n) {
  if (UNIQUE[brandKey]) return pickUnique(text, brandKey, used, n);
  const pool = P[topicOf(text)];
  const off = (OFFSET[brandKey] || 0) + (n || 0);
  for (let i = 0; i < pool.length; i++) {
    const id = pool[(off + i) % pool.length];
    if (!used.has(id)) return id;
  }
  // Every photo of that topic is on the page already: borrow from the general pools.
  for (const key of ["platform", "crm", "launch", "servers", "partner", "brand"]) {
    const other = P[key];
    for (let i = 0; i < other.length; i++) {
      const id = other[(off + i) % other.length];
      if (!used.has(id)) return id;
    }
  }
  return pool[off % pool.length];
}

// greylabelbroker.com shows each photo once on the whole site: a picture claimed by one page,
// menu or background is never picked again. The home page's own pictures are claimed up front.
const UNIQUE = { glb: new Set(["1768055104895-e6185762f2a9", "1642052502780-8ee67e3bf930", "1758518731462-d091b0b4ed0d", "1521791136064-7986c2920216", "1542744173-8e7e53415bb0", "1449157291145-7efd050a4d0e", "1767424412548-1a1ac7f4b9bc", "1600880292203-757bb62b4baf", "1626863905121-3b0c0ed7b94c", "1522071820081-009f0129c71c", "1584169417032-d34e8d805e8b"]) };
const ONCE = new Map();
const ORDER = ["platform", "crm", "launch", "partner", "brand", "support", "legal", "code", "mobile", "payments", "liquidity", "servers", "risk"];
function pickUnique(text, brandKey, used, n) {
  const taken = UNIQUE[brandKey];
  const ok = (id) => !taken.has(id) && !(used && used.has(id));
  const first = topicOf(text);
  for (const key of [first].concat(ORDER.filter((k) => k !== first))) {
    const pool = PX[key];
    for (let i = 0; i < pool.length; i++) {
      const id = pool[((n || 0) + i) % pool.length];
      if (ok(id)) { taken.add(id); return id; }
    }
  }
  const spare = Object.keys(CAT).find((id) => ok(id) && (CAT[id].sizes || []).includes("1000x750"));
  if (spare) { taken.add(spare); return spare; }
  throw new Error("photo library exhausted: add more photos to refarence/photos");
}
/** A background picture (has a 1920 file), never used anywhere else on the site. */
function pickWide(brandKey, n) {
  const taken = UNIQUE[brandKey];
  for (let i = 0; i < WIDE.length; i++) {
    const id = WIDE[((n || 0) + i) % WIDE.length];
    if (!taken.has(id)) { taken.add(id); return id; }
  }
  return pickUnique("", brandKey, null, n);
}
/** The same choice every time for one fixed slot (a menu entry is rebuilt on every page). */
function pickOnce(slot, text, brandKey, used, n) {
  const k = brandKey + "|" + slot;
  if (!ONCE.has(k)) ONCE.set(k, pick(text, brandKey, used, n));
  return ONCE.get(k);
}
const isUnique = (brandKey) => !!UNIQUE[brandKey];
/** The largest file a photo has, for full-width backgrounds. */
function bgFile(id) {
  const sz = ["1920x1080", "1280x720", "960x540", "1000x750"].find((z) => hasSize(id, z)) || "1000x750";
  return `/brand/photos/${id}-${sz}.webp`;
}

function alt(id) {
  return (CAT[id] && CAT[id].alt) || "";
}

/** <img> with 4:3 sizes for section visuals. */
function img(id, cls, eager) {
  // Pictures that span the page need the larger file; the rest sit in half a row at most.
  const wide = eager || /tpl-hero-shot|case-image|tpl-wide-img|tpl-core-photo/.test(cls);
  const big = wide && CAT_BIG(id) ? `, /brand/photos/${id}-1920x1080.webp 1920w` : "";
  return `<img src="/brand/photos/${id}-1000x750.webp" srcset="/brand/photos/${id}-500x375.webp 500w, /brand/photos/${id}-1000x750.webp 1000w${big}" sizes="(max-width: 767px) 92vw, ${wide ? "(max-width: 1300px) 92vw, 1200px" : "(max-width: 991px) 92vw, (max-width: 1100px) 50vw, 640px"}" width="1000" height="750" alt="${alt(id).replace(/"/g, "&quot;")}" class="${cls}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
}

/**
 * The page "Sitemap" had these photos before it became a plain list. They stay reserved, so the page "not found"
 * and the sample article, which are made after it, keep the photos that the WordPress theme shows as well.
 */
const FORMER_SITEMAP = [
  "1573164713988-8665fc963095", "1486312338219-ce68d2c6f44d", "1525547719571-a2d4ac8945e2", "1510915228340-29c85a43dcfe",
  "1562813733-b31f71025d54", "1504639725590-34d0984388bd", "1542831371-29b0f74f9713", "1619410283995-43d9134e7656",
  "1534972195531-d756b9bfa9f2", "1516116216624-53e697fedbea", "1537432376769-00f5c2f4c8d2", "1623479322729-28b25c16b011",
  "1607706189992-eae578626c86", "1669023414162-8b0573b9c6b2", "1707761918029-1295034aa31e", "1707157284454-553ef0a4ed0d",
];
FORMER_SITEMAP.forEach((id) => UNIQUE.glb.add(id));

module.exports = { hasSize, pick, pickOnce, pickWide, isUnique, bgFile, seed, img, alt, topicOf };
