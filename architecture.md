# Prize2Pride architecture

## Existing product preserved

React 19 and TanStack Query remain. Keep client/src/App.tsx, teachers.tsx, data.ts, bank.ts, generators.ts, knowledge.ts, courses.ts, radar.ts and standalone.ts. Preserve the cream/navy/gold warm academic interface, mobile bottom navigation, large tap targets and Arabic/French/English teacher controls. Improve readability and overflow rather than redesigning it from zero.

## Portable runtime

Vite serves and builds the existing client. A Node/Express server serves REST endpoints and production static output on PORT (default 3000); Vite proxies /api to the development server on 3001. No Hatch SDK, runtime macros or platform account required. Browser-local state is authoritative and safely persisted, with optional founder-configured pseudonymous sync. The hosted AI brain uses only an explicitly configured founder key, base URL and model; without these it returns an embedded structured tutor response. Founder access uses a server-configured token, not student login. SQLite is suitable only on a persistent founder deployment; the managed container filesystem is ephemeral and must not be described as durable sync.

## One shared knowledge base

An exported validated bank merges existing questions and new original computed variants, filters meaningful duplicates without deleting source history, and attaches estimated time, source style, correction steps and teacher trap. Both React and standalone export use this same bank. Three course depths compose the original course with chapter-specific knowledge and worked examples; do not count exercise references as distinct authored courses.

## Ownership and delivery

Import source code into the managed project while retaining original Git history separately. The Manus-managed origin is the preview/checkpoint store; the requested upstream repository remains the user-owned source of truth for collaboration. Push clear commits upstream through the enabled GitHub connector if permitted, without force pushes. All deliverable knowledge and code live in the tracked project, not external knowledge forks. Generated portrait assets must be saved as binary files before claiming offline availability.
