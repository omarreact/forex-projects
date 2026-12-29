# Forex Projects

One repository containing four separate forex-technology websites. Each website has its own clear top-level project folder. Shared build tools, libraries and reusable assets stay in the repository root.

## The four websites

| Project folder | Website | Source site | Vercel project |
|---|---|---|---|
| [`forexgl/`](./forexgl/) | [forexgl.vercel.app](https://forexgl.vercel.app/) | Grey Label Broker (`greylabelbroker-com`) | `greylabelbroker-com` |
| [`glforex/`](./glforex/) | [glforex.vercel.app](https://glforex.vercel.app/) | Grey Label Forex (`greylabelforex-org`) | `greylabelforex-org` |
| [`fxbtech/`](./fxbtech/) | [fxbtech.vercel.app](https://fxbtech.vercel.app/) | ForexBrokerTech (`forexbrokertech-net`) | `forexbrokertech-net` |
| [`fbtechnology/`](./fbtechnology/) | [fbtechnology.vercel.app](https://fbtechnology.vercel.app/) | Forex Broker Technology (`forexbrokertechnology-com`) | `forexbrokertechnology-com` |

> **Domain check:** the current Vercel project for `greylabelbroker-com` lists `glbroker.vercel.app` as an assigned alias. The requested `forexgl.vercel.app` alias was not present in the Vercel project details when this restructure was prepared. Verify or attach that alias in Vercel before relying on it. The `glforex.vercel.app` alias belongs to the separate Grey Label Forex project.

## Standard project structure

Every site follows the same layout. The folder names match the supplied ZIP structure, including the requested spelling `refarence`.

```text
forex-projects/
├── forexgl/
│   ├── content/       # Source Markdown, page map, copy indexes and trackers
│   ├── html/          # Generated static site and QA screenshots
│   ├── refarence/     # Original Webflow template and brand source assets
│   └── wptheme/       # Installable WordPress theme ZIP and generated workspace
├── glforex/
│   ├── content/
│   ├── html/
│   ├── refarence/
│   └── wptheme/
├── fxbtech/
│   ├── content/
│   ├── html/
│   ├── refarence/
│   └── wptheme/
├── fbtechnology/
│   ├── content/
│   ├── html/
│   ├── refarence/
│   └── wptheme/
├── shared/            # Shared assets, including the reusable photo library
├── scripts/           # Shared static-site and WordPress build tooling
├── docs/              # Workspace-wide documentation and visual references
├── _archive/          # Preserved original exports and template archives
├── site-folders.json  # Stable mapping from existing build slugs to readable folders
└── package.json
```

### What goes in each folder?

- **content/** — source-of-truth Markdown pages, blog copy, content indexes, missing-copy trackers and `mapping/page-map.csv` under `content/mapping/`. Generated combined-copy files live in `content/_combined/`.
- **html/** — generated deployable site output is `html/site/`. Screenshot and visual QA references are in `html/checks/`. Do not edit generated site files by hand.
- **refarence/** — the original exported template is under `refarence/template/`; site logos, icons, fonts, illustrations and motion source assets are under `refarence/brand/`.
- **wptheme/** — the installable WordPress theme ZIP sits here. The generated working directory is `wptheme/build/` and is ignored by Git.

Each project contains its own `README.md` and `SITE.md`. Open the project's `README.md` first for a quick guide, then `SITE.md` for its content and template details.

## Build and verify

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

## WordPress theme export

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
- `scripts/vercel-ignore.sh` decides whether a change affects a particular site's deployment.
- `scripts/site-paths.js` resolves a site slug to its readable project folder using `site-folders.json`.
- `shared/photos/` contains the reusable photo library.

## Vercel configuration after this restructure is merged

Keep each Vercel project's **Root Directory** set to the repository root. Set its **Output Directory** to the generated folder shown below:

| Vercel project | Existing build command | Output Directory |
|---|---|---|
| `greylabelbroker-com` | `npm run build:greylabelbroker-com` | `forexgl/html/site` |
| `greylabelforex-org` | `npm run build:greylabelforex-org` | `glforex/html/site` |
| `forexbrokertech-net` | `npm run build:forexbrokertech-net` | `fxbtech/html/site` |
| `forexbrokertechnology-com` | `npm run build:forexbrokertechnology-com` | `fbtechnology/html/site` |

Keep each project's existing Ignored Build Step command, for example:

```bash
bash scripts/vercel-ignore.sh greylabelbroker-com
```

These output-directory settings must be updated when the restructure is deployed. They are intentionally documented here instead of being changed before the pull request is reviewed and merged.

## Important editing rules

1. Edit website copy in `content/`, not in `html/site/` or WordPress-generated files.
2. Edit original design inputs in `refarence/`; rebuild the site to publish changes.
3. Treat `html/site/` and `wptheme/build/` as generated output.
4. Keep genuinely shared functionality in `scripts/` and shared media in `shared/`.
5. Do not delete or overwrite the original design exports in `_archive/`.
