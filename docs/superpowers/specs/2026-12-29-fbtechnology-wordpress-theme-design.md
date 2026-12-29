# Forex Broker Technology: WordPress theme

Approved in conversation on 2026-12-29. First of four themes; the other three wait for approval of this one.

## Why
The client must run the whole site from the WordPress dashboard without a developer. The design must not change.

## Goals
- No plugins, no CDNs. Everything is inside the theme.
- The editor shows the same design as the live page.
- Text, photos, icons, links, list items and sections can be changed, added, moved and removed.
- Header and footer are managed in one Site Panel, with settings per device (desktop, tablet, phone).
- Activation makes the pages, sets the front page and post-name links, and never overwrites edited content.
- Built for a PageSpeed score of 100. The real score depends on hosting, so results are measured, not guaranteed.

## Not goals
- No drag-anywhere page builder. No change to the look. No blog articles are written.

## Approaches
| Way | For | Against |
|---|---|---|
| Every element is a block (old themes) | Exact markup | Hundreds of nested blocks; clients get lost |
| A hand-written block for each design, with fields | Tidy forms | Sections of one design differ in detail, so the look would change |
| **One Section block that keeps the original HTML and makes its parts editable (chosen)** | Exact design, one block per section, same engine for all four sites | The editing engine is our own code |

## Parts
1. **Section block** `fbt/section`: stores one `<section>`. Text is edited in place, photos and icons by clicking, items can be added, copied, moved and removed. Each named design is listed in the inserter. Ready page layouts are offered for a new page.
2. **Site Panel**: Brand, Header, Footer, Call to action, Colours and fonts, Forms, Enquiries, Blog, Speed, Tools. Save bar stays on top, saves without reload, live preview for three screen sizes.
3. **PHP templates** (hybrid theme): header, footer, page, blog list, article, search, 404. `theme.json` for the editor palette.
4. **Forms**: stored as private entries in the dashboard and sent by email, with optional mail server settings.
5. **Setup on activation**: pages, photos into the Media Library, front page, blog page, links. Pages that exist are left alone.
6. **Speed**: only the CSS rules a page uses, printed in the page; one deferred script; own fonts; sized WebP photos.
7. **Build**: `npm run wptheme` makes the theme and its ZIP from `html/` and `wptheme/theme/`.

## Proof
Installed in a separate WordPress Studio site. Every page is compared with the static site: element positions and computed styles at phone, tablet and desktop widths. Editing, saving, header settings per device, forms and activation on a site with existing content are tested in a browser.

## Calls made by the builder
- Text sizes and colours that a section sets for itself are changed in that section; the panel changes the shared ones.
- The 404 page is a normal page the client can edit.
- The blog page is made but not added to the menu, because the menu must stay as it is.
