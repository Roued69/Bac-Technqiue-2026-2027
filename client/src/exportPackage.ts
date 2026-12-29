// Prize2Pride Academy — founder code-package exporter.
//
// Builds ONE ZIP in the browser containing the whole project: frontend,
// backend actions, exercises/courses/tests data, Prizer & Prizie prompts
// (inside server/src/actions.ts, indexed by PROMPTS-INDEX.md), teacher
// photos, and a README for developing further (e.g. with ChatGPT) and for
// hosting standalone outside Muse.
//
// Source files come from server/src/projectSnapshot.ts, a generated
// snapshot served ONLY to the authenticated owner by the
// getProjectPackage action (see scripts/make-snapshot.mjs) — the source
// is never bundled into the public client. The package NEVER contains
// secrets, credentials, API keys, the database, or private student data.

export interface PackageFile {
  path: string;
  data: Uint8Array;
}

export interface PackageInput {
  /** Snapshot of repository text files (path -> content). */
  sourceFiles: { path: string; content: string }[];
  snapshotDate: string;
  /** Live content data exported as JSON. */
  contentJson: { path: string; value: unknown }[];
  /** Binary assets to fetch and include (teacher photos, outfit photos). */
  assetUrls: { path: string; url: string }[];
  exerciseCount: number;
  courseCount: number;
}

const enc = new TextEncoder();

// ── CRC32 ─────────────────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = (CRC_TABLE[(crc ^ (data[i] as number)) & 0xff] as number) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function deflateRaw(data: Uint8Array): Promise<Uint8Array | null> {
  try {
    if (typeof CompressionStream === "undefined") return null;
    const stream = new Blob([data as BlobPart]).stream()
      .pipeThrough(new CompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch {
    return null;
  }
}

function dosDateTime(d: Date): { time: number; date: number } {
  const year = Math.max(1980, d.getFullYear());
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

/** Minimal ZIP writer (deflate when available, store otherwise). */
export async function buildZip(files: PackageFile[]): Promise<Blob> {
  const { time, date } = dosDateTime(new Date());
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = enc.encode(file.path);
    const crc = crc32(file.data);
    let method = 0;
    let stored = file.data;
    if (file.data.length > 64) {
      const deflated = await deflateRaw(file.data);
      if (deflated && deflated.length < file.data.length) {
        method = 8;
        stored = deflated;
      }
    }

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true); // version needed
    local.setUint16(6, 0x0800, true); // UTF-8 filenames
    local.setUint16(8, method, true);
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, stored.length, true);
    local.setUint32(22, file.data.length, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true);
    chunks.push(new Uint8Array(local.buffer), name, stored);

    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true); // version made by
    cen.setUint16(6, 20, true); // version needed
    cen.setUint16(8, 0x0800, true);
    cen.setUint16(10, method, true);
    cen.setUint16(12, time, true);
    cen.setUint16(14, date, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, stored.length, true);
    cen.setUint32(24, file.data.length, true);
    cen.setUint16(28, name.length, true);
    // extra/comment/disk/attrs all zero
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);

    offset += 30 + name.length + stored.length;
  }

  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);

  return new Blob(
    [...chunks, ...central, new Uint8Array(end.buffer)] as BlobPart[],
    { type: "application/zip" },
  );
}

