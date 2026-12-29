# WordPress theme

- `greylabelbroker-wordpress-theme.zip`: the theme of the current site, about 1 MB. Upload it under Appearance > Themes > Add Theme.
- `tools/`: makes the theme from `html/site/`. `slim.mjs` then takes out unused CSS and files.

```bash
pip install beautifulsoup4
npm run build
npm run wptheme
```

## Photos and films

They are not in the theme. The theme loads them from `https://glbroker.vercel.app`, so a photo that is renamed or removed there also disappears in WordPress. To use another address, put the same files there and add this to `wp-config.php`:

```php
define('GL_MEDIA', 'https://media.example.com');
```

Photos added in WordPress go to its Media Library as usual.
