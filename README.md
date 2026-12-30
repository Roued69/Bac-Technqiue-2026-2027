# Prize2Pride Academy

Prize2Pride Academy is Roued Fadhel’s no-account practice academy for Tunisian Bac Sciences Techniques. This version preserves the original React academy and its shared GitHub knowledge base. It replaces the unavailable Muse SDK with a portable Vite client and a small Express backend.

## Verified bank and preserved features

The current shared bank exposes **8,216 unique questions** after removing 790 meaningful duplicates and quarantining 16 invalid legacy distractor records. It contains 6,048 new quantitative questions whose keys are independently recomputed in tests, plus 24 individually authored language/philosophy additions. Parameter variants are practice questions, not separately authored templates. Structural checks apply to the entire exposed bank; legacy numerical keys still need a full subject-teacher audit.

| Subject | Retained questions |
|---|---:|
| Mechanical technology | 1,381 |
| Electrical technology | 1,362 |
| Mathematics | 1,482 |
| Physics | 1,252 |
| Chemistry | 1,206 |
| Informatics | 1,204 |
| French | 135 |
| English | 101 |
| Arabic | 56 |
| Philosophy | 37 |

All 74 chapters retain their written courses and knowledge fiches. Three structured study paths reuse each course and its worked examples; they are not 222 separately authored courses. Daily/weekly missions, XP, levels, streaks, badges, reward chests, repeated mistakes, chapter checklists, formula fiches, timed tests, corrections, the moyenne/FG simulator, Radar views and the Prizer/Prizie widget remain.

Radar labels are editorial revision priorities. Historical frequency and rotation have not been measured across a tagged corpus. The app does not forecast the next exam. The official 2026 orientation guide confirms `FG = 4MG + 1.5TE + 1.5M + SP + F + Ang`; the 2027 guide is not yet verified. Sources and limitations are recorded in `reports/public-source-evidence.md`.

## Run locally

Use Node.js 22 and npm. Install the pinned dependencies:

```bash
npm ci
```

Start these in separate terminals:

```bash
npm run dev          # Vite at http://localhost:3000
npm run dev:server   # Express at http://localhost:3001
```

Vite proxies `/api`, `/founder` and `/founder.js` to the backend. Students can study and practise without the backend or an account. The optional backend supplies hosted tutor chat and private founder controls.

```bash
npm run typecheck
npm test
npm run validate:data
npm run build
npm start            # production Express, PORT=3000 by default
```

`npm run build` creates `dist`, `server/dist`, the safe source snapshot and `artifacts/prize2pride-offline.html`. `npm run standalone` rebuilds the offline file and machine-readable exercise/course/knowledge/source exports. `node scripts/make-snapshot.mjs` refreshes the safe founder-only source snapshot after source changes. The single-use `port-client.py` and `integrate-*.py` migrations have already been applied; do not rerun them blindly.

## No-account and offline delivery

`artifacts/prize2pride-offline.html` contains the bank, courses, knowledge, styles, logic and four teacher images in one file. It needs no CDN, Muse account, signup or waitlist. Send it as a WhatsApp/Messenger **document**, download it, then open it in a browser. In-app document previews may refuse to execute HTML; the browser must open the saved file.

Progress stays on the current browser/device. Both versions provide local backup controls and storage failure notices. A private progress backup may contain a name and chat history: never commit it or place it in shared Drive. The web and standalone versions use different backup schemas; restore a backup in the version that produced it. Browser speech recognition and voices depend on the device and may need the browser vendor’s network service. Typed tutoring works as the fallback.

The hosted client also has a service worker for cached study assets. The self-contained HTML is the strongest offline delivery option because it does not depend on a prior cache fill. Past-paper links need internet access.

## Chapter Studio (local authoring workflow)

Choose **Chapter Studio** from the academy Home view to prepare a chapter-specific, trilingual study page. The guided editor collects the source page inventory and readability notes, chapter explanations, an original exam-style problem, source-linked worked exercises, a quiz with feedback for every choice, a recap and a glossary. The readiness checklist blocks full export while pages, activity links, review notes or language variants remain unresolved. A submitted verification method is an editorial record, not a guarantee that a solution is correct.

Selected PDF/image bytes remain in the current browser page session, and Studio does not upload or embed those documents. Chapter draft text and inventory metadata are kept in that browser’s local storage, separate from learner attempts; exports contain authored lesson text and source reference notes only. PDF preview is the browser’s built-in viewer with manually entered page count/readability; there is no OCR, equation extraction or diagram recognition. Image preview supports zoom. Once structurally complete, download the chapter HTML and put it beside `index-chapitres.html`; both work offline and have no external runtime dependency. Packages include no student identity and label solutions as non-official study guidance.