// ── README / prompts index ────────────────────────────────────────────
function readme(input: PackageInput): string {
  return `# Prize2Pride Academy Of All Sciences Arts and Humanities

Interactive practice SaaS for the Tunisian Baccalauréat **Sciences Techniques**
(4ème année secondaire): repeated exercises with answer keys, written courses,
timed tests with /20 marks and full corrections, gamified daily missions,
spaced repetition of mistakes, a moyenne/FG simulator, and **Prizer & Prizie**,
the Astra 7.5 AI teachers (voice + text chat in Arabic/French/English,
photorealistic full-body avatars, fashion wardrobe).

Founder: Roued Fadhel.
Code package exported: ${new Date().toISOString().slice(0, 10)}
(source snapshot: ${input.snapshotDate}).
Content at export: ${input.exerciseCount} exercises with answer keys and
Tunisian-dialect explanations (including original teacher-prediction
exercises), ${input.courseCount} written chapter courses, knowledge fiches
for every chapter (definitions, formulas, methods, bac question types,
teacher traps), the Teacher Mind / Exam Radar (honest probability
estimates from public past-paper patterns, never guarantees), a growing
public source index (links only), timed tests (10/20/40, per-subject,
Boss mock exam, predicted mock exam).

> This package contains **no secrets, no API keys, no credentials, no
> database and no private student data** (no attempts, no chat history, no
> name/settings). Past official exam papers are **linked, not copied**
> (see PAST_PAPERS / OLD_PAPERS in \`client/src/data.ts\`).

## What's inside

\`\`\`
README.md                  this file
PROMPTS-INDEX.md           where every Prizer/Prizie & AI prompt lives
DATA-PLAN.md               curriculum sources, coefficients, design decisions
AGENTS.md                  build notes for the Muse artifact environment
space.json                 Muse artifact metadata (name, slug, runtime)
package.json               dependencies & scripts (React 19, TanStack Query,
                           Drizzle ORM, Zod, Tailwind CSS v4, Bun)
client/
  index.html               entry page
  build.mjs                client bundling (Muse SDK buildClient)
  src/
    App.tsx                whole student UI: home/missions, subjects,
                           chapter courses, practice sessions, timed tests
                           + correction keys, Boss exam, moyenne simulator,
                           progress/badges/settings, past-paper links,
                           founder code-package download card
    teachers.tsx           Prizer & Prizie widget: full-body photo panel,
                           X closes to a persistent little box, voice
                           (speech synthesis + recognition), trilingual UI,
                           lesson cards, daily plan, in-chat quiz
    data.ts                subjects, chapters, coefficients, fiches,
                           curated questions, past-paper links
    bank.ts                parametric exercise variants (answers computed
                           by code, so keys are verified)
    courses.ts             written course for every chapter
                           (everyday example -> official rule -> bac trap)
    knowledge.ts           knowledge base: one fiche per chapter
                           (definitions, formulas, methods, question
                           types, traps) + retrieval for the teachers
    radar.ts               Teacher Mind / Exam Radar: per-chapter
                           probability estimates, teacher mindset per
                           subject, predicted missions, source index
    api.ts                 typed RPC client for the server actions
    exportPackage.ts       this ZIP exporter + README generator
    standalone.ts          ONE-file standalone academy exporter (no
                           account, offline, local-storage progress,
                           Prizer & Prizie from embedded data + mic)
    generators.ts          parametric exercise generators (hundreds of
                           variants per subject, answers computed)
    DownloadPackage.tsx    founder download card UI
    theme.css              design tokens, light/dark mode
    main.tsx               React root (keep the hatch-space-root wrapper
                           while inside Muse)
    assets/                prizer.webp / prizie.webp (full body) and
                           prizer-face.webp / prizie-face.webp
server/src/
  projectSnapshot.ts       generated source snapshot for the founder
                           code-package download (owner-only action;
                           regenerate: node scripts/make-snapshot.mjs)
  actions.ts               ALL backend actions + ALL AI prompts
                           (astraChat, generateExercise, explainSimply,
                           dressTeacher, progress/settings CRUD)
  schema.ts                Drizzle schema: attempts, chapter_progress,
                           astra_messages, settings, teacher_outfits
drizzle/                   SQL migrations for the tables above
content/                   content data as plain JSON (easy to reuse):
  exercises.json           every exercise: question, 4 choices, answer
                           index, everyday example, explanation
  courses.json             every written chapter course
  knowledge-fiches.json    every chapter knowledge fiche
  exam-radar.json          chapter radar, teacher mindset, source index
  subjects.json            subjects, chapters, coefficients, fiches
  papers-and-coefficients.json   past-paper links + coefficient table
assets/outfits/            generated wardrobe photos, if any existed at
                           export time (best effort)
scripts/make-snapshot.mjs  regenerates server/src/projectSnapshot.ts
\`\`\`

## Architecture

- **Client**: React + TanStack Query. All exercise/course content ships in
  the client bundle (\`data.ts\`, \`bank.ts\`, \`courses.ts\`), so practice,
  courses and tests work even with no AI backend.
- **Server**: typed actions in \`server/src/actions.ts\`. The client calls
  them through \`api.ts\` (POST \`./actions\` with \`{action, args}\`).
- **Database**: SQLite via Drizzle (\`schema.ts\` + \`drizzle/*.sql\`):
  attempts (spaced repetition), chapter progress, Astra chat history,
  settings (name, daily goal), generated outfit photos (blob keys).
- **AI (Muse-specific)**: \`ctx.inference.complete(prompt, {schema})\`
  powers Prizer/Prizie chat, fresh exercise generation and simple
  explanations. \`ctx.tool.generate_media(prompt)\` generates wardrobe
  outfit photos, stored as blobs.
- **Voice**: browser-native \`speechSynthesis\` + \`SpeechRecognition\`
  (no server needed; exact voices depend on the student's device).
- **Knowledge + Radar**: \`knowledge.ts\` fiches are retrieved client-side
  per question and injected into the astraChat prompt; \`radar.ts\`
  estimates chapter probability from public patterns (labelled very
  likely / likely / possible, never guarantees) and powers predicted
  missions/mock exams from original pred-* exercises in generators.ts.
- **Pedagogy rules baked into prompts/UI**: everyday-life Tunisian example
  first, official exam terminology second; Tunisian dialect explanations;
  encouraging, never shaming; honest about old exams (linked years vs
  original era-style exercises, never invented papers).

## Developing further with ChatGPT

1. Unzip this package. Keep the folder structure.
2. Give ChatGPT this README first, then the specific file(s) to change
   (e.g. \`client/src/App.tsx\` for UI, \`server/src/actions.ts\` for
   Prizer/Prizie behavior, \`client/src/bank.ts\`/\`courses.ts\` for content).
   For content work, \`content/*.json\` is the easiest format to edit and
   hand back.
3. Useful starter prompts:
   - "Read README.md and PROMPTS-INDEX.md. You are continuing Prize2Pride
     Academy. Keep the pedagogy rules: everyday Tunisian example first,
     official terminology second, encouraging tone, no invented exam
     papers. Now implement: <feature>."
   - "Add 20 new parametric exercise templates to bank.ts for
     <subject/chapter>, with answers computed in code and Tunisian-dialect
     explanations, following the existing template shape exactly."
   - "Convert this Muse artifact to a standalone Next.js app deployable
     on Vercel, replacing ctx.inference with the OpenAI API called only
     from server routes, ctx.db with Postgres, and generate_media with an
     image-generation API. The student must open one link and start
     learning with NO sign-up and NO account."
4. Verify every generated exercise answer by hand/code before shipping;
   keep one unambiguous correct choice per question.
5. Never paste real API keys, passwords or student data into a chat.
   Keys belong in server environment variables only (see below).

## Two levels of access for the student (roadmap)

**Level 1 — standalone file (send this first).** The founder card
"Download standalone academy (no account)" builds ONE self-contained
HTML file with everything embedded (exercises, lessons, tests, Boss,
simulator, Prizer & Prizie photos + pre-made wardrobe). Send it as a
WhatsApp/Messenger document: she taps it and opens straight into
learning — absolutely no account prompt, sign-up, sign-in or waitlist —
and it works offline, saving progress in her phone browser. Prizer &
Prizie are linked to all the embedded baccalaureate data, teach with
fun/jokes/encouragement, and talk in real time through the microphone
(browser speech recognition + synthesis, Arabic/French/English, text
fallback). No live AI brain in the file: they teach from the embedded
content, honestly.

**Level 2 — hosted SaaS with live AI (keep developing after).** A true
live AI brain linked to an account needs a small hosted backend with
the founder's own AI API key; the student still needs no account. That
is the hosting path below. Roadmap agreed with the founder: send her
the standalone file first, then keep developing and augmenting the
SaaS (more exercises/lessons per subject, more teacher interactions,
missions and rewards) in later builds.

## Hosting standalone (outside Muse) — so the student in Tunisia
## opens one link, no Muse account, no sign-up

Muse is not available in every country, so for direct student access the
app must run on ordinary hosting (Vercel, Netlify, Cloudflare, a VPS…).
The client code and all content carry over almost unchanged. Replace the
Muse-specific parts:

| Muse part (this package) | Standalone replacement |
|---|---|
| \`ctx.inference.complete\` (Prizer/Prizie chat, exercise generation, explanations) | OpenAI API (or another LLM API) called from **your server only** (Next.js API route / Netlify or Vercel function). Keep the exact prompts from \`actions.ts\` as the system/user prompts; keep the Zod schemas and ask the model for structured JSON matching them. |
| \`ctx.tool.generate_media\` (wardrobe outfit photos) | An image-generation API (e.g. OpenAI images) from the server; store results in object storage (S3/R2/Supabase Storage) and save the URL in the DB. Or pre-generate all outfits once and ship them as static files — cheapest and fastest. |
| \`ctx.db\` + Drizzle/SQLite + \`drizzle/*.sql\` | Postgres (Supabase/Neon) or hosted SQLite (Turso) with the same Drizzle schema; run the same migrations. For a single student with no login, progress can also live in \`localStorage\` only. |
| \`ctx.blobs\` (outfit photos) | Object storage bucket + public/CDN URLs. |
| \`defineAction\` + \`api.ts\` RPC (\`./actions\`) | One API route per action (\`/api/astra-chat\`, \`/api/record-attempt\`, …) or a small tRPC/Hono server. Keep request/response shapes identical and the client barely changes. |
| \`ctx.invalidateQueries()\` | TanStack Query \`queryClient.invalidateQueries()\` on the client after mutations. |
| \`@hatch/space-sdk\` imports, \`space.json\`, \`client/build.mjs\`, hatch-space-root wrapper in \`main.tsx\` | Remove; use Vite or Next.js build. Keep Tailwind + theme.css tokens. |
| \`server/src/projectSnapshot.ts\` + download card | Optional outside Muse; keep if you still want one-click code export, and keep it behind an owner/admin check on your server — never bundle the source snapshot into the public client. Regenerate with \`node scripts/make-snapshot.mjs\` after edits. |

### Standalone checklist

1. Create the hosting project (e.g. Vercel/Netlify) and a database
   (Supabase/Neon/Turso). Run \`drizzle/*.sql\` migrations.
2. Put \`OPENAI_API_KEY\` (and DB URL) in the host's **server** environment
   variables. Never ship keys in client code or in this ZIP.
3. Port \`actions.ts\` action-by-action to API routes; swap the three
   Muse calls above; keep prompts, schemas and pedagogy rules verbatim.
4. Add rate limiting + a daily budget cap on the AI routes (the link is
   public and login-free by design); cache generated exercises/outfits.
5. Deploy, open the link on a phone in Tunisia conditions (slow network):
   exercises/courses/tests must load fast and work even if AI is down.
6. Tell the student: open link -> "Add to Home Screen" -> start learning.
   No account, no sign-up, nothing to insert.
7. Optional later: PWA offline mode for the exercise bank, a simple
   parent/founder dashboard, more subjects/years, printable fiches.

### Costs to expect standalone

Hosting can start free (Vercel/Netlify + Supabase/Neon free tiers).
The real cost is AI usage: each Prizer/Prizie reply and each generated
exercise is one LLM call; outfit photos are one image call each (cache
them forever). Set provider budget alerts before sharing the link.

## Running inside Muse (original environment)

This is a Muse TypeScript web artifact (slug
\`bac-sciences-techniques-practice\`). Inside Muse it builds/audits/ships
through the web-artifact tools; \`package.json\` scripts
(\`build:server\`, \`build:client\`, \`typecheck\`) describe the bundle.
After editing sources inside Muse, regenerate the snapshot so the
download card exports the new code:

\`\`\`
node scripts/make-snapshot.mjs
\`\`\`

## Content notes

- Exercises are original, modelled on the official 4ème Sciences
  Techniques programme and the style of past bac subjects; official
  papers themselves are only linked (data.ts: PAST_PAPERS, OLD_PAPERS).
- Coefficients (total 16): Technologie 3 + TP 1, Maths 3, Sciences
  physiques 3, Arabe 1, Philosophie 1, Français 1, Anglais 1,
  Informatique 1, Sport 1. FG = 4*MG + 1.5*TE + 1.5*M + SP + F + Ang.
- Sources and verification notes: see DATA-PLAN.md.

Beshwaya beshwaya — prize to pride. 🏆
`;
}

