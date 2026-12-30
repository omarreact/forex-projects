# SITE.md - greylabelbroker.com

- **Domain:** `greylabelbroker.com`
- **Template:** `kovra-site` ([`./refarence/template/kovra-site/`](./refarence/template/kovra-site/))
- **Copy Status:** `complete - 58 full pages in content/pages/`
- **Master Copy:** [`./content/pages/`](./content/pages/) (YAML front matter + verbatim body; do not edit `_combined/`)
- **Generated Combined Copy:** [`./content/_combined/greylabelbroker.com.md`](./content/_combined/greylabelbroker.com.md)
- **Content Index:** [`./content/00-INDEX.md`](./content/00-INDEX.md)
- **Page Map:** [`./content/mapping/page-map.csv`](./content/mapping/page-map.csv) (all rows `approved`, 2026-12-20)

## Page Count Gap

- **Content pages:** 58
- **Template HTML pages (`kovra-site`):** 33 (includes `404.html`, `sign-in.html`, `style-guide.html`, `changelog.html`, `instructions.html`, `licenses.html`, 6 blog posts, 5 case studies, 7 integration pages)
- **Gap:** **25 more content pages than template pages** (even before excluding utility/demo template pages). Many subpages require cloning `platform.html`, `pricing.html`, `contact.html`, or `licenses.html`.

## Open Issues

- Template pairing (`kovra-site`) is approved; every row in `mapping/page-map.csv` is `approved` (2026-12-20).
- No dedicated `faq.html`, `privacy-policy.html`, `terms.html`, `risk-disclosure.html`, or `sitemap.html` exists in `kovra-site`.
- Pass 3 body fixes applied (logged in `docs/history/CHANGELOG-BODY.md`): removed verified true-duplicate flattened table-cell blocks on 27 pages (preserving all pipe tables and trailing prose) and restored legal template disclaimer notes on Pages 55–57.
- Source Page 25 URL was fixed from `TradeRoom` to `https://www.greylabelbroker.com/forex-crm/` (logged in `docs/history/REPORT.md`).

## Standard project folders

- `content/`: source Markdown, page indexes, trackers and `mapping/`.
- `html/site/`: generated deployable static HTML; do not edit by hand.
- `html/checks/`: visual QA screenshots.
- `refarence/template/`: original exported Webflow template.
- `refarence/brand/`: source brand assets, fonts and motion assets.
- `wptheme/`: installable WordPress theme ZIP and its source (`theme/`); `npm run wptheme` after `npm run build` makes a new ZIP.

Build and verify inside this folder with `npm run build` and `npm run check`.
