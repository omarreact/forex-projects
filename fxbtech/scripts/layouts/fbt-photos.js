/**
 * Photos of forexbrokertech.net, picked by hand from refarence/photos (file names are Unsplash photo IDs).
 * HOME: the home page. FACE: the photo that stands for a page wherever it is linked. POSTS: one per article, in blog order.
 * POOL: photos by subject; pickFor() reads a section's words and takes the least used photo of that
 * subject, never the same one twice on a page.
 */
const photos = require("../brand/photos");
const { esc } = require("./shared");

const POOL = {"trading": ["1737301214226-3f959016436f","1691643158804-d3f02eb456a3","1768055104929-cf2317674a80","1611974789855-9c2a0a7236a3","1590283603385-17ffb3a7f29f","1689732888407-310424e3a372","1649003515353-c58a239cf662","1745270917233-65e776a47547","1560221328-12fe60f83ab8","1589560989620-61bf48e97abb","1738737271801-d404a575d870","1767424196045-030bbde122a4","1621264448270-9ef00e88a935","1745270917331-787c80129680","1620266757065-5814239881fd","1707761918029-1295034aa31e","1612178991541-b48cc8e92a4d","1767424412548-1a1ac7f4b9bc","1768242079046-c9c633187db1","1768055105681-7d2096c5165f"],"mobile": ["1559526324-593bc073d938","1615992174118-9b8e9be025e7","1761587941453-bd1790225d52","1761850167081-473019536383","1551650975-87deedd944c3","1633250391894-397930e3f5f2","1642052502780-8ee67e3bf930","1558655146-364adaf1fcc9","1542641728-6ca359b085f4","1773332611514-238856b76198","1596843720750-7de9329da5d7","1612178991541-b48cc8e92a4d"],"server": ["1564457461758-8ff96e439e83","1762163516269-3c143e04175c","1584169417032-d34e8d805e8b","1558494949-ef010cbdcc31","1580106815433-a5b1d1d53d85","1683322499436-f4383dd59f5a","1695668548342-c0c1ad479aee","1561233835-f937539b95b9","1783419752280-46a2073ef7dc","1775519520494-d12d91797a01","1682559736721-c2e77ff4c650","1506399558188-acca6f8cbf41","1573164713988-8665fc963095"],"liquidity": ["1645226880663-81561dcab0ae","1451187580459-43490279c0fa","1757466762489-52fea38071ad","1597733336794-12d05021d510","1663427929868-3941f957bb36","1488229297570-58520851e868","1684503830683-108f3e0fd03f","1684610529682-553625a1ffed","1757484965213-8393e82789fe","1579567761406-4684ee0c75b6","1639322537228-f710d846310a","1768242079046-c9c633187db1"],"bank": ["1764147385045-cd671db53dd9","1768617154318-b2caa1e97a60","1669251921941-ae3645715017","1501167786227-4cba60f6d58f","1541354329998-f4d9a9f9297f","1764983255241-3768b4df0c57"],"building": ["1449157291145-7efd050a4d0e","1486406146926-c627a92ad1ab","1508385082359-f38ae991e8f2","1575516478880-7dfb1a114073","1462206092226-f46025ffe607","1565347878134-064b9185ced8","1554469384-e58fac16e23a","1560179707-f14e90ef3623","1576731753569-3e93a228048c","1462396240927-52058a6a84ec","1660496247667-3fb697c396af","1550510537-89d5433de5cb","1621831337128-35676ca30868","1574274594359-16469ef77d81"],"crm": ["1504868584819-f8e8b4b6d7e3","1460925895917-afdab827c52f","1608222351212-18fe0ec7b13b","1763038311036-6d18805537e5","1781246435700-afec19012b45","1783115259399-3a5a3e0e4592","1551288049-bebda4e38f71","1526628953301-3e589a6a8b74","1560472354-b33ff0c44a43","1569025690938-a00729c9e1f9","1556155092-490a1ba16284","1602016736566-7ed6a58894bd","1593642634315-48f5414c3ad9","1768483538267-fce52de424d5"],"team": ["1758518731706-be5d5230e5a5","1758518730151-cf64fddb4f0a","1630958234938-4f6a4a9dbf3a","1603201667141-5a2d4c673378","1521737604893-d14cc237f11d","1556761175-b413da4baf72","1690378820474-b468b8ee64d3","1522071820081-009f0129c71c","1542744173-8e7e53415bb0","1517245386807-bb43f82c33c4","1758873272412-7166447a94ae","1681949103006-70066fb25dfe","1669633760258-186e9dee81e7","1557804506-669a67965ba0","1556740758-90de374c12ad","1560264418-c4445382edbc","1564069114553-7215e1ff1890","1758691737543-09a1b2b715fa","1758691737568-a1572060ce5a"],"launch": ["1758876022295-00ec1f0e39f4","1531403009284-440f080d1e12","1769731738826-a51acd5bddc7","1532622785990-d2c36a76f5a6","1758691736872-61a1f75fe2d5","1758876020211-ff39dd35a3bc","1532619675605-1ede6c2ed2b0","1590103514966-5e2a11c13e21","1677506048148-0c914dd8197b","1758873269013-d914addd5d3b","1542626991-cbc4e32524cc","1758876203195-69a51e4145f0","1590402494587-44b71d7772f6"],"support": ["1626863905121-3b0c0ed7b94c","1766066014237-00645c74e9c6","1553775282-20af80779df7","1551434678-e076c223a692","1516321318423-f06f85e504b3","1525182008055-f88b95ff7980","1521898284481-a5ec348cb555"],"legal": ["1450101499163-c8848c66ca85","1521791055366-0d553872125f","1758518730327-98070967caab","1562564055-71e051d33c19","1775163024488-e88e4a71179f","1681505504714-4ded1bc247e7","1627518788331-b3b7fdaa382f","1758518729908-d4220a678d81","1564846824194-346b7871b855","1648712898089-4435bc87b587","1643224781823-5a6ed8e0835c","1635859890085-ec8cb5466806","1758518731462-d091b0b4ed0d","1454165804606-c3d57bc86b40"],"partner": ["1521791136064-7986c2920216","1686771416282-3888ddaf249b","1758520144427-ddb02ac74e9d","1549923746-c502d488b3ea","1672380135241-c024f7fbfa13","1758519288905-38b7b00c1023","1758518730384-be3d205838e8","1758599543152-a73184816eba","1759310610325-2c7cb621e5e3","1600880292089-90a7e086ee0c","1582213782179-e0d53f98f2ca","1758519289074-9de36003622b"],"payments": ["1768055104895-e6185762f2a9","1563013544-824ae1b704d3","1713947506242-8fcae733d158","1509017174183-0b7e0278f1ec","1587906697341-bfbde76785c7","1608286022625-bc07f7a21154","1556742111-a301076d9d18","1733503747506-773e56e4078f","1758612215034-02c23a576afc","1599050751795-6cdaafbc2319","1758874573126-cf93a36261e8","1561525155-40a650192479"],"coins": ["1628348068343-c6a848d2b6dd","1554224155-6726b3ff858f","1711606815631-38d32cdaec3e","1768055104923-a6f76e7478c7","1707157284454-553ef0a4ed0d","1633158829585-23ba8f7c8caf","1534951009808-766178b47a4f","1707762890671-52ef6d6f51e7","1711097383282-28097ae16b1d"],"brand": ["1561070791-2526d30994b5","1561070791-36c11767b26a","1690228254548-31ef53e40cd1","1416339134316-0e91dc9ded92","1487338875411-8880f74114a2","1602576666092-bf6447a729fc","1572044162444-ad60f128bdea","1613909207039-6b173b755cc1","1716471330463-f475b00f0506","1499951360447-b19be8fe80f5"],"web": ["1559028012-481c04fa702d","1522542550221-31fd19575a2d","1581291518857-4e27b48ff24e","1542744094-3a31f272c490","1542744095-0d53267d353e","1558655146-d09347e92766","1542744095-291d1f67b221","1467232004584-a241de8bcf5d","1688733720228-4f7a18681c4f"],"marketing": ["1625296276703-3fbc924f07b5","1519389950473-47ba0277781c","1533750349088-cd871a92f312","1571677246347-5040036b95cc","1563986768494-4dee2763ff3f","1587440871875-191322ee64b0","1607703703674-df96af81dffa","1591115765373-5207764f72e7","1524178232363-1fb2b075b655","1533750516457-a7f992034fec"],"code": ["1613068687893-5e85b4638b56","1504639725590-34d0984388bd","1542831371-29b0f74f9713","1619410283995-43d9134e7656","1461749280684-dccba630e2f6","1587620962725-abab7fe55159","1571171637578-41bc2dd41cd2","1614741118887-7a4ee193a5fa","1484417894907-623942c8ee29","1534972195531-d756b9bfa9f2","1537432376769-00f5c2f4c8d2","1607706189992-eae578626c86","1555949963-ff9fe0c870eb","1498050108023-c5249f4df085","1550751827-4bd374c3f58b","1758159234917-0c76ccd29051","1771189957050-76f13238f858"],"risk": ["1614064641938-3bbee52942c7","1614064548237-096f735f344f","1548092372-0d1bd40894a3","1640451859877-1374a1155215","1633265486064-086b219458ec","1582139329536-e7284fece509","1638481826540-7710b13f7d53","1591696205602-2f950c417cb9"],"id": ["1487637419635-a2a471ff5c7b","1532995092664-7027dcede29f","1706880471208-88328ff11505","1655722725332-9925c96dd627","1581553673739-c4906b5d0de8","1773158742082-6f26389f7492"],"city": ["1531819177115-428566ccfb50","1513563326940-e76e4641069e","1617336422396-e1dfc4210ec5","1514939775307-d44e7f10cabd","1599578705716-8d3d9246f53b","1596564309076-01c1868b07a4","1446776653964-20c1d3a81b06"]};
const FACE = {
  "/about-us/": "1690378820474-b468b8ee64d3",
  "/about-us/why-choose-us/": "1603201667141-5a2d4c673378",
  "/about-us/testimonials/": "1522202176988-66273c2fd55f",
  "/forex-white-label/": "1629339942248-45d4b10c8c2f",
  "/forex-white-label/mt4-white-label/": "1691643158804-d3f02eb456a3",
  "/forex-white-label/mt5-white-label/": "1768055105681-7d2096c5165f",
  "/forex-white-label/pricing/": "1711606815631-38d32cdaec3e",
  "/forex-white-label/vs-grey-label/": "1532619675605-1ede6c2ed2b0",
  "/forex-grey-label/": "1559526324-593bc073d938",
  "/forex-grey-label/mt4-grey-label/": "1745270917331-787c80129680",
  "/forex-grey-label/mt5-grey-label/": "1767424412548-1a1ac7f4b9bc",
  "/forex-grey-label/pricing/": "1707157284454-553ef0a4ed0d",
  "/forex-grey-label/upgrade-to-admin/": "1462396240927-52058a6a84ec",
  "/mt-admin-license/": "1783419752280-46a2073ef7dc",
  "/mt-admin-license/mt4-admin/": "1762163516269-3c143e04175c",
  "/mt-admin-license/mt5-admin/": "1561233835-f937539b95b9",
  "/forex-broker-turnkey/": "1630958234938-4f6a4a9dbf3a",
  "/forex-broker-turnkey/packages/": "1758691737543-09a1b2b715fa",
  "/forex-broker-turnkey/how-it-works/": "1758876022295-00ec1f0e39f4",
  "/forex-liquidity/": "1757466762489-52fea38071ad",
  "/forex-liquidity/liquidity-bridge/": "1683322499436-f4383dd59f5a",
  "/forex-liquidity/prime-of-prime/": "1669251921941-ae3645715017",
  "/forex-liquidity/a-book-b-book/": "1645226880663-81561dcab0ae",
  "/forex-crm/": "1460925895917-afdab827c52f",
  "/forex-crm/traders-room/": "1593642634315-48f5414c3ad9",
  "/forex-crm/ib-portal/": "1758520144427-ddb02ac74e9d",
  "/forex-crm/back-office/": "1783115259399-3a5a3e0e4592",
  "/forex-crm/kyc/": "1706880471208-88328ff11505",
  "/forex-crm/payments-automation/": "1733503747506-773e56e4078f",
  "/trading-platforms/": "1737301214226-3f959016436f",
  "/trading-platforms/web-trader/": "1563986768711-b3bde3dc821e",
  "/trading-platforms/mobile-app/": "1761587941453-bd1790225d52",
  "/trading-platforms/desktop/": "1707761918029-1295034aa31e",
  "/tools-for-brokers/": "1550439062-609e1531270e",
  "/tools-for-brokers/mt-plugins/": "1504639725590-34d0984388bd",
  "/tools-for-brokers/risk-management/": "1640451859877-1374a1155215",
  "/tools-for-brokers/payment-gateways/": "1608286022625-bc07f7a21154",
  "/tools-for-brokers/reports/": "1551288049-bebda4e38f71",
  "/tools-for-brokers/copy-trading/": "1766218334217-d2cc74c36fce",
  "/forex-company-license/": "1758518730327-98070967caab",
  "/forex-company-license/company-formation/": "1560179707-f14e90ef3623",
  "/forex-company-license/license-options/": "1564846824194-346b7871b855",
  "/forex-company-license/bank-merchant-account/": "1541354329998-f4d9a9f9297f",
  "/branding-marketing/": "1416339134316-0e91dc9ded92",
  "/branding-marketing/website-design/": "1559028012-481c04fa702d",
  "/branding-marketing/brand-identity/": "1561070791-2526d30994b5",
  "/branding-marketing/forex-marketing/": "1625296276703-3fbc924f07b5",
  "/branding-marketing/ib-marketing/": "1759310610325-2c7cb621e5e3",
  "/pricing/": "1628348068343-c6a848d2b6dd",
  "/get-quote/": "1758518729908-d4220a678d81",
  "/faq/": "1626863905121-3b0c0ed7b94c",
  "/contact/": "1766066014237-00645c74e9c6",
  "/blog/": "1444653614773-995cb1ef9efa",
  "/privacy-policy/": "1614064641938-3bbee52942c7",
  "/terms-and-conditions/": "1521791055366-0d553872125f",
  "/risk-disclosure/": "1611974789855-9c2a0a7236a3"
};
const HOME = {"stack": "1584169417032-d34e8d805e8b","day1": "1537432376769-00f5c2f4c8d2","day2": "1681949103006-70066fb25dfe","team": "1758518730151-cf64fddb4f0a","founders": "1622151834677-70f982c9adef","brokers": "1686771416282-3888ddaf249b","fintech": "1560264418-c4445382edbc","prop": "1521737852567-6949f3f9f2b5","established": "1486406146926-c627a92ad1ab","bridge": "1580106815433-a5b1d1d53d85"};
const POSTS = ["1564457461758-8ff96e439e83", "1758518730151-cf64fddb4f0a", "1590283603385-17ffb3a7f29f", "1504868584819-f8e8b4b6d7e3", "1781246435700-afec19012b45", "1614064641938-3bbee52942c7", "1551650975-87deedd944c3", "1775519520494-d12d91797a01", "1761850167081-473019536383", "1584169417032-d34e8d805e8b", "1619410283995-43d9134e7656", "1554224155-6726b3ff858f", "1677506048148-0c914dd8197b", "1580106815433-a5b1d1d53d85", "1549923746-c502d488b3ea"];

