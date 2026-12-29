# Grey Label Broker

**Live website:** [glbroker.vercel.app](https://glbroker.vercel.app/)  
**Internal build slug:** `greylabelbroker-com`  
**Original template:** `kovra-site`

## Project folders

| Folder | Purpose |
|---|---|
| `content/` | Master copy, page indexes, trackers and page mapping |
| `html/` | Generated static website and visual QA checks |
| `refarence/` | Original template export and brand source assets |
| `wptheme/` | Installable WordPress theme ZIP and generated workspace |

Start with [SITE.md](./SITE.md) for the full page/content status. Build commands are run from the repository root:

```bash
npm run build:glbroker
npm run check:glbroker
```

To export a WordPress theme:

```bash
npm run wp:glbroker
```
