# Forex Broker Technology

Website for **forexbrokertechnology.com**, live at [fbtechnology.vercel.app](https://fbtechnology.vercel.app/). 26 pages and a "page not found" page.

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
| Text or a section of a page | `html/pages/`, one file per page. Every section starts with a comment such as `<!-- ===== Questions ===== -->` |
| Menu | `html/parts/header.html` |
| Footer | `html/parts/footer.html` |
| WhatsApp and Telegram buttons | The addresses `wa.me` and `t.me` in both files above; the icons are in `html/assets/icons.svg` |
| Green band above the footer | `html/parts/call-to-action.html` |
| Colors, font sizes, spacing | `html/parts/theme.css` |
| `<head>`, Tailwind, sharing image | `html/layout.html` |
| Animations and interactive parts | `html/assets/js/site.js`, with a list of its blocks at the top |
| Icons | `html/assets/icons.svg` |
| Photos (WebP) | `html/assets/photos/` |

Other folders: `content/` holds the writer's original copy, `refarence/` the original design template, and `wptheme/` the WordPress notes and the last exported theme.

## How a page file works

The comment at the top holds the page settings. The sections follow.

```html
<!--
title: Shown in the browser tab and in Google
description: Shown under the title in Google
url: /payment/
menu: Payment
parent: About Us | /about-us/
-->
<!-- ===== Banner ===== -->
<section class="bg-night text-haze ..."> ... </section>
```

- Add `hidden: yes` to keep a page out of Google, and `band: no` to leave out the green band.
- **New page:** copy a file in `html/pages/`, change its settings, and add a link in the header and footer. The page "Sitemap" adds it by itself, under the category in `group:`; without that line it goes with the page above it.
- **Icon:** `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#check"/></svg>`

## Tailwind notes

- The build reads `theme.css`, `html/pages/`, `html/parts/` and `html/assets/js/` and writes only the classes in use to `html/site/assets/site.css`. Write class names in full: a name put together in a script is not found.
- Screen sizes: no prefix = phone, `sm:` = tablet (641px), `md:` = small laptop (901px), `lg:` = desktop (1101px).
- `on:` and `group-on:` style an element while `site.js` gives it the class `is-on`: an open menu, the active slide, the current step.
- On dark sections, `[--heading:#fff]` turns headings and bold text white.

## Hosting

Vercel, Root Directory `fbtechnology`. The other settings are in `vercel.json`. The quote form sends through Web3Forms: add its access key in Vercel as the environment variable `WEB3FORMS_KEY`.