// First match wins. The title is read first, then the text.
const RULES = [
  [/trader.s room|\baccounts?$|client records|for partners/i, "crm"],
  [/kyc|verif|identity check|upload|document|passport/i, "id"],
  [/brand|logo|identity|typograph/i, "brand"],
  [/website|web design|template|landing/i, "web"],
  [/seo|marketing|content|\bads?\b|campaign|social|audience|\blead|promot|sign ?up/i, "marketing"],
  [/payment|deposit|withdraw|gateway|\bcards?\b|fund|\bpsps?\b|wallet|payout/i, "payments"],
  [/cost|fees?\b|pric|quote|budget|afford|cheap|commission|revenue|bonus|markup|swap/i, "coins"],
  [/bank|merchant|prime|tier|institution/i, "bank"],
  [/region|global|reach|countr|international|local|language|multilingual/i, "city"],
  [/licen[cs]|legal|contract|terms|regulat|complian|structur|agree|commitment/i, "legal"],
  [/compan|offshore|jurisdic|incorporat|enterprise|entity|formation/i, "building"],
  [/risk|exposure|margin|protect|secur|stop out|permission|restrict|alert|limit|monitor/i, "risk"],
  [/partner|introduc|\bibs?\b|relationship|referral|hierarch|affiliate|deal/i, "partner"],
  [/support|contact|help|phone|e-?mail|messag|client|voice|feedback|speak|talk/i, "support"],
  [/mobile|phones?\b|\bapps?\b|ios|android/i, "mobile"],
  [/server|host|infrastructure|deploy|maintenance|backup/i, "server"],
  [/liquid|bridge|rout|aggregat|spread|execution|feed|connect|everything/i, "liquidity"],
  [/report|dashboard|analytic|statistic|volume|pipeline|back.?office|record|\bcrm\b|portal|account|calculat|balance/i, "crm"],
  [/plugin|\bapi\b|integrat|custom|automat|config|tools?\b|module/i, "code"],
  [/launch|\bday\b|step|start|scop|setup|set up|path|upgrade|plan|decide|growth|grow|model|next|ready|option|pick|capacity|speed/i, "launch"],
  [/team|people|staff|founder|startup|manager|operat|train|suit|who|guidance|about you/i, "team"],
];
const topicOf = (t) => (RULES.find(([re]) => re.test(String(t || "").replace(/<[^>]+>/g, " "))) || [])[1];

