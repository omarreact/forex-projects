=== ForexBrokerTech ===
Contributors: pincodeit
Requires at least: 6.4
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.1.0
License: GPLv2 or later

Block theme for forexbrokertech.net. 73 pages, every element an editable block.

== Installation ==
1. Appearance > Themes > Add New > Upload Theme, choose the zip, Install Now, Activate.
2. On activation the theme creates the pages at the same URLs as the HTML version, sets Home as the front page and switches permalinks to Post name.
3. Appearance > Theme Setup shows the status of every page and can create missing ones or restore the originals.
4. WP-CLI: `wp theme activate forexbrokertech` then `wp greylabel setup` (add --replace to overwrite existing pages).

== Notes ==
* Photos are not in the theme. They are loaded from https://fxbtech.vercel.app. To use another address, add define( 'GL_MEDIA', 'https://example.com' ); to wp-config.php.
* Forms are not connected to a mail service; replace the form block with your form plugin.
* The Webflow template licence must cover this use before the site goes live.
