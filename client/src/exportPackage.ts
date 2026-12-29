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
  return `# Prize2Pride Academy — portable founder code package

Founder: Roued Fadhel. Source snapshot: ${input.snapshotDate}.
This package has ${input.exerciseCount} retained unique exercises and ${input.courseCount} authored chapter courses.

## Run and build

Use Node.js 22 and npm. Run npm ci, npm run dev and npm run dev:server in separate terminals.
Run npm run typecheck, npm test, npm run validate:data and npm run build before delivery.
The built frontend is in dist. The production Express entry is server/dist/index.js; npm start listens on PORT (3000 by default).
Dockerfile builds both. Netlify can serve the static dist directory without a backend.
The single-file artifacts/prize2pride-offline.html is rebuilt by npm run standalone.

## Shared content

client/src/validatedBank.ts is the only exposed bank. It merges the original data/bank/generators and augmentation.ts, removes meaningful duplicates and quarantines invalid records.
All exercises have metadata and corrections; all new quantitative additions are independently recomputed in tests/generators.test.ts.
Legacy answer keys have structural validation, not a complete independent mathematical audit.
The six quantitative subjects exceed 1,000 questions; languages/philosophy remain below that target. Parameter variants are not independent lesson templates.
courseDepths.ts composes three study paths from each of the 74 original written courses and knowledge fiches. It does not invent 222 authored courses.
Radar is an editorial priority tool, not a calibrated probability or a forecast of future exam questions.
Public source references and current checks are in reports/public-source-evidence.md and reports/coverage.md in the repository.

## Privacy and backend

Students need no account. localStore.ts keeps progress and chat in the browser, with validated private JSON backup/restore and visible storage warnings.
No automatic or durable server progress sync is implemented. Do not confuse the founder dashboard's local imported backup with hosted student records.
server/src/index.ts supplies validation, rate limits, public health/status/chat and a separate token-protected founder report/package.
Copy .env.example to your host's server configuration. FOUNDER_TOKEN must be a strong private server token.
AI_API_KEY, AI_BASE_URL and AI_MODEL enable optional founder-funded hosted chat. No key is embedded. The default is a deterministic embedded teacher.
Browser speech recognition/synthesis depends on device support and may use the browser vendor's network service. Typed chat always works.
Wardrobe rewards/themes remain, but only the two base full-body photos and their face thumbnails ship. No automatic paid image generation runs.

## Preserved and replaced

The existing React interface, all ten subjects, courses, knowledge/Radar views, practice/tests, scoring simulator, missions, XP, streaks, badges, checklists, repetition and teacher widget are preserved.
The missing Hatch SDK/build/actions/media/database layer is replaced with Vite, Express REST, browser-local progress, committed portraits and an optional server-only chat provider.
Historical Muse metadata/schema/migrations are retained for collaboration but are not needed for the portable runtime.
The source snapshot is served only after server founder-token verification; it never enters the public JavaScript bundle.
Past papers are outbound links, not copied documents. Complete official coverage 2000–2026 and the 2027 programme are not claimed.

## Continue the collaboration

Read HAND-IN-HAND.md and skills/prize2pride-orchestrator/SKILL.md. Pull the shared GitHub main before editing; preserve both Muse and Manus work.
Commit code/knowledge changes clearly. Upload every clean deliverable to the founder's Prize2Pride Drive folder too.
Never upload secrets, API keys, credentials or private student backup JSON to GitHub or shared Drive.
Keep README, ROADMAP, CHANGELOG, data checks and the offline file current.
`;
}
function promptsIndex(): string {
  return `# Prize2Pride tutor behavior index

shared/tutor.ts holds the embedded Socratic tutor, course retrieval, exercises and supportive trilingual coaching.
server/src/actions.ts holds the optional bounded hosted-provider prompt and fallback. Pending quizzes are graded locally after an attempt, without provider calls.
client/src/teachers.tsx holds the trilingual widget strings, teacher selection, microphone/text controls and browser voice selection.
client/src/standalone.ts holds the self-contained offline teacher implementation.
No prompt promises success, reads a teacher's mind or claims to know future exam questions. Original practice is distinguished from official papers.
Teacher-student interaction is professional. Everyday-life examples precede the rule, method, trap and a check question.
Current provider/account/retention limitations are in README.md. No real credentials are included.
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
