# WordPress theme

`greylabelbroker-theme.zip` is the WordPress theme of this website. It needs no plugins. Only its photos and films come from another address, see below.
`greylabelbroker-wordpress-theme.zip` is version 1, kept as a record. The new one has the same folder name, so it replaces version 1 when you upload it.

## Install

1. WordPress 6.7 or newer, PHP 8.0 or newer (tested with WordPress 7.2 and PHP 8.4). The ZIP is smaller than 1 MB.
2. Appearance > Themes > Add Theme > Upload Theme, choose the ZIP, activate.
3. The pages, menu, home page and addresses are made by themselves. Pages that exist already are never changed.
4. Three example articles are added when WordPress has none of its own. Change or delete them under Posts. The first is the sample article of the website, the other two were written for this theme.
5. Site Panel > Forms: fill in who gets the enquiries and the mail server, then "Send a test email".

### Updating from version 1

Upload the new ZIP and choose "Replace". Pages made by version 1 hold blocks that only that version could show, so they get the new sections with the texts of the website. **Texts that were changed in WordPress must be typed in again**; the old ones are under Revisions of each page. The sample article of version 1 becomes a draft when nobody changed it, because the first example article is the same text.

## Where the client changes things

| What | Where |
|---|---|
| Text, photos, sections of a page | Pages > the page. Click a text to type, click a photo to replace it |
| A new page | Site Panel > Pages > Add a page, from a ready layout or a copy of a page |
| Logo, header, menu, footer, colors, fonts, forms, blog, speed | Site Panel. Save is always at the top |
| Blog banner, and what lists and articles show (author, date, reading time, categories, tags, excerpt ...) | Site Panel > Blog |
| Social links (Facebook, LinkedIn, YouTube ...): icon, address, and header or footer | Site Panel > Header or Footer > Social links |
| WhatsApp number and Telegram name, and where the buttons show | Site Panel > Header or Footer > WhatsApp and Telegram |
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
