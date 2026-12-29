DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_key TEXT NOT NULL,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  correct INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE chapter_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  UNIQUE(subject, chapter)
);
--> statement-breakpoint
CREATE TABLE settings (
  id INTEGER PRIMARY KEY,
  daily_goal INTEGER NOT NULL DEFAULT 20,
  student_name TEXT NOT NULL DEFAULT ''
);