const times = new Map(); // how often the site has shown each photo so far
function pickFor(used, title, text) {
  const first = topicOf(title) || topicOf(text) || "trading";
  const near = { id: "legal", bank: "building", city: "building", risk: "trading", support: "team", mobile: "trading", web: "brand", coins: "crm", payments: "mobile", launch: "team", partner: "team", marketing: "web", brand: "web", server: "code", liquidity: "trading", building: "legal", legal: "team", crm: "trading", code: "server", trading: "crm", team: "launch" };
  for (let k = first, seen = new Set(); k && !seen.has(k); k = near[k]) {
    seen.add(k);
    const free = POOL[k].filter((id) => !used.has(id)).sort((a, b) => (times.get(a) || 0) - (times.get(b) || 0));
    if (free[0]) { used.add(free[0]); times.set(free[0], (times.get(free[0]) || 0) + 1); return free[0]; }
  }
  return POOL.trading[0];
}
/** A photo. `w` is its width in CSS pixels on a wide screen. A photo inside a link needs no description. */
const shot = (id, w, opt) => {
  const o = opt || {};
  return `<img src="/brand/photos/${id}-500x375.webp" srcset="/brand/photos/${id}-500x375.webp 500w, /brand/photos/${id}-1000x750.webp 1000w" sizes="(max-width: 640px) 92vw, (max-width: 900px) ${o.half ? "46vw" : "92vw"}, ${w}px" width="1000" height="750" alt="${o.mute ? "" : esc(photos.alt(id))}" class="in-img"${o.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};
module.exports = { FACE, HOME, POSTS, pickFor, shot };
