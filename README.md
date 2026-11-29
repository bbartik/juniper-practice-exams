# Junos Practice Exams

A mobile-friendly practice exam app for Juniper certifications. It's a static site with no backend and runs on GitHub Pages.

**Live:** https://bbartik.github.io/juniper-practice-exams/

## Features
- **Practice mode:** filter by objective, get instant feedback and an explanation for each question
- **Exam simulation:** timed, with flag-for-review and a jump grid, scored at the end with a breakdown by objective
- **Review missed:** drills the questions you got wrong last time
- Progress per objective and recent exam history, saved in your browser (`localStorage`)
- Options are shuffled on every attempt; multi-answer ("choose two") questions are supported
- Light and dark mode

## Study guides
- [JNCIA-Junos (JN0-106)](study-guides/JNCIA-Junos.md): facts, figures, and commands by exam objective

## Exams
| Exam | Code | Questions |
|---|---|---|
| JNCIA-Junos | JN0-106 | see `data/jncia-junos.json` |

## Adding questions
Edit `data/<exam>.json`:

```json
{
  "id": "rt-010",
  "objective": "rt",
  "question": "Question text",
  "code": "optional CLI/config snippet",
  "options": ["A", "B", "C", "D"],
  "answer": [1],
  "type": "single",
  "explanation": "Why B is right.",
  "refs": [{ "title": "Doc page title", "url": "https://..." }]
}
```

- `answer` holds zero-based indices into `options`. For "choose two" questions, list two indices and set `"type": "multi"`.
- `type` is optional; it's inferred from the number of answers.
- `refs` is optional; the links appear under the explanation.

## Adding an exam
1. Create `data/<exam-id>.json` with `objectives` and `questions`.
2. Add an entry to `data/exams.json`. The exam picker shows up automatically once there's more than one exam.

## Validation
```bash
python scripts/validate.py
```
This checks for duplicate IDs, unknown objectives, out-of-range answers, and mismatched answer counts. It also runs as a GitHub Action on every push.

## Run locally
```bash
python -m http.server 8000
# open http://localhost:8000
```

## Disclaimer
All questions are original, written from Juniper's published exam objectives. This project isn't affiliated with Juniper Networks and contains no real exam content.
