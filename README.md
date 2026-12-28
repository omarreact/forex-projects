# Forex Projects Workspace

Organized workspace built without modifying or deleting anything in the parent folder. Original exports, backups, and template archives are preserved under [`_archive/`](./_archive/). All links in this workspace are relative.

## Sites Summary

| Site | Domain | Template | Copy Status | Content Pages vs Template Pages | Open Issues |
|---|---|---|---|---|---|
| [`greylabelbroker-com`](./sites/greylabelbroker-com/SITE.md) | `greylabelbroker.com` | [`kovra-site`](./sites/greylabelbroker-com/template/kovra-site/index.html) *(approved)* | Complete (`58` full pages, `39,941` body words in [`pages/`](./sites/greylabelbroker-com/content/pages/)) | `58` content vs `33` template (`+25` content) | [`page-map.csv`](./sites/greylabelbroker-com/mapping/page-map.csv) rows `approved` (2026-12-20); Pass 3 body fixes complete (`0` pages `>1%` diff vs source HTML, max `0.39%`) |
| [`greylabelforex-org`](./sites/greylabelforex-org/SITE.md) | `greylabelforex.org` | [`sinora`](./sites/greylabelforex-org/template/sinora/index.html) *(approved)* | Complete (`58` full pages, `35,772` body words in [`pages/`](./sites/greylabelforex-org/content/pages/)) | `58` content vs `18` template (`+40` content) | [`page-map.csv`](./sites/greylabelforex-org/mapping/page-map.csv) rows `approved` (2026-12-20); keywords filled for all `58` pages via [`keywords-needed.csv`](./sites/greylabelforex-org/content/keywords-needed.csv) (2026-12-20); `7` Google Fonts remain remote (self-host at build time); Pass 3 Page 40 restored (`0` pages `>1%` diff, max `0.43%`) |
| [`forexbrokertech-net`](./sites/forexbrokertech-net/SITE.md) | `forexbrokertech.net` | [`introx1`](./sites/forexbrokertech-net/template/introx1/index.html) *(approved)* | Pulled from Google Docs 2026-12-20 (`73` pages: `58` + `15` blog posts, `21,805` body words in [`pages/`](./sites/forexbrokertech-net/content/pages/)) | `58` site pages + `15` blog topics vs `31` template (`+27` site / `+42` incl. blogs) | Home Doc Link uses `rowspan="58"` covering all 58 pages (plus `15` separate blog Docs); [`page-map.csv`](./sites/forexbrokertech-net/mapping/page-map.csv) rows `approved` (2026-12-20); demo template content is AI-logistics themed |
| [`forexbrokertechnology-com`](./sites/forexbrokertechnology-com/SITE.md) | `forexbrokertechnology.com` | [`fundoro`](./sites/forexbrokertechnology-com/template/fundoro/index.html) *(approved)* | Pulled from Google Docs 2026-12-20 (`24` pages, `18,570` body words in [`pages/`](./sites/forexbrokertechnology-com/content/pages/); draft-only lines in [`EXCLUDED-DRAFT-COPY.md`](./sites/forexbrokertechnology-com/content/EXCLUDED-DRAFT-COPY.md)) | `24` Google Doc pages vs `48` template (`-24` content / `24` extra template) | [`page-map.csv`](./sites/forexbrokertechnology-com/mapping/page-map.csv) rows `approved` (2026-12-20); `24` unused/variant template pages |

## Directory Tree

