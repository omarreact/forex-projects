# Audit & Reorganization Report (Pass 3)

This report documents the current verified state of `forex-projects/` after Pass 3 (authorized body fixes, `rowspan="58"` correction, `keywords-needed.csv`, and Sinora font decision). The original parent folder was never modified or deleted. All links are relative to `forex-projects/`.

---

## 1. Template Pairings & Decisions Resolved in Pass 3

- **Template pairings (approved):**
  - `kovra-site` → [`greylabelbroker-com`](./sites/greylabelbroker-com/SITE.md)
  - `sinora` → [`greylabelforex-org`](./sites/greylabelforex-org/SITE.md) (moved from `greylabelbroker-com/`)
  - `introx1` → [`forexbrokertech-net`](./sites/forexbrokertech-net/SITE.md)
  - `fundoro` → [`forexbrokertechnology-com`](./sites/forexbrokertechnology-com/SITE.md)
- **Sinora fonts:** Template left untouched. All 7 failed resources in `template/sinora/EXPORT_REPORT.json` are remote Google Fonts URLs (`"This file type is not fetched"`). Noted in [`sites/greylabelforex-org/SITE.md`](./sites/greylabelforex-org/SITE.md) that they stay remote and can be self-hosted at build time.
- **`forexbrokertech-net` Doc Link (`rowspan="58"`):** Corrected in [`MISSING-COPY.md`](./sites/forexbrokertech-net/content/MISSING-COPY.md), [`SITE.md`](./sites/forexbrokertech-net/SITE.md), and [`README.md`](./README.md). In `_archive/source-exports/forexbrokertech.net.html`, the Home row Doc Link cell has `rowspan="58"`, meaning that single Google Doc (`1fPtlwt_G9P7et856tCWF9GTRwf9FWw9Z`, ending in Home heading anchor `#heading=h.rj5bi71kaup7`) covers **all 58 site pages** — plus `15` separate blog topic Google Docs (`16` distinct links total). No Google Docs were fetched.
- **`greylabelforex-org` keywords:** Kept `keywords: []` in front matter. Created [`sites/greylabelforex-org/content/keywords-needed.csv`](./sites/greylabelforex-org/content/keywords-needed.csv) (`58` rows, empty `keywords` column) and [`scripts/apply-keywords.py`](./scripts/apply-keywords.py) to write filled CSV values back into YAML front matter without modifying any body byte.

---

## 2. Pass 3 Authorized Body Edits (Full Log in [`CHANGELOG-BODY.md`](./CHANGELOG-BODY.md))

**Total pages edited:** **`30`** (`29` in `greylabelbroker-com` + `1` in `greylabelforex-org`). All remaining **`86`** grey-label pages are byte-identical to their pre-Pass-2 bodies.

1. **`greylabelforex-org` Page 40 (`40_forex_website_design.md`):**
   - Restored missing paragraph under `### Fast Pages, Ready for SEO` verbatim from `greylabelforex.org.docx.html`.
2. **`greylabelbroker-com` Pages 55, 56, 57 (legal disclaimers):**
   - Restored verbatim template disclaimer notes from `greylabelbroker.com.docx.html` (`Note: This policy...`, `Note: These terms...`, `Note: This disclosure...`).
   - Checked `greylabelforex-org` Pages 55, 56, 57 against `greylabelforex.org.docx.html`: **none** contain disclaimer notes in the source HTML (no edit made).
3. **`greylabelbroker-com` 27 table pages (`09, 14, 18, 21, 22, 30, 31, 32, 33, 36, 37, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 54, 57`):**
   - Every HTML `<table>` in `greylabelbroker.com.docx.html` (`27` tables total) was verified against the matching `.md` file before editing.
   - **Classification:** **`27 / 27` = `true duplicate`**, **`0` = `flattened table`**, **`0` = `other`**.
   - On every page, `pipe_lines == html_rows` already existed verbatim above, and the standalone lines immediately below were an **exact 100% cell-by-cell duplicate** of the HTML table (`****` on Pages `22, 31, 33, 37, 49` represented an empty first header cell).
   - Removed **only** the repeated duplicate block. Preserved the 1 trailing prose sentence on Pages `18, 31, 33, 36`.

---

## 3. Earlier Source-Label Edits (Retained From Pass 1–2)

