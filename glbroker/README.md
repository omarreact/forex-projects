# Grey Label Broker

Website for **greylabelbroker.com**, live at [glbroker.vercel.app](https://glbroker.vercel.app/). 58 pages.

This folder is a complete project. It uses nothing outside itself, so you can copy it anywhere and it still builds.

## Commands

Run these inside this folder:

```bash
npm install
npm run build     # makes the site in html/site/
npm run check     # checks pages, links, titles and copy
npm run preview   # opens the built site on your computer
```

## Folders

| Folder | What is in it |
|---|---|
| `content/` | The page copy, one Markdown file per page in `content/pages/`. Edit text here. |
| `scripts/build.js` | Joins the copy and the design into finished pages |
| `scripts/layouts/` | The design of each page section |
| `scripts/brand/` | Logo, colors, forms, and the browser styles and scripts |
| `refarence/template/` | The original design this site is based on (`kovra-site`) |
| `refarence/brand/`, `refarence/photos/` | Logo, icons, fonts, videos and photos |
| `html/site/` | The finished site. Generated, so do not edit it by hand. |
| `wptheme/` | WordPress theme: the ZIP to install, and its source in `theme/`. `npm run wptheme` makes a new ZIP |
| `site.config.js` | Domain, addresses, menu, WhatsApp number and Telegram name, and the categories of the page "Sitemap". That page lists every page by itself on each build |
| `vercel.json` | Hosting settings |

## Media

All images are WebP, videos are MP4 or WebM, and vector icons are SVG. When you add a photo, put the WebP files in `refarence/photos/` and list them in `refarence/photos/catalog.json`.

## Vercel

Root Directory: `glbroker`. Every other setting is in `vercel.json`. The site is only rebuilt when something in this folder changes.
