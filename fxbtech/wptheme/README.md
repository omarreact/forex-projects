# WordPress

`forexbrokertech-wordpress-theme.zip` is the WordPress theme, about 0.5 MB. Upload it under Appearance > Themes > Add Theme. It has the design, logo and texts of the website, in the block structure of the first build.

- `theme/` is the theme: change it here.
- `npm run wptheme` makes the ZIP from it, without unused CSS.

## Photos and films

They are not in the theme. The theme loads them from `https://fxbtech.vercel.app`, so a photo that is renamed or removed there also disappears in WordPress. To use another address, put the same files there and add this to `wp-config.php`:

```php
define('GL_MEDIA', 'https://media.example.com');
```

Photos added in WordPress go to its Media Library as usual.

## If the theme is made again from `html/`

| Now | In WordPress |
|---|---|
| `html/layout.html` | `functions.php` (Tailwind, fonts and script) and the page frame |
| `html/parts/theme.css` | Colors, sizes and spacing in `theme.json`, plus the Tailwind settings |
| `html/parts/header.html`, `footer.html` | Template parts of the same names |
| `html/parts/drawings/` | SVG files of the theme, placed by the patterns that use them |
| `html/pages/` | One WordPress page each, and one post for each file in `html/pages/blog/`. The settings at the top become its title, description and address |
| Each `<!-- ===== Section ===== -->` | One block pattern. The words in brackets name the pattern, so sections with the same words share one design |
| `html/assets/` | The `assets/` folder of the theme |

## Patterns

| Pattern | Sections | Example |
|---|---|---|
| page banner | 58 | `404.html` |
| closing band | 52 | `404.html` |
| related pages | 48 | `about-us/testimonials.html` |
| photo beside text | 37 | `about-us.html` |
| photo cards | 21 | `branding-marketing/brand-identity.html` |
| heading beside rows | 19 | `about-us/why-choose-us.html` |
| steps on a wire | 18 | `about-us/testimonials.html` |
| two cards | 18 | `about-us.html` |
| long text with contents list | 18 | `blog/back-office-automation-for-forex-brokers.html` |
| article cards | 16 | `blog/back-office-automation-for-forex-brokers.html` |
| article banner | 15 | `blog/back-office-automation-for-forex-brokers.html` |
| checklist panel | 6 | `forex-crm.html` |
| statement | 2 | `404.html` |
| form | 2 | `contact.html` |
| questions and answers | 1 | `faq.html` |
| packages | 1 | `forex-broker-turnkey/packages.html` |
| order path demo | 1 | `forex-liquidity/liquidity-bridge.html` |
| banner slider | 1 | `home.html` |
| photo and statement | 1 | `home.html` |
| model finder | 1 | `home.html` |
| equipment rack | 1 | `home.html` |
| two-day timeline | 1 | `home.html` |
| feature cards with drawings | 1 | `home.html` |
| photo cards on a wide photo | 1 | `home.html` |
| steps and button | 1 | `home.html` |
| comparison columns | 1 | `pricing.html` |
| link lists | 1 | `sitemap.html` |

What makes this easy:

- Every section is one `<section>` that works on its own, in any order.
- Behaviour hangs on `data-` attributes, so a block keeps working wherever it is placed.
- The header does not know which page it is on; `site.js` marks the current page.
