#!/usr/bin/env python3
"""Validate exam manifests and question banks.

Usage: python scripts/validate.py
Exits non-zero if any problem is found. Runs in CI on every push.
"""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_Q = {"id", "objective", "question", "options", "answer", "explanation"}


def validate_bank(path: Path) -> list[str]:
    errors: list[str] = []
    bank = json.loads(path.read_text())
    objectives = {o["id"] for o in bank.get("objectives", [])}
    if not objectives:
        errors.append(f"{path.name}: no objectives defined")

    ids = Counter(q.get("id") for q in bank.get("questions", []))
    errors += [f"{path.name}: duplicate id {i}" for i, n in ids.items() if n > 1]

    for q in bank.get("questions", []):
        qid = q.get("id", "<no id>")
        where = f"{path.name}:{qid}"
        missing = REQUIRED_Q - q.keys()
        if missing:
            errors.append(f"{where}: missing {sorted(missing)}")
            continue
        if q["objective"] not in objectives:
            errors.append(f"{where}: unknown objective '{q['objective']}'")
        opts, ans = q["options"], q["answer"]
        if not 2 <= len(opts) <= 8:
            errors.append(f"{where}: needs 2-8 options")
        if len(set(opts)) != len(opts):
            errors.append(f"{where}: duplicate option text")
        if not ans or len(set(ans)) != len(ans):
            errors.append(f"{where}: answer must be a non-empty list of unique indices")
        if any(not isinstance(a, int) or not 0 <= a < len(opts) for a in ans):
            errors.append(f"{where}: answer index out of range")
        for r in q.get("refs", []):
            if not r.get("title") or not str(r.get("url", "")).startswith("https://"):
                errors.append(f"{where}: each ref needs a title and an https:// url")
        qtype = q.get("type", "multi" if len(ans) > 1 else "single")
        if qtype == "single" and len(ans) != 1:
            errors.append(f"{where}: single-answer question has {len(ans)} answers")
        if qtype == "multi" and len(ans) < 2:
            errors.append(f"{where}: multi question needs 2+ answers")
    return errors


def main() -> int:
    errors: list[str] = []
    exams = json.loads((ROOT / "data" / "exams.json").read_text())
    for exam in exams:
        path = ROOT / exam["file"]
        if not path.exists():
            errors.append(f"exams.json: {exam['id']} points to missing file {exam['file']}")
            continue
        errors += validate_bank(path)
        bank = json.loads(path.read_text())
        per_obj = Counter(q["objective"] for q in bank["questions"])
        print(f"{exam['id']}: {len(bank['questions'])} questions  {dict(per_obj)}")

    for e in errors:
        print(f"ERROR {e}")
    print("OK" if not errors else f"{len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