function promptsIndex(): string {
  return `# Prizer & Prizie (Astra 7.5) — prompts index

All AI prompts live in \`server/src/actions.ts\` (exported verbatim in this
package). This index says where each one is and what it controls, so you
(or ChatGPT) can tune the teachers without hunting through the file.

## astraChat — the teachers themselves
The big prompt in the \`astraChat\` action. It defines:
- Who they are: Prizer (25, charismatic male teacher) and Prizie (very
  feminine, luminous female teacher), Prize2Pride's own Astra 7.5 tutors —
  never ChatGPT/OpenAI; visionary 2030 outlook, anchored in the Tunisian
  bac Sciences Techniques programme.
- Relationship: strictly professional teacher-student, warm and
  encouraging, never seductive, never shaming, no pressure/threats.
- Languages: native-level Arabic (Tunisian dialect), French, English;
  replies in the student's chosen language, official exam terminology
  kept correct in each language.
- Method: everyday-life Tunisian example BEFORE the formal rule; short
  spoken-style replies (they are read aloud); no markdown/emojis in the
  spoken reply; duo mode = Prizer explains, Prizie adds a short
  complement; solo modes for each teacher.
- Memory/context: student name, totals, today's count vs goal, streak,
  pending mistakes, weakest chapters, and any pending quiz to correct
  gently.
- Scholar-coach layer: retrieved knowledge fiches + Exam Radar lines are
  injected per message (context.knowledge / context.radar); Socratic
  scaffolding, check-understanding questions, fun challenges/games,
  streak protection, exam-day strategy. Radar = honest estimates from
  public patterns, never guarantees or future questions.
- Scope & honesty: all 10 subjects/chapters, the exercise bank, courses,
  tests, coefficients, and old exams/courses 2000-2026; if a specific old
  paper is not linked in the academy, say so and teach an original
  exercise in that era's style — never invent a source.
- Structured output (Zod schema next to the prompt): spoken reply,
  Prizie's second reply, focus, 3-step daily plan, formatted lesson card
  (example/rule/steps/trap), optional 4-choice quiz with answer key.

## generateExercise — unlimited fresh practice
Prompt + \`generatedSchema\`: one original QCM modelled on past bac style
with new values; difficulty sahl/moyen/bac; question in official exam
language (French, Arabic for Arabe subject, English for Anglais);
everyday example + explanation in Tunisian dialect; plausible distractors
from frequent student errors; calculations checked step by step.

## explainSimply — "fasserli akther"
Prompt for a chapter explanation: daily-life scene, the idea in short
dialect sentences, official rule/formula, most frequent exam trap, and a
mini oral check question with its answer.

## dressTeacher — fashion wardrobe
Image prompts per outfit (tunisian, graduation, scientist, sporty,
royal, future2030, superhero, prize2pride) for Prizer and Prizie:
ultra-photorealistic, full-body head-to-toe, real human skin/hair, NOT
cartoon/illustration/CGI, luxurious academy setting, no text/watermark.
Generated once per outfit, then cached (teacher_outfits table + blobs).
Standalone: replace with an image-generation API or pre-generated files.

## Client-side teacher text (no AI)
\`client/src/teachers.tsx\` holds the trilingual UI strings, quick-action
chips and their prompts (teach a hard lesson / train my weakest chapter /
teach from an old exam / my plan today), greeting lines, and the
male/female voice-picking logic for browser speech synthesis.
`;
}

