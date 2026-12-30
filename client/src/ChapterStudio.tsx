import { useEffect, useMemo, useState } from 'react';
import {
  chapterSlug,
  createChapterHTML,
  createChapterIndexHTML,
  validateChapterDraft,
  type ChapterDraft,
  type LocalizedText,
  type SourceActivity,
  type StudioExercise,
  type StudioField,
  type StudioLang,
  type StudioQuiz,
  type StudioGlossary,
} from './chapterStudioPackage';
import { downloadBlob } from './exportPackage';

const LANGS: StudioLang[] = ['fr', 'en', 'ar'];
const FIELDS: { key: StudioField; label: string }[] = [
  { key: 'chapterQuestion', label: 'Question du chapitre' },
  { key: 'prerequisites', label: 'Prérequis et rappel' },
  { key: 'recipe', label: 'Recette de résolution' },
  { key: 'essential', label: 'Idée essentielle' },
  { key: 'full', label: 'Explication complète' },
  { key: 'deep', label: 'Pour approfondir' },
  { key: 'lifeExample', label: 'Analogie de la vie quotidienne' },
  { key: 'definition', label: 'Définition scientifique' },
  { key: 'formulaUnits', label: 'Formules, unités, signes et cohérence' },
  { key: 'workedExample', label: 'Exemple travaillé' },
  { key: 'interactiveNote', label: 'Démonstration interactive (ou expliquer pourquoi inutile)' },
  { key: 'originalExamProblem', label: 'Problème original au style du bac' },
  { key: 'recap', label: 'Fiche de révision d’une page' },
];
const blank = (): LocalizedText => ({ ar: '', fr: '', en: '' });
const emptyContent = (): Record<StudioField, LocalizedText> => Object.fromEntries(FIELDS.map(({ key }) => [key, blank()])) as Record<StudioField, LocalizedText>;
function newExercise(n = 1): StudioExercise {
  return {
    id: `exercise-${n}`, title: blank(), sourceActivityIds: [], given: blank(), simple: blank(), hint: blank(),
    steps: [blank()], units: blank(), examAnswer: blank(), trap: blank(), verification: 'pending', verificationNote: '',
  };
}
function newQuiz(n = 1): StudioQuiz {
  return { id: `quiz-${n}`, prompt: blank(), options: Array.from({ length: 4 }, blank), correctIndex: 0, reasons: Array.from({ length: 4 }, blank) };
}
function newGlossary(n = 1): StudioGlossary { return { id: `term-${n}`, term: blank(), meaning: blank() }; }
function newDraft(): ChapterDraft {
  return { subject: '', chapter: '', sourceTitle: '', sourceReference: '', pageCount: 1,
    sourcePages: [{ page: 1, read: false, unreadableNote: '', activities: [] }], content: emptyContent(),
    exercises: [newExercise()], quizzes: [newQuiz()], glossary: [newGlossary()] };
}
function normalizeDraft(value: unknown): ChapterDraft {
  if (!value || typeof value !== 'object') return newDraft();
  const data = value as Partial<ChapterDraft>;
  if (!Array.isArray(data.sourcePages) || !Array.isArray(data.exercises) || !Array.isArray(data.quizzes) || !Array.isArray(data.glossary) || !data.content || typeof data.content !== 'object') return newDraft();
  return { ...newDraft(), ...data } as ChapterDraft;
}
const uid = () => `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const inputClass = 'mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]';
const panelClass = 'my-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4';

function LanguageEditor({ value, onChange, label, lang }: { value: LocalizedText; onChange: (next: LocalizedText) => void; label: string; lang: StudioLang }) {
  return <label className="block min-w-0 text-sm font-semibold" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    {label} · {lang === 'ar' ? 'العربية' : lang === 'fr' ? 'Français' : 'English'}
    <textarea className={`${inputClass} min-h-24 font-normal`} lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} value={value?.[lang] ?? ''}
      onChange={(event) => onChange({ ...(value ?? blank()), [lang]: event.target.value })} />
  </label>;
}

export function ChapterStudio({ onBack }: { onBack: () => void }) {
  const [draft, setDraft] = useState<ChapterDraft>(() => newDraft());
  const [language, setLanguage] = useState<StudioLang>('fr');
  const [files, setFiles] = useState<File[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [urls, setUrls] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [exports, setExports] = useState<{ chapter: string; filename: string }[]>([]);
  const blockers = useMemo(() => validateChapterDraft(draft), [draft]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('prize2pride-studio-draft-v1');
      if (saved) setDraft(normalizeDraft(JSON.parse(saved)));
    } catch { setNotice('Le brouillon local n’a pas pu être lu. Vous pouvez continuer sans fichier source.'); }
  }, []);
  useEffect(() => {
    try { localStorage.setItem('prize2pride-studio-draft-v1', JSON.stringify(draft)); }
    catch { setNotice('Brouillon non sauvegardé : le stockage local est indisponible ou plein. Les fichiers source ne sont jamais inclus.'); }
  }, [draft]);
  useEffect(() => {
    const made = files.map((file) => URL.createObjectURL(file));
    setUrls(made);
    setPreviewIndex(0);
    setZoom(1);
    return () => made.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  function update<K extends keyof ChapterDraft>(key: K, value: ChapterDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function setPageCount(raw: string) {
    const count = raw === '' ? 0 : Number(raw);
    const safeCount = Number.isInteger(count) ? Math.max(0, Math.min(500, count)) : 0;
    setDraft((current) => {
      const byPage = new Map(current.sourcePages.map((page) => [page.page, page]));
      return { ...current, pageCount: safeCount, sourcePages: Array.from({ length: safeCount }, (_, index) => byPage.get(index + 1) ?? { page: index + 1, read: false, unreadableNote: '', activities: [] }) };
    });
  }
  function updatePage(pageNo: number, edit: (page: ChapterDraft['sourcePages'][number]) => ChapterDraft['sourcePages'][number]) {
    update('sourcePages', draft.sourcePages.map((page) => page.page === pageNo ? edit(page) : page));
  }
  function linkActivity(pageNo: number, activity: SourceActivity, exerciseId: string) {
    const previous = draft.sourcePages.find((page) => page.page === pageNo)?.activities.find((item) => item.id === activity.id)?.exerciseId;
    const nextActivity = { ...activity, exerciseId: exerciseId || undefined, status: (exerciseId ? 'covered' : activity.status) as SourceActivity['status'] };
    setDraft((current) => ({
      ...current,
      sourcePages: current.sourcePages.map((page) => page.page === pageNo ? { ...page, activities: page.activities.map((item) => item.id === activity.id ? nextActivity : item) } : page),
      exercises: current.exercises.map((exercise) => ({ ...exercise, sourceActivityIds: exercise.sourceActivityIds.filter((id) => id !== activity.id || exercise.id === exerciseId).concat(exercise.id === exerciseId && !exercise.sourceActivityIds.includes(activity.id) ? [activity.id] : []) })),
    }));
    void previous;
  }
  function updateExercise(index: number, edit: (exercise: StudioExercise) => StudioExercise) {
    update('exercises', draft.exercises.map((exercise, i) => i === index ? edit(exercise) : exercise));
  }
  function exportChapter() {
    try {
      const html = createChapterHTML(draft);
      const filename = `${chapterSlug(draft.chapter)}.html`;
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), filename);
      setExports((existing) => [...existing.filter((entry) => entry.filename !== filename), { chapter: draft.chapter, filename }]);
      setNotice('Page HTML téléchargée. Garde les fichiers exportés dans le même dossier pour ouvrir l’index hors connexion.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Export impossible : vérifiez la checklist.'); }
  }
  function exportIndex() {
    try {
      if (!exports.length) { setNotice('Exporte au moins une page chapitre avant de créer l’index.'); return; }
      const html = createChapterIndexHTML(exports);
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), 'index-chapitres.html');
      setNotice('Index téléchargé. Place-le dans le même dossier que les pages HTML exportées.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Index impossible à créer.'); }
  }
  const previewFile = files[previewIndex];
  const previewUrl = urls[previewIndex];

  return <section aria-labelledby="chapter-studio-heading" className="space-y-4 pb-10">
    <header className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
      <div><p className="text-sm font-bold text-[var(--accent)]">OUTIL LOCAL · BROUILLON D’AUTEUR</p><h2 id="chapter-studio-heading" className="text-2xl font-black">Chapter Studio</h2>
        <p className="mt-1 max-w-2xl text-sm text-[var(--dim)]">Prépare une page de chapitre en arabe, français et anglais, puis exporte une fiche autonome hors connexion. Aucun chapitre n’est réputé rédigé avant d’avoir ses sources et vérifications.</p>
      </div><button type="button" onClick={onBack} className="rounded-xl border border-[var(--border)] px-3 py-2 font-bold">← Retour à l’académie</button>
    </header>

    <section className={panelClass} aria-labelledby="studio-source-heading">
      <h3 id="studio-source-heading" className="text-lg font-extrabold">1. Source locale et lecture page par page</h3>
      <p className="my-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm">Les PDF et images choisis restent en mémoire du navigateur pour l’aperçu : Studio ne transmet ni leur contenu ni leurs octets et ne les sauvegarde pas. Le visualiseur PDF natif peut varier selon le navigateur; compte les pages à partir du document et inspecte chaque page toi-même. Le reste de l’académie conserve ses propres fonctions et réglages habituels.</p>
      <label className="block text-sm font-bold">Choisir les pages source (PDF ou images)
        <input className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-3 file:py-2 file:text-white`} type="file" accept="application/pdf,image/*" multiple
          onChange={(event) => { const chosen = Array.from(event.target.files ?? []); const total = chosen.reduce((sum, file) => sum + file.size, 0); if (chosen.some((file) => !file.type.startsWith('image/') && file.type !== 'application/pdf')) { setNotice('Format ignoré : choisissez uniquement des PDF ou des images.'); return; } if (total > 80 * 1024 * 1024) { setNotice('Sélection limitée à 80 Mio à la fois pour le navigateur.'); return; } setFiles(chosen); }} />
      </label>
      {files.length > 0 && <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div><label className="block text-sm font-bold">Fichier aperçu
          <select className={inputClass} value={previewIndex} onChange={(event) => { setPreviewIndex(Number(event.target.value)); setZoom(1); }}>
            {files.map((file, index) => <option key={`${file.name}-${index}`} value={index}>{file.name} · {Math.ceil(file.size / 1024)} Ko</option>)}
          </select>
        </label>
          {previewFile?.type.startsWith('image/') && <div className="mt-2 overflow-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 text-center"><div className="mb-2 flex justify-center gap-2"><button type="button" onClick={() => setZoom((n) => Math.max(0.5, n - 0.25))} aria-label="Réduire le zoom" className="rounded-lg border px-3">−</button><span className="py-2 text-sm">{Math.round(zoom * 100)}%</span><button type="button" onClick={() => setZoom((n) => Math.min(3, n + 0.25))} aria-label="Agrandir le zoom" className="rounded-lg border px-3">+</button></div><img src={previewUrl} alt={`Aperçu local de ${previewFile.name}`} style={{ width: `${zoom * 100}%`, maxWidth: 'none' }} /></div>}
          {previewFile?.type === 'application/pdf' && <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2"><p className="pb-2 text-xs text-[var(--dim)]">Aperçu natif du navigateur; le zoom et les pages dépendent de votre lecteur PDF.</p><iframe title={`Aperçu local PDF : ${previewFile.name}`} src={previewUrl} className="h-[32rem] w-full rounded-lg" /></div>}
        </div><div className="rounded-xl border border-[var(--border)] p-3 text-sm"><p className="font-bold">{previewFile?.name}</p><p className="mt-2">{files.length} fichier(s) ouverts localement. Une image correspond en général à une page; saisis le nombre de pages réel du document dans la fiche source. Aucun OCR, extraction ou analyse automatique n’est effectué.</p><button type="button" className="mt-3 rounded-lg border px-3 py-2" onClick={() => { setFiles([]); setUrls([]); }}>Fermer les sources et libérer l’aperçu</button></div>
      </div>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-bold">Matière / domaine<input className={inputClass} value={draft.subject} onChange={(e) => update('subject', e.target.value)} /></label>
        <label className="block text-sm font-bold">Titre du chapitre<input className={inputClass} value={draft.chapter} onChange={(e) => update('chapter', e.target.value)} /></label>
        <label className="block text-sm font-bold">Titre du livre ou de la source<input className={inputClass} value={draft.sourceTitle} onChange={(e) => update('sourceTitle', e.target.value)} /></label>
        <label className="block text-sm font-bold">Référence source saisie (URL HTTPS ou repère bibliographique)<input className={inputClass} value={draft.sourceReference} onChange={(e) => update('sourceReference', e.target.value)} /></label>
        <label className="block text-sm font-bold sm:col-span-2">Nombre réel de pages à contrôler (1–500)<input className={inputClass} type="number" min="1" max="500" step="1" value={draft.pageCount || ''} onChange={(e) => setPageCount(e.target.value)} /></label>
      </div>
      <div className="mt-4 space-y-3">
        {draft.sourcePages.map((page) => <article key={page.page} className="rounded-xl border border-[var(--border)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-extrabold">Page {page.page}</h4><label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={page.read} onChange={(e) => updatePage(page.page, (p) => ({ ...p, read: e.target.checked }))} />J’ai lu et vérifié cette page</label></div>
          <label className="mt-2 block text-sm font-semibold">Élément illisible / incertain à résoudre (ne pas deviner)
            <textarea className={`${inputClass} min-h-16 font-normal`} value={page.unreadableNote} placeholder="Décris le texte, schéma, signe ou unité à clarifier. Efface seulement après vérification." onChange={(e) => updatePage(page.page, (p) => ({ ...p, unreadableNote: e.target.value }))} />
          </label>
          <div className="mt-3 space-y-3">{page.activities.map((activity) => <div key={activity.id} className="rounded-lg bg-[var(--bg)] p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="text-sm font-semibold">Repère de l’activité<input className={inputClass} value={activity.title} placeholder="Ex. Exercice 2, partie B" onChange={(e) => updatePage(page.page, (p) => ({ ...p, activities: p.activities.map((a) => a.id === activity.id ? { ...a, title: e.target.value } : a) }))} /></label>
              <label className="text-sm font-semibold">Type<select className={inputClass} value={activity.kind} onChange={(e) => updatePage(page.page, (p) => ({ ...p, activities: p.activities.map((a) => a.id === activity.id ? { ...a, kind: e.target.value as SourceActivity['kind'] } : a) }))}><option value="question">Question</option><option value="activity">Activité</option><option value="example">Exemple</option><option value="diagram">Schéma / diagramme</option></select></label>
              <label className="text-sm font-semibold">Traitement<select className={inputClass} value={activity.status} onChange={(e) => updatePage(page.page, (p) => ({ ...p, activities: p.activities.map((a) => a.id === activity.id ? { ...a, status: e.target.value as SourceActivity['status'] } : a) }))}><option value="pending">À revoir</option><option value="covered">Traité</option><option value="excluded">Écarté avec justification</option></select></label>
              {activity.kind !== 'diagram' && <label className="text-sm font-semibold">Exercice qui traite cet élément<select className={inputClass} value={activity.exerciseId ?? ''} onChange={(e) => linkActivity(page.page, activity, e.target.value)}><option value="">Choisir un exercice</option>{draft.exercises.map((exercise, i) => <option key={exercise.id} value={exercise.id}>{exercise.title.fr || `Exercice ${i + 1}`}</option>)}</select></label>}
            </div>
            <label className="mt-2 block text-sm font-semibold">Note de couverture, d’intégration du schéma ou justification si écarté<textarea className={`${inputClass} min-h-16 font-normal`} value={activity.note} onChange={(e) => updatePage(page.page, (p) => ({ ...p, activities: p.activities.map((a) => a.id === activity.id ? { ...a, note: e.target.value } : a) }))} /></label>
            <button type="button" className="mt-2 text-sm font-bold text-[var(--red)] underline" onClick={() => { updatePage(page.page, (p) => ({ ...p, activities: p.activities.filter((a) => a.id !== activity.id) })); update('exercises', draft.exercises.map((ex) => ({ ...ex, sourceActivityIds: ex.sourceActivityIds.filter((id) => id !== activity.id) }))); }}>Retirer cet élément de l’inventaire</button>
          </div>)}
          <button type="button" className="mt-3 rounded-lg border px-3 py-2 text-sm font-bold" onClick={() => updatePage(page.page, (p) => ({ ...p, activities: [...p.activities, { id: uid(), title: '', kind: 'question', status: 'pending', note: '' }] }))}>+ Ajouter une question, activité, exemple ou schéma</button>
          </div>
        </article>)}
      </div>
    </section>

    <section className={panelClass} aria-labelledby="studio-content-heading">
      <h3 id="studio-content-heading" className="text-lg font-extrabold">2. Cours en trois langues</h3>
      <div className="my-3 flex flex-wrap gap-2" role="group" aria-label="Langue à éditer">{LANGS.map((lang) => <button type="button" key={lang} aria-pressed={language === lang} className={`rounded-lg border px-4 py-2 font-bold ${language === lang ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border)]'}`} onClick={() => setLanguage(lang)}>{lang === 'ar' ? 'العربية' : lang === 'fr' ? 'Français' : 'English'}{FIELDS.filter(({ key }) => !draft.content[key]?.[lang]?.trim()).length > 0 && <span className="ml-1 text-xs">· incomplet</span>}</button>)}</div>
      <div className="grid gap-3">{FIELDS.map(({ key, label }) => <LanguageEditor key={key} label={label} lang={language} value={draft.content[key]} onChange={(next) => update('content', { ...draft.content, [key]: next })} />)}</div>
    </section>

    <section className={panelClass} aria-labelledby="studio-exercises-heading">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 id="studio-exercises-heading" className="text-lg font-extrabold">3. Exercices, solutions et relecture</h3><button type="button" className="rounded-lg border px-3 py-2 text-sm font-bold" onClick={() => update('exercises', [...draft.exercises, newExercise(draft.exercises.length + 1)])}>+ Ajouter un exercice</button></div>
      {draft.exercises.map((exercise, index) => <article key={`${exercise.id}-${index}`} className="my-4 rounded-xl border border-[var(--border)] p-3">
        <h4 className="font-extrabold">Exercice {index + 1}</h4><label className="mt-2 block text-sm font-semibold">Identifiant unique<input className={inputClass} value={exercise.id} onChange={(e) => updateExercise(index, (x) => ({ ...x, id: e.target.value }))} /></label>
        {(['title', 'given', 'simple', 'hint', 'units', 'examAnswer', 'trap'] as const).map((field) => <div className="my-3" key={field}><p className="mb-2 text-sm font-bold">{{ title: 'Titre', given: 'Données rédigées avec tes mots', simple: 'Explication simple', hint: 'Indice progressif', units: 'Calcul, unités, signes et cohérence', examAnswer: 'Ce que l’élève peut rédiger à l’examen', trap: 'Piège fréquent et raison' }[field]}</p><LanguageEditor label="Texte" lang={language} value={exercise[field]} onChange={(next) => updateExercise(index, (x) => ({ ...x, [field]: next }))} /></div>)}
        <div className="my-3"><h5 className="mb-2 font-bold">Étapes révélées progressivement · une ligne par étape</h5>{exercise.steps.map((step, stepIndex) => <div key={stepIndex} className="my-2 rounded-lg bg-[var(--bg)] p-2"><LanguageEditor label={`Étape ${stepIndex + 1}`} lang={language} value={step} onChange={(next) => updateExercise(index, (x) => ({ ...x, steps: x.steps.map((part, j) => j === stepIndex ? next : part) }))} /><button type="button" className="mt-1 text-sm font-bold text-[var(--red)] underline" onClick={() => updateExercise(index, (x) => ({ ...x, steps: x.steps.filter((_, j) => j !== stepIndex) }))}>Retirer l’étape</button></div>)}<button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={() => updateExercise(index, (x) => ({ ...x, steps: [...x.steps, blank()] }))}>+ Ajouter une étape</button></div>
        <label className="my-3 block text-sm font-semibold">Comment les calculs ont été vérifiés<select className={inputClass} value={exercise.verification} onChange={(e) => updateExercise(index, (x) => ({ ...x, verification: e.target.value as StudioExercise['verification'] }))}><option value="pending">Pas encore vérifié</option><option value="code">Exécuté dans du code (à documenter)</option><option value="independent-check">Recalcul indépendant</option><option value="language-review">Relecture qualitative / non calculatoire</option></select></label>
        <label className="block text-sm font-semibold">Note vérifiable sur la méthode (ne constitue pas une garantie)<textarea className={`${inputClass} min-h-16 font-normal`} value={exercise.verificationNote} onChange={(e) => updateExercise(index, (x) => ({ ...x, verificationNote: e.target.value }))} /></label>
        <button type="button" className="mt-3 text-sm font-bold text-[var(--red)] underline" onClick={() => update('exercises', draft.exercises.filter((_, i) => i !== index))}>Retirer cet exercice</button>
      </article>)}
    </section>

    <section className={panelClass} aria-labelledby="studio-quiz-heading">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 id="studio-quiz-heading" className="text-lg font-extrabold">4. Quiz avec explication de chaque choix</h3><button type="button" className="rounded-lg border px-3 py-2 font-bold" onClick={() => update('quizzes', [...draft.quizzes, newQuiz(draft.quizzes.length + 1)])}>+ Ajouter une question</button></div>
      {draft.quizzes.map((quiz, qIndex) => <article key={`${quiz.id}-${qIndex}`} className="my-4 rounded-xl border border-[var(--border)] p-3"><h4 className="font-bold">Question {qIndex + 1}</h4><LanguageEditor label="Énoncé" lang={language} value={quiz.prompt} onChange={(next) => update('quizzes', draft.quizzes.map((q, i) => i === qIndex ? { ...q, prompt: next } : q))} />
        {quiz.options.map((option, choice) => <div className="my-3 grid gap-2 rounded-lg bg-[var(--bg)] p-3 sm:grid-cols-2" key={choice}><LanguageEditor label={`Choix ${choice + 1}`} lang={language} value={option} onChange={(next) => update('quizzes', draft.quizzes.map((q, i) => i === qIndex ? { ...q, options: q.options.map((x, j) => j === choice ? next : x) } : q))} /><LanguageEditor label="Pourquoi ce choix ?" lang={language} value={quiz.reasons[choice] ?? blank()} onChange={(next) => update('quizzes', draft.quizzes.map((q, i) => i === qIndex ? { ...q, reasons: q.reasons.map((x, j) => j === choice ? next : x) } : q))} /><label className="flex items-center gap-2 text-sm font-bold"><input type="radio" name={`correct-${qIndex}`} checked={quiz.correctIndex === choice} onChange={() => update('quizzes', draft.quizzes.map((q, i) => i === qIndex ? { ...q, correctIndex: choice } : q))} />Réponse correcte</label></div>)}
        <button type="button" className="mt-2 text-sm font-bold text-[var(--red)] underline" onClick={() => update('quizzes', draft.quizzes.filter((_, i) => i !== qIndex))}>Retirer cette question</button>
      </article>)}
    </section>

    <section className={panelClass} aria-labelledby="studio-glossary-heading">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 id="studio-glossary-heading" className="text-lg font-extrabold">5. Glossaire trilingue</h3><button type="button" className="rounded-lg border px-3 py-2 font-bold" onClick={() => update('glossary', [...draft.glossary, newGlossary(draft.glossary.length + 1)])}>+ Ajouter un terme</button></div>
      {draft.glossary.map((item, index) => <article key={`${item.id}-${index}`} className="my-3 grid gap-2 rounded-xl border border-[var(--border)] p-3 sm:grid-cols-2">
        <label className="text-sm font-bold">Identifiant<input className={inputClass} value={item.id} onChange={(e) => update('glossary', draft.glossary.map((x, i) => i === index ? { ...x, id: e.target.value } : x))} /></label>
        <div><LanguageEditor label="Terme" lang={language} value={item.term} onChange={(next) => update('glossary', draft.glossary.map((x, i) => i === index ? { ...x, term: next } : x))} /><LanguageEditor label="Sens / définition courte" lang={language} value={item.meaning} onChange={(next) => update('glossary', draft.glossary.map((x, i) => i === index ? { ...x, meaning: next } : x))} /></div>
        <button type="button" className="text-sm font-bold text-[var(--red)] underline" onClick={() => update('glossary', draft.glossary.filter((_, i) => i !== index))}>Retirer ce terme</button>
      </article>)}
    </section>

    <section className={panelClass} aria-labelledby="studio-review-heading">
      <h3 id="studio-review-heading" className="text-lg font-extrabold">6. Relecture et exports hors connexion</h3>
      <p className="my-2 text-sm">La validation vérifie les pages inventoriées, leur lisibilité, le lien de chaque activité, les étapes de solution déclarées vérifiées, toutes les traductions, les distracteurs et les termes du glossaire. Cela ne garantit pas la justesse éditoriale : relis et compare avec ta source. Les corrections sont originales, non officielles.</p>
      <p role="status" aria-live="polite" className={`rounded-lg p-3 text-sm font-bold ${blockers.length ? 'bg-[var(--bg)]' : 'bg-[var(--green)] text-white'}`}>{blockers.length ? `${blockers.length} point(s) à traiter avant export complet.` : 'Checklist structurelle complétée. Relecture humaine finale toujours nécessaire.'}</p>
      {blockers.length > 0 && <details className="my-3"><summary className="cursor-pointer font-bold">Afficher les points à compléter ({blockers.length})</summary><ul className="mt-2 list-inside list-disc space-y-1 text-sm">{blockers.map((item, i) => <li key={`${i}-${item}`}>{item}</li>)}</ul></details>}
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={blockers.length > 0} onClick={exportChapter} className="rounded-xl bg-[var(--accent)] px-4 py-3 font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50">Télécharger la page HTML du chapitre</button><button type="button" onClick={exportIndex} className="rounded-xl border border-[var(--border)] px-4 py-3 font-bold">Télécharger l’index local</button><button type="button" onClick={() => { if (window.confirm('Effacer le brouillon local de cet appareil ?')) { const empty = newDraft(); setDraft(empty); setExports([]); setFiles([]); try { localStorage.removeItem('prize2pride-studio-draft-v1'); } catch {} setNotice('Brouillon de chapitre effacé de cet appareil.'); } }} className="rounded-xl border border-[var(--border)] px-4 py-3 font-bold">Effacer ce brouillon local</button></div>
      {notice && <p role="status" aria-live="polite" className="mt-3 whitespace-pre-wrap rounded-lg bg-[var(--bg)] p-3 text-sm">{notice}</p>}
      <p className="mt-3 text-xs text-[var(--dim)]">Les textes du brouillon sont sauvegardés localement dans ce navigateur. Les fichiers PDF/images, progressions d’élèves, noms d’élèves et identités ne sont jamais joints à un export Studio.</p>
    </section>
  </section>;
}
