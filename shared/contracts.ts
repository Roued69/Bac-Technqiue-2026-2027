import { z } from "zod";

export const subjectSchema = z.enum([
  "technologie-meca", "technologie-elec", "maths", "physique", "chimie",
  "informatique", "francais", "anglais", "arabe", "philosophie",
]);
export const attemptInputSchema = z.object({
  questionKey: z.string().trim().min(1).max(120),
  subject: z.string().trim().min(1).max(60), chapter: z.string().trim().min(1).max(120),
  correct: z.boolean(),
});
export const attemptSchema = attemptInputSchema.extend({ createdAt: z.iso.datetime() });
export const chapterSchema = z.object({
  subject: z.string().trim().min(1).max(60), chapter: z.string().trim().min(1).max(120),
});
export const toggleChapterSchema = chapterSchema.extend({ done: z.boolean() });
export const settingsSchema = z.object({
  dailyGoal: z.number().int().min(5).max(200), studentName: z.string().trim().max(40),
});
export const stateSchema = settingsSchema.extend({
  attempts: z.array(attemptSchema).max(10000), chaptersDone: z.array(chapterSchema).max(1000),
});
export const messageSchema = z.object({
  id: z.number().int().positive(), role: z.enum(["student", "prizer", "prizie", "astra"]),
  language: z.enum(["ar", "fr", "en"]), content: z.string().min(1).max(4000), createdAt: z.iso.datetime(),
});
export const exerciseRequestSchema = z.object({
  subject: subjectSchema, subjectLabel: z.string().trim().min(1).max(80),
  chapter: z.string().trim().min(1).max(120), difficulty: z.enum(["sahl", "moyen", "bac"]),
  avoid: z.string().max(500).default(""),
});
export const explainRequestSchema = z.object({
  subjectLabel: z.string().trim().min(1).max(80), chapter: z.string().trim().min(1).max(120),
});
export const generatedExerciseSchema = z.object({
  question: z.string().min(5).max(1500), choices: z.array(z.string().min(1).max(500)).length(4),
  correctIndex: z.number().int().min(0).max(3), dailyExample: z.string().min(1).max(2000),
  explanation: z.string().min(1).max(3000), hint: z.string().min(1).max(1000),
}).refine((q) => new Set(q.choices.map((c) => c.trim().toLocaleLowerCase())).size === 4,
  { message: "Les quatre choix doivent être distincts." });
export const quizSchema = z.object({
  subject: subjectSchema, chapter: z.string().min(1).max(120),
  question: z.string().min(5).max(1500), choices: z.array(z.string().min(1).max(500)).length(4),
  correctIndex: z.number().int().min(0).max(3), dailyExample: z.string().min(1).max(2000),
  explanation: z.string().min(1).max(3000),
}).refine((q) => new Set(q.choices.map((c) => c.trim().toLocaleLowerCase())).size === 4,
  { message: "Les quatre choix doivent être distincts." });
export const chatRequestSchema = z.object({
  language: z.enum(["ar", "fr", "en"]), teacher: z.enum(["prizer", "prizie", "both"]).default("both"),
  message: z.string().trim().min(1).max(1000),
  context: z.object({
    studentName: z.string().max(40).default(""),
    total: z.number().int().min(0).max(1000000).default(0),
    correct: z.number().int().min(0).max(1000000).default(0),
    todayCount: z.number().int().min(0).max(1000000).default(0),
    dailyGoal: z.number().int().min(1).max(200).default(20),
    streak: z.number().int().min(0).max(1000000).default(0),
    mistakesCount: z.number().int().min(0).max(1000000).default(0),
    weakChapters: z.array(z.object({
      subjectLabel: z.string().max(80), chapter: z.string().max(120),
      total: z.number().int().min(0).max(1000000), correct: z.number().int().min(0).max(1000000),
    })).max(6).default([]),
    pendingQuiz: z.object({
      question: z.string().max(1500), correctAnswer: z.string().max(500), explanation: z.string().max(3000),
      // Optional richer fields preserve a pending quiz when asking for a hint.
      subject: subjectSchema.optional(), chapter: z.string().max(120).optional(),
      choices: z.array(z.string().max(500)).length(4).optional(),
      correctIndex: z.number().int().min(0).max(3).optional(),
    }).nullable().default(null),
    knowledge: z.array(z.string().max(1500)).max(4).default([]),
    radar: z.array(z.string().max(500)).max(8).default([]),
    exerciseCount: z.number().int().min(0).max(1000000).default(0),
    ficheCount: z.number().int().min(0).max(1000000).default(0),
    predictedCount: z.number().int().min(0).max(1000000).default(0),
  }).prefault({}),
});
export const tutorLessonSchema = z.object({
  title: z.string().min(1).max(200), example: z.string().min(1).max(2000),
  rule: z.string().min(1).max(2000), steps: z.array(z.string().min(1).max(1000)).min(1).max(5),
  trap: z.string().min(1).max(1500),
});
export const chatResponseSchema = z.object({
  ok: z.boolean(), reply: z.string().min(1).max(4000).nullable(),
  secondReply: z.string().max(2000).nullable(), focus: z.string().max(200).nullable(),
  plan: z.array(z.string().max(500)).max(3), lesson: tutorLessonSchema.nullable(),
  quiz: quizSchema.nullable(), error: z.string().max(1000).nullable(),
  mode: z.enum(["embedded", "hosted"]).optional(),
  pendingQuizStatus: z.enum(["none", "awaiting", "corrected"]).optional(),
  warning: z.string().max(1000).optional(),
});

export type StudentState = z.infer<typeof stateSchema>;
export type AttemptInput = z.input<typeof attemptInputSchema>;
export type ToggleChapterInput = z.input<typeof toggleChapterSchema>;
export type SettingsInput = z.input<typeof settingsSchema>;
export type AstraMessage = z.infer<typeof messageSchema>;
export type ChatRequest = z.input<typeof chatRequestSchema>;
export type ParsedChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatResponse = z.infer<typeof chatResponseSchema>;
export type ExerciseRequest = z.input<typeof exerciseRequestSchema>;
export type GeneratedExercise = z.infer<typeof generatedExerciseSchema>;
export interface SimpleLesson { dailyExample: string; idea: string; rule: string; trap: string; miniCheck: string }
export interface MutationResult { ok: boolean; warning?: string }
export interface FounderResult { ok: boolean; error: string | null }
export interface PackageResult extends FounderResult { snapshotDate: string; files: { path: string; content: string }[] }
export const packageResponseSchema = z.object({
  ok: z.boolean(), snapshotDate: z.string().max(100),
  files: z.array(z.object({ path: z.string().min(1).max(300), content: z.string().max(4_000_000) })).max(1000),
  error: z.string().max(1000).nullable(),
});
export interface Outfit { teacher: string; outfit: string; url: string }