No textbook pages accompanied the Studio request. The current release delivers the reusable editor and export mechanism only; it does not claim that a particular chapter has been read, solved, translated or verified.

## Resizable tutor chat

Open Prizer and Prizie, then pick **Compact**, **¾ screen** or **Full screen** in the panel header. The selected size is saved only in that browser. The conversation scrolls independently so the language/teacher selectors, voice actions, quick prompts and prompt box remain reachable; the prompt box accepts multiple lines, **Enter** sends and **Shift+Enter** adds a line. The microphone keeps its existing text fallback.

## Founder backend and dashboard

Configure server-only variables from `.env.example` on the host. Never put real keys in this repository or any client build. `FOUNDER_TOKEN` protects founder reports and source-package downloads. With no token, these endpoints fail closed.

`/founder` provides a local dashboard shell. Private server reports require the token. It can inspect a consensually supplied browser progress backup locally; it does not upload that file. No shared student database, automatic synchronization, cross-device identity or durable progress storage is implemented. Server reports explicitly state that student metrics are unavailable without sync.

Hosted tutor chat is optional: configure `AI_API_KEY`, `AI_BASE_URL` and `AI_MODEL` on the server. No live founder key is configured in the delivered default. The embedded tutor retrieves the bank and asks Socratic questions without provider billing. Hosted requests are bounded and exclude the student name and full local history. Set provider budget limits before enabling public paid usage.

Prizer and Prizie are fictional adult AI-generated human portraits committed as WebP binaries. Full-body images and face thumbnails work offline. Wardrobe unlocks/themes remain, but alternate outfit photographs and paid wardrobe generation are not included.

## Portable deployment

The verified public student academy is https://roued69.github.io/Bac-Technqiue-2026-2027/. No account is required. Its `gh-pages` branch contains the checked static build and the downloadable offline HTML; source and shared knowledge remain on `main`. This link runs the embedded tutor and local progress, not the private founder backend or live paid AI. GitHub built the branch successfully even though a subsequent Pages settings API call returned 403; the final Pages API receipt confirms `built` and `public:true`.

The included `Dockerfile` installs, builds and starts Express with `PORT=3000`; `/api/health` is the unauthenticated health check. It can run on an ordinary container host. The Express production server serves the built `dist` client.

`netlify.toml` supports a no-account static-only deployment of `dist`. Static hosting does not provide the founder API or live hosted tutor; local learning and the embedded tutor still work. No third-party hosting account has been created by this task.

The full Manus academy is published publicly at https://pridebac-qbfbv6po.manus.space with static frontend plus container backend. The publish receipt and live-version check confirm release `29185e0`; no visibility change is needed. `/founder` loads the dashboard shell, while private operations fail closed until a server-only `FOUNDER_TOKEN` is configured. No live paid AI key is configured by default.

## Replacements and shared files

| Original Muse component | Portable replacement |
|---|---|
| Missing `@hatch/space-sdk` archive and SDK build | Pinned npm dependencies, Vite, esbuild |
| SDK actions/macros | Typed client facade and validated Express REST |
| Server student state/database | Authoritative local browser state with private JSON backup |
| `ctx.inference` tutor | Embedded deterministic tutor; optional server-only provider |
| Automatic paid wardrobe media | Committed base portraits and non-billing themes/unlocks |
| Missing teacher binaries | Two full-body WebPs and two deterministic face crops |
| Missing source snapshot | Safe allowlisted generator and founder-protected package endpoint |
| Muse-only mounting | Standard React DOM entry, mobile CSS and offline cache |

`data.ts`, `bank.ts` and `generators.ts` are preserved. `validatedBank.ts` is the only exposed bank for both web and offline versions. `augmentation.ts` supplies new original exercises. `courseDepths.ts` composes study paths. `shared/tutor.ts` and `shared/contracts.ts` keep tutor behavior and request limits consistent. Historical Muse metadata, schema and SQL migrations remain as collaboration history, not active runtime dependencies.

## Continue hand in hand

The canonical shared knowledge repository is https://github.com/Roued69/Bac-Technqiue-2026-2027. Read `HAND-IN-HAND.md`, start with `skills/prize2pride-orchestrator/SKILL.md`, pull main and preserve concurrent work. See `AUDIT.md` for the exact original baseline, `reports/coverage.md` for current chapter counts, and `ROADMAP.md` for remaining work.

Every augmentation, report, build, standalone file and knowledge export must be committed clearly and also backed up to the founder’s private Prize2Pride Google Drive folder. Never upload secrets, API keys, credentials or private student data. Preserve the encouraging professional tone, public-source attribution and honest limits.
