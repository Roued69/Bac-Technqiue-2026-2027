import { z } from "zod";
import {
  attemptInputSchema, chatRequestSchema, chapterSchema, messageSchema, settingsSchema,
  stateSchema, toggleChapterSchema,
} from "../../shared/contracts";
import type {
  AstraMessage, AttemptInput, ChatResponse, MutationResult, SettingsInput, StudentState, ToggleChapterInput,
} from "../../shared/contracts";

export const LOCAL_STORE_KEY = "prize2pride-local-v1";
export const LOCAL_NOTICE_EVENT = "prize2pride:storage-notice";
export const MAX_ATTEMPTS = 10000;
export const MAX_MESSAGES = 200;
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }
const documentSchema = z.object({
  version: z.literal(1), state: stateSchema, messages: z.array(messageSchema).max(MAX_MESSAGES),
  nextMessageId: z.number().int().positive(),
});
type LocalDocument = z.infer<typeof documentSchema>;
export class LocalStorageError extends Error {
  constructor(message: string) { super(message); this.name = "LocalStorageError"; }
}
function emptyDocument(): LocalDocument {
  return { version: 1, state: { attempts: [], chaptersDone: [], dailyGoal: 20, studentName: "" }, messages: [], nextMessageId: 1 };
}
function defaultStorage(): StorageLike | null {
  try { return typeof window !== "undefined" ? window.localStorage : null; }
  catch { return null; }
}
function browserNotice(message: string): void {
  console.warn(`[Prize2Pride] ${message}`);
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent(LOCAL_NOTICE_EVENT, { detail: { message } }));
  }
}

/** Browser-local progress is authoritative. No server/global student state.
 * A failed write retains the complete new state in memory, emits a visible-UI
 * event, and throws; it never reports persistence success. Export before closing.
 * Attempts are never evicted to enforce the cap: export/reset is required at 10k.
 */
export function createLocalStore(options: {
  storage?: StorageLike | null; notify?: (message: string) => void; now?: () => Date;
} = {}) {
  const notify = options.notify ?? browserNotice;
  const now = options.now ?? (() => new Date());
  let memory: LocalDocument | null = null;
  let dirty = false;
  let lastWarning = "";
  let volatileWarned = false;
  const storage = () => options.storage === undefined ? defaultStorage() : options.storage;
  function warn(message: string): void { lastWarning = message; notify(message); }
  function read(): LocalDocument {
    if (dirty && memory) return structuredClone(memory);
    const target = storage();
    if (!target) {
      if (!volatileWarned) {
        volatileWarned = true;
        warn("Stockage local indisponible : la progression reste dans cet onglet seulement. Exporte une sauvegarde avant de fermer.");
      }
      return structuredClone(memory ?? emptyDocument());
    }
    let raw: string | null;
    try { raw = target.getItem(LOCAL_STORE_KEY); }
    catch {
      warn("Impossible de lire la progression locale. Elle n’a pas été effacée. Vérifie les permissions du navigateur.");
      throw new LocalStorageError(lastWarning);
    }
    if (!raw) return emptyDocument();
    try {
      const doc = documentSchema.parse(JSON.parse(raw));
      memory = doc;
      return structuredClone(doc);
    } catch {
      warn("Sauvegarde locale illisible ou incompatible : rien n’a été écrasé. Conserve le fichier brut et restaure une sauvegarde valide.");
      throw new LocalStorageError(lastWarning);
    }
  }
  function write(doc: LocalDocument): MutationResult {
    const validated = documentSchema.parse(doc);
    memory = validated;
    const target = storage();
    if (!target) {
      dirty = true;
      warn("Progression gardée en mémoire seulement : exporte-la avant de fermer, le stockage local est bloqué.");
      return { ok: true, warning: lastWarning };
    }
    try { target.setItem(LOCAL_STORE_KEY, JSON.stringify(validated)); dirty = false; return { ok: true }; }
    catch {
      dirty = true;
      warn("Sauvegarde impossible (espace plein ou accès bloqué). Ta nouvelle progression reste dans cet onglet : exporte-la avant de fermer.");
      throw new LocalStorageError(lastWarning);
    }
  }
  return {
    getState(): StudentState { return read().state; },
    recordAttempt(input: AttemptInput): MutationResult {
      const args = attemptInputSchema.parse(input);
      const doc = read();
      if (doc.state.attempts.length >= MAX_ATTEMPTS) {
        warn(`Limite de ${MAX_ATTEMPTS} réponses atteinte : aucune ancienne réponse supprimée. Exporte la progression puis repars avec une nouvelle sauvegarde.`);
        throw new LocalStorageError(lastWarning);
      }
      doc.state.attempts.push({ ...args, createdAt: now().toISOString() });
      return write(doc);
    },
    toggleChapter(input: ToggleChapterInput): MutationResult {
      const args = toggleChapterSchema.parse(input);
      const doc = read();
      doc.state.chaptersDone = doc.state.chaptersDone.filter((c) => c.subject !== args.subject || c.chapter !== args.chapter);
      if (args.done) doc.state.chaptersDone.push(chapterSchema.parse(args));
      return write(doc);
    },
    saveSettings(input: SettingsInput): MutationResult {
      const settings = settingsSchema.parse(input);
      const doc = read(); doc.state = { ...doc.state, ...settings }; return write(doc);
    },
    resetProgress(): MutationResult {
      // Deliberately bypass parsing a corrupt backup only for an explicit reset.
      const previous = (() => { try { return read(); } catch { return null; } })();
      const doc = emptyDocument();
      if (previous) { doc.state.dailyGoal = previous.state.dailyGoal; doc.state.studentName = previous.state.studentName; }
      return write(doc);
    },
    getAstraHistory(limit = 60): { messages: AstraMessage[] } {
      z.number().int().min(1).max(100).parse(limit);
      return { messages: read().messages.slice(-limit) };
    },
    clearAstraHistory(): MutationResult {
      const doc = read(); doc.messages = []; return write(doc);
    },
    appendConversation(input: unknown, result: ChatResponse): MutationResult {
      const args = chatRequestSchema.parse(input);
      const doc = read();
      const add = (role: AstraMessage["role"], content: string) => {
        doc.messages.push(messageSchema.parse({ id: doc.nextMessageId++, role, language: args.language, content, createdAt: now().toISOString() }));
      };
      add("student", args.message);
      if (result.reply) add(args.teacher === "prizie" ? "prizie" : "prizer", result.reply);
      if (args.teacher === "both" && result.secondReply) add("prizie", result.secondReply);
      if (doc.messages.length > MAX_MESSAGES) {
        const removed = doc.messages.length - MAX_MESSAGES;
        doc.messages = doc.messages.slice(-MAX_MESSAGES);
        warn(`Historique limité aux ${MAX_MESSAGES} messages récents : ${removed} ancien(s) message(s) retiré(s). La progression n’est pas concernée.`);
      }
      return write(doc);
    },
    exportBackup(): string { return JSON.stringify(read(), null, 2); },
    importBackup(raw: string): MutationResult {
      if (raw.length > 8_000_000) throw new LocalStorageError("Sauvegarde trop volumineuse (maximum 8 Mo).");
      const doc = documentSchema.parse(JSON.parse(raw));
      // Keep future IDs unique even if a hand-edited backup provides a stale ID.
      doc.nextMessageId = Math.max(doc.nextMessageId, ...doc.messages.map((m) => m.id + 1));
      return write(doc);
    },
    getWarning(): string { return lastWarning; },
  };
}
export const localStore = createLocalStore();
