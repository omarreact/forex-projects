/**
 * Single blog post for the kovra family (greylabelbroker.com).
 *
 * A design template for the future WordPress theme: the article body uses WordPress class names
 * (entry-content, wp-block-*), so any post written in the editor takes this design. The sample
 * article below only shows every element (headings, lists, quote, callout, table, image, button).
 *
 * Page parts: banner with route, category, title and meta; reading progress; article with
 * featured image and contents; sticky sidebar (contents, share, call to action); tags; author box;
 * previous and next posts; related posts; comments with a reply form.
 */
const { esc, deco } = require("./shared");
const photos = require("../brand/photos");

const POST = {
  category: "Guides",
  title: "Grey Label or White Label: How to Choose Your First Brokerage Setup",
  sub: "A practical way to decide, from first clients to full control",
  author: "Grey Label Broker Team",
  role: "Brokerage technology specialists",
  initials: "GL",
  date: "December 23, 2026",
  iso: "2026-12-23",
  minutes: 7,
  tags: ["Grey label", "White label", "MetaTrader", "Launch planning", "Brokerage costs"],
  lead: "Every new brokerage reaches the same fork early on: rent a ready setup under your own name, or take more control of the trading server from day one. Both paths work. The right one depends less on ambition and more on where your clients, team and budget are today.",
  sections: [
    {
      id: "start-with-clients",
      h2: "Start with your clients, not the technology",
      html: `<p>Before comparing packages, write down who will trade with you in the first six months and how they found you. A founder with an existing community of a few hundred traders needs speed and a familiar platform. A firm moving clients from another broker needs a clean migration and the same account types on day one.</p>
<p>That picture tells you which setup fits better than any feature list does.</p>
<ul class="wp-block-list"><li>How many active clients do you expect in the first quarter?</li><li>Which instruments do they trade most: currency pairs, metals, indices or crypto?</li><li>Do you need to change spreads, leverage or symbols often, or rarely?</li></ul>`,
    },
    {
      id: "what-a-grey-label-gives-you",
      h2: "What a grey label gives you",
      html: `<p>A grey label puts your brand on a trading environment that is already running. Platform, client portal, back office and liquidity are shared and maintained for you, and your company name is what clients see.</p>
<figure class="wp-block-image"><img data-post-photo="platform" alt=""><figcaption>A grey label lets a small team look and trade like an established broker from launch week.</figcaption></figure>
<h3 class="wp-block-heading">Where it shines</h3>
<ul class="wp-block-list"><li>Launch in days rather than months</li><li>The lowest monthly cost of any setup</li><li>No servers to watch and no updates to schedule</li></ul>
<h3 class="wp-block-heading">Where it pinches</h3>
<p>Settings are shared, so changes to groups, symbols or conditions go through a request instead of your own screen. That is fine while volumes are modest and becomes a cost once you trade more and want to react within the hour.</p>`,
    },
    {
      id: "what-a-white-label-adds",
      h2: "What a white label adds",
      html: `<p>A white label gives you your own environment inside the provider's infrastructure. Your dealing team creates account groups, sets symbols and adjusts margin rules directly, while the servers, backups and updates stay with the provider.</p>
<blockquote class="wp-block-quote"><p>The question is not which setup is better. It is which decisions you want to make yourself, every morning, without asking anyone.</p><cite>Grey Label Broker launch team</cite></blockquote>
<p>Most brokers who move up do it for control rather than price: a regional promotion that needs its own group, a partner who wants a raw-spread account, or a new market that needs different trading hours.</p>`,
    },
    {
      id: "side-by-side",
      h2: "The two setups side by side",
      html: `<figure class="wp-block-table"><table><thead><tr><th>Question</th><th>Grey label</th><th>White label</th></tr></thead><tbody>
<tr><td>Time to launch</td><td>Days</td><td>One to two weeks</td></tr>
<tr><td>Who changes trading settings</td><td>Provider, on request</td><td>Your dealing team</td></tr>
<tr><td>Monthly cost</td><td>Lowest</td><td>Higher</td></tr>
<tr><td>Servers and updates</td><td>Handled for you</td><td>Handled for you</td></tr>
<tr><td>Best for</td><td>First launch, testing a market</td><td>Steady volume, growing partner network</td></tr>
</tbody></table><figcaption>Both setups share the same core systems, so moving between them does not mean starting over.</figcaption></figure>`,
    },
    {
      id: "a-simple-rule",
      h2: "A simple rule of thumb",
      html: `<div class="wp-block-group is-callout"><p class="callout-title">Key takeaway</p><p>Start where your current clients can trade well tomorrow. Move up when change requests start costing you more than the monthly difference between the two setups.</p></div>
<ol class="wp-block-list"><li>Launch on the setup that matches your first six months.</li><li>Track how often you wait on settings you would rather change yourself.</li><li>Review the numbers every quarter and upgrade when control pays for itself.</li></ol>
<p>Whichever you choose, ask for every fee in writing before you sign, including setup, monthly hosting, CRM seats and optional modules. A clear quote now saves an awkward conversation later.</p>
<div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link" href="/get-quote/">Get a quote for your setup</a></div><div class="wp-block-button is-style-outline"><a class="wp-block-button__link" href="/forex-white-label/vs-grey-label/">Compare the setups in detail</a></div></div>`,
    },
  ],
  related: [
    { cat: "Launch", title: "What Happens in Your First Week After Going Live", min: 5, topic: "launch" },
    { cat: "Liquidity", title: "How to Read a Liquidity Provider's Execution Report", min: 6, topic: "liquidity" },
    { cat: "Payments", title: "Choosing Payment Methods Your Traders Will Actually Use", min: 4, topic: "payments" },
  ],
  prev: { label: "Previous post", title: "MT4 or MT5: Which Platform Should a New Broker Offer?" },
  next: { label: "Next post", title: "Five Fees to Check Before You Sign a Technology Contract" },
  comments: [
    { name: "Daniel R.", initials: "DR", date: "December 23, 2026", text: "Useful breakdown. We started on a grey label for a single market and the quarterly review idea is exactly how we decided when to move." },
    { name: "Grey Label Broker Team", initials: "GL", date: "December 23, 2026", reply: true, text: "Thanks, Daniel. A quarterly check keeps the decision about numbers rather than gut feel, which makes it much easier." },
  ],
};

