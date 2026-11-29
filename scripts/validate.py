#!/usr/bin/env python3
"""Validate exam manifests and question banks.

Usage: python scripts/validate.py
Exits non-zero on any ERROR. WARNINGs are printed but don't fail the run.

These checks are structural. Passing them does NOT mean a question is
technically correct; that still needs review against Juniper docs and RFCs.
"""
import json
import re
import sys
from collections import Counter
from difflib import SequenceMatcher
from itertools import combinations
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_Q = {"id", "objective", "question", "options", "answer", "explanation"}

# Domains accepted as authoritative references. Add to this list deliberately.
AUTHORITATIVE_DOMAINS = (
    "juniper.net",            # TechLibrary, KB, training pages
    "networkingdocs.hpe.com",  # HPE-hosted mirror of Juniper docs
    "rfc-editor.org",
    "datatracker.ietf.org",
    "ieee.org",
)

DUP_ERROR = 0.92  # similarity at or above this is an error
DUP_WARN = 0.85   # similarity at or above this is a warning

WORD_NUM = {"two": 2, "three": 3, "four": 4, "five": 5}
CHOOSE_RE = re.compile(r"\(choose (\w+)\.?\)", re.I)
VAGUE_OPTIONS = re.compile(r"^(all|none|both) of the above\.?$", re.I)


def norm(text: str) -> str:
    return re.sub(r"[^a-z0-9 ]+", " ", text.lower()).strip()


def domain_ok(url: str) -> bool:
    host = urlparse(url).hostname or ""
    return any(host == d or host.endswith("." + d) for d in AUTHORITATIVE_DOMAINS)


def check_question(q: dict, where: str, objectives: set) -> tuple[list, list]:
    errors, warnings = [], []
    missing = REQUIRED_Q - q.keys()
    if missing:
        return [f"{where}: missing {sorted(missing)}"], warnings

    if q["objective"] not in objectives:
        errors.append(f"{where}: unknown objective '{q['objective']}'")

    opts, ans = q["options"], q["answer"]
    if not 2 <= len(opts) <= 8:
        errors.append(f"{where}: needs 2-8 options")
    # Options can differ only by symbols (e.g. "user@host>" vs "user@host#"),
    # so compare them case/whitespace-insensitively, not with norm().
    if len({" ".join(o.lower().split()) for o in opts}) != len(opts):
        errors.append(f"{where}: duplicate or near-identical option text")
    if not ans or len(set(ans)) != len(ans):
        errors.append(f"{where}: answer must be a non-empty list of unique indices")
    if any(not isinstance(a, int) or not 0 <= a < len(opts) for a in ans):
        errors.append(f"{where}: answer index out of range")
    for o in opts:
        if VAGUE_OPTIONS.match(o.strip()):
            warnings.append(f"{where}: option '{o}' is ambiguous once options are shuffled")

    # Answer cardinality must be unambiguous to the candidate.
    qtype = q.get("type", "multi" if len(ans) > 1 else "single")
    m = CHOOSE_RE.search(q["question"])
    if qtype == "single":
        if len(ans) != 1:
            errors.append(f"{where}: single-answer question has {len(ans)} answers")
        if m:
            errors.append(f"{where}: single-answer question says '(Choose {m.group(1)}.)'")
    else:
        if len(ans) < 2:
            errors.append(f"{where}: multi question needs 2+ answers")
        if not m:
            errors.append(f"{where}: multi question must state '(Choose N.)' in the question text")
        else:
            n = WORD_NUM.get(m.group(1).lower(), int(m.group(1)) if m.group(1).isdigit() else None)
            if n != len(ans):
                errors.append(f"{where}: says choose {m.group(1)} but has {len(ans)} answers")

    # References: required, well-formed, authoritative.
    refs = q.get("refs", [])
    if not refs and not q.get("noRefReason"):
        errors.append(f"{where}: needs at least one ref (or a 'noRefReason' explaining why)")
    urls = [r.get("url", "") for r in refs]
    if len(set(urls)) != len(urls):
        errors.append(f"{where}: duplicate ref URLs")
    for r in refs:
        url = str(r.get("url", ""))
        if not r.get("title") or not url.startswith("https://"):
            errors.append(f"{where}: each ref needs a title and an https:// url")
        elif not domain_ok(url):
            errors.append(f"{where}: ref domain not on the authoritative list: {url}")

    if len(q["explanation"].strip()) < 40:
        warnings.append(f"{where}: explanation is very short")
    return errors, warnings


def near_duplicates(questions: list, label: str) -> tuple[list, list]:
    errors, warnings = [], []
    keyed = [(q["id"], norm(q["question"] + " " + (q.get("code") or ""))) for q in questions if "question" in q]
    for (id_a, a), (id_b, b) in combinations(keyed, 2):
        ratio = SequenceMatcher(None, a, b).ratio()
        if ratio >= DUP_ERROR:
            errors.append(f"{label}: {id_a} and {id_b} look like duplicates ({ratio:.2f})")
        elif ratio >= DUP_WARN:
            warnings.append(f"{label}: {id_a} and {id_b} are very similar ({ratio:.2f})")
    return errors, warnings


def validate_bank(path: Path) -> tuple[list, list, dict]:
    errors, warnings = [], []
    bank = json.loads(path.read_text())
    objectives = {o["id"] for o in bank.get("objectives", [])}
    if not objectives:
        errors.append(f"{path.name}: no objectives defined")
    questions = bank.get("questions", [])

    ids = Counter(q.get("id") for q in questions)
    errors += [f"{path.name}: duplicate id {i}" for i, n in ids.items() if n > 1]

    for q in questions:
        e, w = check_question(q, f"{path.name}:{q.get('id', '<no id>')}", objectives)
        errors += e
        warnings += w

    e, w = near_duplicates(questions, path.name)
    errors += e
    warnings += w

    per_obj = Counter(q.get("objective") for q in questions)
    for o in objectives:
        if per_obj.get(o, 0) == 0:
            warnings.append(f"{path.name}: objective '{o}' has no questions")
    return errors, warnings, {"count": len(questions), "per_objective": dict(per_obj)}


def main() -> int:
    errors, warnings = [], []
    exams = json.loads((ROOT / "data" / "exams.json").read_text())
    for exam in exams:
        path = ROOT / exam["file"]
        if not path.exists():
            errors.append(f"exams.json: {exam['id']} points to missing file {exam['file']}")
            continue
        e, w, summary = validate_bank(path)
        errors += e
        warnings += w
        print(f"{exam['id']}: {summary['count']} questions  {summary['per_objective']}")

    for w in warnings:
        print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    print("OK" if not errors else f"{len(errors)} error(s)")
    print("Note: structural validation only. Technical accuracy still needs doc review.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