const SNAPSHOT_STUB = `// Generated snapshot placeholder.
//
// The real projectSnapshot.ts is generated from the repository sources by
// scripts/make-snapshot.mjs and is intentionally not duplicated inside the
// exported ZIP. Run:
//
//   node scripts/make-snapshot.mjs
//
// to regenerate it; then the founder download card exports the full code.
export const SNAPSHOT_DATE = "stub (run scripts/make-snapshot.mjs)";
export const PROJECT_FILES: { path: string; content: string }[] = [];
`;

export interface PackageResult {
  blob: Blob;
  fileCount: number;
  skippedAssets: string[];
}

/** Assemble the full founder code package as a ZIP blob. */
export async function buildProjectPackage(input: PackageInput): Promise<PackageResult> {
  const files: PackageFile[] = [];
  const seen = new Set<string>();
  const add = (path: string, data: Uint8Array) => {
    if (seen.has(path)) return;
    seen.add(path);
    files.push({ path, data });
  };
  const addText = (path: string, text: string) => add(path, enc.encode(text));

  addText("prize2pride-academy/README.md", readme(input));
  addText("prize2pride-academy/PROMPTS-INDEX.md", promptsIndex());

  for (const f of input.sourceFiles) {
    addText(`prize2pride-academy/${f.path}`, f.content);
  }
  // The snapshot itself is not duplicated; ship a buildable stub instead.
  addText("prize2pride-academy/server/src/projectSnapshot.ts", SNAPSHOT_STUB);

  for (const c of input.contentJson) {
    addText(`prize2pride-academy/${c.path}`, JSON.stringify(c.value, null, 2));
  }

  const skippedAssets: string[] = [];
  for (const asset of input.assetUrls) {
    try {
      const res = await fetch(asset.url);
      if (!res.ok) throw new Error(String(res.status));
      add(`prize2pride-academy/${asset.path}`, new Uint8Array(await res.arrayBuffer()));
    } catch {
      skippedAssets.push(asset.path);
    }
  }

  const blob = await buildZip(files);
  return { blob, fileCount: files.length, skippedAssets };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
