# Brand layer

Approved on 2026-12-22. Each site keeps its own template layout; this folder adds its identity on top.

| Site | Brand | Direction | Display / body type | Key colours | Live URL |
| --- | --- | --- | --- | --- | --- |
| greylabelbroker-com | Grey Label Broker | Logo greens (since 2026-12-23) | Poppins for headings, Roboto for everything else; both self-hosted | Deep green #08583F, green #17914C, #3EBA49, lime #8CE232 | https://glbroker.vercel.app |
| greylabelforex-org | Grey Label Forex | Editorial cobalt | Newsreader / Inter | Cobalt #1438F5, midnight #0A1033, amber #FFB547 | https://glforex.vercel.app |
| forexbrokertech-net | ForexBrokerTech | Engineering dark | Space Grotesk / Inter | Slate #0B1016, electric #2E7BFF, cyan #22D3EE | https://fxbtech.vercel.app |
| forexbrokertechnology-com | Forex Broker Technology | Enterprise ledger | IBM Plex Sans / IBM Plex Mono | Navy #0E1A3A, emerald #087A50, royal #2456E8 | https://fbtechnology.vercel.app |

Files:

- `brands.js`: names, logo symbols, art palettes, template-image remaps and each brand's CSS layer (it re-themes the template through its own CSS variables).
- `photos.js`: picks a real photo for each section from `shared/photos/` by topic (liquidity, payments, risk, CRM, servers, launch, licensing, platform...), offset per brand and never repeated on a page. Same approach and library as ForexGreyLabel.io.
- `art.js`: original SVG diagrams (used as the floating card on each homepage hero, blog covers fallback) (terminal, CRM, liquidity flow, payments, risk, servers, launch track, sessions ring, architecture, stack, blog covers). Every mock-up is tagged "Illustrative" and holds no names, prices or market data.
- `index.js`: writes the art into `html/site/brand/`, swaps template logos, favicons and demo images, adds the quote and contact forms, the legal footer row and the head tags (favicons, Open Graph image, Twitter card, Organization JSON-LD).
- `render-assets.js`: renders favicons, touch icons and the 1200 x 630 social image into `<site>/refarence/brand/` (committed). Run it after changing a logo: `NODE_PATH=<dir with playwright-core> node scripts/brand/render-assets.js`.
- `<site>/refarence/brand/fonts/`: self-hosted latin `woff2` files (SIL Open Font License, from Google Fonts).

## Custom home pages and finishing pass (greylabelforex.org, forexbrokertech.net, forexbrokertechnology.com)

- `scripts/layouts/home-glf.js`, `home-fbt.js`, `home-fbtc.js`: one custom home page per site, with its styles in `scripts/brand/home-<key>.css` and shared behaviour in `home.js`. Copy still comes from the Markdown page. If the home copy loses an expected section, the build prints a warning and uses the template layout.
- `scripts/layouts/icons.js`: the icon set and the rule that picks an icon from a heading.
- `finish.js` / `finish.css`: on every page, icons instead of running numbers, topic icons on cards, footer columns that fold on phones.
- `seo_title:` (browser tab and search result title), `description:` (search result text) and `summary:` (footer line) in a page's front matter override the automatic text.
- The home page picker on greylabelforex.org opens `/get-quote/?region=&platform=&timeline=`, and the form fills itself from those values.

## Motion and interaction (the same three sites)

