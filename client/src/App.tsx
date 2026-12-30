import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import {
  SUBJECTS, PAST_PAPERS, OLD_PAPERS, COEFFICIENTS,
  type Question, type Subject, type SubjectId,
} from "./data";
import { VALIDATED_QUESTIONS } from "./validatedBank";
import { calculateBacScore, gradeSession } from "./scoring";
import { COURSES } from "./courses";
import { StudyPaths } from "./StudyPaths";
import { ProgressBackup, StorageNotice } from "./ProgressBackup";
import {
  KNOWLEDGE, KNOWLEDGE_FICHE_COUNT, KNOWLEDGE_ITEM_COUNT, retrieveKnowledge,
} from "./knowledge";
import {
  CHAPTER_RADAR, TEACHER_MIND, SOURCE_INDEX, RADAR_DISCLAIMER, RADAR_LABEL_TEXT,
  PREDICTED_QUESTIONS, radarForChapter, radarPriorities, predictedMission,
} from "./radar";
import { TeachersWidget, type WeakChapter } from "./teachers";
import { DownloadPackageCard } from "./DownloadPackage";
import { prizerFull, prizieFull, prizerFace, prizieFace } from "./teacherAssets";
import { ChapterStudio } from "./ChapterStudio";

// Banque complète : questions rédigées + variantes paramétriques à
// corrigé calculé par le code (centaines par matière, voir generators.ts)
const ALL_QUESTIONS: Question[] = VALIDATED_QUESTIONS;
// Leçons par chapitre : cours écrit (exemple de la vie → règle → piège)
// + exemples corrigés pas à pas + mini-quiz. Comptées honnêtement.
export function lessonsForChapter(subject: string, chapter: string): Question[] {
  return ALL_QUESTIONS.filter((q) => q.subject === subject && q.chapter === chapter).slice(0, 10);
}
const LESSON_COUNT = Object.keys(COURSES).length;
const COUNT_BY_SUBJECT = new Map<string, number>();
for (const q of ALL_QUESTIONS) COUNT_BY_SUBJECT.set(q.subject, (COUNT_BY_SUBJECT.get(q.subject) ?? 0) + 1);

type View = "home" | "subjects" | "subject" | "practice" | "boss" | "progress" | "papers" | "astra" | "knowledge" | "radar" | "studio";
type SessionKind = "daily" | "subject" | "chapter" | "mistakes" | "boss" | "bonus" | "generated" | "test";

interface Session {
  kind: SessionKind;
  title: string;
  questions: Question[];
  subjectId?: SubjectId;
  chapter?: string;
  timeLimitSec?: number;
}

