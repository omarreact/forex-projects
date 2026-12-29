# SITE.md - greylabelforex.org

- **Domain:** `greylabelforex.org`
- **Template:** `sinora` ([`./refarence/template/sinora/`](./refarence/template/sinora/)) — moved from `greylabelbroker-com/sinora.webflow.io.zip`
- **Copy Status:** `complete - 58 full pages in content/pages/`
- **Master Copy:** [`./content/pages/`](./content/pages/) (YAML front matter + verbatim body; do not edit `_combined/`)
- **Generated Combined Copy:** [`./content/_combined/greylabelforex.org.md`](./content/_combined/greylabelforex.org.md)
- **Content Index:** [`./content/00-INDEX.md`](./content/00-INDEX.md)
- **Page Map:** [`./content/mapping/page-map.csv`](./content/mapping/page-map.csv) (all rows `approved`, 2026-12-20)

## Page Count Gap

- **Content pages:** 58
- **Template HTML pages (`sinora`):** 18 (includes `401.html`, `404.html`, `style-guide.html`, `changelog.html`, `instructions.html`, `licenses.html`, and 6 blog posts — only ~6 reusable core layouts)
- **Gap:** **40 more content pages than template pages**. Most service/product pages must clone `features.html`, `about.html`, `contact.html`, or `privacy-policy.html`.

## Metadata Gaps

- **Keywords filled on all 58 pages (2026-12-20):** `greylabelforex.org.docx.html` has no keyword metadata, so keywords were written into [`./content/keywords-needed.csv`](./content/keywords-needed.csv), modelled on the matching `greylabelbroker-com` page and this site's own H1/H2 wording, then applied with `python scripts/apply-keywords.py` (every page body byte-identical).
- **Levels inferred on all 58 pages:** `greylabelforex.org.docx.html` contains no `Level:` metadata; `level` was copied from the same-numbered `greylabelbroker-com` page and flagged with `level_source: inferred`.

## Sinora Failed Resources (from `template/sinora/EXPORT_REPORT.json`)

Sinora exported with **7 failed resources** (online Google Fonts URLs kept as remote references because `"This file type is not fetched"`). **Decision (Pass 3):** do not modify the template — the 7 Google Fonts files stay as remote URLs and can be self-hosted at build time.

- `https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdJD2MHsQ&skey=c491285d6722e4fa&v=v21` — This file type is not fetched
- `https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdOD2MHsQ&skey=c491285d6722e4fa&v=v21` — This file type is not fetched
- `https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdCD2MHsQ&skey=c491285d6722e4fa&v=v21` — This file type is not fetched
- `https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdDD2MHsQ&skey=c491285d6722e4fa&v=v21` — This file type is not fetched
- `https://fonts.gstatic.com/l/font?kit=UcCB3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfU5NJeWUdIOjBeTHFXZdND2M&skey=c491285d6722e4fa&v=v21` — This file type is not fetched
- `https://fonts.gstatic.com/l/font?kit=NGSav5HMAFg6IuGlBNMjxJEL2VmU3NS7Z2mjDw_IVwajeDOnOPW4KvpxA-Lexv0x&skey=68e231d243ba982&v=v9` — This file type is not fetched
- `https://fonts.gstatic.com/l/font?kit=NGSav5HMAFg6IuGlBNMjxJEL2VmU3NS7Z2mjDw_IVwajeDOnOPW4KvpxA-zexg&skey=68e231d243ba982&v=v9` — This file type is not fetched

## Open Issues

- Template pairing (`sinora`, moved from `greylabelbroker-com/`) is approved; every row in `mapping/page-map.csv` is `approved` (2026-12-20).
- Page 40 (`40_forex_website_design.md`) missing paragraph was restored verbatim in Pass 3 (logged in `docs/history/CHANGELOG-BODY.md`).
- Legal pages 55–57 verified to have no template disclaimer note in `greylabelforex.org.docx.html`.
- Keywords are done. To change them, edit [`./content/keywords-needed.csv`](./content/keywords-needed.csv) and re-run `python scripts/apply-keywords.py`.
- 7 Google Fonts URLs remain remote references and can be self-hosted at build time.

## Standard project folders

- `content/`: source Markdown, page indexes, trackers and `mapping/`.
- `html/site/`: generated deployable static HTML; do not edit by hand.
- `html/checks/`: visual QA screenshots.
- `refarence/template/`: original exported Webflow template.
- `refarence/brand/`: source brand assets, fonts and motion assets.
- `wptheme/`: installable WordPress theme ZIP and generated workspace.

Build and verify inside this folder with `npm run build` and `npm run check`.
- Built from plain HTML pages with Tailwind CSS (CDN) since 2026-12-29: see [`README.md`](./README.md). Live on Vercel as project `greylabelforex-org`.
