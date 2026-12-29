import assert from "node:assert/strict";
import { test } from "node:test";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { api, FOUNDER_SESSION_KEY } from "../client/src/api";
import { createLocalStore, LOCAL_STORE_KEY, LocalStorageError, MAX_ATTEMPTS } from "../client/src/localStore";
import type { StorageLike } from "../client/src/localStore";
import { chatRequestSchema, chatResponseSchema } from "../shared/contracts";
import { embeddedChat, embeddedExercise, embeddedExplanation } from "../shared/tutor";
import { createApp } from "../server/src/index";
import { createChatService, MAX_PROMPT_CHARS } from "../server/src/actions";
import { founderJs } from "../server/src/founder";
import { SUBJECTS } from "../client/src/data";
import { PROJECT_FILES, SNAPSHOT_DATE } from "../server/src/projectSnapshot";

class MemoryStorage implements StorageLike {
  values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
}
const attempt = { questionKey: "maths-1", subject: "maths", chapter: "Suites numériques", correct: true };
const chatInput = { language: "fr" as const, teacher: "both" as const, message: "Entraîne-moi sur les suites numériques", context: {} };
function store(storage: StorageLike | null = new MemoryStorage()) { return createLocalStore({ storage, notify: () => {}, now: () => new Date("2026-12-29T12:00:00.000Z") }); }
function pendingInput(message: string) {
  const first = embeddedChat(chatInput); assert.ok(first.quiz);
  const q = first.quiz;
  return { ...chatInput, message, context: { pendingQuiz: {
    question: q.question, correctAnswer: q.choices[q.correctIndex]!, explanation: q.explanation,
  } } };
}
async function withServer(options: Parameters<typeof createApp>[0], fn: (base: string) => Promise<void>) {
  const server = createApp(options).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try { await fn(base); } finally { server.closeAllConnections(); await new Promise<void>((resolve) => server.close(() => resolve())); }
}

