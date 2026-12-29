#!/usr/bin/env python3
"""Generate combined markdown files from content/pages/ (the master source of truth).

Usage:
    python scripts/build-combined.py
"""
from pathlib import Path
import re
import json

ROOT = Path(__file__).resolve().parent.parent
SITE_FOLDERS = json.loads((ROOT / "site-folders.json").read_text(encoding="utf-8"))

GREY_LABEL_SITES = [
    ("greylabelbroker-com", "greylabelbroker.com"),
    ("greylabelforex-org", "greylabelforex.org"),
]


def parse_front_matter(text: str):
    """Split YAML front matter and body verbatim."""
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n\r?\n?", text, re.DOTALL)
    if not m:
        raise ValueError("Missing YAML front matter")
    fm_raw = m.group(1)
    body = text[m.end():]
    meta = {}
    for line in fm_raw.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip().strip('"')
    return meta, body


def rewrite_combined_links(text: str) -> str:
    """Point copied index links at pages/ from content/_combined/."""
    text = text.replace("](./pages/", "](../pages/")
    text = text.replace("](pages/", "](../pages/")
    text = text.replace("`./pages/", "`../pages/")
    text = text.replace("`./pages`", "`../pages`")
    text = text.replace("](./_combined/", "](./")
    return text


def build_site(site_slug: str, domain: str):
    content_dir = ROOT / SITE_FOLDERS[site_slug] / "content"
    pages_dir = content_dir / "pages"
    combined_dir = content_dir / "_combined"
    combined_dir.mkdir(parents=True, exist_ok=True)
    index_path = content_dir / "00-INDEX.md"

    page_files = sorted(
        pages_dir.rglob("*.md"),
        key=lambda p: int(p.name.split("_")[0]),
    )
    if len(page_files) != 58:
        raise ValueError(f"Expected 58 pages in {pages_dir}, found {len(page_files)}")

    parts = [
        f"<!-- GENERATED FILE from {SITE_FOLDERS[site_slug]}/content/pages/ - DO NOT EDIT DIRECTLY. Run scripts/build-combined.py to rebuild. -->",
        "",
        f"# {domain} - Complete Website Content (58 Pages)",
        "",
        "Generated directly from the master page files in `../pages/` (sorted numerically Page 01-58).",
        "",
    ]

    if index_path.exists():
        parts += [
            "---",
            "",
            "<!-- ========== 00-INDEX.md ========== -->",
            "",
            rewrite_combined_links(index_path.read_text(encoding="utf-8").strip()),
            "",
        ]

    for pf in page_files:
        raw = pf.read_text(encoding="utf-8")
        _meta, body = parse_front_matter(raw)
        rel = pf.relative_to(content_dir).as_posix()
        parts += [
            "---",
            "",
            f"<!-- ========== {rel} ========== -->",
            "",
            raw.strip(),
            "",
        ]

    out_path = combined_dir / f"{domain}.md"
    out_path.write_text("\n".join(parts), encoding="utf-8", newline="\n")
    print(f"Generated {out_path.relative_to(ROOT).as_posix()} ({len(page_files)} pages, {out_path.stat().st_size:,} bytes)")


def main():
    for site_slug, domain in GREY_LABEL_SITES:
        build_site(site_slug, domain)


if __name__ == "__main__":
    main()
