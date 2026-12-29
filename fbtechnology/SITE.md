# SITE.md - forexbrokertechnology.com

- **Domain:** `forexbrokertechnology.com`
- **Template:** `fundoro` ([`./template/fundoro/`](./refarence/template/fundoro/))
- **Copy Status:** `pulled from Google Docs 2026-12-20` - 24 page files in [`./content/pages/`](./content/pages/); draft-only lines (banner options, punch-line lists, CTA labels) are in [`./content/EXCLUDED-DRAFT-COPY.md`](./content/EXCLUDED-DRAFT-COPY.md)
- **Content Index:** [`./content/00-INDEX.md`](./content/00-INDEX.md)
- **Company Formation Keywords:** [`./content/01-company-formation-pages.md`](./content/01-company-formation-pages.md) (3 jurisdictions × 7 primary + 7 secondary keywords)
- **Missing Copy Tracker:** [`./content/MISSING-COPY.md`](./content/MISSING-COPY.md) (24 Google Docs total)
- **Page Map:** [`./mapping/page-map.csv`](./content/mapping/page-map.csv) (all rows `approved`, 2026-12-20)

## Page Count Gap

- **Content items (Google Docs):** 24 (21 core/integration/service/solution pages + 3 company formation jurisdictions)
- **Template HTML pages (`fundoro`):** 48 (includes 3 Home variants, 3 About variants, 3 Pricing variants, 3 Contact variants, 6 Careers pages, 7 Blog posts, 4 Case Studies, 8 Integrations, 5 utility pages)
- **Gap:** **24 more template pages than content pages** — many template variants/demo pages (`career-*.html`, duplicate `v2`/`v3` variants, extra blog/case study slots) will go unused unless pruned or repurposed.

## Open Issues

- Copy pulled from Google Docs on 2026-12-20. The Docs are copywriter drafts: each page's hero heading was picked from the Doc (for Payment and MT4 Data Feeds, which had no page headline, the first banner line), and the draft's mixed heading styles were mapped to sections and cards. Body text is word for word.
- Page URLs were only given for the 3 jurisdiction pages; the other 21 use slugs made from the page names (for example `/mt5-manager-api/`). Change them in the page front matter if the real site uses others.
- Keywords exist only for the 3 jurisdiction pages; the other 21 pages have none yet. `level` is inferred.
- There is no Get a Quote or Contact page in the plan, so the header has no quote button.
- Built from plain HTML pages with Tailwind CSS (CDN) since 2026-12-29: see [`README.md`](./README.md). Live on Vercel as project `forexbrokertechnology-com`.
- Template pairing (`fundoro`) is approved; every row in `mapping/page-map.csv` is `approved` (2026-12-20).
- Typo fixes applied to source spreadsheet labels (`Company Formaton` → `Company Formation`, `Dedicate Server for MT4` → `Dedicated Server for MT4`, `Our Soluton` → `Our Solution`, capitalization of `comoros`/`mauritius`) are listed in `docs/history/REPORT.md`.
