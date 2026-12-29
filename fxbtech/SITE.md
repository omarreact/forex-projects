# SITE.md - forexbrokertech.net

- **Domain:** `forexbrokertech.net`
- **Template:** `introx1` ([`./template/introx1/`](./refarence/template/introx1/))
- **Copy Status:** `pulled from Google Docs 2026-12-20` - 73 page files in [`./content/pages/`](./content/pages/) (58 pages from the master Doc + 15 blog posts), body text word for word; only the `H1:`/`H2:`/`H3:` labels became markdown headings
- **Content Index:** [`./content/00-INDEX.md`](./content/00-INDEX.md)
- **Missing Copy Tracker:** [`./content/MISSING-COPY.md`](./content/MISSING-COPY.md) (`1` master Google Doc cell with `rowspan="58"` covering all 58 site pages + `15` separate blog topic Google Docs = `16` distinct Doc links)
- **Structured Table:** [`./content/01-page-structure.csv`](./content/01-page-structure.csv)
- **Blog Topics:** [`./content/02-blog-topics.md`](./content/02-blog-topics.md)
- **Page Map:** [`./mapping/page-map.csv`](./content/mapping/page-map.csv) (all rows `approved`, 2026-12-20)

## Page Count Gap

- **Content pages:** 58 site pages + 15 blog topics (73 planned items total)
- **Template HTML pages (`introx1`):** 31 (includes 3 admin pages, 9 AI-logistics blog posts, 12 demo integration pages)
- **Gap:** **27 more main/sub site pages than template pages** (42 more if counting the 15 blog topics). Only 9 blog post templates exist for 15 planned blog topics.

## Open Issues

- Copy pulled from Google Docs on 2026-12-20. `level` and `keywords` come from `01-page-structure.csv`; blog keywords from `02-blog-topics.md`.
- Blog post URLs were not in the sources; they are `/blog/<title-slug>/`. The blog index page lists all 15 posts.
- Built with the `introx` family in `scripts/build-site.js` (template CSS, JS and fonts; generated header, footer and sections). Live on Vercel as project `forexbrokertech-net`.
- The master Doc held all 58 pages; every page URL in it matched the page map.
- Template pairing (`introx1`) is approved; every row in `mapping/page-map.csv` is `approved` (2026-12-20).
- Demo blog/integration content in `introx1` is AI-logistics/CMS themed and must be replaced.
