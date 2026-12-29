#!/usr/bin/env python3
"""Independent verification suite for forex-projects/.

Usage:
    python scripts/verify.py [--out results.json]

The original (pre-reorganization) files are looked up in, in order:
  1. the folder named by the VERIFY_ORIG_ROOT environment variable
  2. ../_old-first-pass (where the originals were moved)
  3. the parent folder of forex-projects/
"""
import hashlib
import os
import sys
import html as html_lib
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

FP = Path(__file__).resolve().parent.parent
SITE_FOLDERS = json.loads((FP / "site-folders.json").read_text(encoding="utf-8"))


def find_orig_root() -> Path:
    env = os.environ.get("VERIFY_ORIG_ROOT")
    candidates = [Path(env)] if env else []
    candidates += [FP.parent / "_old-first-pass", FP.parent]
    for c in candidates:
        if (c / "greylabelbroker-com" / "pages").is_dir():
            return c
    return candidates[0]


ORIG_ROOT = find_orig_root()
ARCHIVE = FP / "_archive"
SITES = FP


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def split_yaml_body(text: str):
    m = re.match(r"^---\r?\n.*?\r?\n---\r?\n\r?\n?", text, re.DOTALL)
    if not m:
        return None, text
    return m.group(0), text[m.end():]


def extract_old_body(text: str):
    m = re.search(r"\r?\n---\r?\n", text)
    if not m:
        return text.lstrip("\r\n")
    return text[m.end():].lstrip("\r\n")


# ------------------------------------------------------------
# Check 1: Original files accounted for by SHA-256
# ------------------------------------------------------------
def check_manifest_and_hashes():
    manifest_path = FP / "MANIFEST-before.txt"
    entries = []
    in_ws = False
    for line in manifest_path.read_text(encoding="utf-8").splitlines():
        if line == "## Workspace Files":
            in_ws = True
            continue
        if line.startswith("## "):
            in_ws = False
            continue
        if in_ws and re.match(r"^[0-9a-f]{64}\s+\d+\s+", line):
            digest, size, rel = line.split(None, 2)
            entries.append((digest, int(size), rel))

    # Index all hashes currently in forex-projects/ (including _archive/)
    fp_hash_map: dict[str, list[str]] = {}
    for p in FP.rglob("*"):
        if p.is_file() and p.name != "MANIFEST-before.txt":
            d = sha256_file(p)
            fp_hash_map.setdefault(d, []).append(p.relative_to(FP).as_posix())

    # Load authorized body-edit pages from CHANGELOG-BODY.md (if present)
    authorized_body_edits = set()
    cl_path = FP / "CHANGELOG-BODY.md"
    if cl_path.exists():
        for m in re.finditer(r"^\|\s*`(greylabelbroker-com|greylabelforex-org)\s*/\s*([^`]+)`", cl_path.read_text(encoding="utf-8"), re.MULTILINE):
            authorized_body_edits.add((m.group(1), m.group(2)))

    exact_once = 0
    exact_multi = []
    missing = []
    orig_not_found = []
    header_only_changed = []
    authorized_changed = []
    body_changed = []

    for digest, size, rel in entries:
        matches = fp_hash_map.get(digest, [])
        if len(matches) == 1:
            exact_once += 1
        elif len(matches) > 1:
            exact_multi.append((rel, matches))
        else:
            # Check if this is one of the intentionally updated files
            if "/pages/" in rel and (rel.startswith("greylabelbroker-com/") or rel.startswith("greylabelforex-org/")):
                site_slug = rel.split("/", 1)[0]
                orig_p = ORIG_ROOT / rel
                new_p = FP / SITE_FOLDERS[site_slug] / "content" / rel.split("/", 1)[1]
                if not orig_p.exists():
                    orig_not_found.append(rel)
                elif new_p.exists():
                    old_body = extract_old_body(orig_p.read_text(encoding="utf-8"))
                    _fm, new_body = split_yaml_body(new_p.read_text(encoding="utf-8"))
                    if sha256_bytes(old_body.encode("utf-8")) == sha256_bytes(new_body.encode("utf-8")):
                        header_only_changed.append(rel)
                    elif (site_slug, new_p.name) in authorized_body_edits:
                        authorized_changed.append(rel)
                    else:
                        body_changed.append(rel)
                else:
                    missing.append((rel, "new page missing"))
            else:
                missing.append((rel, "not identical by hash"))

    return {
        "orig_root": str(ORIG_ROOT),
        "original_page_not_found": orig_not_found,
        "total_original_files": len(entries),
        "exact_hash_once": exact_once,
        "exact_hash_multi": exact_multi,
        "header_only_yaml_changed": len(header_only_changed),
        "authorized_body_edits_changelog": len(authorized_changed),
        "body_changed_unauthorized": body_changed,
        "other_not_hash_identical": missing,
    }


