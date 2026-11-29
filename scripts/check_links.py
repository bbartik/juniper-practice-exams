#!/usr/bin/env python3
"""Check links in Markdown files and question-bank refs.

Usage:
  python scripts/check_links.py            # offline: anchors and relative links
  python scripts/check_links.py --online   # also fetch every external URL

Offline checks (fail the run):
  - In-page anchors (#section) resolve to a heading in the same file
  - Relative links point to files that exist in the repo
Online checks (--online):
  - External URLs from Markdown and JSON refs return HTTP < 400.
    Some sites block automated clients (403/429). Those are reported as
    WARN, not errors, so a bot block isn't mistaken for a dead link.
"""
import json
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK_RE = re.compile(r"(?<!!)\[[^\]]*\]\(([^)\s]+)\)")
HEADING_RE = re.compile(r"^#{1,6}\s+(.*)$")
FENCE_RE = re.compile(r"^```")
BLOCKED = {401, 403, 405, 429, 999}


def slugify(heading: str) -> str:
    """GitHub-style anchor slug."""
    h = re.sub(r"<[^>]+>", "", heading).strip().lower()
    h = re.sub(r"[`*_~]", "", h)
    h = re.sub(r"[^\w\- ]", "", h)
    return h.replace(" ", "-")


def scan_markdown(path: Path):
    anchors, links, in_code = set(), [], False
    for n, line in enumerate(path.read_text().splitlines(), 1):
        if FENCE_RE.match(line.strip()):
            in_code = not in_code
            continue
        if in_code:
            continue
        m = HEADING_RE.match(line)
        if m:
            anchors.add(slugify(m.group(1)))
        for url in LINK_RE.findall(line):
            links.append((n, url))
    return anchors, links


def fetch(url: str):
    req = urllib.request.Request(url, method="GET", headers={"User-Agent": "Mozilla/5.0 (link-check)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return url, r.status, None
    except urllib.error.HTTPError as e:
        return url, e.code, None
    except Exception as e:  # DNS, TLS, timeout
        return url, None, str(e)


def main() -> int:
    online = "--online" in sys.argv
    errors, warnings, external = [], [], set()

    md_files = [p for p in ROOT.rglob("*.md") if ".git" not in p.parts]
    for md in md_files:
        anchors, links = scan_markdown(md)
        rel = md.relative_to(ROOT)
        for n, url in links:
            if url.startswith(("http://", "https://")):
                external.add(url)
            elif url.startswith("#"):
                if url[1:] not in anchors:
                    errors.append(f"{rel}:{n}: broken anchor {url}")
            elif not url.startswith("mailto:"):
                target = (md.parent / url.split("#")[0]).resolve()
                if not target.exists():
                    errors.append(f"{rel}:{n}: missing file {url}")

    for bank in (ROOT / "data").glob("*.json"):
        data = json.loads(bank.read_text())
        for q in data.get("questions", []) if isinstance(data, dict) else []:
            for r in q.get("refs", []):
                external.add(r["url"])

    print(f"Markdown files: {len(md_files)} · external URLs: {len(external)}")

    if online:
        with ThreadPoolExecutor(max_workers=8) as pool:
            for url, status, err in pool.map(fetch, sorted(external)):
                if err:
                    errors.append(f"unreachable {url} ({err})")
                elif status in BLOCKED:
                    warnings.append(f"HTTP {status} (likely bot-blocked) {url}")
                elif status >= 400:
                    errors.append(f"HTTP {status} {url}")
    else:
        print("Offline mode: external URLs not fetched (use --online).")

    for w in warnings:
        print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    print("OK" if not errors else f"{len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
