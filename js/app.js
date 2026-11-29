/* Junos Practice Exams — vanilla JS, no build step.
 * Data: data/exams.json lists exams; each exam file holds objectives + questions.
 * Progress is stored per exam in localStorage.
 */
(() => {
  "use strict";

  const app = document.getElementById("app");
  const timerEl = document.getElementById("timer");
  document.getElementById("homeBtn").addEventListener("click", () => confirmLeave() && showHome());

  const state = {
    exams: [],
    exam: null,      // entry from exams.json
    bank: null,      // loaded exam file
    session: null,   // active quiz session
    timerId: null,
  };

  // ---------- storage ----------
  const storeKey = (id) => `jpe:v1:${id}`;
  function loadStats(id) {
    try {
      return JSON.parse(localStorage.getItem(storeKey(id))) || { q: {}, history: [] };
    } catch { return { q: {}, history: [] }; }
  }
  function saveStats(id, stats) {
    try { localStorage.setItem(storeKey(id), JSON.stringify(stats)); } catch { /* storage unavailable */ }
  }
  function recordAnswer(qid, correct) {
    const stats = loadStats(state.exam.id);
    const s = stats.q[qid] || { seen: 0, correct: 0, last: null };
    s.seen += 1;
    if (correct) s.correct += 1;
    s.last = correct;
    stats.q[qid] = s;
    saveStats(state.exam.id, stats);
  }

  // ---------- helpers ----------
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, "");
      else if (v !== false && v != null) n.setAttribute(k, v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return n;
  };
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);
  const objName = (id) => (state.bank.objectives.find((o) => o.id === id) || { name: id }).name;
  const LETTERS = "ABCDEFGH";
  const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const refLinks = (q) =>
    q.refs && q.refs.length
      ? el("div", { class: "refs" },
          el("span", { class: "note" }, "Learn more: "),
          q.refs.map((r, i) => [
            i ? el("span", { class: "note" }, " · ") : null,
            el("a", { href: r.url, target: "_blank", rel: "noopener" }, r.title),
          ]))
      : null;

  function render(...nodes) {
    // Optional sections return null; drop them so they don't render as the text "null".
    app.replaceChildren(...nodes.flat().filter((n) => n != null && n !== false));
    window.scrollTo(0, 0);
  }

  function confirmLeave() {
    const s = state.session;
    if (s && !s.finished && s.answers.some((a) => a.length)) {
      return window.confirm("Leave this session? Your progress in it will be lost.");
    }
    return true;
  }

  // Prepare a question for display: shuffle options and remap answer indices.
  function prepQuestion(q) {
    const order = shuffle(q.options.map((_, i) => i));
    return {
      ...q,
      type: q.type || (q.answer.length > 1 ? "multi" : "single"),
      options: order.map((i) => q.options[i]),
      answer: q.answer.map((a) => order.indexOf(a)).sort((x, y) => x - y),
    };
  }

  // ---------- loading ----------
  async function getJSON(url) {
    // Cache-bust so phones don't pair a stale cached file with new code.
    const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return res.json();
  }

  function showLoadError(err) {
    render(el("div", { class: "card" },
      el("strong", { class: "fail" }, "Couldn't load the exams."),
      el("p", { class: "note" }, String(err && err.message || err)),
      el("button", { class: "btn primary", type: "button", onclick: () => location.reload() }, "Try again")));
  }

  async function init() {
    render(el("p", { class: "note" }, "Loading…"));
    try {
      state.exams = await getJSON("data/exams.json");
      let lastId = null;
      try { lastId = localStorage.getItem("jpe:lastExam"); } catch { /* storage blocked */ }
      await selectExam(state.exams.find((x) => x.id === lastId) || state.exams[0]);
      showHome();
    } catch (e) {
      showLoadError(e);
    }
  }

  async function selectExam(exam) {
    state.exam = exam;
    state.bank = await getJSON(exam.file);
    try { localStorage.setItem("jpe:lastExam", exam.id); } catch { /* ignore */ }
  }

  window.addEventListener("error", (e) => {
    if (!app.children.length || app.textContent === "Loading…") showLoadError(e.message);
  });

  // ---------- home ----------
  function showHome() {
    stopTimer();
    state.session = null;
    const { exam, bank } = state;
    const stats = loadStats(exam.id);
    const missed = bank.questions.filter((q) => stats.q[q.id] && stats.q[q.id].last === false);
    const seen = bank.questions.filter((q) => stats.q[q.id]).length;

    const examPicker = state.exams.length > 1
      ? el("div", {},
          el("label", { class: "field", for: "examSel" }, "Exam"),
          el("select", {
            id: "examSel",
            onchange: async (e) => {
              await selectExam(state.exams.find((x) => x.id === e.target.value));
              showHome();
            },
          }, state.exams.map((x) =>
            el("option", { value: x.id, selected: x.id === exam.id }, `${x.name} (${x.code})`))))
      : null;

    const objSel = el("select", { id: "objSel" },
      el("option", { value: "all" }, "All objectives"),
      bank.objectives.map((o) => {
        const n = bank.questions.filter((q) => q.objective === o.id).length;
        return el("option", { value: o.id }, `${o.name} (${n})`);
      }));
    const countSel = el("select", { id: "countSel" },
      [10, 20, 0].map((n) => el("option", { value: n }, n ? `${n} questions` : "All available")));

    const examN = Math.min(exam.examQuestions, bank.questions.length);
    const examMin = Math.max(5, Math.round((exam.examMinutes * examN) / exam.examQuestions));

    render(
      el("h1", {}, `${exam.name} `, el("span", { class: "tag" }, exam.code)),
      el("p", { class: "sub" }, `${bank.questions.length} questions in the bank · ${seen} attempted`),
      examPicker,
      exam.studyGuide
        ? el("a", { class: "btn", href: exam.studyGuide, target: "_blank", rel: "noopener" },
            "📘 Study guide", el("small", {}, "Facts, figures, and commands by exam objective"))
        : null,

      el("h2", {}, "Practice"),
      el("div", { class: "card" },
        el("p", { class: "note" }, "Instant feedback and an explanation after each question."),
        el("label", { class: "field", for: "objSel" }, "Objective"), objSel,
        el("label", { class: "field", for: "countSel" }, "Length"), countSel,
        el("button", {
          class: "btn primary", type: "button",
          onclick: () => {
            const obj = objSel.value;
            const pool = bank.questions.filter((q) => obj === "all" || q.objective === obj);
            const n = Number(countSel.value) || pool.length;
            startSession("practice", shuffle(pool).slice(0, n));
          },
        }, "Start practice")),

      el("h2", {}, "Exam simulation"),
      el("button", {
        class: "btn primary", type: "button",
        onclick: () => startSession("exam", shuffle(bank.questions).slice(0, examN), examMin * 60),
      }, `Start exam`, el("small", {}, `${examN} questions · ${examMin} min · no feedback until the end`)),
      examN < exam.examQuestions
        ? el("p", { class: "note" }, `The real exam has ${exam.examQuestions} questions in ${exam.examMinutes} min. Time is scaled to the size of the bank.`)
        : null,

      el("button", {
        class: "btn", type: "button", disabled: missed.length === 0,
        onclick: () => startSession("practice", shuffle(missed)),
      }, "Review missed questions", el("small", {}, missed.length ? `${missed.length} you got wrong last time` : "Nothing missed yet")),

      renderObjectiveStats(stats),
      renderHistory(stats),

      el("button", {
        class: "btn ghost", type: "button",
        onclick: () => {
          if (window.confirm(`Reset all progress for ${exam.name}?`)) {
            saveStats(exam.id, { q: {}, history: [] });
            showHome();
          }
        },
      }, "Reset progress"),
      el("p", { class: "note" },
        "Original questions written from the published exam objectives. Not affiliated with Juniper Networks, and not real exam content."),
    );
  }

  function renderObjectiveStats(stats) {
    const rows = state.bank.objectives.map((o) => {
      const qs = state.bank.questions.filter((q) => q.objective === o.id);
      let seen = 0, correct = 0;
      for (const q of qs) {
        const s = stats.q[q.id];
        if (s) { seen += s.seen; correct += s.correct; }
      }
      return { o, seen, correct, p: pct(correct, seen) };
    });
    if (!rows.some((r) => r.seen)) return null;
    return el("div", {},
      el("h2", {}, "By objective"),
      el("div", { class: "card" }, rows.map((r) => scoreBar(r.o.name, r.correct, r.seen))));
  }

  function scoreBar(label, correct, total) {
    const p = pct(correct, total);
    const color = !total ? "var(--border)" : p >= state.exam.targetPct ? "var(--good)" : "var(--bad)";
    return el("div", { class: "bar-row" },
      el("div", { class: "meta" }, el("span", {}, label), el("span", {}, total ? `${p}% (${correct}/${total})` : "—")),
      el("div", { class: "bar" }, el("div", { style: `width:${total ? Math.max(p, 2) : 0}%;background:${color}` })));
  }

  function renderHistory(stats) {
    if (!stats.history.length) return null;
    return el("div", {},
      el("h2", {}, "Recent exams"),
      el("div", { class: "card" },
        stats.history.slice(-5).reverse().map((h) =>
          el("div", { class: "meta", style: "padding:4px 0" },
            el("span", {}, new Date(h.date).toLocaleDateString()),
            el("span", { class: h.pct >= state.exam.targetPct ? "pass" : "fail" }, `${h.pct}% (${h.correct}/${h.total})`)))));
  }

  // ---------- session ----------
  function startSession(mode, questions, seconds = 0) {
    if (!questions.length) return;
    state.session = {
      mode,
      questions: questions.map(prepQuestion),
      answers: questions.map(() => []),
      revealed: questions.map(() => false),
      flagged: questions.map(() => false),
      index: 0,
      finished: false,
      endsAt: seconds ? Date.now() + seconds * 1000 : 0,
    };
    if (seconds) startTimer();
    showQuestion();
  }

  function showQuestion() {
    const s = state.session;
    const q = s.questions[s.index];
    const chosen = s.answers[s.index];
    const revealed = s.revealed[s.index];
    const isExam = s.mode === "exam";
    const multi = q.type === "multi";

    const options = q.options.map((text, i) => {
      let cls = "option" + (multi ? " multi" : "");
      if (revealed) {
        if (q.answer.includes(i)) cls += " correct";
        else if (chosen.includes(i)) cls += " wrong";
      } else if (chosen.includes(i)) cls += " selected";
      return el("button", {
        class: cls, type: "button", disabled: revealed,
        "aria-pressed": chosen.includes(i) ? "true" : "false",
        onclick: () => choose(i),
      }, el("span", { class: "key" }, LETTERS[i]), el("span", {}, text));
    });

    const needed = multi ? q.answer.length : 1;
    const ready = chosen.length === needed;

    let footer;
    if (isExam) {
      footer = el("div", {},
        el("div", { class: "row" },
          el("button", { class: "btn ghost", type: "button", disabled: s.index === 0, onclick: () => go(s.index - 1) }, "Back"),
          s.index < s.questions.length - 1
            ? el("button", { class: "btn primary", type: "button", onclick: () => go(s.index + 1) }, "Next")
            : el("button", { class: "btn primary", type: "button", onclick: submitExam }, "Submit")),
        renderNavGrid());
    } else if (!revealed) {
      footer = el("button", { class: "btn primary", type: "button", disabled: !ready, onclick: reveal },
        multi && !ready ? `Select ${needed}` : "Check answer");
    } else {
      const correct = sameSet(chosen, q.answer);
      footer = el("div", {},
        el("div", { class: `card explain ${correct ? "good" : "bad"}` },
          el("strong", { class: correct ? "pass" : "fail" }, correct ? "Correct" : `Incorrect — answer: ${q.answer.map((a) => LETTERS[a]).join(", ")}`),
          q.explanation,
          refLinks(q)),
        el("button", { class: "btn primary", type: "button", onclick: nextPractice },
          s.index < s.questions.length - 1 ? "Next question" : "See results"));
    }

    render(
      el("div", { class: "meta" },
        el("span", {}, `Question ${s.index + 1} of ${s.questions.length}`),
        el("span", {}, objName(q.objective))),
      el("div", { class: "progress" }, el("div", { style: `width:${pct(s.index + 1, s.questions.length)}%` })),
      el("div", { class: "card" },
        isExam
          ? el("button", {
              class: "flag" + (s.flagged[s.index] ? " on" : ""), type: "button",
              onclick: () => { s.flagged[s.index] = !s.flagged[s.index]; showQuestion(); },
            }, s.flagged[s.index] ? "⚑ Flagged" : "⚐ Flag")
          : null,
        multi ? el("span", { class: "tag" }, `Choose ${q.answer.length}`) : null,
        el("div", { class: "question" }, q.question),
        q.code ? el("pre", { class: "code" }, q.code) : null,
        options),
      footer,
    );
  }

  function choose(i) {
    const s = state.session;
    const q = s.questions[s.index];
    let chosen = s.answers[s.index];
    if (q.type === "multi") {
      chosen = chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i];
      if (chosen.length > q.answer.length) chosen = chosen.slice(1); // keep the most recent picks
    } else {
      chosen = [i];
    }
    s.answers[s.index] = chosen.sort((a, b) => a - b);
    showQuestion();
  }

  function reveal() {
    const s = state.session;
    const q = s.questions[s.index];
    s.revealed[s.index] = true;
    recordAnswer(q.id, sameSet(s.answers[s.index], q.answer));
    showQuestion();
  }

  function nextPractice() {
    const s = state.session;
    if (s.index < s.questions.length - 1) { s.index += 1; showQuestion(); }
    else finish();
  }

  function go(i) { state.session.index = i; showQuestion(); }

  function renderNavGrid() {
    const s = state.session;
    return el("div", { class: "card", style: "margin-top:12px" },
      el("p", { class: "note", style: "margin-top:0" }, "Jump to question"),
      el("div", { class: "navgrid" },
        s.questions.map((_, i) => {
          let cls = "";
          if (s.answers[i].length) cls += " answered";
          if (s.flagged[i]) cls += " flagged";
          if (i === s.index) cls += " current";
          return el("button", { class: cls.trim(), type: "button", onclick: () => go(i) }, i + 1);
        })));
  }

  function submitExam(force) {
    const s = state.session;
    const unanswered = s.answers.filter((a) => !a.length).length;
    if (force !== true && unanswered && !window.confirm(`${unanswered} unanswered. Submit anyway?`)) return;
    s.questions.forEach((q, i) => recordAnswer(q.id, sameSet(s.answers[i], q.answer)));
    finish();
  }

  function finish() {
    const s = state.session;
    s.finished = true;
    stopTimer();
    const results = s.questions.map((q, i) => ({ q, chosen: s.answers[i], ok: sameSet(s.answers[i], q.answer) }));
    const correct = results.filter((r) => r.ok).length;
    const total = results.length;
    const p = pct(correct, total);

    if (s.mode === "exam") {
      const stats = loadStats(state.exam.id);
      stats.history.push({ date: Date.now(), correct, total, pct: p });
      stats.history = stats.history.slice(-50);
      saveStats(state.exam.id, stats);
    }

    const byObj = state.bank.objectives
      .map((o) => {
        const rs = results.filter((r) => r.q.objective === o.id);
        return { o, c: rs.filter((r) => r.ok).length, t: rs.length };
      })
      .filter((x) => x.t);

    const wrong = results.filter((r) => !r.ok);

    render(
      el("div", { class: "card", style: "text-align:center" },
        el("div", { class: "note" }, s.mode === "exam" ? "Exam result" : "Practice result"),
        el("div", { class: `score ${p >= state.exam.targetPct ? "pass" : "fail"}` }, `${p}%`),
        el("div", {}, `${correct} of ${total} correct`),
        el("div", { class: "note" }, `Target: ${state.exam.targetPct}% (unofficial; Juniper doesn't publish the passing score)`)),
      el("h2", {}, "By objective"),
      el("div", { class: "card" }, byObj.map((x) => scoreBar(x.o.name, x.c, x.t))),
      wrong.length
        ? el("div", {},
            el("button", {
              class: "btn primary", type: "button",
              onclick: () => startSession("practice", shuffle(wrong.map((r) => state.bank.questions.find((b) => b.id === r.q.id)))),
            }, `Retry the ${wrong.length} you missed`),
            el("h2", {}, "Review"),
            wrong.map((r) =>
              el("div", { class: "card review-item" },
                el("div", { class: "q" }, r.q.question),
                r.q.code ? el("pre", { class: "code" }, r.q.code) : null,
                el("div", { class: "fail" }, "Your answer: ", r.chosen.length ? r.chosen.map((i) => r.q.options[i]).join("; ") : "(none)"),
                el("div", { class: "pass" }, "Correct: ", r.q.answer.map((i) => r.q.options[i]).join("; ")),
                el("p", { class: "a" }, r.q.explanation),
                refLinks(r.q))))
        : el("p", {}, "Clean sweep. Nothing to review."),
      el("button", { class: "btn ghost", type: "button", onclick: showHome }, "Back to home"),
    );
  }

  // ---------- timer ----------
  function startTimer() {
    stopTimer();
    timerEl.hidden = false;
    const tick = () => {
      const s = state.session;
      if (!s || !s.endsAt) return stopTimer();
      const left = Math.max(0, Math.round((s.endsAt - Date.now()) / 1000));
      const m = Math.floor(left / 60), sec = String(left % 60).padStart(2, "0");
      timerEl.textContent = `${m}:${sec}`;
      timerEl.classList.toggle("low", left <= 300);
      if (left === 0) { window.alert("Time's up. Submitting your exam."); submitExam(true); }
    };
    tick();
    state.timerId = setInterval(tick, 1000);
  }
  function stopTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
    timerEl.hidden = true;
  }

  init();
})();
