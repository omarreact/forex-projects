# WordPress

No new theme has been made. The HTML is prepared for one, and this page says what becomes what.
`forexbrokertechnology-wordpress-theme.zip` is the last theme of the **old** design, kept as a record.

| Now | In WordPress |
|---|---|
| `html/layout.html` | `functions.php` (Tailwind, font and script) and the page frame |
| `html/parts/theme.css` | Colors, sizes and spacing in `theme.json`, plus the Tailwind settings |
| `html/parts/header.html`, `footer.html`, `call-to-action.html` | Template parts of the same names |
| `html/pages/*.html` | One WordPress page each. The settings at the top become its title, description and address |
| Each `<!-- ===== Section ===== -->` | One block pattern. The words in brackets, such as "(two cards)", name the pattern, so sections with the same words share one design |
| `html/assets/` | The `assets/` folder of the theme |

What makes this easy:

- Every section is one `<section>` that works on its own, in any order.
- Behaviour hangs on `data-` attributes (`data-tabs`, `data-steps`, `data-count` ...), so a block keeps working wherever it is placed.
- The header does not know which page it is on; `site.js` marks the current page.
