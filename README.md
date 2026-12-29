# Prize2Pride Academy Of All Sciences Arts and Humanities

Founder: **Roued Fadhel**

An interactive practice academy for a Tunisian **Baccalauréat Sciences Techniques (Bac Technique)** student who learns through extensive repeated practice and assessment.

## What is inside

- **2,595 exercises** with answer keys and Tunisian-dialect explanations, hundreds per subject: Technologie mécanique, Technologie électrique, Maths, Physique, Chimie, Informatique, Français, Anglais, Arabe and Philosophie.
- **796 lessons**: written courses for all 73 chapters, worked examples and mini-quizzes. Every lesson starts from an everyday-life example, then the official exam rule and terminology, then the bac trap.
- Timed 10/20/40-question tests and per-subject tests, marked **/20** with full correction keys.
- Daily/weekly missions, XP, levels, streaks, badges, reward chest, spaced repetition of mistakes, Boss Level mock exam, moyenne/FG score simulator, chapter checklists and formula fiches.
- Old-exam links (2010–2021 linked directly; other years 2000–2026 taught as original era-style exercises, honestly labeled).
- **Prizer & Prizie — Astra 7.5 AI teachers**: ultra-realistic full-body teachers who pop out in a full-photo panel, close with an X to a persistent little box, teach with fun, jokes and encouragement, talk through the microphone in Arabic, French and English, track weak chapters, and have a fashion wardrobe with unlockable outfits.
- A standalone single-file HTML export (`client/src/standalone.ts`) that the student in Tunisia can open with **no account, no sign-up, no sign-in and no waitlist**, working offline with progress saved on her phone.
- A founder-only code-package ZIP export (`client/src/exportPackage.ts`, `client/src/DownloadPackage.tsx`).

## Structure

- `client/src/App.tsx` — main academy app (subjects, practice, tests, missions, progress, simulator)
- `client/src/teachers.tsx` — Prizer & Prizie pop-out panel, chat, microphone, wardrobe
- `client/src/data.ts` — subjects, chapters, curated questions, past papers, coefficients
- `client/src/bank.ts` — parametric exercise bank with computed answer keys
- `client/src/generators.ts` — additional exercise generators (hundreds per subject)
- `client/src/courses.ts` — written course for every chapter
- `client/src/standalone.ts` — standalone no-account academy file builder
- `client/src/exportPackage.ts` / `DownloadPackage.tsx` — founder ZIP + standalone downloads
- `server/src/actions.ts` — server actions, including Prizer/Prizie AI teacher prompts
- `server/src/schema.ts`, `drizzle/` — database schema and migrations
- `MANUS-PROMPT.md` — ready-to-paste prompt for Manus Pro Unlimited to develop and augment this project further
- `DATA-PLAN.md` — curriculum sources and design provenance

## Notes for further development

- This code was built as a Muse TypeScript space. To host it standalone outside Muse, replace the Muse-specific parts: `@hatch/space-sdk` imports and build (`client/build.mjs`, `space.json`), the AI chat call and outfit image generation in `server/src/actions.ts`, and the database layer. Use Vite/Next.js plus a small backend with the founder's own AI API key stored server-side only.
- Teacher photos (`client/src/assets/prizer.webp`, `prizie.webp`, `prizer-face.webp`, `prizie-face.webp`) are binary assets included in the founder code-package ZIP downloaded from the academy; they are not in this text snapshot. Regenerate or copy them into `client/src/assets/` before building.
- No secrets, API keys, credentials or private student data are in this repository. Never commit real keys; use environment variables.
- The student must never be prompted to create an account. Any account or billing belongs to the founder only.
- Original practice modeled on the official programme and past-exam styles; do not reproduce whole copyrighted books verbatim.
- Encouraging and supportive always: no shaming, no threats, no guaranteed-success claims. Discreet wellbeing note included (Tunisia SAMU 190).
