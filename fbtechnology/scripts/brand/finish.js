/**
 * Finishing pass for greylabelforex.org, forexbrokertech.net and forexbrokertechnology.com:
 * running numbers above headings ("01", "00-1") give way to an icon for the section's topic,
 * and cards get the icon that fits their own title instead of the template's rotation.
 */
const { icon, pickIcon } = require("../layouts/icons");
const strip = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const headingAfter = (html, at) => strip((html.slice(at, at + 1600).match(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/) || [, , ""])[2]);

module.exports = function finish(html) {
  // "00-1" row numbers.
  html = html.replace(/<p class="features-index">[\s\S]*?<\/p>|<!--d--><p class="features-index">[\s\S]*?<\/p><!--\/d-->/g, "");
  // Section numbers: the badge holds only two digits.
  html = html.replace(/<!--d-->((?:(?!<!--\/?d-->)[\s\S])*?)<!--\/d-->/g, (m, inner, at) => {
    if (!/^(0|1)\d$/.test(strip(inner))) return m;
    const topic = headingAfter(html, at + m.length);
    return `<!--d--><span class="sec-ic" aria-hidden="true">${icon(pickIcon(topic))}</span><!--/d-->`;
  });
  // Card icons, chosen per section so neighbours differ.
  return html.replace(/<section\b[\s\S]*?<\/section>/g, (sec) => {
    const used = new Set();
    // Large text cards get a topic icon at the top, so short copy does not leave them half empty.
    sec = sec.replace(/<div class="(feature-under-card(?: tpl-under)?)">(?=<div class="feature-content-box">)/g, (m, cls, at) => `<div class="${cls}"><span class="sec-ic" aria-hidden="true">${icon(pickIcon(headingAfter(sec, at), used))}</span>`);
    return sec.replace(/<div class="((?:benefit-icon-wrap|value-icon-wrap|core-card-icon-box|features-icon-wrap style-one|tpl-card-icon)(?: tpl-split-icon)?)">([\s\S]*?)<\/div>(?=\s*<|$)/g, (m, cls, inner, at) => {
      if (/tpl-step-no|<div/.test(m.slice(12))) return m;
      const topic = /tpl-split-icon/.test(cls) ? strip((sec.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [, ""])[1]) : headingAfter(sec, at);
      return `<div class="${cls} has-ic" aria-hidden="true">${icon(pickIcon(topic, used))}</div>`;
    });
  });
};