# ------------------------------------------------------------
# Check 2: Word-level comparison against source HTML
# ------------------------------------------------------------
def normalize_words(text: str) -> list[str]:
    text = html_lib.unescape(text)
    # Strip markdown formatting characters & common heading markers
    text = re.sub(r"^\s*#{1,6}\s*", "", text, flags=re.MULTILINE)
    text = re.sub(r"\bH[1-6]\s*:\s*", " ", text)
    text = re.sub(r"[*_`>|#]+", " ", text)
    text = text.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"')
    text = text.replace("\u2013", "-").replace("\u2014", "-")
    text = re.sub(r"[^\w'/-]+", " ", text.lower())
    return [w for w in text.split() if w and w not in ("-", "--")]


def extract_html_sections(html_path: Path) -> dict[int, str]:
    raw = html_path.read_text(encoding="utf-8")
    # Convert block breaks to newlines before stripping tags
    clean = re.sub(r"(?is)<style.*?</style>", "", raw)
    clean = re.sub(r"(?is)<head.*?</head>", "", clean)
    clean = re.sub(r"</?(p|div|h[1-6]|li|tr|br|td|th)[^>]*>", "\n", clean)
    clean = re.sub(r"<[^>]+>", "", clean)
    clean = html_lib.unescape(clean)

    # Support both "Page N:" (greylabelforex.org) and "PAGE N |" (greylabelbroker.com)
    pat = re.compile(r"^\s*Page\s+(\d+)\s*[:|]", re.IGNORECASE | re.MULTILINE)
    matches = list(pat.finditer(clean))
    sections: dict[int, str] = {}
    for i, m in enumerate(matches):
        num = int(m.group(1))
        if not (1 <= num <= 58):
            continue
        end = matches[i + 1].start() if i + 1 < len(matches) else len(clean)
        chunk = clean[m.start():end].strip()
        if num not in sections or len(chunk) > len(sections[num]):
            sections[num] = chunk
    return sections


def check_html_word_parity():
    results = {}
    for site_slug, html_name in (
        ("greylabelbroker-com", "greylabelbroker.com.docx.html"),
        ("greylabelforex-org", "greylabelforex.org.docx.html"),
    ):
        sections = extract_html_sections(ARCHIVE / "source-exports" / html_name)
        pages_dir = SITES / SITE_FOLDERS[site_slug] / "content" / "pages"
        page_files = sorted(pages_dir.rglob("*.md"), key=lambda p: int(p.name.split("_")[0]))
        over_1pct = []
        missing_html_sec = []
        max_diff_pct = 0.0

        for pf in page_files:
            num = int(pf.name.split("_")[0])
            _fm, body = split_yaml_body(pf.read_text(encoding="utf-8"))
            if num not in sections:
                missing_html_sec.append(num)
                continue
            html_sec = sections[num]
            # Strip metadata header lines from HTML section (Page N:..., URL:..., Level:..., Target keywords:..., H1:...)
            sec_lines = [ln.strip() for ln in html_sec.splitlines() if ln.strip()]
            body_start = 0
            for idx, ln in enumerate(sec_lines[:10]):
                if re.match(r"^(Page\s+\d+\s*:|URL\s*:|Level\s*:|Target\s+keywords?\s*:)", ln, re.IGNORECASE):
                    body_start = idx + 1
                elif re.match(r"^H1\s*:", ln, re.IGNORECASE):
                    sec_lines[idx] = re.sub(r"^H1\s*:\s*", "", ln, flags=re.IGNORECASE)
                    body_start = idx
                    break
            html_body_text = "\n".join(sec_lines[body_start:])

            md_words = Counter(normalize_words(body))
            html_words = Counter(normalize_words(html_body_text))
            total_md = sum(md_words.values())
            total_html = sum(html_words.values())
            sym_diff = sum((md_words - html_words).values()) + sum((html_words - md_words).values())
            denom = max(total_md, total_html, 1)
            diff_pct = (sym_diff / denom) * 100.0
            if diff_pct > max_diff_pct:
                max_diff_pct = diff_pct
            if diff_pct > 1.0:
                only_md = dict((md_words - html_words).most_common(5))
                only_html = dict((html_words - md_words).most_common(5))
                over_1pct.append({
                    "page": num,
                    "file": pf.name,
                    "md_words": total_md,
                    "html_words": total_html,
                    "diff_pct": round(diff_pct, 2),
                    "only_in_md": only_md,
                    "only_in_html": only_html,
                })

        results[site_slug] = {
            "pages_checked": len(page_files),
            "html_sections_found": len(sections),
            "missing_html_sections": missing_html_sec,
            "max_diff_pct": round(max_diff_pct, 2),
            "pages_over_1pct": over_1pct,
        }
    return results


