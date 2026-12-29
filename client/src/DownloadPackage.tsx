import { useState } from "react";
import {
  SUBJECTS, QUESTIONS as CURATED_QUESTIONS, PAST_PAPERS, OLD_PAPERS, COEFFICIENTS,
} from "./data";
import { EXTRA_QUESTIONS } from "./bank";
import { GENERATED_QUESTIONS } from "./generators";
import { COURSES } from "./courses";
import { KNOWLEDGE, KNOWLEDGE_FICHE_COUNT, KNOWLEDGE_ITEM_COUNT } from "./knowledge";
import { CHAPTER_RADAR, TEACHER_MIND, SOURCE_INDEX, PREDICTED_QUESTIONS } from "./radar";
import { buildProjectPackage, downloadBlob } from "./exportPackage";
import { buildStandaloneHtml } from "./standalone";
import { api } from "./api";
import prizerFull from "./assets/prizer.webp";
import prizieFull from "./assets/prizie.webp";
import prizerFace from "./assets/prizer-face.webp";
import prizieFace from "./assets/prizie-face.webp";

const ALL_QUESTIONS = [...CURATED_QUESTIONS, ...EXTRA_QUESTIONS, ...GENERATED_QUESTIONS];
const LESSON_COUNT = SUBJECTS.reduce(
  (n, s) => n + s.chapters.reduce(
    (m, ch) => m + 1 + Math.min(10, ALL_QUESTIONS.filter(
      (q) => q.subject === s.id && q.chapter === ch).length), 0), 0);

/** Fetch an image and return a downscaled JPEG data URL for embedding. */
async function imageDataUrl(url: string, maxHeight: number): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  const blob = await res.blob();
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, maxHeight / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx2d = canvas.getContext("2d");
  if (!ctx2d) throw new Error("canvas");
  ctx2d.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

type OutfitName =
  | "tunisian" | "graduation" | "scientist" | "sporty"
  | "royal" | "future2030" | "superhero" | "prize2pride";