- **`greylabelbroker-com` Page 25:** Title `Fx CRM` → `Fx CRM | TradeRoom`; URL `TradeRoom` → `https://www.greylabelbroker.com/forex-crm/`.
- **`forexbrokertechnology-com`:** `Company Formaton` → `Company Formation`, `Dedicate Server for MT4` → `Dedicated Server for MT4`, `Our Soluton` → `Our Solution`, `comoros` → `Comoros`, `mauritius` → `Mauritius`; restored dropped keywords (7 primary + 7 secondary per jurisdiction) and Mauritius Doc link.
- **`forexbrokertech-net`:** Escaped `|` in `Fx CRM \| TradeRoom`; restored full untruncated keywords and the `rowspan="58"` Home Doc link.
- **YAML front matter (Pass 2):** Normalized all `116` grey-label page headers (`title`, `url`, `level`, optional `level_source: inferred`, `section`, `order`, `keywords`, `words`).

---

## 4. Word-Parity Before vs After Pass 3 (`scripts/verify.py`)

| Site | Pages Checked | Over 1% Diff (Before) | Max Diff (Before) | Over 1% Diff (After) | Max Diff (After) |
|---|---:|---:|---:|---:|---:|
| `greylabelbroker-com` | `58` | `29` | `11.56%` (Page 57) | **`0`** | **`0.39%`** |
| `greylabelforex-org` | `58` | `1` (Page 40) | `7.57%` (Page 40) | **`0`** | **`0.43%`** |

---

## 5. Independent Verification Results (`scripts/verify.py`)

### Check 1 — SHA-256 Account of Original Files (`MANIFEST-before.txt`)
- Total original workspace files inventoried: **`138`**
- Exact SHA-256 match appearing **once** inside `forex-projects/`: **`16`** (`exact_hash_multi: []`)
- Grey-label pages with **YAML header changed only, body byte-identical**: **`86`**
- Grey-label pages with **authorized Pass 3 body edits (logged in `CHANGELOG-BODY.md`)**: **`30`**
- **Unauthorized body changes:** **`0`** (`body_changed_unauthorized: []`)
- Remaining **`6`** expected non-identical items:
  1. `greylabelbroker-com/00-INDEX.md` (updated `_combined/` link & body word counts)
  2. `greylabelforex-org/00-INDEX.md` (updated `_combined/` link & body word counts)
  3. `greylabelbroker-com/greylabelbroker.com.md` (regenerated into `_combined/`)
  4. `greylabelforex-org/greylabelforex.org.md` (regenerated into `_combined/`)
  5. `README.md` (regenerated from real `forex-projects/` tree using relative links)
  6. `new-project.zip` (redundant backup snapshot in parent root; inventoried in `MANIFEST-before.txt`, not copied)

`16 + 86 + 30 + 6 = 138` — every single original file accounted for.

### Check 2 — Regenerated Combined Files (`scripts/build-combined.py`)
| Site | Body Words | Regenerated `_combined/` Size |
|---|---:|---:|
| `greylabelbroker-com` | `39,941` | `281,230` bytes |
| `greylabelforex-org` | `35,772` | `253,327` bytes |

### Check 3 — Page Counts & Index Links (`58 vs 59`)
- `greylabelbroker-com`: **`58`** pages (`01`–`58`), **`0`** gaps, **`59`** index links (`58` `./pages/...` + `1` `./_combined/greylabelbroker.com.md`), **`0`** broken.
- `greylabelforex-org`: **`58`** pages (`01`–`58`), **`0`** gaps, **`59`** index links (`58` `./pages/...` + `1` `./_combined/greylabelforex.org.md`), **`0`** broken.

### Check 4 — Templates & Relative Links
| Site | Template | HTML Files | `index.html` | `css/` | `js/` | `images/` | Broken Relative Links |
|---|---|---:|---|---|---|---|---:|
| `greylabelbroker-com` | `kovra-site` | `33` | Yes | Yes | Yes | Yes | `0` |
| `greylabelforex-org` | `sinora` | `18` | Yes | Yes | Yes | Yes | `0` |
| `forexbrokertech-net` | `introx1` | `31` | Yes | Yes | Yes | Yes | `0` |
| `forexbrokertechnology-com` | `fundoro` | `48` | Yes | Yes | Yes | Yes | `0` |

---

## 6. Still Pending Your Input

- **Items classified `other` in table investigation:** **None (`0`)**.
- **Mapping approval:** Done. All rows in the 4 `mapping/page-map.csv` files are `approved` (2026-12-20, `status` column).
- **Content writer / Doc exports:**
  - Fill [`sites/greylabelforex-org/content/keywords-needed.csv`](./sites/greylabelforex-org/content/keywords-needed.csv) and run `python scripts/apply-keywords.py` (and confirm inferred `level` values).
  - Export copy from the Google Docs listed in [`sites/forexbrokertech-net/content/MISSING-COPY.md`](./sites/forexbrokertech-net/content/MISSING-COPY.md) (confirm the `rowspan="58"` master doc holds all 58 pages) and [`sites/forexbrokertechnology-com/content/MISSING-COPY.md`](./sites/forexbrokertechnology-com/content/MISSING-COPY.md).
