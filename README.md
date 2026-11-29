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
  "id": "rt-099",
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

- `answer` holds zero-based indices into `options`. For "choose two" questions, list two indices, set `"type": "multi"`, and put `(Choose two.)` in the question text. The validator enforces this.
- `type` is optional; it's inferred from the number of answers.
- `refs` is **required**: at least one authoritative source (Juniper docs or an RFC; see `AUTHORITATIVE_DOMAINS` in `scripts/validate.py`). The links appear under the explanation. If no such source exists, add `"noRefReason": "..."` instead, and expect it to be questioned in review.

### Content rules
- **Original questions only.** Never use real exam content (brain dumps).
- Every nontrivial technical claim, in a question or a guide, needs an authoritative reference. Prefer Juniper TechLibrary and RFCs.
- Mark platform- or release-sensitive behavior as such, and don't state it as universal.
- Config examples are **untested** unless the commit or PR names the platform and Junos release they were run on, with evidence. Never claim a lab test that didn't happen.
- In snippets, `<angle brackets>` are placeholders and `#` starts an explanation. Everything else is literal CLI.
- When a guide statement changes, check the practice questions and explanations that cover the same topic.

## Adding an exam
1. Create `data/<exam-id>.json` with `objectives` and `questions`.
2. Add an entry to `data/exams.json`. The exam picker shows up automatically once there's more than one exam.

## Validation
```bash
python scripts/validate.py           # question banks (run before every commit)
python scripts/check_links.py        # Markdown anchors and relative links
python scripts/check_links.py --online   # also fetch external URLs
```
`validate.py` checks IDs, objectives, answer indices, answer cardinality versus the "(Choose N.)" text, duplicate options, near-duplicate questions, and that refs exist and come from authoritative domains. **This is structural validation only. It can't tell you whether a question is technically correct.**

GitHub Actions runs `validate.py` and the offline link check on every push (blocking). The online link check runs as an advisory job, because vendor sites sometimes block CI runners.

## Run locally
```bash
python -m http.server 8000
# open http://localhost:8000
```

## Disclaimer
All questions are original, written from Juniper's published exam objectives. This project isn't affiliated with Juniper Networks and contains no real exam content.
