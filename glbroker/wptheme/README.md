# WordPress theme

`greylabelbroker-theme.zip` is the WordPress theme of this website. It needs no plugins. Only its photos and films come from another address, see below.
`greylabelbroker-wordpress-theme.zip` is the first theme, kept as a record. The new one has the same folder name, so it replaces the first theme when you upload it.

## Try it live

https://omarreact.github.io/forex-projects/glbroker/live/ opens a WordPress with this theme, all pages and the dashboard, signed in as administrator. GitHub cannot run PHP, so WordPress runs in the browser of the visitor (WordPress Playground) and takes the newest theme ZIP from `main`. Everyone gets an own copy: changes stay in that browser and nobody else sees them. Forms cannot send mail there. The link needs GitHub Pages; without it, use https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/omarreact/forex-projects/main/glbroker/live/blueprint.json

## Install

1. WordPress 6.7 or newer, PHP 8.0 or newer (tested with WordPress 7.2 and PHP 8.4). The ZIP is smaller than 1 MB.
2. Appearance > Themes > Add Theme > Upload Theme, choose the ZIP, activate.
3. The pages, menu, home page and addresses are made by themselves. Pages that exist already are never changed.
4. Three example articles are added when WordPress has none of its own. Change or delete them under Posts. The first is the sample article of the website, the other two were written for this theme.
5. Site Panel > Forms: fill in who gets the enquiries and the mail server, then "Send a test email".

### Updating from the first theme

Upload the new ZIP and choose "Replace". Pages made by the first theme hold blocks that only that version could show, so they get the new sections with the texts of the website. **Texts that were changed in WordPress must be typed in again**; the old ones are under Revisions of each page. The sample article of version 1 becomes a draft when nobody changed it, because the first example article is the same text.

## Where the client changes things

| What | Where |
|---|---|
| Text, photos, sections of a page | Pages > the page. Click a text to type, click a photo to replace it |
| A new page | Site Panel > Pages > Add a page, from a ready layout or a copy of a page |
| Logo, header, menu, footer, colors, fonts, forms, blog, speed | Site Panel. Save is always at the top |
| Blog banner, and what lists and articles show (author, date, reading time, categories, tags, excerpt ...) | Site Panel > Blog |
| Social links (Facebook, LinkedIn, YouTube ...): icon, address, and header or footer | Site Panel > Header or Footer > Social links |
| WhatsApp number and Telegram name, and where the buttons show | Site Panel > Header or Footer > WhatsApp and Telegram |
| Any color, text size, round corners or space, also outside the looks of the design | Pages > the page > click the part > "any color and size" in the sidebar. For a whole section also a name for links (#prices) |
| Small fixed words: "Search", "Read aloud" names, messages of the forms, words in the demos | Site Panel > Words |
| Own CSS, Google Analytics, Search Console, Meta Pixel, live chat | Site Panel > Code (only for people who may use free HTML in WordPress) |
| Networks in "Share this article" | Site Panel > Blog |
| Another address for the photos of the design | Site Panel > Tools |
| Right-click on or off | Site Panel > Protection |
| The page "Sitemap" | Nothing to do: it lists every published page by itself. The category of a page is in its sidebar, under Page; without one it goes with the page above it, or under "More Pages" |
| Received enquiries | Site Panel > Enquiries |

### The editor stays the one of the theme

Pages and articles always open in the editor with the sections of this design. Classic Editor and Elementor cannot take them over, also when they are active (tested with Classic Editor 1.7.0 and Elementor 3.12.2). A new version of the theme does not change pages that were edited; only version 2.3 replaces the page "Sitemap" once, its old content is under Revisions.

## Photos and films

They are not in the theme. The theme loads them from `https://glbroker.vercel.app`, so a photo that is renamed or removed there also disappears in WordPress. To use another address, put the same files there and add this to `wp-config.php`:

```php
define('GLB_MEDIA', 'https://media.example.com');
```

Photos added in WordPress go to its Media Library as usual.

## For developers

- `theme/` is the source. `npm run wptheme` makes `build/` and the ZIP from it and from `html/site/`. Never edit `build/`.
- `theme/scripts/loader.js` loads scripts. The build cuts the scripts of the website (`scripts/brand/`) into one small file per feature; a page gets `assets/js/core.js` and only the features it holds, the lower ones when the visitor comes near.
- `inc/blog.php` is what the blog templates share. The example articles are in `demo/`. `parts/blog-top.php` is the banner of all of them. `parts/meta.php`, `tags.php` and `card.php` are reused everywhere.
- Each `<section>` of a page is one block, `glb/section`, that keeps the HTML of that section. The same sections are the library in the editor.
- `inc/setup.php` runs on activation, `inc/settings.php` holds the start values, `inc/panel.php` the Site Panel, `inc/forms.php` the forms, `inc/speed.php` puts only the CSS rules a page uses in that page.
- The styles of the home page work inside a box with the class `gh`; `glb_whole()` in `inc/render.php` puts it around those sections.
- After a change on the website, run `npm run build` and then `npm run wptheme`. Pages on a live WordPress keep the content of the client; Site Panel > Pages can put an original page back.

The version in `style.css` always stays 1.0.0. Do not raise it: browsers get new files through the mark in `content/build.txt`, which the build makes from the code itself. Replacing a theme with a higher number (2.5.0 and before) shows "You are uploading an older version" once; choose to replace, all changes stay.

`theme/screenshot.webp` (1200 x 900) is the picture in Appearance > Themes: the home page of this website. Take a new one when the home page changes.

A new fixed word in a template goes through `*_word('Text')`, one in a script through `word("Text")` (the build does this for the words under `scripts`), and into `theme/content/words.json`, so it shows in Site Panel > Words.