module.exports = function postFor(brand, mega) {
  const key = (brand && brand.key) || "glb";
  const icon = mega.icon;
  // Every picture on the post is one the site has not used anywhere else.
  const pic = (topic, cls, eager) => photos.img(photos.pick(topic, key, null, 0), cls, eager);

  function post(ctx) {
    const P = POST;
    const toc = P.sections.map((s) => `<li><a href="#${s.id}">${esc(s.h2)}</a></li>`).join("");
    const shareUrl = encodeURIComponent((ctx.page && ctx.page.url) || "");
    const shareText = encodeURIComponent(P.title);
    const share = [
      ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, "M5 9v10M5 5.5v.01M9 19v-6a3 3 0 0 1 6 0v6M9 13v6"],
      ["X", `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`, "M5 5l14 14M19 5L5 19"],
      ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, "M14 8h2V5h-2a4 4 0 0 0-4 4v2H8v3h2v6h3v-6h2.5l.5-3h-3V9a1 1 0 0 1 1-1z"],
      ["WhatsApp", `https://wa.me/?text=${shareText}%20${shareUrl}`, "M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18.3L5 19z"],
    ];
    const shareBtns = share.map(([n, href, d]) => `<a class="ps-share" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="Share on ${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></a>`).join("") +
      `<button type="button" class="ps-share" data-copy-link aria-label="Copy link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg></button>`;
    const meta = `<div class="ps-meta"><span class="ps-avatar" aria-hidden="true">${P.initials}</span><span class="ps-by"><b>${esc(P.author)}</b><small><time datetime="${P.iso}">${P.date}</time> · ${P.minutes} min read</small></span></div>`;

    const banner = `<section class="page-header tpl-page-header ps-header"><div class="container"><div class="page-header-content">` +
      `<div class="breadcrumb"><div class="eyebrow-dot"></div><div class="mono-label is-tracked"><a href="/" class="breadcrumb-link">${esc(ctx.domain)}</a> / <a href="${ctx.blogHref}" class="breadcrumb-link">Blog</a> / ${esc(P.category)}</div></div>` +
      `<a class="ps-cat" href="${ctx.blogHref}">${P.category}</a>` +
      `<h1 class="heading-h1 is-page is-long">${esc(P.title)}</h1><p class="tpl-h1-note">${esc(P.sub)}</p>${meta}</div></div></section>`;

    const body = P.sections.map((s) => `<h2 class="wp-block-heading" id="${s.id}">${esc(s.h2)}</h2>\n${s.html.replace(/<img data-post-photo="([a-z]+)" alt="">/g, (m, t) => pic(t, "ps-inline-img"))}`).join("\n");

    const article = `<article class="ps-article" itemscope itemtype="https://schema.org/BlogPosting">
<figure class="ps-featured">${pic("platform trading", "ps-featured-img", true)}<figcaption>Choosing a setup is a decision about control, cost and speed.</figcaption></figure>
<details class="ps-toc-mobile"><summary>On this page</summary><ol>${toc}</ol></details>
<div class="entry-content"><p class="ps-lead">${P.lead}</p>
${body}
</div>
<footer class="ps-foot">
<div class="ps-tags"><span class="ps-tags-l">Tags</span>${P.tags.map((t) => `<a class="ps-tag" href="${ctx.blogHref}" rel="tag">${esc(t)}</a>`).join("")}</div>
<div class="ps-share-row"><span>Share this post</span><div class="ps-shares">${shareBtns}</div></div>
<div class="ps-author"><span class="ps-avatar is-lg" aria-hidden="true">${P.initials}</span><div><small>Written by</small><b>${esc(P.author)}</b><p>${esc(P.role)}. We help founders launch and grow brokerages on MetaTrader, with the CRM, liquidity and payments already connected.</p><a href="/about-us/" class="ps-more">More about our team <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div></div>
<nav class="ps-nav" aria-label="More posts"><a href="${ctx.blogHref}" class="ps-nav-a is-prev"><small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>${P.prev.label}</small><b>${esc(P.prev.title)}</b></a><a href="${ctx.blogHref}" class="ps-nav-a is-next"><small>${P.next.label}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></small><b>${esc(P.next.title)}</b></a></nav>
</footer>
</article>`;

    const aside = `<aside class="ps-side" aria-label="Post tools">
<div class="ps-box ps-toc"><b class="ps-box-t">On this page</b><ol>${toc}</ol></div>
<div class="ps-box ps-share-box"><b class="ps-box-t">Share</b><div class="ps-shares">${shareBtns}</div></div>
<div class="ps-box ps-cta"><i class="ps-cta-ic" aria-hidden="true">${icon("launch")}</i><b>Ready to launch under your own name?</b><p>Tell us your markets and goals. We reply with a written plan and every fee listed.</p><a href="/get-quote/" class="ps-cta-btn">Get a quote <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
</aside>`;

    const related = `<section class="section is-paper ps-related"><div class="container"><div class="ps-rel-head"><h2 class="heading-h2">Keep reading</h2><a href="${ctx.blogHref}" class="ps-more">All posts <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div><div class="ps-rel-grid">${P.related.map((r) => `<a class="ps-card" href="${ctx.blogHref}"><span class="ps-card-ph">${pic(r.topic, "ps-card-img")}</span><span class="ps-card-b"><span class="ps-cat is-sm">${r.cat}</span><b>${esc(r.title)}</b><small>${P.date} · ${r.min} min read</small></span></a>`).join("")}</div></div></section>`;

    const comments = `<section class="section is-white ps-comments" id="comments"><div class="container"><div class="ps-c-wrap"><h2 class="heading-h3">${P.comments.length} comments</h2>
<ol class="ps-c-list">${P.comments.map((c) => `<li class="ps-c${c.reply ? " is-reply" : ""}"><span class="ps-avatar" aria-hidden="true">${c.initials}</span><div><div class="ps-c-top"><b>${esc(c.name)}</b><small>${c.date}</small></div><p>${esc(c.text)}</p><button type="button" class="ps-c-reply">Reply</button></div></li>`).join("")}</ol>
<form class="ps-form" data-comment-form novalidate><h3 class="heading-h4">Leave a comment</h3><p class="ps-form-note">Your email address will not be published. Required fields are marked *</p>
<label class="ps-f is-full"><span>Comment *</span><textarea name="comment" rows="5" required></textarea></label>
<label class="ps-f"><span>Name *</span><input type="text" name="author" autocomplete="name" required></label>
<label class="ps-f"><span>Email *</span><input type="email" name="email" autocomplete="email" required></label>
<label class="ps-f is-full"><span>Website</span><input type="url" name="url" autocomplete="url"></label>
<label class="ps-check is-full"><input type="checkbox" name="remember"><span>Save my name and email in this browser for the next time I comment.</span></label>
<div class="is-full"><button type="submit" class="ps-submit">Post comment</button><p class="ps-form-msg" role="status" hidden></p></div>
</form></div></div></section>`;

    return deco(`${banner}<div class="ps-progress" aria-hidden="true"><i></i></div><section class="section is-white ps-body"><div class="container"><div class="ps-grid">${article}${aside}</div></div></section>${related}${comments}`);
  }

  return { post, POST };
};