# ------------------------------------------------------------
# Check 3: 58 pages, no gaps, index links resolve, explain 58 vs 59
# ------------------------------------------------------------
def check_pages_and_index():
    res = {}
    for site_slug in ("greylabelbroker-com", "greylabelforex-org"):
        cdir = SITES / SITE_FOLDERS[site_slug] / "content"
        pfiles = sorted((cdir / "pages").rglob("*.md"), key=lambda p: int(p.name.split("_")[0]))
        nums = [int(p.name.split("_")[0]) for p in pfiles]
        gaps = sorted(set(range(1, 59)) - set(nums))
        idx_txt = (cdir / "00-INDEX.md").read_text(encoding="utf-8")
        links = re.findall(r"\(\./([^)]+)\)", idx_txt)
        broken = [lk for lk in links if not (cdir / lk).exists()]
        page_links = [lk for lk in links if lk.startswith("pages/")]
        other_links = [lk for lk in links if not lk.startswith("pages/")]
        res[site_slug] = {
            "page_count": len(pfiles),
            "gaps": gaps,
            "total_index_links": len(links),
            "page_links": len(page_links),
            "non_page_links": other_links,
            "broken_links": broken,
        }
    return res


# ------------------------------------------------------------
# Check 4: Template structure & broken relative links
# ------------------------------------------------------------
class LinkExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        for k, v in attrs:
            if k in ("href", "src") and v:
                self.refs.append((tag, k, v.strip()))


def check_templates():
    res = {}
    for site_slug, tpl_name in (
        ("greylabelbroker-com", "kovra-site"),
        ("greylabelforex-org", "sinora"),
        ("forexbrokertech-net", "introx1"),
        ("forexbrokertechnology-com", "fundoro"),
    ):
        tdir = SITES / SITE_FOLDERS[site_slug] / "refarence" / "template" / tpl_name
        required = {
            "index.html": (tdir / "index.html").is_file(),
            "css/": (tdir / "css").is_dir(),
            "js/": (tdir / "js").is_dir(),
            "images/": (tdir / "images").is_dir(),
        }
        html_files = sorted(tdir.rglob("*.html"))
        broken = []
        seen_broken = set()
        for hf in html_files:
            parser = LinkExtractor()
            try:
                parser.feed(hf.read_text(encoding="utf-8", errors="replace"))
            except Exception:
                continue
            for tag, attr, val in parser.refs:
                if val.startswith(("#", "http://", "https://", "mailto:", "tel:", "data:", "javascript:", "//")):
                    continue
                clean_ref = unquote(val.split("#", 1)[0].split("?", 1)[0]).strip()
                if not clean_ref:
                    continue
                target = (hf.parent / clean_ref).resolve()
                if not target.exists():
                    key = (hf.name, val)
                    if key not in seen_broken:
                        seen_broken.add(key)
                        broken.append({"html": hf.relative_to(tdir).as_posix(), "attr": attr, "ref": val})
        res[site_slug] = {
            "template": tpl_name,
            "html_count": len(html_files),
            "required": required,
            "broken_relative_links_count": len(broken),
            "broken_relative_links_sample": broken[:20],
        }
    return res


def main():
    report = {
        "check_1_hashes": check_manifest_and_hashes(),
        "check_2_html_word_parity": check_html_word_parity(),
        "check_3_pages_and_index": check_pages_and_index(),
        "check_4_templates": check_templates(),
    }
    text = json.dumps(report, indent=2)
    print(text)
    if "--out" in sys.argv:
        Path(sys.argv[sys.argv.index("--out") + 1]).write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
