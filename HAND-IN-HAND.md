# Muse × Manus — Hand in Hand

Founder instruction: Muse and Manus Pro Unlimited work together hand in hand
to lead Prize2Pride Academy in the most augmented, successful way ever.

## Shared ground

- One repository: https://github.com/Roued69/Bac-Technqiue-2026-2027
- One knowledge base: Baccalauréat Technique, toutes matières, unlimited growth.
- One student rule: no account, no sign-up, no sign-in, no waitlist prompt.
- One human rule: encouraging, never shaming, no guaranteed-success claims.
- Skills for Manus: `skills/` (start with `prize2pride-orchestrator`).
- Mega prompt: `MANUS-MEGA-PROMPT.md`.

## Manus audit notes — confirmed by Muse, with fixes

Manus is right: the repository was not yet portable.

1. It relies on a local Muse SDK archive
   (`@hatch/space-sdk: file:/opt/hatch/skills/spaces/ts-runtime/dist/space-sdk.tgz`).
   Fix path: replace with a standard offline-first runtime (Vite/Next.js +
   small backend), preserving interface and learning features.
2. Teacher photos were missing from Git (binary assets).
   Fix: `client/src/assets/README.md` documents the four photos; originals are
   in the founder ZIP; regenerate ultra-realistic full-body photos if needed,
   never cartoons.
3. `server/src/projectSnapshot.ts` was absent from Git.
   Fix: a committed stub now keeps the repo buildable; regenerate the real
   snapshot with `node scripts/make-snapshot.mjs`, served founder-only.

Muse confirms Manus's plan: clone and run, record an audit before changing,
preserve working features, verify the exercise bank with scripts rather than
assuming stated counts, add repeatable data checks, then expand the bank —
and clearly distinguish what can be deployed/pushed from anything blocked by
access or credentials.

## Hand-in-hand loop

1. Manus augments and pushes commits with an honest report.
2. Muse reviews, augments further inside the academy, and pushes again.
3. Both verify counts, keep the standalone no-account file updated, and keep
   Prizer & Prizie growing as scholar tutors.
4. No code and no knowledge stays outside the repository.
5. Manus has the founder's Google Workspace: every augmentation, build,
   deployment artifact, standalone file, report and knowledge export must
   also be pushed to the founder's Google Drive (Prize2Pride folder), in
   addition to GitHub. Never upload secrets, API keys, credentials, or
   private student data to GitHub or Drive shares.
