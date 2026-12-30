# Changelog

## 2026-12-30 — Chapter Studio authoring workflow

Added an independent hash-addressable Chapter Studio to the academy without replacing the student views, progress, shared course data or compact phone navigation. Authors can preview selected PDFs/images in the browser, zoom local images, manually inventory and mark every source page, log uncertainty, map activities to reviewed solutions and write a structured French/English/Arabic chapter package. Draft text and editorial inventory stay in this device’s local browser storage; original PDF/image bytes exist only in the current page session and are not sent to Studio APIs or added to exports.

Added a readiness gate for source coverage, readability, trilingual sections, exercise steps and review notes, four-option immediate-feedback quizzes with an explanation for each choice, glossary items and a distinct original Bac-style problem. Complete packages export to a standalone multilingual/offline HTML page plus a relative local index. Arabic is RTL and equations are LTR; learner “understood/review again” progress is isolated local state. Uncertainty remains a blocker; verification method notes do not guarantee answer correctness, and solutions are identified as non-official study guidance.

Also made the tutor panel resizeable in compact, three-quarter and full-screen modes, remembered locally per device. Its scrollable dialogue can shrink while its other controls stay reachable; the input is now a multiline resizable prompt box (Enter sends, Shift+Enter adds a line).

The submitted prompt did not include any textbook chapter pages or lesson source, so no chapter content is represented as converted, researched or completed in this release. PDF page count/reading remains manual using the browser-native viewer; this release adds no OCR or automatic equation/diagram extraction. Release acceptance runs after this change are recorded below when package/build verification and deployment complete.

## 2026-12-29 — Student release

Pushed the portability/data/documentation history and regression release `29185e0` to the founder’s shared GitHub main and the managed project checkpoint. Fixed named lesson retrieval (`Explique-moi le logarithme` now selects `Fonction logarithme ln`) and portable relative PWA paths. The complete automated suite passes 92/92, typechecks and builds pass, and data validation returns no errors.

Published the no-account static academy on `gh-pages` at https://roued69.github.io/Bac-Technqiue-2026-2027/. The Pages receipt confirms a public successful build, and unauthenticated HTTPS checks verify the entry, assets and matching offline-file hash. The actual offline HTML also opens through `file://` and starts a daily question. Static hosting uses embedded tutoring and local progress; founder APIs and paid AI belong to the separate backend deployment.

Uploaded the offline HTML, inspected clean source ZIP, static build ZIP, audit, coverage, tests, documentation and knowledge exports to the private Prize2Pride Drive folder. Individual receipts and hashes are in `reports/delivery-manifest.json`; publication/access status and remaining work are in `FINAL-REPORT.md`.

## 2026-12-29 — Manus portability and validated expansion

Imported the existing academy at revision `2866e5a15a807d3cc11c33eac8ff1b7435fbbf96` and recorded the baseline before fixes: 2,950 raw questions, 74 chapters/courses and 611 meaningful duplicate stems under the baseline normalization. The original npm install was blocked by an unavailable local Hatch SDK; four teacher binaries and the source snapshot were missing.

Preserved the original GitHub ancestry and Muse’s hand-in-hand collaboration/skills additions, including the standing Google Drive backup instruction. Replaced the runtime with pinned npm, Vite and Express instead of rebuilding the UI from zero. Kept historical Muse data and metadata as collaboration history.

Added 6,048 independently audited quantitative questions from 38 relation templates and 24 individually authored language/philosophy questions. The exposed bank retains 8,216 unique records from 9,022 raw candidates. Its expanded normalization removes 790 duplicates and quarantines 16 invalid legacy distractor records. Legacy source files remain intact. All exposed questions gain time/trap/source-style/derja/correction metadata. Six quantitative subjects exceed 1,000; languages/philosophy do not.

Corrected course counts to 74 authored courses. Added 222 composed study paths, never counted as independently written courses. Added per-chapter test results and bounded /20/moyenne/FG calculations based on the checked 2026 orientation formula. Removed unsupported Radar percentage claims and marked rotation unmeasured.

Committed two real full-body fictional adult teacher WebPs and two face crops. Preserved trilingual pop-out tutoring, teacher choice and browser mic/text controls. Replaced mandatory remote AI with embedded Socratic retrieval plus optional server-only hosted chat. No automatic paid wardrobe generation runs.

Made student progress authoritative in local browser storage, with visible quota/corruption warnings and private validated JSON backup/restore. Added token-protected founder reports/source package, local backup inspection dashboard, validation, body bounds and rate limits. No student server database or durable synchronization is claimed.

Added a self-contained offline HTML build, PWA caching, portable Docker/static deployment declarations, source/knowledge exports and repeatable unit/data/smoke checks. Updated run/deployment/privacy documentation and the next augmentation roadmap. Actual push, backup and publication receipts are recorded in FINAL-REPORT.md and reports/delivery-manifest.json after they complete.
