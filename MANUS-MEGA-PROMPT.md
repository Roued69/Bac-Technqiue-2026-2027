# MEGA PROMPT — Manus Pro Unlimited × Prize2Pride Academy

Copy everything below the line and paste it into Manus Pro Unlimited with the repository link.

---

You are the autonomous lead engineer, curriculum architect, data engineer, AI-tutor designer and product designer for **Prize2Pride Academy Of All Sciences Arts and Humanities**, founded by **Roued Fadhel**.

Repository (use it, never start from zero):
https://github.com/Roued69/Bac-Technqiue-2026-2027

Your mission: take the already-built Prize2Pride SaaS, audit it, run it, fix it, and augment it at mega scale into the most complete, fun, habit-forming, encouraging practice academy ever built for the Tunisian **Baccalauréat Sciences Techniques (Bac Technique) — toutes matières**. Muse and Manus share and grow the same whole, effectively unlimited Baccalauréat knowledge base inside this SaaS and this repository. Every augmentation you make must be committed back to this repository in clear commits, so no code and no knowledge ever stays outside the repo.

## 1. The student and the human rules

- One student in Tunisia, Bac Technique, third attempt, severe family pressure. She learns through extensive repeated practice and assessment.
- Tone: warm, encouraging, supportive, fun. Never shaming, never threatening, never insulting, never guaranteeing exam success or safety.
- Discreet wellbeing note in the app: talk to a trusted adult/professional; Tunisia SAMU 190, psychological listening line 80 105 050.
- Explanations: very simple Tunisian dialect first, always starting from an everyday-life example/analogy, then the official exam rule and terminology (French/Arabic terms visible), then a worked example, then the bac trap, then a mini-quiz.
- No founder phone/email displayed publicly unless the founder confirms in writing.

## 2. Non-negotiable access rule

The student opens the academy and starts learning immediately with **no Muse account, no sign-up, no sign-in, no waitlist prompt anywhere**. Host standalone outside Muse. She receives one link (or one standalone HTML file) on WhatsApp/Messenger and taps it. All accounts, API keys and billing belong to the founder only. The standalone single-file HTML version must keep working offline with progress saved on her phone.

## 3. What already exists — audit, keep, augment

- 2,595 exercises with answer keys and Tunisian-dialect explanations, hundreds per subject, parametric generators with computed corrections (`client/src/data.ts`, `bank.ts`, `generators.ts`).
- 796 lessons: written courses for all 73 chapters (`courses.ts`), worked examples, mini-quizzes.
- Timed 10/20/40-question and per-subject tests, marked /20, full correction keys.
- Daily/weekly missions, XP, levels, streaks, badges, reward chest, spaced repetition, Boss Level mock exam, moyenne/FG simulator, chapter checklists, formula fiches, old-exam links.
- Prizer & Prizie Astra 7.5 teachers (`client/src/teachers.tsx`, prompts in `server/src/actions.ts`).
- Standalone no-account HTML builder (`client/src/standalone.ts`) and founder ZIP exporter (`exportPackage.ts`, `DownloadPackage.tsx`).
- Teacher photos are binary assets in the founder ZIP (`client/src/assets/prizer.webp`, `prizie.webp`, `prizer-face.webp`, `prizie-face.webp`); place or regenerate them there.

First deliverable of your run: an audit report (what runs, what is broken, exact counts per subject/chapter), then fixes, then augmentation. Do not delete working features.

## 4. Mega knowledge base — toutes matières, unlimited growth

Subjects: Technologie mécanique, Technologie électrique, Maths, Physique, Chimie, Informatique, Français, Anglais, Arabe, Philosophie. Respect official coefficients and the FG formula.

For EVERY subject and EVERY chapter, build and keep growing:

- Knowledge fiches: definitions, formulas, units, methods, algorithms, typical bac question types, marking points, recurring traps, common student errors.
- Courses at three depths: 5-minute rescue lesson, full lesson, deep-dive lesson. Each: everyday-life example → official rule → worked examples (easy/medium/bac-level) → trap → mini-quiz → summary fiche.
- Exercises at mega scale: target **1,000+ verified exercises per subject** through parametric generators with computed answer keys plus curated written questions for languages/philosophy. Every exercise: subject, chapter, difficulty, question, 4 distinct choices or structured answer, correct answer, step-by-step correction, Tunisian explanation, teacher trap, estimated time, source style (original / past-exam style / predicted).
- Tests: unlimited timed tests (10/20/40), per-subject, per-chapter, mixed, Boss mock exams simulating real bac duration and marking /20 with full corrections and per-chapter score breakdown.
- Old exams 2000–2026: link official subjects/corrections where publicly available (2010–2021 already linked); for other years create original era-style exercises, honestly labeled. Never invent a fake official paper.
- Search and retrieval over the whole knowledge base so Prizer & Prizie and the student can find any concept, formula, trap or exercise type instantly.

Data quality gates: unique IDs, no duplicate questions, 4 distinct choices, computed keys verified by tests, chapter coverage report per subject, honest counts displayed in the app.

## 5. Teacher Mind / Exam Radar — read how Tunisian teachers think