const PRAISE = [
  "Bravo! Hذي hiya el tari9a 🎉", "S7i7! Beshwaya beshwaya w enti tet9addem ⭐",
  "Excellent! El تكرار yخدم خدمتو 💪", "Ya3tik essa7a! Kamel hakka 🔥",
];
const ENCOURAGE = [
  "Ma3lich, el ghalta hiya el معلم el awel. A9ra el تفسير w aawedha ba3d chwaya 🌱",
  "9rib! Chouf el مثال mel 7ayat el yawmiya w bech tetfakkrou dima 💡",
  "Ma t5afch, kollna nغلطou. El mouhem nفهمou 3lech w nعاوdou 💛",
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j] as T; a[j] = t as T;
  }
  return a;
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function App() {
  const queryClient = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });

  const record = useMutation({
    mutationFn: (a: { questionKey: string; subject: string; chapter: string; correct: boolean }) =>
      api.recordAttempt(a),
    onSettled: invalidate,
    onError: () => {},
  });
  const toggleChapter = useMutation({
    mutationFn: (a: { subject: string; chapter: string; done: boolean }) => api.toggleChapter(a),
    onSettled: invalidate, onError: () => {},
  });
  const saveSettings = useMutation({
    mutationFn: (a: { dailyGoal: number; studentName: string }) => api.saveSettings(a),
    onSettled: invalidate, onError: () => {},
  });
  const reset = useMutation({
    mutationFn: () => api.resetProgress({}),
    onSettled: invalidate, onError: () => {},
  });

  const [view, setView] = useState<View>(() => {
    const v = window.location.hash.slice(1);
    return (["home", "subjects", "boss", "progress", "papers", "astra", "knowledge", "radar", "studio"] as View[]).includes(v as View) ? v as View : "home";
  });
  useEffect(() => { if (view !== "practice" && view !== "subject") history.replaceState(null, "", `#${view}`); }, [view]);
  const [subjectId, setSubjectId] = useState<SubjectId>("technologie-meca");
  const [session, setSession] = useState<Session | null>(null);
  const [teachersOpen, setTeachersOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [selectedOutfit, setSelectedOutfit] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem("prizer-prizie-outfits") ?? "{}") as Record<string, string>;
    } catch { return {}; }
  });
  const outfitsQuery = useQuery({
    queryKey: ["teacher-outfits"],
    queryFn: () => api.getOutfits({}),
  });
  const outfitUrls: Record<string, string> = {};
  for (const teacher of ["prizer", "prizie"]) {
    const chosen = selectedOutfit[teacher];
    if (chosen && chosen !== "elegant") {
      const found = outfitsQuery.data?.outfits.find(
        (o) => o.teacher === teacher && o.outfit === chosen,
      );
      if (found) outfitUrls[teacher] = found.url;
    }
  }
  function chooseOutfit(teacher: string, outfit: string) {
    setSelectedOutfit((prev) => {
      const next = { ...prev, [teacher]: outfit };
      try { localStorage.setItem("prizer-prizie-outfits", JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }
  function askTeachers(prompt: string) {
    setPendingPrompt(prompt);
    setTeachersOpen(true);
  }

  const attempts = useMemo(() => state.data?.attempts ?? [], [state.data]);
  const dailyGoal = state.data?.dailyGoal ?? 20;
  const studentName = state.data?.studentName ?? "";
  const chaptersDone = useMemo(
    () => new Set((state.data?.chaptersDone ?? []).map((c) => `${c.subject}|${c.chapter}`)),
    [state.data],
  );

  const stats = useMemo(() => {
    const total = attempts.length;
    const correct = attempts.filter((a) => a.correct).length;
    const xp = correct * 10 + total * 2;
    const level = Math.floor(Math.sqrt(xp / 60)) + 1;
    const xpForLevel = (l: number) => 60 * (l - 1) * (l - 1);
    const levelProgress = Math.min(1, (xp - xpForLevel(level)) / Math.max(1, xpForLevel(level + 1) - xpForLevel(level)));
    const today = dayKey(new Date());
    const todayCount = attempts.filter((a) => dayKey(new Date(a.createdAt)) === today).length;
    const days = new Set(attempts.map((a) => dayKey(new Date(a.createdAt))));
    let streak = 0;
    const cursor = new Date();
    if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    while (days.has(dayKey(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
    // latest result per bank question
    const latest = new Map<string, boolean>();
    for (const a of attempts) latest.set(a.questionKey, a.correct);
    const mistakes = ALL_QUESTIONS.filter((q) => latest.get(q.id) === false);
    const mastered = ALL_QUESTIONS.filter((q) => latest.get(q.id) === true).length;
    const bySubject = new Map<string, { total: number; correct: number }>();
    for (const a of attempts) {
      const s = bySubject.get(a.subject) ?? { total: 0, correct: 0 };
      s.total++; if (a.correct) s.correct++;
      bySubject.set(a.subject, s);
    }
    const byChapter = new Map<string, { subject: string; chapter: string; total: number; correct: number }>();
    for (const a of attempts) {
      const key = `${a.subject}|${a.chapter}`;
      const c = byChapter.get(key) ?? { subject: a.subject, chapter: a.chapter, total: 0, correct: 0 };
      c.total++; if (a.correct) c.correct++;
      byChapter.set(key, c);
    }
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const key = dayKey(d);
      const dayAttempts = attempts.filter((a) => dayKey(new Date(a.createdAt)) === key);
      return {
        label: d.toLocaleDateString("fr-TN", { weekday: "short" }),
        count: dayAttempts.length,
        correct: dayAttempts.filter((a) => a.correct).length,
      };
    });
    return { total, correct, xp, level, levelProgress, todayCount, streak, mistakes, mastered, bySubject, byChapter, last7, latest };
  }, [attempts]);

  const badges = useMemo(() => {
    const acc = stats.total ? stats.correct / stats.total : 0;
    return [
      { icon: "🌱", label: "Awla khotwa", hint: "Awla exercice", got: stats.total >= 1 },
      { icon: "🔥", label: "10 fi nhar", hint: "10 exercices fi nhar wa7ed", got: stats.todayCount >= 10 || stats.last7.some((d) => d.count >= 10) },
      { icon: "⭐", label: "50 s7a7", hint: "50 réponses s7i7a", got: stats.correct >= 50 },
      { icon: "🎯", label: "Dقة 80%", hint: "80% s7a7 (20+ exercices)", got: stats.total >= 20 && acc >= 0.8 },
      { icon: "📚", label: "Koll el mawed", hint: "Jarreb koll matière", got: SUBJECTS.every((s) => (stats.bySubject.get(s.id)?.total ?? 0) > 0) },
      { icon: "🏆", label: "100 exercice", hint: "100 محاولة", got: stats.total >= 100 },
      { icon: "👑", label: "Niveau 5", hint: "Ousel lel niveau 5", got: stats.level >= 5 },
      { icon: "🧹", label: "Bla aghlat", hint: "Ma 3andek hata ghalta تستنى", got: stats.total >= 10 && stats.mistakes.length === 0 },
    ];
  }, [stats]);

  function startSession(s: Session) {
    setSession(s);
    setView("practice");
    window.scrollTo({ top: 0 });
  }

  function dailySession(): Session {
    const unseen = shuffle(ALL_QUESTIONS.filter((q) => !stats.latest.has(q.id)));
    const oldCorrect = shuffle(ALL_QUESTIONS.filter((q) => stats.latest.get(q.id) === true));
    const queue = [...shuffle(stats.mistakes), ...unseen, ...oldCorrect].slice(0, 10);
    return { kind: "daily", title: "Mission el youm 🎯", questions: queue.length ? queue : shuffle(ALL_QUESTIONS).slice(0, 10) };
  }

  function bossSession(): Session {
    const weights: [SubjectId, number][] = [
      ["technologie-meca", 3], ["technologie-elec", 3], ["maths", 4], ["physique", 3],
      ["chimie", 2], ["informatique", 1], ["francais", 1], ["anglais", 1], ["arabe", 1], ["philosophie", 1],
    ];
    const qs: Question[] = [];
    for (const [sid, n] of weights) {
      qs.push(...shuffle(ALL_QUESTIONS.filter((q) => q.subject === sid)).slice(0, n));
    }
    return { kind: "boss", title: "Boss Level — Examen blanc 👑", questions: shuffle(qs).slice(0, 20) };
  }

  function testSession(count: number, sid?: SubjectId): Session {
    const pool = sid ? ALL_QUESTIONS.filter((q) => q.subject === sid) : ALL_QUESTIONS;
    const label = sid ? (SUBJECTS.find((x) => x.id === sid)?.label ?? sid) : "koll el mawed";
    return {
      kind: "test",
      title: `Test ${count} questions — ${label} 🧪`,
      questions: shuffle(pool).slice(0, Math.min(count, pool.length)),
      subjectId: sid,
      timeLimitSec: count * 60,
    };
  }

  const subject = SUBJECTS.find((s) => s.id === subjectId) ?? (SUBJECTS[0] as Subject);

  const weakChapters: WeakChapter[] = [...stats.byChapter.values()]
    .filter((c) => c.total >= 2)
    .sort((a, b) => (a.correct / a.total) - (b.correct / b.total) || b.total - a.total)
    .slice(0, 6)
    .map((c) => ({
      subject: c.subject,
      subjectLabel: SUBJECTS.find((x) => x.id === c.subject)?.label ?? c.subject,
      chapter: c.chapter, total: c.total, correct: c.correct,
    }));

  return (
    <div className="min-h-screen text-[var(--text)]">
      <a href="#academy-main" className="sr-only focus:not-sr-only">Aller au contenu</a>

      <main id="academy-main" className="mx-auto w-full max-w-3xl px-4 pb-28">
        {/* Brand */}
        <header className="pt-5 pb-3 text-center">
          <div className="text-4xl" aria-hidden>🏆</div>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">
            Prize2Pride Academy
          </h1>
          <p className="text-sm font-semibold text-[var(--dim)]">
            Of All Sciences, Arts and Humanities
          </p>
          <p className="mt-1 text-base font-bold text-[var(--accent)]">
            Bac Tech Tounsi — بشوية بشوية، كل تمرين خطوة
          </p>
          <p className="mt-1 text-xs text-[var(--dim)]">Founder — Roued Fadhel</p>
          <p className="mt-2 inline-block rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold">
            📚 {ALL_QUESTIONS.length} exercices (questions uniques, dont {PREDICTED_QUESTIONS.length} prédictions prof) · {LESSON_COUNT} cours écrits · 🧠 {KNOWLEDGE_FICHE_COUNT} fiches de connaissances ({KNOWLEDGE_ITEM_COUNT} définitions/formules/méthodes/pièges) · 📡 Exam Radar ✨
          </p>
          {studentName && (
            <p className="mt-2 text-sm">Ahla <strong>{studentName}</strong> 👋 Yalla, mission jdida تستنى fik!</p>
          )}
        </header>

        <details className="mb-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm">
          <summary className="cursor-pointer font-semibold">À ton rythme · calme et soutien</summary>
          <p className="mt-2" dir="auto">إنتي موش وحدك. خذ راحة، اشرب ماء، والنوم مهم. كان الضغط كبير، احكي مع شخص كبير تثق فيه أو مختص. Urgence médicale en Tunisie : <a href="tel:190">SAMU 190</a>. Écoute psychologique : <a href="tel:80105050">80 105 050</a> (horaires à vérifier).</p>
        </details>
        <StorageNotice />
        {state.isPending && <p className="py-10 text-center text-[var(--dim)]">نحضّرو في الأكاديمية…</p>}
        {state.error && (
          <p className="py-6 text-center text-[var(--red)]" role="alert">
            Ma najjamnech njibou el progress mta3ek tawwa. Aawed 7ell el page ba3d chwaya.
          </p>
        )}

        {!state.isPending && view === "home" && (
          <Home
            stats={stats} dailyGoal={dailyGoal} badges={badges}
            onDaily={() => startSession(dailySession())}
            onMistakes={() => startSession({ kind: "mistakes", title: "Aghlatek — aawedhom w erba7hom 🧹", questions: shuffle(stats.mistakes).slice(0, 10) })}
            onBoss={() => startSession(bossSession())}
            onBonus={() => {
              const hard = shuffle(ALL_QUESTIONS.filter((q) => q.difficulty === 3 && stats.latest.get(q.id) !== true));
              const q = hard[0] ?? shuffle(ALL_QUESTIONS)[0];
              if (q) startSession({ kind: "bonus", title: "Question bonus surprise 🎁 (XP ×2)", questions: [q] });
            }}
            onSubject={(id) => { setSubjectId(id); setView("subject"); window.scrollTo({ top: 0 }); }}
            onTests={() => { setView("boss"); window.scrollTo({ top: 0 }); }}
            onKnowledge={() => { setView("knowledge"); window.scrollTo({ top: 0 }); }}
            onRadar={() => { setView("radar"); window.scrollTo({ top: 0 }); }}
            onPredicted={() => startSession({
              kind: "test", title: "🎯 Mission prédiction prof — estimations honnêtes",
              questions: predictedMission(weakChapters, 10), timeLimitSec: 10 * 60,
            })}
            onAstra={() => { setView("astra"); window.scrollTo({ top: 0 }); }}
            onStudio={() => { setView("studio"); window.scrollTo({ top: 0 }); }}
            bySubject={stats.bySubject}
            generatedOutfits={outfitsQuery.data?.outfits ?? []}
          />
        )}

        {!state.isPending && view === "studio" && <ChapterStudio onBack={() => { setView("home"); window.scrollTo({ top: 0 }); }} />}

        {!state.isPending && view === "subjects" && (
          <section aria-label="Toutes les matières">
            <h2 className="py-3 text-xl font-extrabold">Koll el mawed — اختار مادة 📚</h2>
            <SubjectGrid bySubject={stats.bySubject}
              onSubject={(id) => { setSubjectId(id); setView("subject"); window.scrollTo({ top: 0 }); }} />
            <p className="mt-4 text-sm text-[var(--dim)]">
              Coefficients officiels (total 16): Technologie 3 + TP 1, Maths 3, Sciences physiques 3,
              Arabe 1, Philosophie 1, Français 1, Anglais 1, Informatique 1, Sport 1.
            </p>
          </section>
        )}

        {!state.isPending && view === "subject" && (
          <SubjectDetail
            subject={subject} chaptersDone={chaptersDone}
            stats={stats.bySubject.get(subject.id)}
            onToggleChapter={(chapter, done) => toggleChapter.mutate({ subject: subject.id, chapter, done })}
            onPracticeChapter={(chapter) => {
              const qs = shuffle(ALL_QUESTIONS.filter((q) => q.subject === subject.id && q.chapter === chapter));
              startSession({
                kind: "chapter", title: `${subject.short} — ${chapter}`,
                questions: qs.length ? qs.slice(0, 20) : shuffle(ALL_QUESTIONS.filter((q) => q.subject === subject.id)).slice(0, 8),
                subjectId: subject.id, chapter,
              });
            }}
            onPracticeAll={() => startSession({
              kind: "subject", title: `${subject.label} — série kamla`,
              questions: shuffle(ALL_QUESTIONS.filter((q) => q.subject === subject.id)).slice(0, 30),
              subjectId: subject.id,
            })}
            onGenerated={(q, chapter) => startSession({
              kind: "generated", title: `Exercice jdid — ${chapter} ✨`,
              questions: [q], subjectId: subject.id, chapter,
            })}
          />
        )}

        {!state.isPending && view === "practice" && session && (
          <Practice
            key={`${session.kind}-${session.title}-${session.questions.map((q) => q.id).join(",")}`}
            session={session}
            onAnswer={(q, correct) => record.mutate({
              questionKey: q.id, subject: q.subject, chapter: q.chapter, correct,
            })}
            onExit={() => { setSession(null); setView("home"); }}
            onRetryMistakes={(qs) => startSession({ kind: "mistakes", title: "Aawed el aghlat 🧹", questions: qs })}
            onMoreGenerated={session.subjectId && session.chapter ? (q) => startSession({
              kind: "generated", title: `Exercice jdid — ${session.chapter} ✨`,
              questions: [q], subjectId: session.subjectId, chapter: session.chapter,
            }) : undefined}
          />
        )}

        {!state.isPending && view === "astra" && (
          <TeachersPage
            stats={stats} dailyGoal={dailyGoal} weakChapters={weakChapters}
            outfitUrls={outfitUrls} selectedOutfit={selectedOutfit}
            generatedOutfits={outfitsQuery.data?.outfits ?? []}
            onChooseOutfit={chooseOutfit}
            onOpenChat={() => setTeachersOpen(true)}
            onAsk={askTeachers}
            onDaily={() => startSession(dailySession())}
            onMistakes={() => startSession({ kind: "mistakes", title: "Aghlatek — aawedhom w erba7hom 🧹", questions: shuffle(stats.mistakes).slice(0, 10) })}
            onWeakChapter={(sid, chapter) => {
              const qs = shuffle(ALL_QUESTIONS.filter((q) => q.subject === sid && q.chapter === chapter));
              startSession({
                kind: "chapter", title: `${SUBJECTS.find((x) => x.id === sid)?.short ?? sid} — ${chapter}`,
                questions: qs.slice(0, 20), subjectId: sid as SubjectId, chapter,
              });
            }}
            onTest={() => startSession(testSession(10))}
          />
        )}

        {!state.isPending && view === "knowledge" && (
          <KnowledgeLibrary
            onPractice={(sid, chapter) => {
              const qs = shuffle(ALL_QUESTIONS.filter((q) => q.subject === sid && q.chapter === chapter));
              startSession({ kind: "chapter", title: `${SUBJECTS.find((x) => x.id === sid)?.short ?? sid} — ${chapter}`, questions: qs.slice(0, 20), subjectId: sid, chapter });
            }}
            onAsk={askTeachers}
          />
        )}

        {!state.isPending && view === "radar" && (
          <ExamRadar
            weakChapters={weakChapters}
            onPredicted={() => startSession({
              kind: "test", title: "🎯 Mission prédiction prof — estimations honnêtes",
              questions: predictedMission(weakChapters, 10), timeLimitSec: 10 * 60,
            })}
            onPredictedMock={() => startSession({
              kind: "test", title: "📡 Examen blanc prédiction prof (original)",
              questions: shuffle(PREDICTED_QUESTIONS).slice(0, 20), timeLimitSec: 20 * 60,
            })}
            onPractice={(sid, chapter) => {
              const qs = shuffle(ALL_QUESTIONS.filter((q) => q.subject === sid && q.chapter === chapter));
              startSession({ kind: "chapter", title: `${SUBJECTS.find((x) => x.id === sid)?.short ?? sid} — ${chapter}`, questions: qs.slice(0, 20), subjectId: sid, chapter });
            }}
            onAsk={askTeachers}
          />
        )}

        {!state.isPending && view === "boss" && (
          <Simulator onBoss={() => startSession(bossSession())} onTest={(n, sid) => startSession(testSession(n, sid))}
            onPredictedMock={() => startSession({
              kind: "test", title: "📡 Examen blanc prédiction prof (original)",
              questions: shuffle(PREDICTED_QUESTIONS).slice(0, 20), timeLimitSec: 20 * 60,
            })} />
        )}

        {!state.isPending && view === "progress" && (
          <Progress
            stats={stats} badges={badges} dailyGoal={dailyGoal} studentName={studentName}
            chaptersDoneCount={chaptersDone.size}
            chaptersTotal={SUBJECTS.reduce((n, s) => n + s.chapters.length, 0)}
            onSave={async (g, name) => { try { const r = await saveSettings.mutateAsync({ dailyGoal: g, studentName: name }); return r.ok && !r.warning; } catch { return false; } }}
            onReset={() => reset.mutate()}
            generatedOutfits={outfitsQuery.data?.outfits ?? []}
          />
        )}

        {!state.isPending && view === "papers" && (
          <section aria-label="Sujets officiels">
            <h2 className="py-3 text-xl font-extrabold">Sujets el bac el 7a9i9iya 📄</h2>
            <p className="mb-3 text-sm text-[var(--dim)]">
              Hadhom sujets officiels men snin elli fetou — a9rahom, jarreb t7ell wa7dek b wa9t,
              w ba3d chouf el corrigé. El exercices mta3 el أكاديمية mصممة 3la nafs el style, ama b valeurs jdod.
            </p>
            <ul className="space-y-2">
              {PAST_PAPERS.map((p) => (
                <li key={p.url}>
                  <a href={p.url} target="_blank" rel="noreferrer"
                    className="block rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold underline-offset-2 hover:underline">
                    {p.label} ↗
                  </a>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 text-lg font-extrabold">Sujets mel snin el 9dom — 2000 → 2026 🕰️</h3>
            <p className="mb-3 text-sm text-[var(--dim)]">
              Imti7anat w corrigés men snin fetou. 7ell wa7dek, w ken t7eb Prizer w Prizie
              yemchiw ma3ak fi sujet 9dim khotwa b khotwa, ekteblhom fi el chat mta3hom 🎙️
            </p>
            <ul className="space-y-2">
              {OLD_PAPERS.map((p) => (
                <li key={p.url}>
                  <a href={p.url} target="_blank" rel="noreferrer"
                    className="block rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold underline-offset-2 hover:underline">
                    {p.label} ↗
                  </a>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 text-lg font-extrabold">📡 Index des sources publiques — il grandit chaque année</h3>
            <p className="mb-3 text-sm text-[var(--dim)]">
              Programme officiel, sujets et corrigés publiés, devoirs de synthèse publiés:
              des liens seulement, aucun contenu copié. C'est l'inspiration du Teacher Mind /
              Exam Radar et des exercices originaux « prédiction prof ».
            </p>
            <ul className="space-y-2">
              {SOURCE_INDEX.map((src) => (
                <li key={src.url + src.label}>
                  <a href={src.url} target="_blank" rel="noreferrer"
                    className="block rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                    <span className="font-semibold underline-offset-2 hover:underline">{src.label} ↗</span>
                    <span className="block text-xs font-bold text-[var(--accent)]">{src.kind}</span>
                    <span className="block text-sm text-[var(--dim)]">Inspire: {src.inspires}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm">
          <p className="font-bold">💛 Kelma men el 9alb</p>
          <p className="mt-1 text-[var(--dim)]">
            El bac mouhem, ama enti ahamm. Ken el daght wala kbir barcha, a7ki ma3a wa7ed tekbir
            tethe9 fih — oustadh, 3ayla, walla mokhtass. Fi Tounes, ligne d'écoute psychologique
            gratuite: <a className="font-bold underline" href="tel:80105050">80 105 050</a> ·
            Urgence (SAMU): <a className="font-bold underline" href="tel:190">190</a>.
            Erte7, echrab ma2, w erja3 bchwaya. El naje7 yeji bel تكرار, mouch bel daght.
          </p>
        </footer>
      </main>

      {/* Bottom nav */}
      <nav aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border)] bg-[var(--surface)] pb-safe">
        <div className="mx-auto grid max-w-3xl grid-cols-6">
          {([
            ["home", "🏠", "Mission"],
            ["subjects", "📚", "Mawed"],
            ["astra", "🎙️", "Astra"],
            ["boss", "🧪", "Tests"],
            ["papers", "📄", "Sujets"],
            ["progress", "📈", "Progress"],
          ] as [View, string, string][]).map(([v, icon, label]) => (
            <button key={v} type="button" aria-label={label} aria-current={view === v ? "page" : undefined}
              onClick={() => { setView(v); window.scrollTo({ top: 0 }); }}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold ${view === v ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
              <span className="text-lg" aria-hidden>{icon}</span>{label}
            </button>
          ))}
        </div>
      </nav>

      <TeachersWidget
        open={teachersOpen}
        onOpen={() => setTeachersOpen(true)}
        onClose={() => setTeachersOpen(false)}
        pendingPrompt={pendingPrompt}
        onPromptConsumed={() => setPendingPrompt(null)}
        outfitUrls={outfitUrls}
        context={{
          studentName, total: stats.total, correct: stats.correct,
          todayCount: stats.todayCount, dailyGoal, streak: stats.streak,
          mistakesCount: stats.mistakes.length, weakChapters,
        }}
        onRecord={(subjectId2, chapter, correct) => record.mutate({
          questionKey: `astra-${Date.now()}`, subject: subjectId2, chapter, correct,
        })}
      />
    </div>
  );
}

// ── Home ─────────────────────────────────────────────────────────────
function Home(props: {
  stats: {
    xp: number; level: number; levelProgress: number; todayCount: number; streak: number;
    total: number; correct: number; mastered: number; mistakes: Question[];
  };
  dailyGoal: number;
  badges: { icon: string; label: string; hint: string; got: boolean }[];
  bySubject: Map<string, { total: number; correct: number }>;
  onDaily: () => void; onMistakes: () => void; onBoss: () => void; onBonus: () => void;
  onSubject: (id: SubjectId) => void; onTests: () => void; onAstra: () => void;
  onKnowledge: () => void; onRadar: () => void; onPredicted: () => void; onStudio: () => void;
  generatedOutfits: { teacher: string; outfit: string; url: string }[];
}) {
  const { stats } = props;
  const goalPct = Math.min(100, Math.round((stats.todayCount / Math.max(1, props.dailyGoal)) * 100));
  return (
    <div>
      {/* Level / XP card */}
      <section aria-label="Niveau et XP" className="rounded-[var(--radius)] bg-[var(--navy)] p-4 text-white shadow">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm opacity-80">Niveau mta3ek</p>
            <p className="text-3xl font-extrabold tabular-nums">⭐ {stats.level}</p>
          </div>
          <div className="text-center">
            <p className="text-sm opacity-80">XP</p>
            <p className="text-3xl font-extrabold tabular-nums">{stats.xp}</p>
          </div>
          <div className="text-center">
            <p className="text-sm opacity-80">Série</p>
            <p className="text-3xl font-extrabold tabular-nums">🔥 {stats.streak}</p>
          </div>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/20" role="progressbar"
          aria-valuenow={Math.round(stats.levelProgress * 100)} aria-valuemin={0} aria-valuemax={100}
          aria-label="Progression vers le niveau suivant">
          <div className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${Math.round(stats.levelProgress * 100)}%` }} />
        </div>
        <p className="mt-2 text-sm opacity-90">
          Objectif el youm: {stats.todayCount}/{props.dailyGoal} exercices ({goalPct}%)
          {goalPct >= 100 ? " — kammeltha! Bravo 🎉 Erte7 tawwa, ghodwa mission jdida." : " — beshwaya, rak 9rib!"}
        </p>
      </section>

      <button type="button" onClick={props.onDaily}
        className="pop mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-5 py-4 text-left text-lg font-extrabold text-[var(--on-accent)] shadow">
        🎯 Mission el youm — 10 exercices
        <span className="block text-sm font-semibold opacity-90">
          El aghlat el 9dom awalan, ba3d jdod. Koll exercice b مثال mel 7ayat w تفسير bel derja.
        </span>
      </button>

      <button type="button" onClick={props.onAstra}
        className="mt-3 flex w-full items-center gap-3 rounded-[var(--radius)] border-2 border-[#c9a227] bg-[#14213d] px-4 py-3 text-left shadow">
        <span className="flex shrink-0 -space-x-4">
          <img src={prizerFace} alt="" className="h-14 w-14 rounded-full border-2 border-[#c9a227] object-contain object-top" />
          <img src={prizieFace} alt="" className="h-14 w-14 rounded-full border-2 border-[#c9a227] object-contain object-top" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-extrabold text-white">🎙️ Prizer &amp; Prizie — Astra 7.5</span>
          <span className="block text-sm font-semibold text-[#f2c14e]">
            أساتذتك يحكيو معاك بالصوت: عربي · Français · English — يعلّموك أي درس وأي امتحان قديم، ويرافقوك كل يوم.
          </span>
        </span>
      </button>

      <DownloadPackageCard generatedOutfits={props.generatedOutfits} />

      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" onClick={props.onMistakes} disabled={stats.mistakes.length === 0}
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-3 text-sm font-bold disabled:opacity-50">
          🧹 Aghlati ({stats.mistakes.length})
          <span className="block text-xs font-semibold text-[var(--dim)]">aawedhom w erba7hom</span>
        </button>
        <button type="button" onClick={props.onBonus}
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-3 text-sm font-bold">
          🎁 Bonus surprise
          <span className="block text-xs font-semibold text-[var(--dim)]">question s3iba, XP ×2</span>
        </button>
        <button type="button" onClick={props.onBoss}
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-3 text-sm font-bold">
          👑 Boss Level
          <span className="block text-xs font-semibold text-[var(--dim)]">examen blanc /20</span>
        </button>
      </div>

      <button type="button" onClick={props.onTests}
        className="mt-3 w-full rounded-[var(--radius)] bg-[var(--navy)] px-5 py-4 text-left font-extrabold text-white">
        🧪 Tests kamlin — {ALL_QUESTIONS.length} exercices fi el banque
        <span className="block text-sm font-semibold opacity-90">
          Test 10 / 20 / 40 questions b wa9t, note /20, w corrigé kamel b el تفسير fi el aخير.
        </span>
      </button>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={props.onKnowledge}
          className="rounded-[var(--radius)] border-2 border-[#6741d9] bg-[var(--surface)] px-3 py-3 text-start font-extrabold">
          🧠 Bibliothèque el ma3rifa
          <span className="block text-xs font-semibold text-[var(--dim)]">
            {KNOWLEDGE_FICHE_COUNT} fiches · {KNOWLEDGE_ITEM_COUNT} définitions, formules, méthodes, pièges — koll el mawed
          </span>
        </button>
        <button type="button" onClick={props.onRadar}
          className="rounded-[var(--radius)] border-2 border-[#c9a227] bg-[#14213d] px-3 py-3 text-start font-extrabold text-white">
          📡 Teacher Mind / Exam Radar
          <span className="block text-xs font-semibold text-[#f2c14e]">
            Chnowa y7ebbou el asatdha ye9tar7ou — estimations honnêtes, jamais des garanties
          </span>
        </button>
      </div>
      <button type="button" onClick={props.onStudio}
        className="mt-3 w-full rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] px-4 py-3 text-start font-extrabold">
        🧩 Chapter Studio — préparer une fiche hors connexion
        <span className="block text-sm font-semibold text-[var(--dim)]">
          Outil d’auteur local : inventorier les pages, rédiger en arabe / français / anglais et vérifier avant export.
        </span>
      </button>
      <button type="button" onClick={props.onPredicted}
        className="mt-2 w-full rounded-[var(--radius)] bg-[#6741d9] px-4 py-3 text-start font-extrabold text-white">
        🎯 Mission prédiction prof el youm — 10 questions originales style examen
        <span className="block text-xs font-semibold opacity-90">
          Chapitres faibles × priorités éditoriales, corrigé kamel. Exercices originaux, pas les questions du prochain bac.
        </span>
      </button>

      <p className="mt-4 text-center text-sm text-[var(--dim)]">
        {stats.total === 0
          ? "Awla marra? Ma t5afch — abda bel Mission el youm, koll chay yetfasser bel derja w b أمثلة mel 7ayat 🌱"
          : `Exercices kamalt'hom: ${stats.total} · S7a7: ${stats.correct} · Questions maîtrisées: ${stats.mastered}/${ALL_QUESTIONS.length}`}
      </p>

      <h2 className="mt-6 text-xl font-extrabold">Ekhtar matière w abda 📚</h2>
      <SubjectGrid bySubject={props.bySubject} onSubject={props.onSubject} />

      <h2 className="mt-6 text-xl font-extrabold">Badges mta3ek 🏅</h2>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {props.badges.map((b) => (
          <li key={b.label}
            className={`rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-center ${b.got ? "" : "opacity-45 grayscale"}`}>
            <div className="text-2xl" aria-hidden>{b.icon}</div>
            <p className="text-sm font-bold">{b.label}</p>
            <p className="text-xs text-[var(--dim)]">{b.got ? "ربحتها! 🎉" : b.hint}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SubjectGrid(props: {
  bySubject: Map<string, { total: number; correct: number }>;
  onSubject: (id: SubjectId) => void;
}) {
  return (
    <ul className="mt-2 grid grid-cols-2 gap-2">
      {SUBJECTS.map((s) => {
        const st = props.bySubject.get(s.id);
        const pct = st && st.total ? Math.round((st.correct / st.total) * 100) : null;
        return (
          <li key={s.id}>
            <button type="button" onClick={() => props.onSubject(s.id)}
              aria-label={`${s.label}, coefficient ${s.coef}`}
              className="h-full w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-left">
              <span className="text-2xl" aria-hidden>{s.icon}</span>
              <span className="mt-1 block font-extrabold leading-snug">{s.label}</span>
              <span className="block text-xs font-bold" style={{ color: s.color }}>Coef. {s.coef}</span>
              <span className="mt-1 block text-xs text-[var(--dim)]">
                {COUNT_BY_SUBJECT.get(s.id) ?? 0} exercices · {s.chapters.length} cours
                {pct === null ? " — mazelt ma bditich, yalla!" : ` · ${st?.total} kamalt'hom · ${pct}% s7a7`}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ── Subject detail ───────────────────────────────────────────────────
function SubjectDetail(props: {
  subject: Subject;
  chaptersDone: Set<string>;
  stats?: { total: number; correct: number };
  onToggleChapter: (chapter: string, done: boolean) => void;
  onPracticeChapter: (chapter: string) => void;
  onPracticeAll: () => void;
  onGenerated: (q: Question, chapter: string) => void;
}) {
  const s = props.subject;
  const [lesson, setLesson] = useState<{ chapter: string; text: string } | null>(null);
  const [openCourse, setOpenCourse] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const explain = useMutation({
    mutationFn: (chapter: string) => api.explainSimply({ subjectLabel: s.label, chapter }),
    onError: () => setError("Ma najjamnech njibou el تفسير tawwa. Jarreb marra okhra."),
  });
  const generate = useMutation({
    mutationFn: (a: { chapter: string; difficulty: "sahl" | "moyen" | "bac" }) =>
      api.generateExercise({
        subject: s.id, subjectLabel: s.label, chapter: a.chapter,
        difficulty: a.difficulty, avoid: "",
      }),
    onError: () => setError("Ma najjamnech nsan3ou exercice jdid tawwa. Ekhdem bel banque w aawed jarreb."),
  });

  async function doExplain(chapter: string) {
    setBusy(`explain-${chapter}`); setError("");
    const r = await explain.mutateAsync(chapter).catch(() => null);
    setBusy(null);
    if (r?.ok && r.lesson) {
      setLesson({
        chapter,
        text: `🌍 مثال mel 7ayat: ${r.lesson.dailyExample}\n\n💡 El fekra: ${r.lesson.idea}\n\n📏 El 9a3da الرسمية: ${r.lesson.rule}\n\n⚠️ El فخ elli yet3awed: ${r.lesson.trap}\n\n✅ Jarreb rouhek: ${r.lesson.miniCheck}`,
      });
    } else if (r?.error) setError(r.error);
  }

  async function doGenerate(chapter: string, difficulty: "sahl" | "moyen" | "bac") {
    setBusy(`gen-${chapter}`); setError("");
    const r = await generate.mutateAsync({ chapter, difficulty }).catch(() => null);
    setBusy(null);
    if (r?.ok && r.exercise) {
      props.onGenerated({
        id: `gen-${Date.now()}`, subject: s.id, chapter, difficulty: difficulty === "sahl" ? 1 : difficulty === "moyen" ? 2 : 3,
        q: r.exercise.question, choices: r.exercise.choices, answer: r.exercise.correctIndex,
        example: r.exercise.dailyExample, explain: r.exercise.explanation,
      }, chapter);
    } else if (r?.error) setError(r.error);
  }

  return (
    <section aria-label={s.label}>
      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-3xl" aria-hidden>{s.icon}</p>
        <h2 className="mt-1 text-2xl font-extrabold">{s.label}</h2>
        <p className="font-bold" style={{ color: s.color }}>Coefficient: {s.coef}</p>
        <p className="mt-2 text-[var(--dim)]">{s.derja}</p>
        {props.stats && props.stats.total > 0 && (
          <p className="mt-1 text-sm font-semibold">
            {props.stats.total} exercices · {Math.round((props.stats.correct / props.stats.total) * 100)}% s7a7
          </p>
        )}
        <button type="button" onClick={props.onPracticeAll}
          className="mt-3 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-extrabold text-[var(--on-accent)]">
          ▶️ Série kamla fi {s.short}
        </button>
      </div>

      <h3 className="mt-5 text-lg font-extrabold">Fiche express — el 9awa3ed el mouhemma 📌</h3>
      <ul className="mt-2 space-y-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm">
        {s.fiche.map((f) => <li key={f}>• {f}</li>)}
      </ul>

      <h3 className="mt-5 text-lg font-extrabold">El chapitres — wa7ed wa7ed, beshwaya 🪜</h3>
      {error && <p className="mt-2 text-sm font-semibold text-[var(--red)]" role="alert">{error}</p>}
      <ul className="mt-2 space-y-2">
        {s.chapters.map((chapter) => {
          const done = props.chaptersDone.has(`${s.id}|${chapter}`);
          const count = ALL_QUESTIONS.filter((q) => q.subject === s.id && q.chapter === chapter).length;
          return (
            <li key={chapter} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold">{done ? "✅ " : ""}{chapter}</p>
                <label className="flex shrink-0 items-center gap-1 text-xs font-bold">
                  <input type="checkbox" checked={done} className="h-5 w-5"
                    aria-label={`Marquer ${chapter} comme révisé`}
                    onChange={(e) => props.onToggleChapter(chapter, e.target.checked)} />
                  Révisé
                </label>
              </div>
              <p className="text-xs text-[var(--dim)]">
                {count} exercices · 1 cours + {lessonsForChapter(s.id, chapter).length} exemples
                (cours + exemples corrigés + mini-quiz)
                {radarForChapter(s.id, chapter) && (
                  <> · 📡 Radar: <strong>{RADAR_LABEL_TEXT[radarForChapter(s.id, chapter)?.label ?? "possible"]}</strong> (estimation)</>
                )}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => props.onPracticeChapter(chapter)}
                  className="rounded-full bg-[var(--navy)] px-3 py-1.5 text-sm font-bold text-white">
                  ▶️ Entraîner
                </button>
                <button type="button" aria-expanded={openCourse === chapter}
                  onClick={() => setOpenCourse(openCourse === chapter ? null : chapter)}
                  className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-[var(--on-accent)]">
                  📖 {openCourse === chapter ? "Sakker el cours" : "A9ra el cours"}
                </button>
                <button type="button" disabled={busy !== null} onClick={() => doExplain(chapter)}
                  className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-bold disabled:opacity-50">
                  {busy === `explain-${chapter}` ? "نفسّرو…" : "💡 Fasserli akther (base locale)"}
                </button>
                <button type="button" disabled={busy !== null} onClick={() => doGenerate(chapter, "moyen")}
                  className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-bold disabled:opacity-50">
                  {busy === `gen-${chapter}` ? "نصنعو…" : "✨ Exercice jdid"}
                </button>
              </div>
              {openCourse === chapter && COURSES[`${s.id}|${chapter}`] && (
                <div className="pop mt-3 space-y-2 rounded-[var(--radius)] bg-[var(--bg)] p-3 text-sm">
                  <StudyPaths subject={s.id} chapter={chapter} />
                  <p><strong>🌍 مثال mel 7ayat:</strong> {COURSES[`${s.id}|${chapter}`]?.ex}</p>
                  <p><strong>📏 El 9a3da الرسمية:</strong> {COURSES[`${s.id}|${chapter}`]?.rule}</p>
                  <p><strong>⚠️ El فخ elli yet3awed fi el bac:</strong> {COURSES[`${s.id}|${chapter}`]?.trap}</p>
                  {KNOWLEDGE[`${s.id}|${chapter}`] && (
                    <div className="space-y-2 rounded-[var(--radius)] border border-[#6741d9]/40 bg-[var(--surface)] p-3">
                      <p className="font-extrabold">🧠 Fiche de connaissances — {chapter}</p>
                      <p><strong>📖 Définitions:</strong> {KNOWLEDGE[`${s.id}|${chapter}`]?.definitions.join(" · ")}</p>
                      <p><strong>📐 Formules:</strong> {KNOWLEDGE[`${s.id}|${chapter}`]?.formulas.join(" · ")}</p>
                      <p><strong>🪜 Méthodes:</strong> {KNOWLEDGE[`${s.id}|${chapter}`]?.methods.join(" · ")}</p>
                      <p><strong>🎯 Types de questions au bac:</strong> {KNOWLEDGE[`${s.id}|${chapter}`]?.questionTypes.join(" · ")}</p>
                      <p><strong>🪤 Pièges des professeurs:</strong> {KNOWLEDGE[`${s.id}|${chapter}`]?.traps.join(" · ")}</p>
                      {radarForChapter(s.id, chapter) && (
                        <p><strong>📡 Exam Radar:</strong> {RADAR_LABEL_TEXT[radarForChapter(s.id, chapter)?.label ?? "possible"]} — {radarForChapter(s.id, chapter)?.teacherLove}. {radarForChapter(s.id, chapter)?.rotation}. (Estimation honnête, pas une garantie.)</p>
                      )}
                    </div>
                  )}
                  <p className="pt-1 font-extrabold">✏️ Exemples corrigés pas à pas ({lessonsForChapter(s.id, chapter).length})</p>
                  {lessonsForChapter(s.id, chapter).slice(0, 6).map((q, i) => (
                    <div key={q.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-2.5">
                      <p dir="auto"><strong>Exemple {i + 1}.</strong> {q.q}</p>
                      <p dir="auto">✅ <strong>{q.choices[q.answer]}</strong></p>
                      <p>🏠 {q.example}</p>
                      <p>📐 {q.explain}</p>
                    </div>
                  ))}
                  <button type="button" onClick={() => props.onPracticeChapter(chapter)}
                    className="w-full rounded-[var(--radius)] bg-[var(--navy)] px-4 py-2.5 font-extrabold text-white">
                    🎯 Mini-quiz el chapitre — jarreb rouhek tawwa
                  </button>
                </div>
              )}
              {lesson?.chapter === chapter && (
                <div className="pop mt-3 whitespace-pre-line rounded-[var(--radius)] bg-[var(--bg)] p-3 text-sm">
                  {lesson.text}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ── Practice session ─────────────────────────────────────────────────
function Practice(props: {
  session: Session;
  onAnswer: (q: Question, correct: boolean) => void;
  onExit: () => void;
  onRetryMistakes: (qs: Question[]) => void;
  onMoreGenerated?: (q: Question) => void;
}) {
  const { session } = props;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [picks, setPicks] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  const [genError, setGenError] = useState("");
  const isBoss = session.kind === "boss";
  const timed = isBoss || session.kind === "test";
  const [secondsLeft, setSecondsLeft] = useState(session.timeLimitSec ?? (isBoss ? 20 * 60 : 0));
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!timed || finished) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [timed, finished]);

  useEffect(() => {
    if (timed && secondsLeft === 0 && !finishedRef.current) {
      finishedRef.current = true;
      setFinished(true);
    }
  }, [timed, secondsLeft]);

  const q = session.questions[index];
  const subject = q ? SUBJECTS.find((s) => s.id === q.subject) : undefined;

  function choose(i: number) {
    if (!q || selected !== null) return;
    setSelected(i);
    const correct = i === q.answer;
    setResults((r) => [...r, correct]);
    setPicks((r) => [...r, i]);
    props.onAnswer(q, correct);
  }

  function next() {
    setSelected(null); setShowHint(false);
    if (index + 1 >= session.questions.length) {
      finishedRef.current = true;
      setFinished(true);
    } else setIndex(index + 1);
  }

  async function moreGenerated() {
    if (!props.onMoreGenerated || !session.subjectId || !session.chapter) return;
    setGenBusy(true); setGenError("");
    const subj = SUBJECTS.find((s) => s.id === session.subjectId);
    const r = await api.generateExercise({
      subject: session.subjectId, subjectLabel: subj?.label ?? session.subjectId,
      chapter: session.chapter, difficulty: "moyen",
      avoid: session.questions.map((x) => x.q).join(" | ").slice(0, 500),
    }).catch(() => null);
    setGenBusy(false);
    if (r?.ok && r.exercise) {
      props.onMoreGenerated({
        id: `gen-${Date.now()}`, subject: session.subjectId, chapter: session.chapter, difficulty: 2,
        q: r.exercise.question, choices: r.exercise.choices, answer: r.exercise.correctIndex,
        example: r.exercise.dailyExample, explain: r.exercise.explanation,
      });
    } else setGenError(r?.error ?? "Ma najjamnech nsan3ou exercice ekher tawwa.");
  }

  if (finished || !q) {
    const correctCount = results.filter(Boolean).length;
    const total = session.questions.length;
    const note = gradeSession(results, total);
    const wrongQs = session.questions.filter((_, i) => results[i] === false);
    const xpEarned = correctCount * 10 + results.length * 2;
    return (
      <section aria-label="Résultat de la session" className="pop rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 text-center">
        <div className="text-5xl" aria-hidden>{correctCount === total && total > 0 ? "🏆" : correctCount >= total / 2 ? "🎉" : "🌱"}</div>
        <h2 className="mt-2 text-2xl font-extrabold">
          {correctCount === total && total > 0 ? "Kollhom s7a7! Enti نجمة ⭐" : "Kammalt el mission!"}
        </h2>
        <p className="mt-2 text-lg font-bold tabular-nums">
          {correctCount}/{total} s7a7{timed ? ` — Note: ${note}/20` : ""} · +{xpEarned} XP
        </p>
        <p className="mt-1 text-[var(--dim)]">
          {correctCount >= total / 2
            ? "Hakeka yetبna el naje7: série ba3d série. Erte7 chwaya w erja3 💛"
            : "El aghlat mouch فشل, houma el tari9. Aawedhom tawwa w bech tchouf el far9 🌱"}
        </p>
        <div className="mt-4 flex flex-col gap-2">
          {wrongQs.length > 0 && (
            <button type="button" onClick={() => props.onRetryMistakes(wrongQs)}
              className="rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-extrabold text-[var(--on-accent)]">
              🧹 Aawed el {wrongQs.length} ghalta tawwa
            </button>
          )}
          {props.onMoreGenerated && (
            <button type="button" disabled={genBusy} onClick={moreGenerated}
              className="rounded-[var(--radius)] bg-[var(--navy)] px-4 py-3 font-extrabold text-white disabled:opacity-50">
              {genBusy ? "نصنعو exercice jdid…" : "✨ Exercice jdid ekher (variant)"}
            </button>
          )}
          {genError && <p className="text-sm font-semibold text-[var(--red)]" role="alert">{genError}</p>}
          <button type="button" onClick={props.onExit}
            className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 font-extrabold">
            🏠 Erja3 lel Mission
          </button>
        </div>
        <details className="mt-4 text-left rounded-[var(--radius)] border border-[var(--border)] p-3">
          <summary className="cursor-pointer font-bold">Résultats par chapitre</summary>
          {[...new Set(session.questions.map(qq => `${qq.subject}|${qq.chapter}`))].map(key => {
            const indices = session.questions.map((qq, i) => `${qq.subject}|${qq.chapter}` === key ? i : -1).filter(i => i >= 0);
            const good = indices.filter(i => results[i] === true).length;
            return <p key={key} className="mt-2 text-sm">{key.split('|')[1]} : {good}/{indices.length} · {gradeSession(indices.map(i => results[i] === true), indices.length)}/20</p>;
          })}
        </details>
        <h3 className="mt-6 text-left text-lg font-extrabold">🔑 El corrigé kamel — el ajwiba w el تفسير</h3>
        <p className="text-left text-sm text-[var(--dim)]">7ell koll question bech tchouf el jawab el s7i7 w 3lech. El aghlat houma akber معلم.</p>
        <ul className="mt-2 space-y-2 text-left">
          {session.questions.map((qq, i) => {
            const ok = results[i] === true;
            const picked = picks[i];
            return (
              <li key={`${qq.id}-${i}`}>
                <details className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3">
                  <summary className="cursor-pointer font-semibold">
                    {ok ? "✅" : picked === undefined ? "⏱️" : "❌"} Q{i + 1}. {qq.q}
                  </summary>
                  <p className="mt-2 text-sm">
                    <strong className="text-[var(--green)]">El jawab el s7i7: {String.fromCharCode(65 + qq.answer)}. {qq.choices[qq.answer]}</strong>
                    {!ok && picked !== undefined && (
                      <span className="block text-[var(--red)]">Jawabek enti: {String.fromCharCode(65 + picked)}. {qq.choices[picked]}</span>
                    )}
                    {picked === undefined && <span className="block text-[var(--dim)]">Ma jawbtch 3liha (el wa9t wfa walla ma wasletch).</span>}
                  </p>
                  <p className="mt-1 text-sm">🌍 {qq.example}</p>
                  <p className="mt-1 text-sm">📏 {qq.explain}</p>
                </details>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  const revealed = selected !== null;
  const wasCorrect = revealed && selected === q.answer;
  const mm = Math.floor(secondsLeft / 60);
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section aria-label={session.title}>
      <div className="flex items-center justify-between gap-2 py-2">
        <h2 className="font-extrabold">{session.title}</h2>
        <button type="button" onClick={props.onExit} aria-label="Quitter la session"
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm font-bold">
          ✕ Okhrej
        </button>
      </div>
      <div className="flex items-center gap-2 text-sm font-bold text-[var(--dim)]">
        <span className="tabular-nums">Question {index + 1}/{session.questions.length}</span>
        {timed && <span className="tabular-nums" aria-label="Temps restant">⏱️ {mm}:{ss}</span>}
        <span>{subject?.icon} {subject?.short} · {q.chapter}</span>
        <span aria-label={`Difficulté ${q.difficulty} sur 3`}>{"★".repeat(q.difficulty)}{"☆".repeat(3 - q.difficulty)}</span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar"
        aria-valuenow={index + (revealed ? 1 : 0)} aria-valuemin={0} aria-valuemax={session.questions.length}
        aria-label="Avancement de la session">
        <div className="h-full bg-[var(--accent)] transition-all"
          style={{ width: `${((index + (revealed ? 1 : 0)) / session.questions.length) * 100}%` }} />
      </div>

      <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-lg font-bold leading-relaxed">{q.q}</p>
        {!revealed && (
          <button type="button" onClick={() => setShowHint((v) => !v)}
            className="mt-2 text-sm font-bold text-[var(--accent)] underline underline-offset-2">
            {showHint ? "Khbbi el indice" : "💡 A3tini indice (mثال mel 7ayat)"}
          </button>
        )}
        {showHint && !revealed && (
          <p className="pop mt-2 rounded-[var(--radius)] bg-[var(--bg)] p-3 text-sm">🌍 {q.example}</p>
        )}
        <ul className="mt-3 space-y-2">
          {q.choices.map((choice, i) => {
            const isAnswer = i === q.answer;
            const isPicked = i === selected;
            let cls = "border-[var(--border)] bg-[var(--bg)]";
            if (revealed && isAnswer) cls = "border-[var(--green)] bg-[var(--green)]/15";
            else if (revealed && isPicked) cls = "border-[var(--red)] bg-[var(--red)]/10";
            return (
              <li key={`${q.id}-${i}`}>
                <button type="button" disabled={revealed} onClick={() => choose(i)}
                  aria-label={`Choix ${String.fromCharCode(65 + i)}: ${choice}`}
                  className={`w-full rounded-[var(--radius)] border-2 px-4 py-3 text-left font-semibold ${cls} disabled:opacity-100`}>
                  <span className="mr-2 font-extrabold">{String.fromCharCode(65 + i)}.</span>
                  {choice}
                  {revealed && isAnswer ? " ✅" : revealed && isPicked ? " ❌" : ""}
                </button>
              </li>
            );
          })}
        </ul>

        {revealed && (
          <div className="pop mt-4 rounded-[var(--radius)] bg-[var(--bg)] p-4" role="status">
            <p className="font-extrabold">
              {wasCorrect
                ? PRAISE[(index + results.length) % PRAISE.length]
                : ENCOURAGE[(index + results.length) % ENCOURAGE.length]}
            </p>
            <p className="mt-2 text-sm"><strong>🌍 مثال mel 7ayat:</strong> {q.example}</p>
            <p className="mt-2 text-sm"><strong>📏 El تفسير w el 9a3da:</strong> {q.explain}</p>
            <button type="button" onClick={next}
              className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-extrabold text-[var(--on-accent)]">
              {index + 1 >= session.questions.length ? "🏁 Chouf el natija" : "➡️ El question elli ba3dha"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ── Moyenne simulator + Boss intro ───────────────────────────────────
function Simulator(props: { onBoss: () => void; onTest: (count: number, sid?: SubjectId) => void; onPredictedMock: () => void }) {
  const [testSubject, setTestSubject] = useState<SubjectId>("maths");
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [option, setOption] = useState("");
  const filled = COEFFICIENTS.filter((c) => marks[c.key] !== undefined && marks[c.key] !== "");
  const { moyenne, fg } = calculateBacScore(marks, option);

  return (
    <section aria-label="Boss level et simulateur de moyenne">
      <div className="rounded-[var(--radius)] bg-[var(--navy)] p-4 text-white">
        <h2 className="text-xl font-extrabold">👑 Boss Level — Examen blanc</h2>
        <p className="mt-1 text-sm opacity-90">
          20 questions mel koll el mawed, موزعة 7asb el coefficients, b wa9t 20 دقيقة.
          El natija 3la 20. Ma t5afch: el Boss yet3awed, w koll marra tet9addem.
        </p>
        <button type="button" onClick={props.onBoss}
          className="mt-3 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-extrabold text-[var(--on-accent)]">
          ⚔️ Abda el Boss Level
        </button>
      </div>

      <h2 className="mt-6 text-xl font-extrabold">Tests kamlin b wa9t w corrigé 🧪</h2>
      <p className="text-sm text-[var(--dim)]">
        Banque fiha {ALL_QUESTIONS.length} exercice. Koll test yetسحب mel banque, b wa9t,
        w fi el aخير tel9a el corrigé kamel: el jawab el s7i7 w el تفسير koll question.
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {([[10, "Test rapide", "10 min"], [20, "Test kamel", "20 min"], [40, "Grand test", "40 min"]] as [number, string, string][]).map(([n, label, sub]) => (
          <button key={n} type="button" onClick={() => props.onTest(n)}
            aria-label={`${label}, ${n} questions, ${sub}`}
            className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-3 text-sm font-bold">
            🧪 {label}
            <span className="block text-xs font-semibold text-[var(--dim)]">{n} questions · {sub} · /20</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor="test-subject">Matière du test</label>
        <select id="test-subject" value={testSubject}
          onChange={(e) => setTestSubject(e.target.value as SubjectId)}
          className="min-w-0 flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-3 font-semibold">
          {SUBJECTS.map((sub) => (
            <option key={sub.id} value={sub.id}>{sub.icon} {sub.label} ({COUNT_BY_SUBJECT.get(sub.id) ?? 0} ex.)</option>
          ))}
        </select>
        <button type="button" onClick={() => props.onTest(20, testSubject)}
          className="shrink-0 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-extrabold text-[var(--on-accent)]">
          ▶️ Test matière
        </button>
      </div>

      <button type="button" onClick={props.onPredictedMock}
        className="mt-4 w-full rounded-[var(--radius)] bg-[#6741d9] px-4 py-3 text-start font-extrabold text-white">
        📡 Examen blanc prédiction prof — 20 questions originales, 20 min, /20
        <span className="block text-xs font-semibold opacity-90">
          Inspiré des motifs publics des sujets tunisiens, corrigés calculés. Estimations honnêtes, jamais les vraies questions.
        </span>
      </button>

      <h2 className="mt-6 text-xl font-extrabold">Simulateur el moyenne 🧮</h2>
      <p className="text-sm text-[var(--dim)]">
        7ot el notes elli tetwa9a3hom (walla elli 3andek) w chouf el moyenne w el score FG.
        El hadaf el awel: moyenne ≥ 10. Beshwaya beshwaya, koll matière tzidha point tzid el koll.
      </p>
      <ul className="mt-3 space-y-2">
        {COEFFICIENTS.map((c) => (
          <li key={c.key} className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-2">
            <label htmlFor={`mark-${c.key}`} className="font-semibold">
              {c.label} <span className="text-xs text-[var(--dim)]">×{c.coef}</span>
            </label>
            <input id={`mark-${c.key}`} type="number" min={0} max={20} step={0.25}
              inputMode="decimal" placeholder="/20" aria-label={`Note ${c.label} sur 20`}
              value={marks[c.key] ?? ""}
              onChange={(e) => setMarks((m) => ({ ...m, [c.key]: e.target.value }))}
              className="w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-right font-bold tabular-nums" />
          </li>
        ))}
        <li className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-2">
          <label htmlFor="mark-option" className="font-semibold">
            Matière optionnelle <span className="text-xs text-[var(--dim)]">(points fou9 10 yetzedou)</span>
          </label>
          <input id="mark-option" type="number" min={0} max={20} step={0.25} inputMode="decimal"
            placeholder="/20" aria-label="Note matière optionnelle sur 20" value={option}
            onChange={(e) => setOption(e.target.value)}
            className="w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-right font-bold tabular-nums" />
        </li>
      </ul>
      <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-center" role="status">
        {moyenne === null ? (
          <p className="font-semibold text-[var(--dim)]">
            3ammar koll el notes ({filled.length}/{COEFFICIENTS.length}) bech tchouf el moyenne.
          </p>
        ) : (
          <>
            <p className="text-3xl font-extrabold tabular-nums">{moyenne.toFixed(2)}/20</p>
            <p className="mt-1 font-semibold">
              {moyenne >= 10 ? "🎉 Fou9 el 10 — hذي zone el naje7! Kamel tثبتها bel تكرار."
                : moyenne >= 7 ? "🌱 Bin 7 w 10: zone el contrôle — w b chwaya تكرار تنجم توصل lel 10 direct."
                : "🌱 Mazel el tari9, ama koll point yetربح bel pratique el yawmiya. Abda bel mawed el coef 3."}
            </p>
            {fg !== null && <p className="mt-1 text-sm text-[var(--dim)]">Score FG (orientation): <strong className="tabular-nums">{fg.toFixed(2)}</strong> = 4×MG + 1,5×Techno + 1,5×Maths + Physique + Français + Anglais</p>}
          </>
        )}
      </div>
    </section>
  );
}

// ── Prizer & Prizie page (Astra 7.5) ─────────────────────────────────
const OUTFITS = [
  { id: "elegant", icon: "🤵", label: "Élégant Prize2Pride", hint: "اللبسة الرسمية", unlock: () => true, lockHint: "" },
  { id: "tunisian", icon: "🇹🇳", label: "Traditionnel tunisien", hint: "جبّة / فرملة تونسية", unlock: () => true, lockHint: "" },
  { id: "graduation", icon: "🎓", label: "Graduation", hint: "روب التخرّج", unlock: (s: { total: number }) => s.total >= 10, lockHint: "كمّل 10 تمارين" },
  { id: "scientist", icon: "🔬", label: "Scientist", hint: "بلوزة المختبر", unlock: (s: { correct: number }) => s.correct >= 20, lockHint: "20 جواب صحيح" },
  { id: "sporty", icon: "🏃", label: "Sporty", hint: "لوك رياضي", unlock: (s: { total: number }) => s.total >= 30, lockHint: "كمّل 30 تمرين" },
  { id: "royal", icon: "👑", label: "Royal", hint: "ملكي فخم", unlock: (s: { level: number }) => s.level >= 3, lockHint: "اوصل Niveau 3" },
  { id: "future2030", icon: "🚀", label: "Future 2030", hint: "مستقبل 2030", unlock: (s: { level: number }) => s.level >= 4, lockHint: "اوصل Niveau 4" },
  { id: "superhero", icon: "🦸", label: "Superhero Teacher", hint: "أستاذ خارق", unlock: (s: { level: number }) => s.level >= 5, lockHint: "اوصل Niveau 5" },
  { id: "prize2pride", icon: "🏆", label: "Prize2Pride Gold", hint: "احتفال ذهبي", unlock: (s: { total: number }) => s.total >= 100, lockHint: "كمّل 100 تمرين" },
] as const;

function TeachersPage(props: {
  stats: {
    total: number; correct: number; level: number; streak: number;
    todayCount: number; mistakes: Question[];
  };
  dailyGoal: number;
  weakChapters: WeakChapter[];
  outfitUrls: Record<string, string>;
  selectedOutfit: Record<string, string>;
  generatedOutfits: { teacher: string; outfit: string; url: string }[];
  onChooseOutfit: (teacher: string, outfit: string) => void;
  onOpenChat: () => void;
  onAsk: (prompt: string) => void;
  onDaily: () => void;
  onMistakes: () => void;
  onWeakChapter: (subject: string, chapter: string) => void;
  onTest: () => void;
}) {
  const queryClient = useQueryClient();
  const [wardrobeTeacher, setWardrobeTeacher] = useState<"prizer" | "prizie">("prizer");
  const [dressing, setDressing] = useState<string | null>(null);
  const [dressError, setDressError] = useState("");
  const { stats } = props;
  const weakest = props.weakChapters[0];
  const remaining = Math.max(0, props.dailyGoal - stats.todayCount);

  const dress = useMutation({
    mutationFn: (a: { teacher: "prizer" | "prizie"; outfit: "tunisian" | "graduation" | "scientist" | "sporty" | "royal" | "future2030" | "superhero" | "prize2pride" }) =>
      api.dressTeacher(a),
    onSuccess: (r, a) => {
      if (r.ok) {
        props.onChooseOutfit(a.teacher, a.outfit);
        setDressError("");
      } else {
        setDressError(r.error ?? "");
      }
    },
    onError: () => setDressError("El lebssa ma wseltch tawwa. Aawed jarreb ba3d chwaya."),
    onSettled: () => {
      setDressing(null);
      queryClient.invalidateQueries({ queryKey: ["teacher-outfits"] });
    },
  });

  function pickOutfit(outfitId: string) {
    if (outfitId === "elegant") {
      props.onChooseOutfit(wardrobeTeacher, "elegant");
      return;
    }
    const already = props.generatedOutfits.some(
      (o) => o.teacher === wardrobeTeacher && o.outfit === outfitId,
    );
    if (already) {
      props.onChooseOutfit(wardrobeTeacher, outfitId);
      return;
    }
    setDressing(outfitId);
    setDressError("");
    dress.mutate({
      teacher: wardrobeTeacher,
      outfit: outfitId as "tunisian" | "graduation" | "scientist" | "sporty" | "royal" | "future2030" | "superhero" | "prize2pride",
    });
  }

  return (
    <section aria-label="Prizer et Prizie, professeurs Astra 7.5">
      <div className="overflow-hidden rounded-[var(--radius)] border-2 border-[#c9a227] bg-[#14213d] shadow">
        <div className="grid grid-cols-2">
          <figure className="relative">
            <img src={props.outfitUrls["prizer"] ?? prizerFull}
              alt="Prizer, professeur Astra 7.5 de 25 ans, en pied"
              className="h-80 w-full object-contain object-top sm:h-96" />
            <figcaption className="absolute bottom-2 start-2 rounded-full bg-black/55 px-2.5 py-1 text-sm font-extrabold text-white">
              👨‍🏫 Prizer · 25 ans
            </figcaption>
          </figure>
          <figure className="relative">
            <img src={props.outfitUrls["prizie"] ?? prizieFull}
              alt="Prizie, professeure Astra 7.5, en pied"
              className="h-80 w-full object-contain object-top sm:h-96" />
            <figcaption className="absolute bottom-2 start-2 rounded-full bg-black/55 px-2.5 py-1 text-sm font-extrabold text-white">
              👩‍🏫 Prizie
            </figcaption>
          </figure>
        </div>
        <div className="px-4 py-3 text-center">
          <h2 className="text-2xl font-extrabold text-white">Prizer &amp; Prizie — Astra 7.5 ✨</h2>
          <p className="mt-1 text-sm font-semibold text-[#f2c14e]">
            أساتذة Prize2Pride الرؤيويين لعالم 2030 — يحكيو بطلاقة بالعربية والفرنسية والإنجليزية،
            يعلّموك أي حاجة في الباك تقنية: الدروس، {ALL_QUESTIONS.length} تمرين بالتصحيح، التيستات، والامتحانات القديمة من 2000 لـ2026.
          </p>
          <button type="button" onClick={props.onOpenChat}
            className="mt-3 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3.5 text-lg font-extrabold text-[var(--on-accent)]">
            🎙️ احكي معاهم توا — صوت وإلا كتابة
          </button>
          <p className="mt-2 text-xs text-white/70">
            ديما حاضرين معاك في الصندوق الصغير تحت على اليمين، في أي مادة وأي تمرين. سكّرهم بـ ✕ ويرجعوا يستنّاوك.
          </p>
        </div>
      </div>

      <h3 className="mt-6 text-xl font-extrabold">خطة اليوم مع Prizer و Prizie 🗓️</h3>
      <p className="text-sm text-[var(--dim)]">
        {remaining > 0
          ? `باقيلك ${remaining} تمرين على هدف اليوم (${stats.todayCount}/${props.dailyGoal}).`
          : `كمّلت هدف اليوم ${props.dailyGoal}/${props.dailyGoal} 🎉 أي زيادة هي Bonus!`}
        {stats.streak > 0 ? ` سلسلة ${stats.streak} يوم 🔥` : ""}
      </p>
      <ol className="mt-2 space-y-2">
        <li>
          <button type="button" onClick={props.onMistakes} disabled={stats.mistakes.length === 0}
            className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-start font-bold disabled:opacity-50">
            1️⃣ 🧹 عاود أغلاطك ({stats.mistakes.length})
            <span className="block text-sm font-semibold text-[var(--dim)]">
              {stats.mistakes.length ? "الغلطة اللي تتعاود تولّي نقطة قوة" : "ما عندك حتى غلطة تستنى — برافو!"}
            </span>
          </button>
        </li>
        <li>
          {weakest ? (
            <button type="button" onClick={() => props.onWeakChapter(weakest.subject, weakest.chapter)}
              className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-start font-bold">
              2️⃣ 🎯 أضعف فصل: {weakest.chapter}
              <span className="block text-sm font-semibold text-[var(--dim)]">
                {weakest.subjectLabel} · {weakest.correct}/{weakest.total} صحاح — نخدموه مع بعضنا بشوية
              </span>
            </button>
          ) : (
            <button type="button" onClick={props.onDaily}
              className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-start font-bold">
              2️⃣ 🎯 Mission اليوم — 10 تمارين
              <span className="block text-sm font-semibold text-[var(--dim)]">باش نعرفوا نقاط قوتك وضعفك ونبنّيو الخطة</span>
            </button>
          )}
        </li>
        <li>
          <button type="button" onClick={props.onTest}
            className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-start font-bold">
            3️⃣ 🧪 Test سريع — 10 أسئلة بالوقت
            <span className="block text-sm font-semibold text-[var(--dim)]">نقطة على 20 وتصحيح كامل في الآخر</span>
          </button>
        </li>
      </ol>

      <h3 className="mt-6 text-xl font-extrabold">يعلّموك أي حاجة 📚</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {([
          ["📖 اشرحلي درس", "علّمني درس صعيب من أضعف فصل عندي، بمثال من الحياة اليومية أولا، وبعد القاعدة الرسمية خطوة بخطوة، وبعد اسألني سؤال."],
          ["🕰️ امتحان قديم 2000–2026", "علّمني من امتحان باك قديم من 2000 لـ2026: امش معايا في سؤال بأسلوب الامتحانات القديمة خطوة بخطوة، فسّر التصحيح بمثال من الحياة، وبعد أعطيني سؤال مشابه."],
          ["🧪 درّبني بسؤال", "درّبني توا بسؤال واحد من أضعف فصل عندي، واستنى جوابي وبعد صحّحلي بلطف."],
          ["📡 Exam Radar", "استعمل Exam Radar: شنوّة الفصول الأكثر احتمالاً والفخاخ اللي يحبّوها الأساتذة؟ رتّب أولوياتي ودرّبني بسؤال prédiction prof، وذكّرني إنها تقديرات موش ضمانات."],
          ["🎮 تحدّي ممتع", "اعملّي تحدّي ممتع: لعبة أسئلة سريعة بنقاط ونكتة صغيرة، سؤال بسؤال، شجّعني واحسب نقاطي."],
          ["🧮 المعدّل والـ Score", "فسّرلي كيفاش تتحسب المعدّل والـ Score FG في الباك تقنية بالمعاملات، بمثال بالأرقام، وقولّي وين نربح أكثر نقاط."],
        ] as [string, string][]).map(([label, prompt]) => (
          <button key={label} type="button" onClick={() => props.onAsk(prompt)}
            className="rounded-[var(--radius)] border border-[#c9a227]/60 bg-[#fdf3e3] px-3 py-3 font-extrabold text-[#14213d]">
            {label}
          </button>
        ))}
      </div>

      <h3 className="mt-6 text-xl font-extrabold">👗 خزانة الملابس — Fashion Fantasy</h3>
      <p className="text-sm text-[var(--dim)]">
        بدّل لبسة Prizer و Prizie وتفرهد بين الحصص! صور حقيقية كاملة الجسم، موش كرتون.
        بعض اللبسات يتفتحوا كمكافآت كي تكمّل الميسيونات والتيستات 🏅
      </p>
      <div className="mt-2 flex gap-2" role="group" aria-label="Choisir le professeur à habiller">
        {([["prizer", "👨‍🏫 Prizer"], ["prizie", "👩‍🏫 Prizie"]] as ["prizer" | "prizie", string][]).map(([teacher, label]) => (
          <button key={teacher} type="button" aria-pressed={wardrobeTeacher === teacher}
            onClick={() => setWardrobeTeacher(teacher)}
            className={`flex-1 rounded-full px-4 py-2.5 font-extrabold ${wardrobeTeacher === teacher ? "bg-[#14213d] text-[#f2c14e]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {label}
          </button>
        ))}
      </div>
      {dressError && <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">{dressError}</p>}
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {OUTFITS.map((outfit) => {
          const unlocked = outfit.unlock(stats);
          const selected = (props.selectedOutfit[wardrobeTeacher] ?? "elegant") === outfit.id;
          const generated = outfit.id === "elegant" || props.generatedOutfits.some(
            (o) => o.teacher === wardrobeTeacher && o.outfit === outfit.id,
          );
          return (
            <li key={outfit.id}>
              <button type="button" disabled={!unlocked || dressing !== null}
                onClick={() => pickOutfit(outfit.id)}
                aria-pressed={selected}
                aria-label={`${outfit.label}${unlocked ? "" : ` — مقفلة: ${outfit.lockHint}`}`}
                className={`h-full w-full rounded-[var(--radius)] border-2 px-2 py-3 text-center ${
                  selected
                    ? "border-[#c9a227] bg-[#fdf3e3] text-[#14213d]"
                    : "border-[var(--border)] bg-[var(--surface)]"
                } disabled:opacity-50`}>
                <span className="block text-3xl" aria-hidden>{unlocked ? outfit.icon : "🔒"}</span>
                <span className="mt-1 block text-sm font-extrabold leading-tight">{outfit.label}</span>
                <span className="block text-xs font-semibold text-[var(--dim)]">
                  {dressing === outfit.id
                    ? "نلبّسوا… ⏳"
                    : selected
                      ? "لابسها توا ✨"
                      : unlocked
                        ? generated ? outfit.hint : `${outfit.hint} · جرّبها`
                        : outfit.lockHint}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-center text-xs text-[var(--dim)]">
        أول مرة تختار لبسة، تتصنع الصورة الحقيقية وتتحفظ — بعدها تولّي ديما جاهزة.
      </p>
    </section>
  );
}

// ── Progress ─────────────────────────────────────────────────────────
function Progress(props: {
  stats: {
    total: number; correct: number; xp: number; level: number; streak: number;
    mastered: number; mistakes: Question[];
    last7: { label: string; count: number; correct: number }[];
    bySubject: Map<string, { total: number; correct: number }>;
  };
  badges: { icon: string; label: string; hint: string; got: boolean }[];
  dailyGoal: number; studentName: string;
  chaptersDoneCount: number; chaptersTotal: number;
  onSave: (goal: number, name: string) => Promise<boolean>;
  onReset: () => void;
  generatedOutfits: { teacher: string; outfit: string; url: string }[];
}) {
  const [name, setName] = useState(props.studentName);
  const [goal, setGoal] = useState(props.dailyGoal);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setName(props.studentName); }, [props.studentName]);
  useEffect(() => { setGoal(props.dailyGoal); }, [props.dailyGoal]);
  const maxDay = Math.max(1, ...props.stats.last7.map((d) => d.count));
  const acc = props.stats.total ? Math.round((props.stats.correct / props.stats.total) * 100) : 0;

  return (
    <section aria-label="Progression">
      <h2 className="py-3 text-xl font-extrabold">El progress mta3ek 📈</h2>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          [`⭐ ${props.stats.level}`, "Niveau"],
          [`${props.stats.xp} XP`, "Points"],
          [`🔥 ${props.stats.streak}`, "Jours de suite"],
          [`${props.stats.total}`, "Exercices"],
          [`${acc}%`, "S7a7"],
          [`${props.stats.mastered}/${ALL_QUESTIONS.length}`, "Maîtrisées"],
        ].map(([v, l]) => (
          <div key={l} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="text-lg font-extrabold tabular-nums">{v}</p>
            <p className="text-xs text-[var(--dim)]">{l}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm font-semibold">
        Chapitres révisés: {props.chaptersDoneCount}/{props.chaptersTotal} ·
        Aghlat تستنى el إعادة: {props.stats.mistakes.length}
      </p>

      <h3 className="mt-5 font-extrabold">A5er 7 ayyam</h3>
      <div className="mt-2 flex items-end gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        role="img" aria-label={`Exercices par jour: ${props.stats.last7.map((d) => `${d.label} ${d.count}`).join(", ")}`}>
        {props.stats.last7.map((d, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-xs font-bold tabular-nums">{d.count}</span>
            <div className="w-full rounded-t bg-[var(--accent)]" style={{ height: `${8 + (d.count / maxDay) * 72}px` }} />
            <span className="text-xs text-[var(--dim)]">{d.label}</span>
          </div>
        ))}
      </div>

      <h3 className="mt-5 font-extrabold">B koll matière</h3>
      <ul className="mt-2 space-y-2">
        {SUBJECTS.map((s) => {
          const st = props.stats.bySubject.get(s.id);
          const pct = st && st.total ? Math.round((st.correct / st.total) * 100) : 0;
          return (
            <li key={s.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <div className="flex justify-between text-sm font-bold">
                <span>{s.icon} {s.short}</span>
                <span className="tabular-nums">{st?.total ?? 0} ex. · {pct}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                <div className="h-full" style={{ width: `${pct}%`, background: s.color }} />
              </div>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-6 font-extrabold">Réglages ⚙️</h3>
      <div className="mt-2 space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <div>
          <label htmlFor="student-name" className="text-sm font-bold">Esmek el awel (bech nناديوك bih)</label>
          <input id="student-name" type="text" maxLength={40} value={name}
            onChange={(e) => setName(e.target.value)} placeholder="Prénom (facultatif)"
            className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2" />
        </div>
        <div>
          <label htmlFor="daily-goal" className="text-sm font-bold">
            Objectif koll nhar: {goal} exercices
          </label>
          <input id="daily-goal" type="range" min={5} max={60} step={5} value={goal}
            onChange={(e) => setGoal(Number(e.target.value))} className="w-full" />
          <p className="text-xs text-[var(--dim)]">El mouhem el استمرارية: 10 koll nhar a7sen men 100 marra wa7da w ba3d توقف.</p>
        </div>
        <button type="button"
          onClick={async () => { setSaved(await props.onSave(goal, name)); }}
          className="w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-extrabold text-[var(--on-accent)]">
          💾 Sajjel
        </button>
        {saved && <p className="text-sm font-semibold text-[var(--green)]" role="status">Tsajjel! Bravo 🎉</p>}
        {!confirmReset ? (
          <button type="button" onClick={() => setConfirmReset(true)}
            className="w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 text-sm font-bold text-[var(--red)]">
            Aawed men el awel (effacer le progress)
          </button>
        ) : (
          <div className="flex gap-2">
            <button type="button" onClick={() => { props.onReset(); setConfirmReset(false); }}
              className="flex-1 rounded-[var(--radius)] bg-[var(--red)] px-4 py-2 font-extrabold text-white">
              Eyy, aawed men el awel
            </button>
            <button type="button" onClick={() => setConfirmReset(false)}
              className="flex-1 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-extrabold">
              Le, khalli koll chay
            </button>
          </div>
        )}
      </div>

      <ProgressBackup />
      <DownloadPackageCard generatedOutfits={props.generatedOutfits} />
    </section>
  );
}

// ── Bibliothèque de connaissances (toutes matières) ──────────────────
function KnowledgeLibrary(props: {
  onPractice: (subject: SubjectId, chapter: string) => void;
  onAsk: (prompt: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SubjectId | "all">("all");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const hits = query.trim()
    ? retrieveKnowledge(query, [], 12)
    : SUBJECTS.flatMap((s) => s.chapters.map((chapter) => ({
        subject: s.id, subjectLabel: s.label, chapter, score: 0,
        fiche: KNOWLEDGE[`${s.id}|${chapter}`] as NonNullable<(typeof KNOWLEDGE)[string]>,
        course: COURSES[`${s.id}|${chapter}`],
        examples: [],
      })));
  const shown = hits.filter((h) => filter === "all" || h.subject === filter);
  return (
    <section aria-label="Bibliothèque de connaissances">
      <h2 className="py-3 text-xl font-extrabold">🧠 Bibliothèque el ma3rifa — Bac Technique en toutes matières</h2>
      <p className="text-sm text-[var(--dim)]">
        {KNOWLEDGE_FICHE_COUNT} fiches, {KNOWLEDGE_ITEM_COUNT} définitions, formules, méthodes,
        types de questions et pièges — koll chapitre, koll matière. Lawwej b kelma (français,
        derja, عربي, English): Prizer w Prizie yesta3mlou nafs el fiches ki y3allmouk.
      </p>
      <label className="sr-only" htmlFor="knowledge-search">Rechercher dans la base de connaissances</label>
      <input id="knowledge-search" type="search" value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Lawwej: logarithme, GRAFCET, dosage, مقال, passive…"
        className="mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold" />
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par matière">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1.5 text-sm font-extrabold ${filter === "all" ? "bg-[#6741d9] text-white" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
          Koll el mawed
        </button>
        {SUBJECTS.map((s) => (
          <button key={s.id} type="button" aria-pressed={filter === s.id} onClick={() => setFilter(s.id)}
            className={`rounded-full px-3 py-1.5 text-sm font-extrabold ${filter === s.id ? "bg-[#6741d9] text-white" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {s.icon} {s.short}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm font-semibold text-[var(--dim)]" role="status">
        {shown.length} fiche{shown.length === 1 ? "" : "s"}{query.trim() ? ` lel recherche « ${query.trim()} »` : ""}
      </p>
      <ul className="mt-2 space-y-2">
        {shown.map((h) => {
          const key = `${h.subject}|${h.chapter}`;
          const radar = radarForChapter(h.subject, h.chapter);
          const open = openKey === key;
          return (
            <li key={key} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
              <button type="button" aria-expanded={open}
                onClick={() => setOpenKey(open ? null : key)}
                className="w-full text-start">
                <span className="font-extrabold">{h.chapter}</span>
                <span className="block text-xs font-bold text-[var(--dim)]">
                  {h.subjectLabel}
                  {radar ? ` · 📡 ${RADAR_LABEL_TEXT[radar.label]} (priorité éditoriale)` : ""}
                </span>
              </button>
              {open && (
                <div className="pop mt-2 space-y-2 text-sm leading-relaxed">
                  {h.course && <p><strong>🌍 مثال mel 7ayat:</strong> {h.course.ex}</p>}
                  <p><strong>📖 Définitions:</strong> {h.fiche.definitions.join(" · ")}</p>
                  <p><strong>📐 Formules:</strong> {h.fiche.formulas.join(" · ")}</p>
                  <p><strong>🪜 Méthodes:</strong> {h.fiche.methods.join(" · ")}</p>
                  <p><strong>🎯 Types de questions au bac:</strong> {h.fiche.questionTypes.join(" · ")}</p>
                  <p><strong>🪤 Pièges des professeurs:</strong> {h.fiche.traps.join(" · ")}</p>
                  {h.examples.map((q) => (
                    <p key={q.id} className="rounded-[var(--radius)] bg-[var(--bg)] p-2.5">
                      ✏️ <span dir="auto">{q.q}</span><br />
                      ✅ <strong dir="auto">{q.choices[q.answer]}</strong> — {q.explain}
                    </p>
                  ))}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button type="button" onClick={() => props.onPractice(h.subject, h.chapter)}
                      className="rounded-full bg-[var(--navy)] px-3 py-1.5 font-extrabold text-white">
                      ▶️ Entraîner ce chapitre
                    </button>
                    <button type="button"
                      onClick={() => props.onAsk(`علّمني ${h.chapter} (${h.subjectLabel}) من fiche المعرفة: مثال من الحياة أولا، تعريف، قاعدة رسمية، مثال مصحّح، فخ الأساتذة، وبعد سؤال mini-quiz. اسألني أسئلة موجّهة وخلّيني نجرّب.`)}
                      className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-extrabold text-[var(--on-accent)]">
                      🎙️ Prizer &amp; Prizie y3allmouni
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && (
        <p className="mt-4 text-center font-semibold text-[var(--dim)]">
          Ma l9ina hata fiche b el kelma hethi. Jarreb esm el chapitre walla el matière,
          walla es2el Prizer w Prizie bel مايك 🎙️
        </p>
      )}
    </section>
  );
}

// ── Teacher Mind / Exam Radar ────────────────────────────────────────
function ExamRadar(props: {
  weakChapters: WeakChapter[];
  onPredicted: () => void;
  onPredictedMock: () => void;
  onPractice: (subject: SubjectId, chapter: string) => void;
  onAsk: (prompt: string) => void;
}) {
  const [filter, setFilter] = useState<SubjectId | "all">("all");
  const priorities = radarPriorities(props.weakChapters, 5);
  const rows = CHAPTER_RADAR
    .filter((r) => filter === "all" || r.subject === filter)
    .sort((a, b) => b.score - a.score);
  const mind = TEACHER_MIND.find((m) => m.subject === filter);
  return (
    <section aria-label="Teacher Mind et Exam Radar">
      <div className="rounded-[var(--radius)] border-2 border-[#c9a227] bg-[#14213d] p-4 text-white">
        <h2 className="text-xl font-extrabold">📡 Teacher Mind / Exam Radar</h2>
        <p className="mt-1 text-sm font-semibold text-[#f2c14e]">
          Kifeh yfakkrou asatdhet el Bac Technique el tounesiyyin: chnowa y7ebbou ye9tar7ou,
          el méthodes w el fakhakh elli lazem tet3allemhom.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-white/85">
          ⚖️ {RADAR_DISCLAIMER} Ma na9rawch el afkar w ma na3rfouch as2ilet el examen el jey:
          na9raw el motifs el 3amma mel programme el rasmi w el sujets w el devoirs el
          manshoura ({SOURCE_INDEX.length} sources fi el index), w nsan3ou exercices originaux
          b nafs el style.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={props.onPredicted}
            className="rounded-[var(--radius)] bg-[var(--accent)] px-3 py-3 font-extrabold text-[var(--on-accent)]">
            🎯 Mission prédiction el youm (10)
          </button>
          <button type="button" onClick={props.onPredictedMock}
            className="rounded-[var(--radius)] bg-[#c9a227] px-3 py-3 font-extrabold text-[#14213d]">
            📡 Examen blanc prédiction (20)
          </button>
        </div>
        <p className="mt-2 text-xs text-white/70">
          {PREDICTED_QUESTIONS.length} exercices originaux « prédiction prof » b corrigés calculés,
          étiquetés fi el énoncé. Estimations, jamais des garanties.
        </p>
      </div>

      <h3 className="mt-5 text-lg font-extrabold">🎯 Priorités mta3ek: chapitres faibles × priorités éditoriales</h3>
      <ol className="mt-2 space-y-2">
        {priorities.map((r, i) => (
          <li key={`${r.subject}|${r.chapter}`}>
            <button type="button" onClick={() => props.onPractice(r.subject, r.chapter)}
              className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-start">
              <span className="font-extrabold">{i + 1}. {r.chapter}</span>
              <span className="block text-xs font-bold text-[var(--accent)]">
                {r.subjectLabel} · {RADAR_LABEL_TEXT[r.label]}{r.weak ? " · chapitre faible mta3ek 🎯" : ""}
              </span>
              <span className="block text-sm text-[var(--dim)]">El asatdha y7ebbou: {r.teacherLove}</span>
            </button>
          </li>
        ))}
      </ol>
      <button type="button"
        onClick={() => props.onAsk("استعمل Exam Radar واشرحلي أولوياتي: الفصول الضعيفة × الأكثر احتمالاً، الفخاخ اللي يحبّوها الأساتذة، وخطة اليوم مع mission prédiction. ذكّرني إنها تقديرات موش ضمانات.")}
        className="mt-3 w-full rounded-[var(--radius)] bg-[var(--navy)] px-4 py-3 font-extrabold text-white">
        🎙️ Prizer &amp; Prizie yfassrouli el Radar w ykhattou ma3aya
      </button>

      <h3 className="mt-6 text-lg font-extrabold">🧠 Kifeh yfakkrou el asatdha, matière b matière</h3>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filtrer le radar par matière">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1.5 text-sm font-extrabold ${filter === "all" ? "bg-[#14213d] text-[#f2c14e]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
          Koll el mawed
        </button>
        {SUBJECTS.map((s) => (
          <button key={s.id} type="button" aria-pressed={filter === s.id} onClick={() => setFilter(s.id)}
            className={`rounded-full px-3 py-1.5 text-sm font-extrabold ${filter === s.id ? "bg-[#14213d] text-[#f2c14e]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {s.icon} {s.short}
          </button>
        ))}
      </div>
      {mind && (
        <div className="mt-3 space-y-2 rounded-[var(--radius)] border border-[#c9a227]/60 bg-[#fdf3e3] p-4 text-sm leading-relaxed text-[#14213d]">
          <p><strong>🧠 El 3a9liya:</strong> {mind.mindset}</p>
          <p><strong>🎯 Formats favoris:</strong> {mind.favouriteFormats.join(" · ")}</p>
          <p><strong>✍️ Habitudes de correction:</strong> {mind.markingHabits.join(" · ")}</p>
          <p><strong>🪜 Progression de difficulté:</strong> {mind.difficultyProgression}</p>
        </div>
      )}
      <ul className="mt-3 space-y-2">
        {rows.map((r) => (
          <li key={`${r.subject}|${r.chapter}`}
            className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="font-extrabold">{r.chapter}</p>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                r.label === "very-likely" ? "bg-[#c0392b] text-white"
                : r.label === "likely" ? "bg-[#e8590c] text-white" : "bg-[var(--border)]"}`}>
                {RADAR_LABEL_TEXT[r.label]}
              </span>
            </div>
            <p className="text-xs font-bold text-[var(--dim)]">{r.subjectLabel} · {r.rotation}</p>
            <p className="mt-1.5 text-sm">🎯 El asatdha y7ebbou: {r.teacherLove}</p>
            <button type="button" onClick={() => props.onPractice(r.subject, r.chapter)}
              className="mt-2 rounded-full bg-[var(--navy)] px-3 py-1.5 text-sm font-extrabold text-white">
              ▶️ Entraîner ce chapitre
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-[var(--dim)]">
        📚 Sources w inspiration: {SOURCE_INDEX.length} liens publics fi page « Sujets »
        (programme officiel, sujets/corrigés publiés, devoirs de synthèse publiés) — liens
        seulement, aucun contenu copié. El index yekber koll 3am, w el SaaS yekber ma3ah.
      </p>
    </section>
  );
}
