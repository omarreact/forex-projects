# Grey Label Broker

**Live website:** [forexgl.vercel.app](https://forexgl.vercel.app/)  
**Internal build slug:** `greylabelbroker-com`  
**Original template:** `kovra-site`

> **Domain note:** The Vercel project currently lists glbroker.vercel.app; verify the requested forexgl.vercel.app alias.

## Project folders

| Folder | Purpose |
|---|---|
| `content/` | Master copy, page indexes, trackers and page mapping |
| `html/` | Generated static website and visual QA checks |
| `refarence/` | Original template export and brand source assets |
| `wptheme/` | Installable WordPress theme ZIP and generated workspace |

Start with [SITE.md](./SITE.md) for the full page/content status. Build commands are run from the repository root:

```bash
npm run build:forexgl
npm run check:forexgl
```

To export a WordPress theme:

```bash
npm run wp:forexgl
```
