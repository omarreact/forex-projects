# WordPress theme

`forexbrokertechnology-theme.zip` is the WordPress theme of this website. It needs no plugins. Only its photos and films come from another address, see below.
`forexbrokertechnology-wordpress-theme.zip` is the last theme of the **old** design, kept as a record. Both use the same folder name, so installing the new one replaces the old one.

## Install

1. WordPress 6.7 or newer, PHP 8.0 or newer (tested with WordPress 7.2 and PHP 8.4). The ZIP is smaller than 1 MB.
2. Appearance > Themes > Add Theme > Upload Theme, choose the ZIP, activate.
3. The pages, menu, home page and addresses are made by themselves. Pages that exist already are never changed.
4. Site Panel > Forms: fill in who gets the enquiries and the mail server, then "Send a test email".

## Where the client changes things

| What | Where |
|---|---|
| Text, photos, sections of a page | Pages > the page. Click a text to type, click a photo to replace it |
| A new page | Site Panel > Pages > Add a page, from a ready layout or a copy of a page |
| Logo, header, menu, footer, colors, fonts, forms, blog, speed | Site Panel. Save is always at the top |
| Received enquiries | Site Panel > Enquiries |

## Photos and films

They are not in the theme. The theme loads them from `https://fbtechnology.vercel.app`, so a photo that is renamed or removed there also disappears in WordPress. To use another address, put the same files there and add this to `wp-config.php`:

```php
define('FBT_MEDIA', 'https://media.example.com');
```

Photos added in WordPress go to its Media Library as usual.

## For developers

- `theme/` is the source. `npm run wptheme` makes `build/` and the ZIP from it and from `html/`. Never edit `build/`.
- Each `<section>` of a page is one block, `fbt/section`, that keeps the HTML of that section. The same sections are the library in the editor.
- `inc/setup.php` runs on activation, `inc/settings.php` holds the start values, `inc/panel.php` the Site Panel, `inc/forms.php` the forms, `inc/speed.php` puts only the CSS rules a page uses in that page.
- After a change in `html/`, run `npm run wptheme` again. Pages on a live WordPress keep the content of the client; Site Panel > Pages can put an original page back.
