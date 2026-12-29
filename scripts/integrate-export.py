from pathlib import Path
p=Path(__file__).resolve().parents[1]/'client/src/exportPackage.ts'
s=p.read_text()
a=s.index('function readme(input: PackageInput): string {')
b=s.index('const SNAPSHOT_STUB',a)
s=s[:a]+'''function readme(input: PackageInput): string {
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

''' +s[b:]
p.write_text(s)
