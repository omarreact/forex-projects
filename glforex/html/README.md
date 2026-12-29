# HTML output

The generated, deployable static website is written to `site/`.

From the repository root:

```bash
npm run build:glforex
npm run check:glforex
```

- `site/` — generated HTML pages, stylesheets, scripts and assets. This directory is ignored by Git and must not be edited by hand.
- `checks/` — visual QA screenshots and review captures.

**Vercel Output Directory:** `glforex/html/site`  
**Vercel Root Directory:** repository root.