// Founder cards (owner-verified on the server before anything builds):
// 1) Standalone academy: ONE self-contained HTML file for the student in
//    Tunisia — opens straight into learning, absolutely no account,
//    sign-up, sign-in or waitlist prompt, works offline, progress saved
//    on her phone. Prizer & Prizie are linked to all embedded data and
//    talk through the microphone; wardrobe photos are pre-made here and
//    embedded in the file.
// 2) Project code package ZIP for further development/hosting.
export function DownloadPackageCard(props: {
  generatedOutfits?: { teacher: string; outfit: string; url: string }[];
}) {
  const [busy, setBusy] = useState<"" | "standalone" | "zip">("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const courseCount = Object.keys(COURSES).length;

  async function downloadStandalone() {
    if (busy) return;
    setBusy("standalone");
    setStatus("");
    setError("");
    try {
      const gate = await api.checkFounder({});
      if (!gate.ok) {
        setError(gate.error ?? "This download is for the founder only.");
        return;
      }
      // Pre-make the core wardrobe photos now (once, cached on the
      // server) so the standalone file contains them ready-made.
      const core: { teacher: "prizer" | "prizie"; outfit: OutfitName }[] = [
        { teacher: "prizer", outfit: "tunisian" }, { teacher: "prizie", outfit: "tunisian" },
        { teacher: "prizer", outfit: "graduation" }, { teacher: "prizie", outfit: "graduation" },
        { teacher: "prizer", outfit: "royal" }, { teacher: "prizie", outfit: "royal" },
        { teacher: "prizer", outfit: "prize2pride" }, { teacher: "prizie", outfit: "prize2pride" },
      ];
      const known = new Map(
        (props.generatedOutfits ?? []).map((o) => [`${o.teacher}|${o.outfit}`, o.url]));
      let done = 0;
      for (const item of core) {
        const key = `${item.teacher}|${item.outfit}`;
        if (!known.has(key)) {
          setStatus(`⏳ Preparing Prizer & Prizie wardrobe photos (${done + 1}/${core.length})… this happens once, then they are cached.`);
          try {
            const r = await api.dressTeacher(item);
            if (r.ok && r.url) known.set(key, r.url);
          } catch { /* outfit photo skipped; file still builds */ }
        }
        done++;
      }
      setStatus("⏳ Packing the whole academy into one file…");
      const outfits: { teacher: string; outfit: string; dataUrl: string }[] = [];
      for (const [key, url] of known) {
        const [teacher = "", outfit = ""] = key.split("|");
        try {
          outfits.push({ teacher, outfit, dataUrl: await imageDataUrl(url, 900) });
        } catch { /* skip unfetchable photo */ }
      }
      const html = buildStandaloneHtml({
        subjects: SUBJECTS,
        questions: ALL_QUESTIONS,
        courses: COURSES,
        knowledge: KNOWLEDGE,
        radar: CHAPTER_RADAR,
        teacherMind: TEACHER_MIND,
        sourceIndex: SOURCE_INDEX,
        coefficients: COEFFICIENTS,
        pastPapers: PAST_PAPERS,
        oldPapers: OLD_PAPERS,
        images: {
          prizer: await imageDataUrl(prizerFull, 1100),
          prizie: await imageDataUrl(prizieFull, 1100),
          prizerFace: await imageDataUrl(prizerFace, 256),
          prizieFace: await imageDataUrl(prizieFace, 256),
        },
        outfits,
        exportedOn: new Date().toISOString().slice(0, 10),
      });
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const stamp = new Date().toISOString().slice(0, 10);
      downloadBlob(blob, `prize2pride-academy-standalone-${stamp}.html`);
      const mb = (blob.size / (1024 * 1024)).toFixed(1);
      setStatus(
        `✅ Standalone academy downloaded (${mb} MB, one file): ${ALL_QUESTIONS.length} exercises, ` +
        `${LESSON_COUNT} lessons, ${KNOWLEDGE_FICHE_COUNT} knowledge fiches, Exam Radar, tests /20, Boss exam, simulator, and Prizer & Prizie with ` +
        `${outfits.length} pre-made wardrobe photos. Send this file to the student as a ` +
        `WhatsApp/Messenger DOCUMENT (not a photo, not a link). She taps it, it opens in her ` +
        `phone browser straight into learning — no account, no sign-up, no sign-in, nothing ` +
        `to join — and it keeps working offline, saving her progress on her phone. ` +
        `If Messenger preview blocks it, tell her: download the file, then open it with Chrome.`,
      );
    } catch {
      setError("The standalone file could not be built just now. Please try again in a moment.");
    } finally {
      setBusy("");
    }
  }

  async function download() {
    if (busy) return;
    setBusy("zip");
    setStatus("");
    setError("");
    try {
      const snapshot = await api.getProjectPackage({});
      if (!snapshot.ok) {
        setError(snapshot.error ?? "This package is for the founder only.");
        return;
      }
      const outfits = props.generatedOutfits ?? [];
      const result = await buildProjectPackage({
        sourceFiles: snapshot.files,
        snapshotDate: snapshot.snapshotDate,
        exerciseCount: ALL_QUESTIONS.length,
        courseCount,
        contentJson: [
          { path: "content/exercises.json", value: ALL_QUESTIONS },
          { path: "content/courses.json", value: COURSES },
          { path: "content/knowledge-fiches.json", value: KNOWLEDGE },
          { path: "content/exam-radar.json", value: { chapters: CHAPTER_RADAR, teacherMind: TEACHER_MIND, sourceIndex: SOURCE_INDEX } },
          { path: "content/subjects.json", value: SUBJECTS },
          {
            path: "content/papers-and-coefficients.json",
            value: { pastPapers: PAST_PAPERS, oldPapers: OLD_PAPERS, coefficients: COEFFICIENTS },
          },
        ],
        assetUrls: [
          { path: "client/src/assets/prizer.webp", url: prizerFull },
          { path: "client/src/assets/prizie.webp", url: prizieFull },
          { path: "client/src/assets/prizer-face.webp", url: prizerFace },
          { path: "client/src/assets/prizie-face.webp", url: prizieFace },
          ...outfits.map((o) => ({
            path: `assets/outfits/${o.teacher}-${o.outfit}.webp`,
            url: o.url,
          })),
        ],
      });
      const stamp = new Date().toISOString().slice(0, 10);
      downloadBlob(result.blob, `prize2pride-academy-code-${stamp}.zip`);
      const mb = (result.blob.size / (1024 * 1024)).toFixed(1);
      setStatus(
        `✅ Package downloaded: ${result.fileCount} files, ${mb} MB — whole code, ` +
        `${ALL_QUESTIONS.length} exercises, ${courseCount} courses, Prizer & Prizie prompts and photos, ` +
        `plus a README to develop it further with ChatGPT and host it standalone (no account for the student).` +
        (result.skippedAssets.length
          ? ` Note: ${result.skippedAssets.length} photo(s) could not be fetched and were skipped.`
          : ""),
      );
    } catch {
      setError("The package could not be built just now. Please try again in a moment.");
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <section
        aria-label="Download standalone academy, no account"
        className="mt-3 rounded-[var(--radius)] border-2 border-[#c9a227] bg-[#14213d] p-4 shadow"
      >
        <h2 className="text-lg font-extrabold text-white">
          📱 Founder — Download standalone academy (no account)
        </h2>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-[#f2c14e]">
          ONE self-contained file for the student in Tunisia. Send it as a
          WhatsApp/Messenger document: she taps it and opens straight into
          learning — absolutely no account prompt, no sign-up, no sign-in,
          no waitlist. Works offline after download; her progress, XP,
          streaks and badges save on her phone.
        </p>
        <p className="mt-1 text-sm leading-relaxed text-white/85">
          Inside: all subjects, {ALL_QUESTIONS.length} exercises with answer
          keys and Tunisian-dialect explanations (hundreds per subject, including{" "}
          {PREDICTED_QUESTIONS.length} original teacher-prediction exercises),{" "}
          {KNOWLEDGE_FICHE_COUNT} knowledge fiches ({KNOWLEDGE_ITEM_COUNT} definitions,
          formulas, methods, question types, traps), the Teacher Mind / Exam Radar
          with honest probability estimates, a growing public source index,{" "}
          {LESSON_COUNT} lessons ({courseCount} written courses + worked
          examples + mini-quizzes), timed 10/20/40 tests scored /20 with
          full corrections, daily missions, spaced repetition, Boss mock
          exam, score simulator, old-exam links — and Prizer &amp; Prizie
          full-body in their pop-out panel (✕ closes to the little box),
          linked to all of this embedded baccalaureate data, teaching with
          fun, jokes and encouragement, talking in real time through her
          phone microphone in Arabic, French and English (text always
          available), with pre-made wardrobe outfits included.
        </p>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-white/70">
          Two levels, honestly: (1) this standalone file needs no account
          and no internet — Prizer &amp; Prizie teach from the embedded
          data with mic + jokes; (2) a true live AI brain linked to an
          account needs a small hosted backend with your own AI API key
          (the student still needs no account) — the code package README
          below describes exactly that. Roadmap: send her this file first,
          then we keep developing and augmenting the SaaS in later builds.
        </p>
        <button
          type="button"
          onClick={downloadStandalone}
          disabled={busy !== ""}
          aria-label="Download standalone academy HTML file, no account"
          className="mt-3 w-full rounded-[var(--radius)] bg-[#c9a227] px-4 py-3.5 text-base font-extrabold text-[#14213d] shadow disabled:opacity-60"
        >
          {busy === "standalone"
            ? "⏳ Building her academy file…"
            : "⬇️ Download standalone academy (.html — no account)"}
        </button>
      </section>

      <section
        aria-label="Download project code package"
        className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow"
      >
        <h2 className="text-lg font-extrabold">
          📦 Founder — Download project code package
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          One ZIP with the whole Prize2Pride project: frontend, backend,
          {" "}{ALL_QUESTIONS.length} exercises, {courseCount} courses,{" "}
          {KNOWLEDGE_FICHE_COUNT} knowledge fiches, Exam Radar + source index, tests,
          Prizer &amp; Prizie prompts and photos — plus a README explaining
          the architecture, how to develop it further with ChatGPT, and how
          to host it standalone with a live AI backend so the student opens
          one link with no account and no sign-up. Founder only; no
          secrets, no API keys, no database, no private student data inside.
        </p>
        <button
          type="button"
          onClick={download}
          disabled={busy !== ""}
          aria-label="Download project code package ZIP"
          className="mt-3 w-full rounded-[var(--radius)] bg-[var(--navy)] px-4 py-3.5 text-base font-extrabold text-white shadow disabled:opacity-60"
        >
          {busy === "zip" ? "⏳ Packing the whole project…" : "⬇️ Download project code package (.zip)"}
        </button>
      </section>

      {status && (
        <p className="mt-2 text-sm font-semibold leading-relaxed" role="status">
          {status}
        </p>
      )}
      {error && (
        <p className="mt-2 text-sm font-bold text-[var(--red)]" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
