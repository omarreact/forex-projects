# SITE.md - forexbrokertech.net

- **Domain:** `forexbrokertech.net`
- **Template:** `introx1` ([`./template/introx1/`](./template/introx1/))
- **Copy Status:** `structure only - copy lives in Google Docs`
- **Content Index:** [`./content/00-INDEX.md`](./content/00-INDEX.md)
- **Missing Copy Tracker:** [`./content/MISSING-COPY.md`](./content/MISSING-COPY.md) (`1` master Google Doc cell with `rowspan="58"` covering all 58 site pages + `15` separate blog topic Google Docs = `16` distinct Doc links)
- **Structured Table:** [`./content/01-page-structure.csv`](./content/01-page-structure.csv)
- **Blog Topics:** [`./content/02-blog-topics.md`](./content/02-blog-topics.md)
- **Page Map:** [`./mapping/page-map.csv`](./mapping/page-map.csv) (all rows `approved`, 2026-12-20)

## Page Count Gap

- **Content pages:** 58 site pages + 15 blog topics (73 planned items total)
- **Template HTML pages (`introx1`):** 31 (includes 3 admin pages, 9 AI-logistics blog posts, 12 demo integration pages)
- **Gap:** **27 more main/sub site pages than template pages** (42 more if counting the 15 blog topics). Only 9 blog post templates exist for 15 planned blog topics.

## Open Issues

- **No body copy exists locally.** Google Docs were NOT fetched.
- In `forexbrokertech.net.html`, the Home row's Doc Link cell uses `rowspan="58"`, meaning that single link covers all 58 main/sub pages (likely one master document; the URL ends in a Home heading anchor). Verify that all 58 pages exist inside that doc when exporting.
- Template pairing (`introx1`) is approved; every row in `mapping/page-map.csv` is `approved` (2026-12-20).
- Demo blog/integration content in `introx1` is AI-logistics/CMS themed and must be replaced.
