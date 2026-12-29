# Forex Projects

One repository containing five separate forex-technology websites. Each website has its own top-level project folder. Four sites use the shared static-site and WordPress build tools; **ForexGreyLabel.io** remains an independent static HTML export inside its own folder so its existing design, layout and asset paths stay intact.

## The five websites

| Project folder | Website | Vercel project | Live URL |
|---|---|---|---|
| [`forexgl/`](./forexgl/) | Grey Label Broker | `greylabelbroker-com` | [greylabelbroker-com.vercel.app](https://greylabelbroker-com.vercel.app/) |
| [`glforex/`](./glforex/) | Grey Label Forex | `greylabelforex-org` | [glforex.vercel.app](https://glforex.vercel.app/) |
| [`fxbtech/`](./fxbtech/) | ForexBrokerTech | `forexbrokertech-net` | [fxbtech.vercel.app](https://fxbtech.vercel.app/) |
| [`fbtechnology/`](./fbtechnology/) | Forex Broker Technology | `forexbrokertechnology-com` | [fbtechnology.vercel.app](https://fbtechnology.vercel.app/) |
| [`forexgreylabelio/`](./forexgreylabelio/) | ForexGreyLabel.io | `forexgreylabelio-monorepo` | [forexgl.vercel.app](https://forexgl.vercel.app/) · [glbroker.vercel.app](https://glbroker.vercel.app/) |

**Domain ownership:** `forexgl.vercel.app` belongs to ForexGreyLabel.io, not Grey Label Broker. The `glbroker.vercel.app` alias is intended for the same ForexGreyLabel.io site. The Grey Label Broker project keeps its own `greylabelbroker-com.vercel.app` address.

## Repository layout

```text
forex-projects/
├── forexgl/             # Grey Label Broker — generated site project
├── glforex/             # Grey Label Forex — generated site project
├── fxbtech/             # ForexBrokerTech — generated site project
├── fbtechnology/        # Forex Broker Technology — generated site project
├── forexgreylabelio/    # ForexGreyLabel.io — original static site export
├── shared/              # Shared assets, including the reusable photo library
├── scripts/             # Shared static-site and WordPress build tooling
├── docs/                # Workspace-wide documentation and visual references
├── _archive/            # Preserved original exports and template archives
├── site-folders.json    # Stable mapping for the four build-managed site slugs
└── package.json
```

## The four build-managed projects

The first four projects follow the same folder layout. The folder names match the supplied ZIP structure, including the requested spelling `refarence`.

```text
<site>/
├── content/       # Source Markdown, page map, copy indexes and trackers
├── html/          # Generated static site and QA screenshots
├── refarence/     # Original Webflow template and brand source assets
└── wptheme/       # Installable WordPress theme ZIP and generated workspace
```

### What goes in each folder?

- **content/** — source-of-truth Markdown pages, blog copy, content indexes, missing-copy trackers and `mapping/page-map.csv` under `content/mapping/`. Generated combined-copy files live in `content/_combined/`.
- **html/** — generated deployable site output is `html/site/`. Screenshot and visual QA references are in `html/checks/`. Do not edit generated site files by hand.
- **refarence/** — the original exported template is under `refarence/template/`; site logos, icons, fonts, illustrations and motion source assets are under `refarence/brand/`.
- **wptheme/** — the installable WordPress theme ZIP sits here. The generated working directory is `wptheme/build/` and is ignored by Git.

Each of the first four projects contains its own `README.md` and `SITE.md`. Open the project's `README.md` first for a quick guide, then `SITE.md` for its content and template details.

## ForexGreyLabel.io — separate static project

The `forexgreylabelio/` directory contains the original `omarreact/ForexGreyLabel.io` repository contents. It includes the root `index.html`, original nested page directories, `assets/`, SEO files, and the `wordpress-theme/` source.

The original site files were copied without rewriting their HTML, CSS, JavaScript, images, fonts, or internal asset paths. Keep this project's existing directory and URL structure intact. Do not run it through the shared Markdown-to-HTML generator used by the first four projects.

For Vercel, use `forexgreylabelio` as this project's **Root Directory** and publish the static files from that directory. The original root `index.html` is the site entry point.

## Build and verify the first four sites

Run all commands from the repository root:

```bash
npm install

# Build one website
npm run build:forexgl
npm run build:glforex
npm run build:fxbtech
npm run build:fbtechnology

# Validate one website
npm run check:forexgl
npm run check:glforex
npm run check:fxbtech
npm run check:fbtechnology
```

The original slug-based commands (for example `npm run build:greylabelbroker-com`) are retained for existing automation and Vercel build commands.

## WordPress theme export for the first four sites

Build the static site first, then export its WordPress theme:

```bash
npm run wp:forexgl
npm run wp:glforex
npm run wp:fxbtech
npm run wp:fbtechnology
```

Each archive is saved in that project's `wptheme/` directory. `npm run wp-check:<project>` compares a running WordPress site to the generated HTML; see each site's guide for the original slug accepted by the script.

## Shared tooling

- `scripts/build-site.js` generates one static site from its Markdown content, page map and original template.
- `scripts/check-build.js` validates page coverage, internal links/assets, titles and source-copy parity.
- `scripts/wp_theme.py` exports the editable WordPress block theme.
- `scripts/wp_compare.py` compares a running WordPress site against the generated static site.
- `scripts/vercel-ignore.sh` decides whether a change affects one of the four build-managed deployments.
- `scripts/site-paths.js` resolves a site slug to its readable project folder using `site-folders.json`.
- `shared/photos/` contains the reusable photo library.

## Vercel configuration for the four build-managed sites

Keep the first four Vercel projects' **Root Directory** set to the repository root. Set their **Output Directory** as follows:

| Vercel project | Existing build command | Output Directory |
|---|---|---|
| `greylabelbroker-com` | `npm run build:greylabelbroker-com` | `forexgl/html/site` |
| `greylabelforex-org` | `npm run build:greylabelforex-org` | `glforex/html/site` |
| `forexbrokertech-net` | `npm run build:forexbrokertech-net` | `fxbtech/html/site` |
| `forexbrokertechnology-com` | `npm run build:forexbrokertechnology-com` | `fbtechnology/html/site` |

The separate ForexGreyLabel.io Vercel project uses Root Directory `forexgreylabelio`; it does not use the shared build commands.

## Important editing rules

1. Edit copy for the first four sites in `content/`, not in `html/site/` or WordPress-generated files.
2. Edit original design inputs for the first four sites in `refarence/`; rebuild the site to publish changes.
3. Treat the first four sites' `html/site/` and `wptheme/build/` as generated output.
4. Keep the ForexGreyLabel.io source tree and its original relative paths intact.
5. Keep genuinely shared functionality in `scripts/` and shared media in `shared/`.
6. Do not delete or overwrite the original design exports in `_archive/`.