- `motion.js` / `motion.css`: on every page. Scroll bar, icons that draw themselves, light on cards, tap rings, living banner background (candles, network, order-flow lines), "On this page" rail, page transitions. `window.BF` holds the helpers.
- `home-glf.js`, `home-fbt.js`, `home-fbtc.js`: the interactive parts of each home page.
- `extra-fbt.css` / `flow-fbt.js`: forexbrokertech.net only. Header that stays on screen, megamenu, and the order path on `/forex-liquidity/liquidity-bridge/`.
- `extra-fbtc.css` / `risk-fbtc.js`: forexbrokertechnology.com only. The same phone menu and fixed header (below 1100px), and the risk rule tester on `/risk-management/`. Its thresholds are examples and are labelled so.
- forexbrokertech.net megamenu: `scripts/layouts/fbt-mega.js` (panels, menu names, icons), `mega-fbt.js`, styles in `extra-fbt.css`. A new page needs its line in `PANELS`; the build prints a warning when a page is missing. `nav` in `build-site.js` still sets the breadcrumbs and footer columns.
- forexbrokertech.net home banner: `scripts/layouts/fbt-slider.js` (slides, buttons, photos), run by `home-fbt.js`. Add or change a slide in `SLIDES` and its photo in `PICS`. The machine drawings in `fbt-scene.js` are for inner pages.
- forexbrokertech.net inner pages: `scripts/layouts/fbt-inner.js` builds the whole page from the Markdown (opening, sections, related pages, closing band), styles in `inner-fbt.css`. A new page needs its machine in `MACHINE_OF`; drawings are in `fbt-scene.js`. The last section of a page becomes the closing band when it invites the reader to act.
- forexbrokertech.net photos: `scripts/layouts/fbt-photos.js`, picked by hand. `FACE` is the photo of each page, `POSTS` the article covers, `HOME` the home page, `POOL` the rest by subject. A photo is never shown twice on one page.
- forexbrokertech.net footer: `footer()` in `scripts/layouts/introx.js`. Twelve links on purpose; every page is in the megamenu and on `/sitemap/`.
- forexbrokertechnology.com megamenu: `scripts/layouts/fbtc-mega.js` (cards and the line under each page), `mega-menu.js` (shared), styles in `extra-fbtc.css`. A new page needs its line in `LINE`.
- forexbrokertechnology.com banner slides: `SLIDES` in `scripts/layouts/home-fbtc.js`. They change every 7 seconds until the visitor picks one, and pause on hover, on keyboard focus and off screen.
- greylabelforex.org: glass menu bar in `extra-glf.css` and `nav-glf.js` (clear over the home banner, lighter below it). Home page photos are the ID lists at the top of `scripts/layouts/home-glf.js`; the banner photo is `HERO`. Pick photos without company logos.
- greylabelforex.org inner pages: `scripts/layouts/glf-inner.js` draws every page except the home page (styles `inner-glf.css`, behaviour `inner-glf.js`). Each kind of section has several designs and the page's place in the site picks one, so neighbouring pages differ. `glf-panels.js` holds the drawing in each banner, `glf-photos.js` the section photos by subject, `HERO` in `glf-inner.js` the banner photos (each needs a 960x540 and a 1920x1080 file). A new page needs a line in `glf-panels.js`; the build prints a warning when one is missing.
- greylabelforex.org menu and footer: `scripts/layouts/glf-mega.js`. The bar has four names (`BAR`), each with submenus; the build warns when a page is in none of them. The footer lists only the main page of each subject; a new page needs its line in `LINE`.
- With "reduce motion" on, or without JavaScript, every page shows finished and complete.

## Forms

Contact and Get a Quote pages carry a real form (validation, consent, honeypot) that posts to [Web3Forms](https://web3forms.com).
Set the access key as the `WEB3FORMS_KEY` environment variable on each Vercel project (or `web3formsKey` in the site config) and redeploy.
Until a key is set, the form validates and then tells the visitor that online sending is not switched on yet.

## Supplied logo (greylabelbroker-com)

Since 2026-12-23 greylabelbroker.com uses the client's own logo (`glbroker/refarence/brand/logo-source.png`):
`logo-icon-128.png` (icon), `logo-word.webp` / `logo-word-light.webp` (wordmark for light and dark backgrounds),
and favicons, touch icon, `icon-512.png` and `og.png` cut from it. `index.js` uses these images whenever
`logo-icon-128.png` and `logo-word.webp` exist. Do not run `render-assets.js` for this site: it would replace those icons with the old symbol.
