import { chatRequestSchema, chatResponseSchema, packageResponseSchema } from "../../shared/contracts";
import type {
  AttemptInput, ChatRequest, ChatResponse, ExerciseRequest, FounderResult, MutationResult,
  Outfit, PackageResult, SettingsInput, ToggleChapterInput,
} from "../../shared/contracts";
import { embeddedChat, embeddedExercise, embeddedExplanation } from "../../shared/tutor";
import { localStore } from "./localStore";

export const FOUNDER_SESSION_KEY = "prize2pride-founder-token";
export const STATIC_OUTFITS: readonly Outfit[] = [];
// Default portraits are committed assets. No outfit URL is fabricated: this
// list may contain only real, committed asset URLs, never generated-on-demand.
const NETWORK_TIMEOUT_MS = 8500;
function online(): boolean {
  return typeof window !== "undefined" && typeof navigator !== "undefined"
    && navigator.onLine !== false && /^https?:$/.test(window.location.protocol);
}
function founderToken(): string {
  try { return typeof window !== "undefined" ? window.sessionStorage.getItem(FOUNDER_SESSION_KEY)?.trim() ?? "" : ""; }
  catch { return ""; }
}
async function boundedJson(url: string, init: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      (async () => {
        const response = await fetch(url, { ...init, signal: controller.signal, credentials: "omit", cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<unknown>;
      })(),
      new Promise<never>((_, reject) => { timer = setTimeout(() => {
        controller.abort(); reject(new Error("Network timeout"));
      }, NETWORK_TIMEOUT_MS); }),
    ]);
  } finally { if (timer) clearTimeout(timer); }
}
let lastQuiz: ChatResponse["quiz"] = null;
const asMutation = (result: MutationResult) => result;

/** Local progress/history never synchronize. Only chat tries REST on an online
 * HTTP(S) page, and the student name/full transcript are not transmitted.
 */
export const api = {
  async getState(_args: Record<string, never> = {}) { return localStore.getState(); },
  async recordAttempt(args: AttemptInput) { return asMutation(localStore.recordAttempt(args)); },
  async toggleChapter(args: ToggleChapterInput) { return asMutation(localStore.toggleChapter(args)); },
  async saveSettings(args: SettingsInput) { return asMutation(localStore.saveSettings(args)); },
  async resetProgress(_args: Record<string, never> = {}) { lastQuiz = null; return asMutation(localStore.resetProgress()); },
  async getAstraHistory(args: { limit?: number } = {}) { return localStore.getAstraHistory(args.limit ?? 60); },
  async clearAstraHistory(_args: Record<string, never> = {}) { lastQuiz = null; return asMutation(localStore.clearAstraHistory()); },
  async generateExercise(args: ExerciseRequest) { return embeddedExercise(args); },
  async explainSimply(args: { subjectLabel: string; chapter: string }) { return embeddedExplanation(args); },
  async astraChat(input: ChatRequest): Promise<ChatResponse> {
    const args = chatRequestSchema.parse(input);
    if (args.context.pendingQuiz && lastQuiz?.question === args.context.pendingQuiz.question) {
      args.context.pendingQuiz = { ...args.context.pendingQuiz, subject: lastQuiz.subject, chapter: lastQuiz.chapter,
        choices: lastQuiz.choices, correctIndex: lastQuiz.correctIndex };
    }
    let result = embeddedChat(args);
    if (online()) {
      try {
        const remote = chatResponseSchema.parse(await boundedJson("/api/chat", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...args, context: { ...args.context, studentName: "", knowledge: [], radar: [] } }),
        }));
        if (remote.ok && remote.reply) result = remote;
        else result.warning = "Le service distant est indisponible ; réponse de la bibliothèque intégrée.";
      } catch {
        result.warning = "Connexion indisponible ou réponse invalide ; le tutorat intégré prend le relais.";
      }
    }
    // The pending-answer gate is always deterministic and local.
    if (args.context.pendingQuiz) result = embeddedChat(args);
    if (result.pendingQuizStatus === "awaiting" && !result.quiz && lastQuiz?.question === args.context.pendingQuiz?.question) result.quiz = lastQuiz;
    if (result.quiz) lastQuiz = result.quiz;
    else if (result.pendingQuizStatus === "corrected") lastQuiz = null;
    try {
      const saved = localStore.appendConversation(args, result);
      if (saved.warning) result.warning = saved.warning;
    } catch (error) {
      result.warning = error instanceof Error ? error.message : "L’historique n’a pas pu être sauvegardé.";
    }
    return result;
  },
  async getOutfits(_args: Record<string, never> = {}) { return { outfits: STATIC_OUTFITS.map((o) => ({ ...o })) }; },
  async dressTeacher(args: { teacher: "prizer" | "prizie"; outfit: "tunisian" | "graduation" | "scientist" | "sporty" | "royal" | "future2030" | "superhero" | "prize2pride" }) {
    const outfit = STATIC_OUTFITS.find((o) => o.teacher === args.teacher && o.outfit === args.outfit);
    return outfit ? { ok: true, url: outfit.url, error: null }
      : { ok: false, url: null, error: "Cette tenue n’est pas intégrée. Le portrait actuel reste disponible ; aucune génération ni facturation n’a été lancée." };
  },
  async checkFounder(_args: Record<string, never> = {}): Promise<FounderResult> {
    const token = founderToken();
    if (!token) return { ok: false, error: "Saisis ton jeton fondateur dans le tableau /founder. Aucun compte étudiant n’est nécessaire." };
    if (!online()) return { ok: false, error: "La vérification fondateur nécessite le serveur en ligne. Les activités restent disponibles hors ligne." };
    try {
      await boundedJson("/api/founder/report", { headers: { Authorization: `Bearer ${token}` } });
      return { ok: true, error: null };
    } catch { return { ok: false, error: "Jeton fondateur refusé ou serveur indisponible." }; }
  },
  async getProjectPackage(_args: Record<string, never> = {}): Promise<PackageResult> {
    const token = founderToken();
    if (!token || !online()) return { ok: false, snapshotDate: "", files: [], error: "Saisis le jeton fondateur et connecte le serveur pour télécharger le code. Les activités restent disponibles sans compte." };
    try {
      return packageResponseSchema.parse(await boundedJson("/api/founder/package", { headers: { Authorization: `Bearer ${token}` } }));
    } catch { return { ok: false, snapshotDate: "", files: [], error: "Jeton refusé, snapshot non généré ou serveur indisponible. Utilise le dépôt ou l’archive de livraison." }; }
  },
  async recentAttempts(args: { limit?: number } = {}) {
    const limit = Math.max(1, Math.min(100, Math.floor(args.limit ?? 20)));
    return { attempts: localStore.getState().attempts.slice(-limit).reverse() };
  },
  async exportLocalBackup(_args: Record<string, never> = {}) { return { json: localStore.exportBackup() }; },
  async importLocalBackup(args: { json: string }) { return asMutation(localStore.importBackup(args.json)); },
  async getStorageWarning(_args: Record<string, never> = {}) { return { warning: localStore.getWarning() }; },
};
export type ApiRequest<T, K extends keyof T> = T[K] extends (args: infer A, ...rest: never[]) => unknown ? A : never;
export type ApiResponse<T, K extends keyof T> = T[K] extends (...args: never[]) => infer R ? Awaited<R> : never;
