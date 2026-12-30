# Prize2Pride Academy — release handoff

Prize2Pride is publicly usable tonight without an account at [the full academy](https://pridebac-qbfbv6po.manus.space). The [independent student link](https://roued69.github.io/Bac-Technqiue-2026-2027/) is also live. Both preserve the existing academy; neither requires Muse signup. The offline HTML is ready to send as a document.

Release checked on 29 December 2026. Prepared by Manus AI for founder Roued Fadhel.

## Start tonight

Open the full academy and choose **Mission el youm — 10 exercices**. The independent public version was opened in the actual browser and its first mission question appeared, with loaded teacher portraits and no horizontal overflow. Earlier browser testing completed a daily mission with corrections, chapter results and locally saved attempts.

For offline use, send `artifacts/prize2pride-offline.html` through WhatsApp or Messenger as a **document**. Download it and open the saved file in a browser rather than an in-app preview. The actual 12.83 MiB file opened through `file://` and started its first daily question without server assets. Android/iOS document handling and microphone behavior still need a check on the student's phone.

Progress belongs to the current browser/device. Export a private progress backup before clearing browser storage. Web and standalone backups use different formats; restore them in their originating version. Never put a student's progress file in public GitHub or the shared delivery folder.

## Confirmed deployments

| Delivery | Confirmed status | What it serves |
|---|---|---|
| [Full academy](https://pridebac-qbfbv6po.manus.space) | Published, public; live version `29185e09cb3726724b1541c3b05c58052ff1a870` | Student app plus Express backend and founder dashboard shell |
| [Independent student academy](https://roued69.github.io/Bac-Technqiue-2026-2027/) | GitHub Pages built, public, HTTPS | Static student app, embedded tutor and local progress |
| [Offline HTML on the public site](https://roued69.github.io/Bac-Technqiue-2026-2027/prize2pride-offline.html) | HTTP 200; SHA-256 matches the local file | One self-contained file with exercises, courses, tests and teacher images |

The managed publish receipt explicitly reports public visibility. No owner-only access change is needed for this release. Public HTTP checks returned 200 for the app, health/status and founder shell/scripts. The founder report returns 503, correctly failing closed while `FOUNDER_TOKEN` is unset.

GitHub Pages uses a separate `gh-pages` build branch at `3124dae9a9584d33f4074f990ccc805342c488fa`. Source and the shared knowledge base remain on `main`. A subsequent settings API call returned 403, but the branch deployment succeeded; fresh Pages receipts and unauthenticated HTTP/browser checks confirmed the actual outcome. No repository was replaced and no history was force-pushed.

## Audited, fixed and retained

The original revision `2866e5a15a807d3cc11c33eac8ff1b7435fbbf96` could not install because its Hatch SDK archive was unavailable. Four teacher binaries and the generated source snapshot were missing. The baseline audit was recorded before fixes in `AUDIT.md` and `reports/baseline-counts.json`.

The existing React academy and original Git ancestry were preserved. Muse's collaboration additions and all eight founder skills, including the Drive instruction at `8935052`, were integrated normally. The active runtime now uses pinned npm dependencies, Vite, React and Express. Historical Muse schemas and metadata remain as collaboration history.

Missions, XP, levels, streaks, badges, reward chests, repeated mistakes, formula fiches, checklists, timed tests, corrections, the score simulator, Radar and teacher controls remain. Added controls cover private backup/restore, storage warnings, course study depths and per-chapter test results. Technology's four-hour QCM practice is kept separate from the shorter mixed Boss mode; it is not an authentic written industrial dossier.

## Exact bank and chapter counts

| Subject | Original raw records | Retained unique questions | Chapters and written courses |
|---|---:|---:|---:|
| Mechanical technology | 403 | 1,381 | 10 |
| Electrical technology | 405 | 1,362 | 10 |
| Mathematics | 490 | 1,482 | 11 |
| Physics | 248 | 1,252 | 7 |
| Chemistry | 229 | 1,206 | 7 |
| Informatics | 261 | 1,204 | 7 |
| French | 238 | 135 | 6 |
| English | 217 | 101 | 5 |
| Arabic | 240 | 56 | 5 |
| Philosophy | 219 | 37 | 6 |
| **Total** | **2,950** | **8,216** | **74** |

The expanded raw bank contains 9,022 candidates. The retained export removes 790 meaningful duplicates and quarantines 16 legacy records with invalid artificial distractors. The original source records and identifiers remain preserved. The baseline's 611 duplicate stems used its earlier normalization; the release's 790 uses the documented expanded normalization.

Added 6,048 independently recomputed quantitative questions from 38 relation templates, including direct and inverse problems. Added 24 individually authored language/philosophy questions. Parameter variants count as practice questions, not thousands of separately authored templates. The complete exposed bank passes structural and metadata validation. Independent numerical-key checking covers the new quantitative additions, not every legacy key.

All 74 written courses and knowledge fiches remain. The three depths compose 222 study paths from those courses and worked examples; they are not 222 independently written courses. The original 814 course/example references are no longer presented as authored lesson counts. Detailed chapter-by-chapter coverage, exclusions and relation templates are in `reports/coverage.md` and `reports/coverage.json`.

Six quantitative subjects exceed the 1,000-question target. French, English, Arabic and philosophy remain below it, with no padded count claim.

## Tutors, founder controls and privacy

Prizer and Prizie now have committed photorealistic full-body fictional adult WebP images and face crops. Their base images work offline. Teacher choice, persistent pop-out controls and trilingual text/microphone interfaces remain. Wardrobe themes/unlocks remain, but alternate wardrobe photographs and automatic paid generation are not delivered.

The embedded Socratic tutor retrieves the shared bank without a paid provider. A real-browser issue where “Explique-moi le logarithme” selected limits was fixed by prioritizing named chapter words. Persistent regression tests now select `Fonction logarithme ln` and prevent unrelated weak-chapter boosting from overriding a named request.

The optional server-only AI route has validation, bounded requests, rate limiting and embedded fallback. No live founder provider key is configured. Configure `AI_API_KEY`, `AI_BASE_URL` and `AI_MODEL` privately, with a provider budget, before enabling paid public usage. Typed tutoring remains available when browser voice recognition is unavailable.

The [founder dashboard](https://pridebac-qbfbv6po.manus.space/founder) can inspect a consensually supplied progress JSON locally, without uploading it. Server reports and source downloads require a privately configured `FOUNDER_TOKEN`. A real configured token was used only in isolated API tests; no token is embedded in the app or backups. No student database, automatic online sync, cross-device identity or durable live founder student metrics are implemented.

## Radar, curriculum and public sources

Radar guidance is explicitly editorial revision priority, not calibrated probability or a claim about the next exam. Frequency and rotation still need a tagged, licensed/public paper corpus. The app preserves teacher-pattern guidance and original practice labels without copying official paper text.

The checked 2026 orientation guide gives `FG = 4MG + 1.5TE + 1.5M + SP + F + Ang`. The 2027 guide is not yet verified. [1] The Ministry curriculum directory was checked, but a full chapter-by-chapter official mapping is unfinished. [2]

The public Technique archive lists papers from 2009–2026. Complete verified coverage of 2000–2026 is unfinished. [3] The checked 2025 technology page supports a four-hour, coefficient-three format with mechanical/electrical sections worth ten points each; one paper does not establish historical frequencies. [4]

The wellbeing note retains a trusted-adult/professional option and Tunisia's medical emergency 190 and psychological support 80 105 050. The listening line is not represented as guaranteed 24-hour service. [5] [6] Founder phone/email and private student data are not shown by the student interface.

## Verification evidence

The final automated suite passes **92/92** tests. Both TypeScript configurations pass. The complete build succeeds, including the safe server-only source snapshot, standalone file and production service worker. Data validation returns `errors: []`.

Persistent tests cover independently computed generators, bounded scoring, tutor requests, privacy/storage behavior, founder protection, standalone syntax, timers, corrections, backups and the named-chapter regressions. Real-browser testing covers daily completion, corrections, course depths, knowledge search, timed practice, local storage and teacher assets. Seven mobile screenshots at 375×812 were inspected and committed. The recorded browser flow captured no runtime errors or horizontal overflow.

The public Pages entry, JS/CSS, manifest, worker and offline file pass unauthenticated HTTPS checks. The installed public worker caches nine study assets and no API/founder responses. The actual single-file browser mission and published full-backend routes were also checked. Physical phone performance, native microphone support and true network-off phone acceptance are unfinished.

Evidence files include `reports/tests.tap`, `reports/build-output.txt`, `reports/data-validation-output.txt`, `reports/browser-smoke.json`, `reports/public-deployment-check.json`, `reports/managed-deployment-check.json` and `reports/offline-browser-check.json`.

## Pushed source and clean backups

The [shared repository](https://github.com/Roued69/Bac-Technqiue-2026-2027) contains the preserved history and clear commits:

| Commit | Work |
|---|---|
| [eb4d70b](https://github.com/Roued69/Bac-Technqiue-2026-2027/commit/eb4d70b) | Original baseline audit |
| [32ca8e4](https://github.com/Roued69/Bac-Technqiue-2026-2027/commit/32ca8e4) | Validated exercise expansion and coverage |
| [14ed0e0](https://github.com/Roued69/Bac-Technqiue-2026-2027/commit/14ed0e0) | Portable no-account runtime and offline learning |
| [c35c7c3](https://github.com/Roued69/Bac-Technqiue-2026-2027/commit/c35c7c3) | Preserve latest Muse collaboration changes |
| [eaa5a63](https://github.com/Roued69/Bac-Technqiue-2026-2027/commit/eaa5a63) | Portable release documentation |
| [29185e0](https://github.com/Roued69/Bac-Technqiue-2026-2027/commit/29185e0) | Named-chapter/PWA fixes and verified build |
| [3124dae](https://github.com/Roued69/Bac-Technqiue-2026-2027/commit/3124dae) | Independent public student build on `gh-pages` |

The clean [Prize2Pride Drive folder](https://drive.google.com/drive/folders/1hM799-qV_BIDwvyxjZLXF9tPem8b1TMs) remains owner-only. It contains the offline HTML, source snapshot ZIP, static build ZIP, audit, documentation, coverage, tests and six shared knowledge exports. The final report, deployment evidence and delivery manifest are delivered alongside them. `reports/delivery-manifest.json` records each confirmed file link, size and SHA-256; it excludes private student backups and credentials.

Direct backup links: [offline HTML](https://drive.google.com/file/d/1YW3T3PePviVWorSabbKq3TNVrBnqiexM/view), [clean source snapshot](https://drive.google.com/file/d/1YaCVM_MT9WEekigNuEBft0S6r1IZazRo/view), [static build ZIP](https://drive.google.com/file/d/18OMjNB04zJItKJHUy3vwahoQD8lmpOXH/view), [exercise-bank export](https://drive.google.com/file/d/1O39d1CnIyjKdn91njdY9edj5KiuSqG6x/view) and [baseline audit](https://drive.google.com/file/d/1aTYM5h6fWoSiWW8CkC3p0V6jQb7XE--q/view).

The source ZIP freezes the checked release source and includes 118 files. Its SHA-256 is `56ad1cbfab887879b4fb14b341a76d4d1c8a75485854342c03c31db1b315fe7c`; final handoff documents are supplied alongside this snapshot. Both ZIPs pass CRC checks. The tracked/archive credential scan found no recognizable real-secret patterns and excluded actual environment files, Git metadata, dependencies and private progress backups. Empty `.env.example` placeholders are included intentionally.

## Next augmentation

The next content phase should expand teacher-reviewed French, English, Arabic and philosophy with original passages, grammar diagnostics, writing prompts and marking rubrics. In parallel, improve under-covered qualitative technology chapters and independently audit legacy numerical keys. Keep the no-account links usable while this work proceeds.

`ROADMAP.md` also tracks fully authored deep lessons, authentic original written technology dossiers, a tagged source corpus, consent-based durable sync and real-phone voice/offline checks. No unattended future augmentation has been scheduled by this release.

## References

[1]: https://www.orientation.tn/orient/pdf/guide2026.pdf "Official Tunisian orientation guide 2026"
[2]: https://education.gov.tn/?p=500&lang=fr "Ministry of Education secondary curriculum directory"
[3]: https://www.reviserbac.tn/section/technique "ReviserBac Technique archive and coefficients"
[4]: https://www.reviserbac.tn/sujets/technique/technologie/2025-principale "Technology 2025 main-session public paper page"
[5]: https://www.gov.uk/guidance/mental-health-support-for-british-nationals-in-tunisia "FCDO mental health and emergency support in Tunisia"
[6]: https://universnews.tn/numero-vert-pour-les-personnes-en-detresse-psychologique/ "Univers News psychological support line report"


## Chapter Studio and resizable tutor augmentation — 30 December 2026

The release adds a client-side, chapter-by-chapter Studio at `/#studio`, based on the attached Bac platform workflow. It supports a human-reviewed page inventory, session-only local PDF/image preview, trilingual lesson and exercise fields, step-by-step answer verification notes, per-choice quiz explanations, glossary entries, a separate original Bac-style problem, readiness checks, and self-contained offline chapter and index exports. Arabic lesson content is RTL; mathematical expressions remain LTR. The browser draft stores author-entered text and page inventory locally; source file bytes remain session-only. No OCR, PDF text extraction, or automatic correctness claim was added.

The tutor panel now has compact, three-quarter-screen and full-screen presets, remembers the selected size on the device, and uses a multiline vertically resizable composer with Enter-to-send and Shift+Enter for a line break. Interactive mobile-preview verification opened the Studio at 390×844 and exercised the three-quarter and fullscreen panel presets; the close button, teacher/language controls, quick prompts, dialogue area and composer were visible. Automated checks passed: **104/104 tests**, client/server TypeScript typechecks, data validation (`errors: []`), and the complete production build (server, client, standalone HTML, and service worker). The 390×844 Chapter Studio screenshot is at `/home/ubuntu/.addon-screenshots/wdp_0e0bfb3ce0c1b933b7ec14f1/20261230-105534-4ho7WA/0-studio.png`.

No source textbook chapter was supplied. Accordingly, no subject chapter is represented as read, translated, solved, or verified; the blank Studio remains blocked by its completeness gate until an author provides and checks the source and all required language fields. A real-device PDF viewer, native microphone, and offline mobile acceptance were not part of this browser check.

At the time this paragraph was written, the work was not yet committed or pushed to either repository and the updated artifacts had not yet received their Drive receipts. Do not treat this report as confirmation of a GitHub push, saved Webdev checkpoint, managed deployment, Pages update, or Drive upload; those outcomes are to be filled only after their receipts are confirmed.
