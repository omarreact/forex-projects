# ForexBrokerTech

Website for **forexbrokertech.net**, live at [fxbtech.vercel.app](https://fxbtech.vercel.app/). 73 pages and a "page not found" page.

Plain HTML with Tailwind CSS, made into one file during the build. Nothing outside this folder is used.

```bash
npm install       # once, to get Tailwind CSS
npm run build     # puts the finished website in html/site/
npm run check     # checks links, titles, images and that no copy is lost
npm run preview   # opens the finished website on your computer
```

## Where to find things

| To change | Open |
|---|---|
| Text or a section of a page | `html/pages/`, one file per page, in the same folders as the web addresses. Every section starts with a comment such as `<!-- ===== What It Includes (photo cards) ===== -->` |
| Menu | `html/parts/header.html` |
| Footer | `html/parts/footer.html` |
| WhatsApp and Telegram buttons | The addresses `wa.me` and `t.me` in both files above; the icons are in `html/assets/icons.svg` |
| Isometric machines in the banners | `html/parts/drawings/`, one SVG per machine. A page places one with `{{> drawings/server.svg}}` |
| Colors, font sizes, spacing, reused elements | `html/parts/theme.css` |
| `<head>`, Tailwind, sharing image | `html/layout.html` |
| Animations and interactive parts | `html/assets/js/site.js`, with a list of its blocks at the top |
| Icons | `html/assets/icons.svg` |
| Photos (WebP) | `html/assets/photos/` |

Other folders: `content/` holds the writer's original copy, `refarence/` the original design template, and `wptheme/` the WordPress notes, theme source and ZIP.

## How a page file works

The comment at the top holds the page settings. The sections follow.

```html
<!--
title: Shown in the browser tab and in Google
description: Shown under the title in Google
url: /forex-crm/kyc/
menu: KYC and Compliance
parent: Forex CRM > /forex-crm/
-->
<!-- ===== What It Includes (photo cards) ===== -->
<section class="..."> ... </section>
```

- Add `hidden: yes` to keep a page out of Google, and `type: article` for a blog article.
- **New page:** copy a file in `html/pages/`, change its settings, and add a link in the header and footer. The page "Sitemap" adds it by itself, under the category in `group:`; without that line it goes with the page above it.
- **Icon:** `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#check"/></svg>`

## Tailwind notes

- The build reads `theme.css`, `html/pages/`, `html/parts/` and `html/assets/js/` and writes only the classes in use to `html/site/assets/site.css`. Write class names in full: a name put together in a script is not found.
- Screen sizes are at the top of `theme.css`. `max-sm:` means "on screens smaller than sm", `sm:` means "from sm up".
- Classes that come back everywhere have a name in `theme.css`: `wrap`, `btn`, `badge`, `icon`, `frame`, `photo`, `tile`, `card`, `link-card`, `banner`, `rise`.
- `on:`, `in-on:`, `in-idle:` and similar style an element while `site.js` gives it, or something around it, the class `is-on`, `is-idle` and so on: an open menu, the active slide, a drawing that has not played yet.
- `group-hover:` reacts when the mouse is over the surrounding card, the one with the class `group`.

## Hosting

Vercel, Root Directory `fxbtech`. The other settings are in `vercel.json`. The forms send through Web3Forms: add the access key in Vercel as the environment variable `WEB3FORMS_KEY`.
