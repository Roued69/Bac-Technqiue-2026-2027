# Prize2Pride architecture

## Existing product preserved

React 19 and TanStack Query remain. Keep client/src/App.tsx, teachers.tsx, data.ts, bank.ts, generators.ts, knowledge.ts, courses.ts, radar.ts and standalone.ts. Preserve the cream/navy/gold warm academic interface, mobile bottom navigation, large tap targets and Arabic/French/English teacher controls. Improve readability and overflow rather than redesigning it from zero.

## Portable runtime

Vite serves and builds the existing client. A Node/Express server serves REST endpoints and production static output on PORT (default 3000); Vite proxies /api to the development server on 3001. No Hatch SDK, runtime macros or platform account required. Browser-local state is authoritative and safely persisted, with optional founder-configured pseudonymous sync. The hosted AI brain uses only an explicitly configured founder key, base URL and model; without these it returns an embedded structured tutor response. Founder access uses a server-configured token, not student login. SQLite is suitable only on a persistent founder deployment; the managed container filesystem is ephemeral and must not be described as durable sync.

## One shared knowledge base

An exported validated bank merges existing questions and new original computed variants, filters meaningful duplicates without deleting source history, and attaches estimated time, source style, correction steps and teacher trap. Both React and standalone export use this same bank. Three course depths compose the original course with chapter-specific knowledge and worked examples; do not count exercise references as distinct authored courses.

## Ownership and delivery

Import source code into the managed project while retaining original Git history separately. The Manus-managed origin is the preview/checkpoint store; the requested upstream repository remains the user-owned source of truth for collaboration. Push clear commits upstream through the enabled GitHub connector if permitted, without force pushes. All deliverable knowledge and code live in the tracked project, not external knowledge forks. Generated portrait assets must be saved as binary files before claiming offline availability.

## Offline chapter authoring

Add the Chapter Studio as a client-side workflow inside the existing React academy. Source PDF/image inputs stay in browser memory and are neither uploaded to Express nor placed in local progress storage. A page-indexed source inventory, human readability decisions, activity/question checklist and source note form an editorial manifest; unreadable or uncertain visual material blocks a complete status. Images have local zoom preview; PDFs use the browser's native blob viewer. Page count and readability are author-entered; this release includes no PDF.js parser, text extraction, OCR, equation parsing or diagram recognition.

Represent chapter content with an explicit schema for prerequisites, explanation depths, methods, examples, a distinct original exam-style problem, quizzes, worked exercises, marking-language answers, traps, recap, glossary and language variants. Keep mathematical text direction LTR inside RTL Arabic. The versioned local draft text and source-reference inventory use browser storage; source-file bytes remain only in the active page session. An explicit export compiles the reviewed chapter model into a self-contained per-chapter HTML, preserving only intentionally authored lesson content; an offline index links the chapter packages. Package interactions use small local state, separate from the existing student attempt store. No database, identity, file upload route or model/API key is needed for this workflow.

## Resizable tutor panel

The existing pop-out tutor remains a single React widget with its existing chat/voice/state behavior. It supports three device-local saved layout presets: compact (default), three-quarter viewport, and full viewport. The dialog’s speech/language/teacher controls, messages, quick prompts, optional clear-history action, and compose/send area remain in the panel; the message stream is the shrinkable scroll region. The composer is multiline and can be vertically resized, Enter submits and Shift+Enter inserts a line. Fullscreen has a persistent close button.
