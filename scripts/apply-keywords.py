#!/usr/bin/env python3
"""Apply filled keywords-needed.csv back into greylabelforex-org page front matter
without modifying any page body text.

Usage:
    python scripts/apply-keywords.py [path/to/keywords-needed.csv]
"""
import csv
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE_FOLDERS = json.loads((ROOT / "site-folders.json").read_text(encoding="utf-8"))
GLFOREX = ROOT / SITE_FOLDERS["greylabelforex-org"]
DEFAULT_CSV = GLFOREX / "content" / "keywords-needed.csv"
PAGES_DIR = GLFOREX / "content" / "pages"


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def yaml_quote(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def main():
    csv_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_CSV
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV not found: {csv_path}")

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))

    page_map = {
        int(p.name.split("_")[0]): p
        for p in PAGES_DIR.rglob("*.md")
    }

    updated = 0
    skipped = 0

    for row in rows:
        order = int(row["order"])
        kw_raw = (row.get("keywords") or "").strip()
        if not kw_raw:
            skipped += 1
            continue
        keywords = [k.strip() for k in kw_raw.split(",") if k.strip()]
        pfile = page_map.get(order)
        if not pfile:
            print(f"WARN: page {order:02d} not found, skipping.")
            continue

        raw = pfile.read_text(encoding="utf-8")
        m = re.match(r"^(---\r?\n)(.*?)(\r?\n---\r?\n\r?\n?)", raw, re.DOTALL)
        if not m:
            raise ValueError(f"Missing YAML front matter in {pfile}")
        fm_text = m.group(2)
        body = raw[m.end():]
        body_hash_before = sha256_bytes(body.encode("utf-8"))

        # Replace existing keywords block in front matter
        kw_lines = ["keywords:"] + [f"  - {yaml_quote(k)}" for k in keywords]
        new_kw_block = "\n".join(kw_lines)
        new_fm = re.sub(
            r"^keywords:.*?(?=\n[a-zA-Z_]+:|\Z)",
            new_kw_block,
            fm_text,
            flags=re.MULTILINE | re.DOTALL,
        )
        new_text = f"---\n{new_fm}\n---\n\n{body}"

        # Assert body is byte-identical
        m2 = re.match(r"^---\n.*?\n---\n\n", new_text, re.DOTALL)
        assert sha256_bytes(new_text[m2.end():].encode("utf-8")) == body_hash_before, f"Body changed on {pfile}!"

        pfile.write_text(new_text, encoding="utf-8", newline="\n")
        updated += 1

    print(f"apply-keywords.py: updated {updated} page(s), skipped {skipped} empty row(s). Bodies verified byte-identical.")


if __name__ == "__main__":
    main()