```text
forex-projects/
├── README.md
├── REPORT.md
├── CHANGELOG-BODY.md            # Pass 3 body-edit log with full SHA-256 before/after hashes
├── MANIFEST-before.txt          # Pre-Pass-2 SHA-256 inventory of original workspace + template zips
├── _archive/
│   ├── source-exports/          # 4 untouched source .html files
│   ├── old-backup/              # 04 PROJECTS CONTENT.zip
│   └── template-zips/           # 4 untouched Webflow template zips (local only, not in git)
├── scripts/
│   ├── build-combined.py        # Regenerates content/_combined/<domain>.md from pages/
│   ├── apply-keywords.py        # Writes filled keywords-needed.csv back into greylabelforex-org front matter
│   └── verify.py                # Independent hash, HTML parity, link & template verifier
└── sites/
    ├── greylabelbroker-com/
    │   ├── SITE.md
    │   ├── content/ (00-INDEX.md, pages/, _combined/greylabelbroker.com.md)
    │   ├── template/kovra-site/
    │   └── mapping/page-map.csv
    ├── greylabelforex-org/
    │   ├── SITE.md
    │   ├── content/ (00-INDEX.md, keywords-needed.csv, pages/, _combined/greylabelforex.org.md)
    │   ├── template/sinora/
    │   └── mapping/page-map.csv
    ├── forexbrokertech-net/
    │   ├── SITE.md
    │   ├── content/ (00-INDEX.md, 01-page-structure.csv, 02-blog-topics.md, MISSING-COPY.md, forexbrokertech.net.md)
    │   ├── template/introx1/
    │   └── mapping/page-map.csv
    └── forexbrokertechnology-com/
        ├── SITE.md
        ├── content/ (00-INDEX.md, 01-company-formation-pages.md, MISSING-COPY.md, forexbrokertechnology.com.md)
        ├── template/fundoro/
        └── mapping/page-map.csv
```

## Scripts

- Build the static sites (output goes to `sites/<site>/build/`, which is not committed):
  ```bash
  npm install
  npm run build:greylabelbroker-com && npm run check:greylabelbroker-com
  npm run build:greylabelforex-org && npm run check:greylabelforex-org
  npm run build:forexbrokertech-net && npm run check:forexbrokertech-net
  npm run build:forexbrokertechnology-com && npm run check:forexbrokertechnology-com
  ```
- Live sites (Vercel, built from `main`): <https://glbroker.vercel.app>, <https://glforex.vercel.app>, <https://fxbtech.vercel.app>, <https://fbtechnology.vercel.app>
- How a page is put together: `scripts/build-site.js` reads the Markdown in `content/pages/`, `scripts/layouts/<template>.js` places each section in a component of that Webflow template, and `scripts/brand/` adds the brand (colours, logo, photos, hero video).
- Page layout comes first: `scripts/layouts/plan.js` holds the section order of each template page (home, about, pricing, integration, platform) and places the copy into those sections in its own order. `SHOW_PLAN=1 node scripts/build-site.js <site>` prints the sections chosen for every page.
- `mapping/page-map.csv` has a `component` column: empty = normal page sections, `legal` = legal text page, `article` = blog article. Change it there to move a page to another layout.
- `vercel.json` (root) sets the security headers for all four projects. A new outside service (analytics, chat, form) must be added to its `Content-Security-Policy`, or the browser will block it.

- Rebuild generated combined files (`content/_combined/<domain>.md`, do not edit directly):
  ```bash
  python scripts/build-combined.py
  ```
- Apply filled keywords CSV to `greylabelforex-org` front matter (leaves bodies byte-identical):
  ```bash
  python scripts/apply-keywords.py
  ```
- Run independent verification suite:
  ```bash
  python scripts/verify.py [--out results.json]
  ```
  Originals are read from `../_old-first-pass/` (override with the `VERIFY_ORIG_ROOT` environment variable).

See [`REPORT.md`](./REPORT.md) for full verification numbers and [`CHANGELOG-BODY.md`](./CHANGELOG-BODY.md) for every Pass 3 body edit.

## WordPress themes

> `greylabelforexorg-wordpress-theme.zip` (2.0.0, 2026-12-29) has the design from before the inner pages were redrawn later that day; the owner asked to rebuild it only on request. The other three zips in `downloads/` were made before the December 2026 rebrand and still have the old look. Rebuild them with the commands below before using them.

Each site also ships as a WordPress block theme, generated from the same build (same method as the Fexiva project):

```
npm run build:<site>          # static HTML in sites/<site>/build
python3 scripts/wp_theme.py <site>   # theme folder + downloads/<slug>-wordpress-theme.zip
python3 scripts/wp_compare.py <site> # compare every page of a running WordPress against the HTML
```

Install a zip with Appearance > Themes > Add New > Upload Theme. On activation the theme creates every page at the same URL,
sets Home as the front page and switches permalinks to Post name. Appearance > Theme Setup shows the status and can repair pages.
Needs Python 3 with `beautifulsoup4` and `lxml`. The Webflow template licence must cover this use before the site goes live.
