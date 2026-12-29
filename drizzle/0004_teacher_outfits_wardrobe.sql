CREATE TABLE teacher_outfits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher TEXT NOT NULL,
  outfit TEXT NOT NULL,
  blob_key TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX teacher_outfits_teacher_outfit ON teacher_outfits (teacher, outfit);
