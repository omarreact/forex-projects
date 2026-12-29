# WordPress

No new theme has been made. The HTML is prepared for one, and this page says what becomes what.
`greylabelforexorg-wordpress-theme.zip` is the last theme of the **old** code, kept as a record.

| Now | In WordPress |
|---|---|
| `html/layout.html` | `functions.php` (Tailwind, fonts and script) and the page frame |
| `html/parts/theme.css` | Colors, sizes and spacing in `theme.json`, plus the Tailwind settings |
| `html/parts/header.html`, `footer.html` | Template parts of the same names |
| `html/pages/` | One WordPress page each. The settings at the top become its title, description and address |
| Each `<!-- ===== Section ===== -->` | One block pattern. The words in brackets name the pattern, so sections with the same words share one design |
| `html/assets/` | The `assets/` folder of the theme |

## Patterns

| Pattern | Sections | Example |
|---|---|---|
| questions and answers | 60 | `about-us/testimonials.html` |
| closing band | 58 | `404.html` |
| page banner | 51 | `about-us/testimonials.html` |
| photo and text mosaic | 21 | `about-us/why-choose-us.html` |
| statement | 15 | `about-us/testimonials.html` |
| offset photo beside text | 15 | `about-us/testimonials.html` |
| two photo cards | 14 | `about-us.html` |
| list that joins up | 14 | `branding-marketing/website-design.html` |
| heading beside rows | 13 | `about-us.html` |
| card over a wide photo | 13 | `branding-marketing/ib-marketing.html` |
| index list with photo | 11 | `about-us/why-choose-us.html` |
| dark section with photo | 11 | `about-us.html` |
| link lists | 11 | `sitemap.html` |
| cell grid | 10 | `about-us/testimonials.html` |
| note with link | 10 | `blog.html` |
| two texts and a photo | 7 | `forex-broker-turnkey.html` |
| text over a wide photo | 7 | `forex-company-license.html` |
| blue statement | 7 | `forex-crm.html` |
| two columns | 6 | `forex-crm/back-office.html` |
| slim page banner | 5 | `404.html` |
| big claim | 5 | `about-us/testimonials.html` |
| columns on a dark photo | 4 | `branding-marketing/ib-marketing.html` |
| long text | 3 | `privacy-policy.html` |
| opening text | 2 | `404.html` |
| form page banner | 2 | `contact.html` |
| form | 2 | `contact.html` |
| packages | 1 | `forex-broker-turnkey/packages.html` |
| panel on dark | 1 | `forex-crm/payments-automation.html` |
| film, trading clock | 1 | `home.html` |
| contracts that merge, statement | 1 | `home.html` |
| text, photos, connected systems | 1 | `home.html` |
| steps with slider | 1 | `home.html` |
| text beside two trading windows | 1 | `home.html` |
| photo cards on dark | 1 | `home.html` |
| two-day timeline | 1 | `home.html` |
| photo beside text | 1 | `home.html` |
| support messages | 1 | `home.html` |
| short quote form on a photo | 1 | `home.html` |
| questions and answers with photo | 1 | `home.html` |
| call to action with photo | 1 | `home.html` |
| steps on a wire | 1 | `pricing.html` |

What makes this easy:

- Every section is one `<section>` that works on its own, in any order.
- Behaviour hangs on `data-` attributes, so a block keeps working wherever it is placed.
- The header does not know which page it is on; `site.js` marks the current page.
