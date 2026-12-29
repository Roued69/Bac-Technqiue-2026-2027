import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const attempts = sqliteTable("attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionKey: text("question_key").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  correct: integer("correct").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const chapterProgress = sqliteTable("chapter_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  done: integer("done").notNull().default(0),
}, (t) => [uniqueIndex("chapter_progress_subject_chapter").on(t.subject, t.chapter)]);

export const astraMessages = sqliteTable("astra_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  role: text("role").notNull(),
  language: text("language").notNull().default("ar"),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey(),
  dailyGoal: integer("daily_goal").notNull().default(20),
  studentName: text("student_name").notNull().default(""),
});

export const teacherOutfits = sqliteTable("teacher_outfits", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  teacher: text("teacher").notNull(),
  outfit: text("outfit").notNull(),
  blobKey: text("blob_key").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
}, (t) => [uniqueIndex("teacher_outfits_teacher_outfit").on(t.teacher, t.outfit)]);