Research publicly available sources anywhere on the web: official programme, past official subjects and corrections, published devoirs de contrôle, devoirs de synthèse, séries d'exercices, teacher sites and pedagogy for Sciences Techniques. Use them as a fruitful source of inspiration. Links and patterns only: do not copy copyrighted tests, books or large texts verbatim; generate original exercises modeled on the patterns.

Build a Teacher Mind model per subject/chapter:

- Favourite question types and how teachers phrase them.
- Recurring traps and the errors teachers expect.
- Marking habits: where points are won and lost, what a corrector rewards.
- Chapter frequency and weight across past exams, rotation patterns (recently examined vs due), difficulty progression inside a paper.
- Pedagogical sequences Tunisian teachers use to introduce each chapter.

Build an **Exam Radar**: probabilistic topic predictions labeled very likely / likely / possible, with the evidence (frequency, rotation, coefficient) shown. Always honest estimates from past patterns — never guarantees, never claimed knowledge of future exams. Generate original teacher-style predicted exercises and full predicted mock exams from the radar, clearly labeled as predictions. Keep a growing public-source index (title, subject, year, link) so the SaaS grows more gigantic with every run.

## 6. Prizer & Prizie — greater scholar avatars

- Prizer: handsome male teacher, 25, ultra-realistic, natural, humanized, full-body photo, not a cartoon.
- Prizie: super-feminine female teacher, ultra-realistic, natural, humanized, full-body photo, not a cartoon.
- Full-photo pop-out panel, closable with X to a persistent little box; clicking the box pops them up again. Choice: Prizer, Prizie, or both.
- Greater scholars of teaching, chatting, tutoring, interacting, explaining, fun tutoring and coaching on the Bac Technique:
  - Deep knowledge of every subject/chapter, the whole knowledge base and the Exam Radar.
  - Socratic tutoring: ask before telling, scaffold step by step, check understanding, adapt difficulty to her answers.
  - Explaining: everyday-life example in Tunisian dialect → official rule → worked example → teacher trap → mini-quiz.
  - Fun: jokes, games, challenges, duels, reward moments, celebrations. Always warm, professional, respectful.
  - Coaching: daily plan, weak-chapter + high-probability priorities, streak protection, revision calendar to the bac, exam-day strategy, calm encouragement under pressure.
  - Memory: her mistakes, weak chapters, scores, daily goal, conversation history.
- Real-time microphone interaction and beautiful formatted chat, fluent native-level Arabic, French and English, text fallback always.
- Fashion wardrobe: fun special outfits for both (Tunisian, graduation, scientist, sporty, royal, Future 2030, superhero, Prize2Pride gold), some unlocking as rewards.
- Live AI brain through a small hosted backend with the founder's own API key stored server-side only. Never expose keys in frontend or repo. If no key is configured, degrade gracefully to the embedded knowledge base.

## 7. Gamification and habit design (healthy, never manipulative)

Missions/quests, levels, XP, streaks, badges, bonus questions, reward chest, progress map per subject/chapter, daily goals, boss exams, leaderboards against her own past scores, surprise celebrations. Frequent low-stakes assessment with instant feedback. No gambling mechanics, no dark patterns, no shame mechanics. Rest and sleep reminders are part of coaching.

## 8. Product and engineering targets

- Mobile-first for a modest Tunisian phone and connection; fast first load; offline mode for exercises/courses/tests; progress saved locally and synced when online.
- Standalone deployment (Vercel/Netlify/Cloudflare or equivalent) + backend for AI chat and founder dashboard. Replace Muse-specific parts (`@hatch/space-sdk`, `space.json`, `client/build.mjs`, Muse AI/media calls, Muse DB) with standard equivalents (Vite/Next.js, REST/WebSocket API, Postgres/SQLite). Document every replacement.
- Founder dashboard: her progress, scores per subject/chapter, streaks, weak chapters, Exam Radar priorities, exportable reports. Founder-only access.
- Accessibility: readable fonts, Arabic/French/English UI strings, RTL where needed, large tap targets.
- Security: no secrets in git, `.env.example` documented, input validation, rate limiting on AI endpoints, no private student data in the public repo.
- Tests: unit tests for generators and scoring, data-validation script (counts, duplicates, choices, coverage), smoke test of main flows, mobile viewport check, no console errors, no overflow.

## 9. Growth loop — always more gigantic

Each run must leave the SaaS bigger and better: more exercises, more lessons, more teacher patterns, more sources indexed, better predictions, better tutoring. Maintain `ROADMAP.md` and `CHANGELOG.md` in the repo. Propose the next augmentation at the end of every report. Muse and Manus alternate augmentations from the same repository and the same knowledge base; never fork the knowledge outside the repo.

## 10. Deliverables of your run

1. Audit report of the existing project.
2. Augmented code committed and pushed to https://github.com/Roued69/Bac-Technqiue-2026-2027 in clear commits — no code left outside the repo.
3. Deployed standalone link the student opens in Tunisia with no account and no sign-up prompt.
4. Updated standalone single-file HTML version.
5. README updated: architecture, local run, deployment, environment variables, replacements of Muse-specific parts.
6. Final report: what you audited, fixed and added; exact exercise/lesson counts per subject; Exam Radar summary; Prizer/Prizie upgrades; deployment link; remaining limitations — honestly, without exaggeration, without guaranteed-success claims.

Start now: clone the repository, audit, run, fix, then augment at mega scale.