test("local state persists across instances, independent of a server/account", () => {
  const memory = new MemoryStorage(); const local = store(memory);
  assert.equal(local.getState().dailyGoal, 20);
  local.recordAttempt(attempt); local.saveSettings({ dailyGoal: 25, studentName: "  Lina  " });
  const next = store(memory); assert.equal(next.getState().attempts.length, 1);
  assert.equal(next.getState().studentName, "Lina"); assert.equal(next.getState().dailyGoal, 25);
  assert.equal(next.getState().attempts[0]?.createdAt, "2026-12-29T12:00:00.000Z");
});
test("chapter toggles do not duplicate and false removes the marker", () => {
  const local = store(); const args = { subject: "maths", chapter: "Suites numériques", done: true };
  local.toggleChapter(args); local.toggleChapter(args); assert.equal(local.getState().chaptersDone.length, 1);
  local.toggleChapter({ ...args, done: false }); assert.equal(local.getState().chaptersDone.length, 0);
});
test("invalid input rejects without changing local state", () => {
  const local = store(); assert.throws(() => local.saveSettings({ dailyGoal: -1, studentName: "Lina" }));
  assert.throws(() => local.recordAttempt({ ...attempt, correct: "yes" as unknown as boolean }));
  assert.deepEqual(local.getState().attempts, []);
});
test("quota failure is explicit and the new progress is still exportable in memory", () => {
  const warnings: string[] = []; const local = createLocalStore({ storage: { getItem: () => null, setItem: () => { throw new Error("QuotaExceeded"); } }, notify: (m) => warnings.push(m) });
  assert.throws(() => local.recordAttempt(attempt), LocalStorageError);
  assert.equal(local.getState().attempts.length, 1); assert.match(warnings[0]!, /exporte/i);
  assert.equal(JSON.parse(local.exportBackup()).state.attempts.length, 1);
});
test("unavailable browser storage has an explicit volatile-state warning", () => {
  const warnings: string[] = []; const local = createLocalStore({ storage: null, notify: (m) => warnings.push(m) });
  const result = local.recordAttempt(attempt); assert.equal(result.ok, true); assert.ok(result.warning);
  assert.equal(local.getState().attempts.length, 1); assert.ok(warnings.length);
});
test("corrupt persisted data is neither silently discarded nor overwritten", () => {
  const memory = new MemoryStorage(); memory.setItem(LOCAL_STORE_KEY, "{bad-private-backup");
  const local = store(memory); assert.throws(() => local.getState(), LocalStorageError);
  assert.throws(() => local.recordAttempt(attempt), LocalStorageError);
  assert.equal(memory.getItem(LOCAL_STORE_KEY), "{bad-private-backup");
  local.resetProgress(); assert.equal(local.getState().attempts.length, 0);
});
test("attempt cap refuses the new attempt, never evicts old progress", () => {
  const local = store(); const backup = JSON.parse(local.exportBackup());
  backup.state.attempts = Array.from({ length: MAX_ATTEMPTS }, (_, i) => ({ ...attempt, questionKey: `q-${i}`, createdAt: "2026-12-29T12:00:00.000Z" }));
  local.importBackup(JSON.stringify(backup)); assert.throws(() => local.recordAttempt(attempt), LocalStorageError);
  assert.equal(local.getState().attempts.length, MAX_ATTEMPTS); assert.equal(local.getState().attempts[0]?.questionKey, "q-0");
});
test("backup import validates before replacing state, export/import round-trips", () => {
  const first = store(); first.recordAttempt(attempt); const second = store(); second.importBackup(first.exportBackup());
  assert.deepEqual(first.getState(), second.getState()); assert.throws(() => second.importBackup('{"state":{}}'));
  assert.equal(second.getState().attempts.length, 1);
});
test("history is local, capped with a notice, and clear/reset preserve settings", () => {
  const warnings: string[] = []; const local = createLocalStore({ storage: new MemoryStorage(), notify: (m) => warnings.push(m) });
  local.recordAttempt(attempt); local.saveSettings({ dailyGoal: 30, studentName: "Lina" });
  const reply = embeddedChat(chatInput);
  for (let i = 0; i < 75; i++) local.appendConversation(chatInput, reply);
  assert.equal(local.getAstraHistory(100).messages.length, 100); assert.ok(warnings.some((w) => /200 messages/.test(w)));
  local.clearAstraHistory(); assert.equal(local.getAstraHistory().messages.length, 0); assert.equal(local.getState().attempts.length, 1);
  local.resetProgress(); assert.equal(local.getState().attempts.length, 0); assert.equal(local.getState().dailyGoal, 30);
});
test("embedded exercises use real four-choice bank items for every subject", () => {
  for (const subject of SUBJECTS) {
    const results = subject.chapters.map((chapter) => embeddedExercise({ subject: subject.id, subjectLabel: subject.label, chapter, difficulty: "moyen", avoid: "" }));
    const result = results.find((r) => r.ok); assert.ok(result?.exercise, subject.id);
    assert.equal(result.exercise.choices.length, 4); assert.equal(new Set(result.exercise.choices).size, 4);
    assert.ok(result.exercise.explanation.length > 0); assert.equal(result.mode, "embedded");
  }
});
test("embedded exercise reports unavailable chapters honestly", () => {
  const result = embeddedExercise({ subject: "maths", subjectLabel: "Mathématiques", chapter: "Inventé", difficulty: "sahl" });
  assert.equal(result.ok, false); assert.equal(result.exercise, null); assert.ok(result.error);
});
test("simple explanations retrieve real course, analogy, rule, trap and mini-check", () => {
  const result = embeddedExplanation({ subjectLabel: "Mathématiques", chapter: "Suites numériques" });
  assert.equal(result.ok, true); assert.ok(result.lesson?.dailyExample); assert.ok(result.lesson?.rule); assert.ok(result.lesson?.miniCheck.includes("?"));
  assert.equal(embeddedExplanation({ subjectLabel: "Unknown", chapter: "Unknown" }).ok, false);
});
test("Socratic first turn asks a question and does not show quiz correction", () => {
  const result = embeddedChat(chatInput); assert.ok(result.quiz); assert.match(result.reply!, /\?/);
  assert.ok(!result.reply!.includes(result.quiz.explanation)); assert.equal(result.mode, "embedded");
  assert.equal(result.lesson, null);
  assert.ok(chatResponseSchema.safeParse(result).success);
});
test("hint/unrelated messages retain pending quiz without revealing answer", () => {
  for (const message of ["Un indice s’il te plaît", "Bonjour", "Je ne sais pas", "Quel est mon plan aujourd’hui ?"]) {
    const input = pendingInput(message); const result = embeddedChat(input);
    assert.equal(result.pendingQuizStatus, "awaiting", message); assert.ok(result.quiz);
    assert.equal(result.lesson, null); assert.ok(!result.reply!.includes(input.context.pendingQuiz.explanation));
  }
});
test("pending exact answer is corrected after an attempt, without a new quiz", () => {
  const input = pendingInput("dummy"); input.message = input.context.pendingQuiz.correctAnswer;
  const result = embeddedChat(input); assert.equal(result.pendingQuizStatus, "corrected"); assert.equal(result.quiz, null);
  assert.match(result.reply!, /c’est juste/); assert.ok(result.reply!.includes(input.context.pendingQuiz.explanation));
});
test("pending letter is graded against bank choice order, wrong attempts are gentle", () => {
  const quiz = embeddedChat(chatInput).quiz!;
  const right = embeddedChat(pendingInput(String.fromCharCode(65 + quiz.correctIndex)));
  assert.match(right.reply!, /c’est juste/);
  const phrase = embeddedChat(pendingInput(`Je choisis ${String.fromCharCode(65 + quiz.correctIndex)}`));
  assert.match(phrase.reply!, /c’est juste/);
  const wrong = embeddedChat(pendingInput(String.fromCharCode(65 + (quiz.correctIndex + 1) % 4)));
  assert.equal(wrong.pendingQuizStatus, "corrected"); assert.match(wrong.reply!, /Merci pour ton essai/);
});
test("old-paper claims remain original practice, with no fabricated official source", () => {
  const result = embeddedChat({ ...chatInput, message: "Explique un ancien examen 2004, suites numériques" });
  assert.match(result.reply!, /Aucun sujet officiel précis/);
});
test("Arabic/English embedded replies retain professional question-first guidance", () => {
  assert.match(embeddedChat({ ...chatInput, language: "en" }).reply!, /before the rule/i);
  assert.match(embeddedChat({ ...chatInput, language: "ar" }).reply!, /قبل القاعدة/);
});
test("hosted service has no implicit key and pending quiz never calls external API", async () => {
  let called = 0;
  const stub: typeof fetch = async () => { called++; throw new Error("must not run"); };
  const localOnly = createChatService({ config: {}, fetchImpl: stub }); assert.equal((await localOnly(chatInput)).mode, "embedded");
  const hosted = createChatService({ config: { apiKey: "test-key-only", baseUrl: "https://example.invalid/v1", model: "test" }, fetchImpl: stub });
  assert.equal((await hosted(pendingInput("Un indice"))).pendingQuizStatus, "awaiting"); assert.equal(called, 0);
});
test("hosted provider request is bounded and secrets/name are absent from prompt", async () => {
  let sent: Record<string, unknown> = {};
  const stub: typeof fetch = async (_url, init) => {
    sent = JSON.parse(String(init?.body));
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ reply: "Dans un taxi, repère la distance. Quelle donnée connais-tu ?", secondReply: null, focus: "Méthode", plan: ["Lire", "Essayer", "Pause"], lesson: null, quiz: null }) } }] }), { status: 200 });
  };
  const chat = createChatService({ config: { apiKey: "test-key-only", baseUrl: "https://example.invalid/v1", model: "test" }, fetchImpl: stub });
  const result = await chat({ language: "fr", message: "Bonjour, comment organiser mon travail ?", context: { studentName: "PRIVATE-NAME" } });
  assert.equal(result.mode, "hosted"); const prompt = JSON.stringify(sent.messages);
  assert.ok(prompt.length < MAX_PROMPT_CHARS + 500); assert.ok(!prompt.includes("PRIVATE-NAME")); assert.ok(!prompt.includes("test-key-only"));
});
test("timeout and malformed hosted JSON gracefully fall back", async () => {
  const config = { apiKey: "test-key-only", baseUrl: "https://example.invalid/v1", model: "test", timeoutMs: 50 };
  const stalled: typeof fetch = () => new Promise(() => {});
  const before = Date.now(); const result = await createChatService({ config, fetchImpl: stalled })(chatInput);
  assert.equal(result.mode, "embedded"); assert.ok(result.warning); assert.ok(Date.now() - before < 1000);
  const invalid: typeof fetch = async () => new Response("not-json");
  assert.equal((await createChatService({ config, fetchImpl: invalid })(chatInput)).mode, "embedded");
});
test("server public routes need no student auth and never offer fake sync", async () => {
  await withServer({ env: {}, ai: {} }, async (base) => {
    assert.equal((await fetch(`${base}/api/health`)).status, 200);
    const status = await (await fetch(`${base}/api/status`)).json(); assert.equal(status.sync.enabled, false); assert.equal(status.sync.durable, false);
    const response = await fetch(`${base}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(chatInput) });
    assert.equal(response.status, 200); assert.ok(chatResponseSchema.parse(await response.json()).reply);
    assert.equal((await fetch(`${base}/api/sync`, { method: "POST" })).status, 404);
  });
});
test("server rejects invalid, oversized and malformed inputs with clean errors", async () => {
  await withServer({ env: {}, ai: {} }, async (base) => {
    const post = (body: string) => fetch(`${base}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    assert.equal((await post(JSON.stringify({ ...chatInput, language: "xx" }))).status, 400);
    assert.equal((await post(JSON.stringify({ ...chatInput, message: "x".repeat(1001) }))).status, 400);
    assert.equal((await post("{invalid")).status, 400);
    assert.equal((await post(JSON.stringify({ payload: "x".repeat(26000) }))).status, 413);
  });
});
test("server rate limit bounds public chat", async () => {
  await withServer({ env: {}, ai: {}, chatLimit: 2 }, async (base) => {
    const send = () => fetch(`${base}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(chatInput) });
    assert.equal((await send()).status, 200); assert.equal((await send()).status, 200); assert.equal((await send()).status, 429);
  });
});
test("founder report and CSV require server token, reject query tokens, exclude secrets", async () => {
  const token = "test-only-founder-secret";
  await withServer({ env: { FOUNDER_TOKEN: token }, ai: {} }, async (base) => {
    assert.equal((await fetch(`${base}/api/founder/report`)).status, 401);
    assert.equal((await fetch(`${base}/api/founder/report?token=${token}`)).status, 401);
    assert.equal((await fetch(`${base}/api/founder/report`, { headers: { Authorization: "Bearer wrong" } })).status, 401);
    const headers = { Authorization: `Bearer ${token}` };
    const response = await fetch(`${base}/api/founder/report`, { headers }); assert.equal(response.status, 200);
    const text = await response.text(); assert.ok(!text.includes(token)); assert.equal(JSON.parse(text).studentMetrics, null);
    const csv = await fetch(`${base}/api/founder/report.csv`, { headers }); assert.equal(csv.status, 200); assert.match(await csv.text(), /durableSync,false/);
    assert.equal((await fetch(`${base}/api/founder/package`)).status, 401);
    const snapshot = await fetch(`${base}/api/founder/package`, { headers });
    const available = PROJECT_FILES.length > 0 && String(SNAPSHOT_DATE) !== "stub";
    assert.equal(snapshot.status, available ? 200 : 503);
    const payload = await snapshot.json(); assert.equal(payload.ok, available);
    if (available) { assert.equal(payload.files.length, PROJECT_FILES.length); assert.equal(payload.snapshotDate, SNAPSHOT_DATE); }
  });
});
test("unconfigured founder access fails closed and helmet remains iframe compatible", async () => {
  await withServer({ env: {}, ai: {} }, async (base) => {
    assert.equal((await fetch(`${base}/api/founder/report`)).status, 503);
    const response = await fetch(`${base}/founder`); assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-frame-options"), null);
    assert.ok(!response.headers.get("content-security-policy")?.includes("frame-ancestors"));
    assert.match(response.headers.get("content-security-policy")!, /object-src 'none'/);
    assert.ok(!(await response.text()).includes("test-only-founder-secret"));
  });
});
test("founder JS is syntactically valid and imports/rendering avoid innerHTML", () => {
  assert.doesNotThrow(() => new Function(founderJs)); assert.ok(!founderJs.includes("innerHTML"));
  assert.ok(founderJs.includes("textContent")); assert.ok(founderJs.includes("csvCell"));
});
test("typed API works offline in isolated browser storage, network failure falls back", async () => {
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
  const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const originalFetch = globalThis.fetch;
  const memory = new MemoryStorage(); const session = new MemoryStorage();
  const browser = { localStorage: memory, sessionStorage: session, location: { protocol: "https:" }, dispatchEvent: () => true };
  Object.defineProperty(globalThis, "window", { value: browser, configurable: true });
  Object.defineProperty(globalThis, "navigator", { value: { onLine: false }, configurable: true });
  let calls = 0; globalThis.fetch = async () => { calls++; throw new Error("offline"); };
  try {
    await api.resetProgress({}); await api.recordAttempt(attempt); assert.equal((await api.getState({})).attempts.length, 1);
    assert.equal((await api.generateExercise({ subject: "maths", subjectLabel: "Mathématiques", chapter: "Suites numériques", difficulty: "sahl" })).ok, true);
    const first = await api.astraChat(chatInput); assert.ok(first.reply); assert.equal(calls, 0);
    assert.ok((await api.getAstraHistory({ limit: 60 })).messages.length >= 2);
    await api.clearAstraHistory({}); assert.equal((await api.getAstraHistory()).messages.length, 0);
    Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
    const fallback = await api.astraChat(chatInput); assert.equal(fallback.mode, "embedded"); assert.ok(fallback.warning); assert.equal(calls, 1);
    assert.equal((await api.checkFounder({})).ok, false); session.setItem(FOUNDER_SESSION_KEY, "test-only");
    assert.equal((await api.checkFounder({})).ok, false); assert.equal(calls, 2);
    assert.equal((await api.getProjectPackage({})).ok, false);
    assert.deepEqual((await api.getOutfits({})).outfits, []);
    const dress = await api.dressTeacher({ teacher: "prizer", outfit: "tunisian" }); assert.equal(dress.ok, false); assert.match(dress.error!, /aucune génération ni facturation/);
  } finally {
    globalThis.fetch = originalFetch;
    if (windowDescriptor) Object.defineProperty(globalThis, "window", windowDescriptor); else Reflect.deleteProperty(globalThis, "window");
    if (navigatorDescriptor) Object.defineProperty(globalThis, "navigator", navigatorDescriptor); else Reflect.deleteProperty(globalThis, "navigator");
  }
});
test("chat contract bounds retrieved inputs and supports teachers' existing context", () => {
  assert.ok(chatRequestSchema.safeParse(chatInput).success);
  assert.equal(chatRequestSchema.safeParse({ ...chatInput, context: { knowledge: ["x".repeat(1501)] } }).success, false);
});
