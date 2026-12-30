export type StudioLang = 'ar' | 'fr' | 'en';
export type LocalizedText = Record<StudioLang, string>;
export type StudioField =
  | 'chapterQuestion'
  | 'prerequisites'
  | 'recipe'
  | 'essential'
  | 'full'
  | 'deep'
  | 'lifeExample'
  | 'definition'
  | 'formulaUnits'
  | 'workedExample'
  | 'interactiveNote'
  | 'originalExamProblem'
  | 'recap';

export interface SourceActivity {
  id: string;
  title: string;
  kind: 'question' | 'diagram' | 'activity' | 'example';
  status: 'pending' | 'covered' | 'excluded';
  note: string;
  exerciseId?: string;
}

export interface SourcePage {
  page: number;
  read: boolean;
  unreadableNote: string;
  activities: SourceActivity[];
}

export interface StudioExercise {
  id: string;
  title: LocalizedText;
  sourceActivityIds: string[];
  given: LocalizedText;
  simple: LocalizedText;
  hint: LocalizedText;
  steps: LocalizedText[];
  units: LocalizedText;
  examAnswer: LocalizedText;
  trap: LocalizedText;
  verification: 'pending' | 'code' | 'independent-check' | 'language-review';
  verificationNote: string;
}

export interface StudioQuiz {
  id: string;
  prompt: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  reasons: LocalizedText[];
}

export interface StudioGlossary {
  id: string;
  term: LocalizedText;
  meaning: LocalizedText;
}

export interface ChapterDraft {
  subject: string;
  chapter: string;
  sourceTitle: string;
  sourceReference: string;
  pageCount: number;
  sourcePages: SourcePage[];
  content: Record<StudioField, LocalizedText>;
  exercises: StudioExercise[];
  quizzes: StudioQuiz[];
  glossary: StudioGlossary[];
}

const LANGS: readonly StudioLang[] = ['ar', 'fr', 'en'];
const LANG_NAMES: Record<StudioLang, string> = { ar: 'Arabic', fr: 'French', en: 'English' };
const FIELDS: readonly StudioField[] = [
  'chapterQuestion', 'prerequisites', 'recipe', 'essential', 'full', 'deep',
  'lifeExample', 'definition', 'formulaUnits', 'workedExample', 'interactiveNote', 'originalExamProblem', 'recap',
];
const FIELD_TITLES: Record<StudioField, LocalizedText> = {
  chapterQuestion: { ar: 'سؤال الفصل', fr: 'Question du chapitre', en: 'Chapter question' },
  prerequisites: { ar: 'ما ينبغي معرفته مسبقاً', fr: 'Prérequis', en: 'Prerequisites' },
  recipe: { ar: 'وصفة الحل', fr: 'Méthode de résolution', en: 'Solution recipe' },
  essential: { ar: 'الأساسي', fr: 'L’essentiel', en: 'Essential' },
  full: { ar: 'الشرح الكامل', fr: 'Explication complète', en: 'Full explanation' },
  deep: { ar: 'للتعمّق', fr: 'Pour approfondir', en: 'Go deeper' },
  lifeExample: { ar: 'مثال من الحياة اليومية', fr: 'Exemple de la vie quotidienne', en: 'Everyday-life example' },
  definition: { ar: 'التعريف العلمي', fr: 'Définition scientifique', en: 'Scientific definition' },
  formulaUnits: { ar: 'القوانين والوحدات', fr: 'Formules et unités', en: 'Formulas and units' },
  workedExample: { ar: 'مثال محلول', fr: 'Exemple corrigé', en: 'Worked example' },
  interactiveNote: { ar: 'نشاط تفاعلي', fr: 'Démonstration interactive', en: 'Interactive demonstration' },
  originalExamProblem: { ar: 'مسألة أصلية بأسلوب الباكالوريا', fr: 'Problème original de style bac', en: 'Original Bac-style problem' },
  recap: { ar: 'ورقة مراجعة', fr: 'Fiche récapitulative', en: 'One-page recap' },
};

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function localizedBlockers(value: unknown, label: string): string[] {
  const blockers: string[] = [];
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return [`${label}: provide Arabic, French and English text.`];
  }
  for (const lang of LANGS) {
    if (!nonEmpty((value as Partial<LocalizedText>)[lang])) {
      blockers.push(`${label}: ${LANG_NAMES[lang]} text is missing.`);
    }
  }
  return blockers;
}

function safeArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function validHttpsReference(reference: string): boolean {
  if (!/^https:\/\//i.test(reference.trim())) return false;
  try {
    const parsed = new URL(reference.trim());
    return parsed.protocol === 'https:' && !!parsed.hostname;
  } catch {
    return false;
  }
}

/** Returns every completion blocker without asserting that a source is official or verified. */
export function validateChapterDraft(draft: ChapterDraft): string[] {
  const blockers: string[] = [];
  if (!draft || typeof draft !== 'object') return ['Provide a chapter draft.'];

  for (const [key, label] of [
    ['subject', 'Subject'], ['chapter', 'Chapter'], ['sourceTitle', 'Source title'], ['sourceReference', 'Source reference'],
  ] as const) {
    if (!nonEmpty(draft[key])) blockers.push(`${label} is required.`);
  }
  if (nonEmpty(draft.sourceReference)) {
    const ref = draft.sourceReference.trim();
    const looksLikeUrl = /^(?:https?|ftp|file|javascript|data):/i.test(ref) || /^[a-z][a-z\d+.-]*:\/\//i.test(ref);
    if (looksLikeUrl && !validHttpsReference(ref)) {
      blockers.push('A web source reference must be a valid HTTPS URL; otherwise enter a book/title locator as plain text.');
    }
  }

  const pageCount = draft.pageCount;
  if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > 500) {
    blockers.push('Page count must be an integer from 1 to 500.');
  }
  const pages = safeArray(draft.sourcePages);
  const pageNumbers = new Set<number>();
  const allActivities = new Map<string, SourceActivity>();
  const activityOwners = new Map<string, number>();
  for (const [index, rawPage] of pages.entries()) {
    if (!rawPage || typeof rawPage !== 'object') {
      blockers.push(`Source page record ${index + 1} is invalid.`);
      continue;
    }
    const page = rawPage as SourcePage;
    const pageLabel = Number.isInteger(page.page) ? `Page ${page.page}` : `Source page record ${index + 1}`;
    if (!Number.isInteger(page.page) || page.page < 1 || page.page > pageCount) {
      blockers.push(`${pageLabel} is outside the declared page range.`);
    } else if (pageNumbers.has(page.page)) {
      blockers.push(`Page ${page.page} has duplicate inventory records.`);
    } else {
      pageNumbers.add(page.page);
    }
    if (page.read !== true) blockers.push(`${pageLabel} has not been marked read.`);
    if (nonEmpty(page.unreadableNote)) blockers.push(`${pageLabel} has an unresolved unreadable-content note; resolve it or obtain a readable source before export.`);
    if (!Array.isArray(page.activities)) {
      blockers.push(`${pageLabel} is missing its source activity inventory.`);
      continue;
    }
    for (const rawActivity of page.activities) {
      if (!rawActivity || typeof rawActivity !== 'object') {
        blockers.push(`${pageLabel} contains an invalid activity record.`);
        continue;
      }
      const activity = rawActivity as SourceActivity;
      const activityLabel = nonEmpty(activity.title) ? activity.title.trim() : 'Untitled activity';
      if (!nonEmpty(activity.id)) {
        blockers.push(`${pageLabel}: ${activityLabel} needs a non-empty activity ID.`);
      } else if (allActivities.has(activity.id)) {
        blockers.push(`Source activity ID “${activity.id}” is duplicated.`);
      } else {
        allActivities.set(activity.id, activity);
        activityOwners.set(activity.id, page.page);
      }
      if (!['question', 'diagram', 'activity', 'example'].includes(activity.kind)) {
        blockers.push(`${pageLabel}: ${activityLabel} has an invalid activity kind.`);
      }
      if (!['pending', 'covered', 'excluded'].includes(activity.status)) {
        blockers.push(`${pageLabel}: ${activityLabel} has an invalid or missing coverage status.`);
      } else if (activity.status === 'pending') {
        blockers.push(`${pageLabel}: ${activityLabel} is still pending review.`);
      }
      if (activity.status === 'excluded' && !nonEmpty(activity.note)) {
        blockers.push(`${pageLabel}: excluded activity “${activityLabel}” needs a reason.`);
      }
      if (activity.status === 'covered' && activity.kind === 'diagram') {
        if (!nonEmpty(activity.note)) blockers.push(`${pageLabel}: covered diagram “${activityLabel}” needs an incorporation note.`);
        const explanationPresent = ['essential', 'full', 'deep'].some(field =>
          LANGS.some(lang => nonEmpty(draft.content?.[field as StudioField]?.[lang])),
        );
        if (!explanationPresent) blockers.push(`${pageLabel}: covered diagram “${activityLabel}” must be incorporated in an explanation.`);
      }
      if (activity.status === 'covered' && activity.kind !== 'diagram' && !nonEmpty(activity.title)) {
        blockers.push(`${pageLabel}: covered source activity needs a title.`);
      }
    }
  }
  if (Number.isInteger(pageCount) && pageCount >= 1 && pageCount <= 500) {
    for (let number = 1; number <= pageCount; number++) {
      if (!pageNumbers.has(number)) blockers.push(`Page ${number} is missing from the source inventory.`);
    }
  }

  if (!draft.content || typeof draft.content !== 'object') {
    blockers.push('Chapter content is missing.');
  } else {
    for (const field of FIELDS) blockers.push(...localizedBlockers(draft.content[field], FIELD_TITLES[field].en));
  }

  const exercises = safeArray(draft.exercises) as StudioExercise[];
  if (exercises.length === 0) blockers.push('At least one worked exercise is required.');
  const exerciseIds = new Set<string>();
  const activityLinks = new Map<string, number>();
  for (const [index, exercise] of exercises.entries()) {
    if (!exercise || typeof exercise !== 'object') {
      blockers.push(`Exercise ${index + 1} is invalid.`);
      continue;
    }
    const label = nonEmpty(exercise.id) ? `Exercise “${exercise.id}”` : `Exercise ${index + 1}`;
    if (!nonEmpty(exercise.id)) blockers.push(`${label} needs a non-empty ID.`);
    else if (exerciseIds.has(exercise.id)) blockers.push(`Exercise ID “${exercise.id}” is duplicated.`);
    else exerciseIds.add(exercise.id);
    for (const key of ['title', 'given', 'simple', 'hint', 'units', 'examAnswer', 'trap'] as const) {
      blockers.push(...localizedBlockers(exercise[key], `${label} ${key}`));
    }
    if (!Array.isArray(exercise.steps) || exercise.steps.length < 1) {
      blockers.push(`${label} needs one or more worked steps.`);
    } else {
      exercise.steps.forEach((step, stepIndex) => blockers.push(...localizedBlockers(step, `${label} step ${stepIndex + 1}`)));
    }
    if (!Array.isArray(exercise.sourceActivityIds)) {
      blockers.push(`${label} has an invalid source activity link list.`);
    } else {
      const seenLinks = new Set<string>();
      for (const activityId of exercise.sourceActivityIds) {
        if (!nonEmpty(activityId)) {
          blockers.push(`${label} contains an empty source activity link.`);
          continue;
        }
        if (seenLinks.has(activityId)) blockers.push(`${label} links source activity “${activityId}” more than once.`);
        seenLinks.add(activityId);
        const linkedActivity = allActivities.get(activityId);
        if (!linkedActivity) blockers.push(`${label} links to unknown source activity “${activityId}”.`);
        else if (linkedActivity.status !== 'covered' || linkedActivity.kind === 'diagram') {
          blockers.push(`${label} links to source activity “${activityId}” that is not a covered question, activity or example.`);
        }
        activityLinks.set(activityId, (activityLinks.get(activityId) ?? 0) + 1);
      }
    }
    if (!['pending', 'code', 'independent-check', 'language-review'].includes(exercise.verification)) {
      blockers.push(`${label} has an invalid verification status.`);
    } else if (exercise.verification === 'pending') {
      blockers.push(`${label} still has pending verification.`);
    }
    if (!nonEmpty(exercise.verificationNote)) blockers.push(`${label} needs a note describing the submitted review method.`);
  }
  for (const [activityId, activity] of allActivities) {
    if (activity.status === 'covered' && activity.kind !== 'diagram') {
      const count = activityLinks.get(activityId) ?? 0;
      if (count !== 1) blockers.push(`Covered source activity “${activityId}” must link to exactly one existing exercise (currently ${count}).`);
    }
  }
  for (const [activityId, count] of activityLinks) {
    if (count > 1) blockers.push(`Source activity “${activityId}” is linked to ${count} exercises; exactly one is allowed.`);
  }
  // A cross-reference is valid only when its ID points back to the exercise that owns it.
  for (const activity of allActivities.values()) {
    if (nonEmpty(activity.exerciseId)) {
      const matchingExercises = exercises.filter(exercise => exercise?.id === activity.exerciseId && exercise.sourceActivityIds?.includes(activity.id));
      if (matchingExercises.length !== 1) blockers.push(`Source activity “${activity.id}” has an inconsistent exercise link.`);
    }
  }
  void activityOwners;

  const quizzes = safeArray(draft.quizzes) as StudioQuiz[];
  if (quizzes.length < 1) blockers.push('At least one immediate-feedback quiz is required.');
  const quizIds = new Set<string>();
  for (const [index, quiz] of quizzes.entries()) {
    if (!quiz || typeof quiz !== 'object') {
      blockers.push(`Quiz ${index + 1} is invalid.`);
      continue;
    }
    const label = nonEmpty(quiz.id) ? `Quiz “${quiz.id}”` : `Quiz ${index + 1}`;
    if (!nonEmpty(quiz.id)) blockers.push(`${label} needs a non-empty ID.`);
    else if (quizIds.has(quiz.id)) blockers.push(`Quiz ID “${quiz.id}” is duplicated.`);
    else quizIds.add(quiz.id);
    blockers.push(...localizedBlockers(quiz.prompt, `${label} prompt`));
    if (!Array.isArray(quiz.options) || quiz.options.length !== 4) {
      blockers.push(`${label} must have exactly four choices.`);
    } else quiz.options.forEach((option, choiceIndex) => blockers.push(...localizedBlockers(option, `${label} choice ${choiceIndex + 1}`)));
    if (!Array.isArray(quiz.reasons) || quiz.reasons.length !== 4) {
      blockers.push(`${label} must explain all four choices.`);
    } else quiz.reasons.forEach((reason, choiceIndex) => blockers.push(...localizedBlockers(reason, `${label} choice ${choiceIndex + 1} explanation`)));
    if (!Number.isInteger(quiz.correctIndex) || quiz.correctIndex < 0 || quiz.correctIndex > 3) {
      blockers.push(`${label} needs a correct choice index from 0 to 3.`);
    }
  }

  const glossary = safeArray(draft.glossary) as StudioGlossary[];
  if (glossary.length < 1) blockers.push('At least one trilingual glossary item is required.');
  const glossaryIds = new Set<string>();
  for (const [index, item] of glossary.entries()) {
    if (!item || typeof item !== 'object') {
      blockers.push(`Glossary item ${index + 1} is invalid.`);
      continue;
    }
    const label = nonEmpty(item.id) ? `Glossary item “${item.id}”` : `Glossary item ${index + 1}`;
    if (!nonEmpty(item.id)) blockers.push(`${label} needs a non-empty ID.`);
    else if (glossaryIds.has(item.id)) blockers.push(`Glossary ID “${item.id}” is duplicated.`);
    else glossaryIds.add(item.id);
    blockers.push(...localizedBlockers(item.term, `${label} term`));
    blockers.push(...localizedBlockers(item.meaning, `${label} meaning`));
  }
  return blockers;
}

/** Stable filesystem-safe slug; non-Latin-only chapter names use the documented fallback. */
export function chapterSlug(chapter: string): string {
  const ascii = String(chapter ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
  return ascii || 'chapter';
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function scriptSafeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function safeReferenceHref(reference: string): string | null {
  return validHttpsReference(reference) ? reference.trim() : null;
}

function fieldPanels(field: StudioField, content: LocalizedText): string {
  return LANGS.map(lang => `<div class="localized" lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"${lang === 'fr' ? '' : ' hidden'}><span${field === 'formulaUnits' ? ' class="formula" dir="ltr"' : ''}>${escapeHtml(content[lang])}</span></div>`).join('');
}

function studyFieldSection(field: StudioField, content: LocalizedText): string {
  const title = FIELD_TITLES[field];
  return `<section class="study-section" id="section-${field}" data-section="${field}"><h2><span class="localized" lang="ar" dir="rtl" hidden>${escapeHtml(title.ar)}</span><span class="localized" lang="fr" dir="ltr">${escapeHtml(title.fr)}</span><span class="localized" lang="en" dir="ltr" hidden>${escapeHtml(title.en)}</span></h2>${fieldPanels(field, content)}<div class="section-actions" aria-label="Section progress"><button type="button" data-progress="understood" data-for="${field}"><span class="localized" lang="fr">Compris</span><span class="localized" lang="en" hidden>Understood</span><span class="localized" lang="ar" hidden>فهمت</span></button><button type="button" data-progress="review" data-for="${field}"><span class="localized" lang="fr">À revoir</span><span class="localized" lang="en" hidden>Review again</span><span class="localized" lang="ar" hidden>أراجعها لاحقاً</span></button><span class="progress-status" id="status-${field}" aria-live="polite"></span></div></section>`;
}

function sourceStatusLabel(status: SourceActivity['status'], lang: StudioLang): string {
  const labels: Record<StudioLang, Record<SourceActivity['status'], string>> = {
    ar: { pending: 'قيد المراجعة', covered: 'تمت المعالجة', excluded: 'مستبعد مع سبب' },
    fr: { pending: 'À traiter', covered: 'Traité', excluded: 'Écarté avec justification' },
    en: { pending: 'Pending', covered: 'Covered', excluded: 'Excluded with reason' },
  };
  return labels[lang][status];
}

function additionalProgressControls(section: 'exercises' | 'quizzes' | 'glossary'): string {
  return `<div class="section-actions" aria-label="Section progress"><button type="button" data-progress="understood" data-for="${section}"><span class="localized" lang="fr">Compris</span><span class="localized" lang="en" hidden>Understood</span><span class="localized" lang="ar" hidden>فهمت</span></button><button type="button" data-progress="review" data-for="${section}"><span class="localized" lang="fr">À revoir</span><span class="localized" lang="en" hidden>Review again</span><span class="localized" lang="ar" hidden>أراجعها لاحقاً</span></button><span class="progress-status" id="status-${section}" aria-live="polite"></span></div>`;
}

const DISCLAIMER = 'Corrections and worked answers are original study guidance, not official marking schemes or guaranteed answers. Review methods record what was submitted; they do not guarantee correctness.';
const DISCLAIMER_AR = 'الحلول والتصحيحات إرشاد دراسي أصلي، وليست إصلاحاً رسمياً أو ضماناً لصحة الإجابة.';
const DISCLAIMER_FR = 'Les corrections sont des aides originales à l’étude, pas des corrigés officiels ni une garantie d’exactitude.';

/** Build a standalone, offline-ready chapter page; incomplete drafts are deliberately not exportable. */
export function createChapterHTML(draft: ChapterDraft): string {
  const blockers = validateChapterDraft(draft);
  if (blockers.length) throw new Error(`Chapter draft is incomplete:\n- ${blockers.join('\n- ')}`);

  const sections = FIELDS.filter(field => field !== 'recap').map(field => {
    const title = FIELD_TITLES[field];
    return `<section class="study-section" id="section-${field}" data-section="${field}"><h2><span class="localized" lang="ar" dir="rtl" hidden>${escapeHtml(title.ar)}</span><span class="localized" lang="fr" dir="ltr">${escapeHtml(title.fr)}</span><span class="localized" lang="en" dir="ltr" hidden>${escapeHtml(title.en)}</span></h2>${fieldPanels(field, draft.content[field])}<div class="section-actions" aria-label="Section progress"><button type="button" data-progress="understood" data-for="${field}"><span class="localized" lang="fr">Compris</span><span class="localized" lang="en" hidden>Understood</span><span class="localized" lang="ar" hidden>فهمت</span></button><button type="button" data-progress="review" data-for="${field}"><span class="localized" lang="fr">À revoir</span><span class="localized" lang="en" hidden>Review again</span><span class="localized" lang="ar" hidden>أراجعها لاحقاً</span></button><span class="progress-status" id="status-${field}" aria-live="polite"></span></div></section>`;
  }).join('');
  const recapSection = studyFieldSection('recap', draft.content.recap);

  const activities = draft.sourcePages.map(page => `<li><strong>${escapeHtml(`Page ${page.page}`)}</strong><ul>${page.activities.map(activity => `<li><span>${escapeHtml(activity.title)}</span> <small>(${escapeHtml(activity.kind)} · ${escapeHtml(sourceStatusLabel(activity.status, 'fr'))})</small>${activity.note ? `<p>${escapeHtml(activity.note)}</p>` : ''}</li>`).join('')}</ul></li>`).join('');
  const pages = draft.sourcePages.map(page => `<li>Page ${page.page}: ${page.read ? 'read' : 'not read'}</li>`).join('');
  const reference = draft.sourceReference.trim();
  const href = safeReferenceHref(reference);
  const referenceMarkup = href
    ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${escapeHtml(reference)}</a>`
    : `<span>${escapeHtml(reference)}</span>`;
  const exerciseData = draft.exercises.map(exercise => ({
    id: exercise.id, title: exercise.title, given: exercise.given, simple: exercise.simple,
    hint: exercise.hint, steps: exercise.steps, units: exercise.units,
    examAnswer: exercise.examAnswer, trap: exercise.trap,
    verification: exercise.verification, verificationNote: exercise.verificationNote,
    sourceTitles: exercise.sourceActivityIds.map(id => draft.sourcePages.flatMap(page => page.activities).find(activity => activity.id === id)?.title ?? id),
  }));
  const quizData = draft.quizzes;
  const glossaryData = draft.glossary;
  const sectionTitles: Record<string, LocalizedText> = {
    ...Object.fromEntries(FIELDS.map(field => [field, FIELD_TITLES[field]])),
    exercises: { ar: 'تمارين محلولة', fr: 'Exercices travaillés', en: 'Worked exercises' },
    quizzes: { ar: 'اختبار قصير', fr: 'Mini-test', en: 'Quick quiz' },
    glossary: { ar: 'مسرد المصطلحات', fr: 'Glossaire', en: 'Glossary' },
  };
  const embeddedData = scriptSafeJson({ exercises: exerciseData, quizzes: quizData, glossary: glossaryData, sectionTitles });

  const exerciseTemplate = `<section class="study-section" id="exercises"><h2 class="localized" lang="fr">Exercices travaillés</h2><h2 class="localized" lang="en" hidden>Worked exercises</h2><h2 class="localized" lang="ar" dir="rtl" hidden>تمارين محلولة</h2><div id="exerciseList"></div>${additionalProgressControls('exercises')}</section>`;
  const quizTemplate = `<section class="study-section" id="quizzes"><h2 class="localized" lang="fr">Mini-test avec correction immédiate</h2><h2 class="localized" lang="en" hidden>Quick quiz with immediate feedback</h2><h2 class="localized" lang="ar" dir="rtl" hidden>اختبار قصير مع تصحيح فوري</h2><div id="quizList"></div>${additionalProgressControls('quizzes')}</section>`;
  const glossaryTemplate = `<section class="study-section" id="glossary"><h2 class="localized" lang="fr">Glossaire français · anglais · arabe</h2><h2 class="localized" lang="en" hidden>French · English · Arabic glossary</h2><h2 class="localized" lang="ar" dir="rtl" hidden>مسرد فرنسي · إنجليزي · عربي</h2><div id="glossaryList"></div>${additionalProgressControls('glossary')}</section>`;
  const progressActions = `<div class="clear-row"><button id="clearProgress" type="button"><span class="localized" lang="fr">Effacer ma progression locale</span><span class="localized" lang="en" hidden>Clear my local progress</span><span class="localized" lang="ar" hidden>مسح تقدّمي المحلي</span></button><span id="storageMessage" aria-live="polite"></span></div>`;

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${escapeHtml(draft.chapter)} — ${escapeHtml(draft.subject)}</title>
<style>
:root{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color-scheme:light dark;line-height:1.65}*{box-sizing:border-box}body{margin:0;background:Canvas;color:CanvasText}main{max-width:900px;margin:auto;padding:16px 18px 50px}header{padding:20px 0 12px;border-bottom:1px solid color-mix(in srgb,CanvasText 22%,transparent)}h1{font-size:clamp(1.6rem,7vw,2.5rem);line-height:1.2;margin:.2rem 0}.meta,.source-box,.study-section,.review-box{border:1px solid color-mix(in srgb,CanvasText 22%,transparent);border-radius:14px;padding:14px;margin:14px 0;background:color-mix(in srgb,Canvas 95%,CanvasText 5%)}.source-box{background:color-mix(in srgb,#d7a83d 13%,Canvas)}.study-section h2{font-size:1.25rem;margin:0 0 10px}.localized[hidden]{display:none!important}.localized{white-space:pre-wrap;overflow-wrap:anywhere}.formula, [dir="ltr"].formula{direction:ltr;unicode-bidi:isolate;display:inline-block}.language-controls,.section-actions,.clear-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.language-controls button,.section-actions button,.clear-row button,.quiz-option{font:inherit;min-height:44px;padding:8px 12px;border:1px solid color-mix(in srgb,CanvasText 30%,transparent);border-radius:10px;background:ButtonFace;color:ButtonText;cursor:pointer}.language-controls button[aria-pressed="true"]{outline:3px solid #b8860b}.section-actions{margin-top:12px}.section-actions button[aria-pressed="true"]{background:#e8d59b;color:#171717}.section-actions button[data-progress="review"][aria-pressed="true"]{background:#c9d9e9;color:#101820}.progress-status{font-size:.92rem}.reference-label{font-weight:700}.disclaimer{border-inline-start:4px solid #b8860b;padding:10px 14px;margin:14px 0}.inventory ul{padding-inline-start:1.4rem}.inventory p{margin:4px 0}details{border-top:1px solid color-mix(in srgb,CanvasText 18%,transparent);padding:9px 0}summary{cursor:pointer;font-weight:650;min-height:36px}.quiz-card,.exercise-card,.glossary-card{border:1px solid color-mix(in srgb,CanvasText 18%,transparent);border-radius:12px;padding:12px;margin:12px 0}.quiz-option{display:block;width:100%;text-align:start;margin:7px 0}.quiz-feedback{min-height:2em;padding:8px 0}.glossary-term{font-weight:700}.small-note{font-size:.92rem;color:color-mix(in srgb,CanvasText 80%,Canvas)}button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #b8860b;outline-offset:2px}a{color:LinkText;overflow-wrap:anywhere}
@media(max-width:430px){main{padding:12px 12px 36px}.study-section,.source-box,.meta{padding:12px;margin:11px 0}.language-controls button{flex:1 1 40%;padding:8px 6px}.section-actions button{flex:1 1 auto}}
@media(prefers-color-scheme:dark){.source-box{background:color-mix(in srgb,#b8860b 18%,Canvas)}.section-actions button[aria-pressed="true"]{background:#80651d;color:#fff}.section-actions button[data-progress="review"][aria-pressed="true"]{background:#36516a;color:#fff}}
</style>
</head>
<body><main>
<header><p>${escapeHtml(draft.subject)}</p><h1>${escapeHtml(draft.chapter)}</h1><div class="language-controls" role="group" aria-label="Language"><button type="button" data-lang-choice="fr" aria-pressed="true">Français</button><button type="button" data-lang-choice="en" aria-pressed="false">English</button><button type="button" data-lang-choice="ar" aria-pressed="false">العربية</button><button type="button" data-lang-choice="ar-fr" aria-pressed="false">العربية + Français</button></div></header>
<div class="meta"><strong>${escapeHtml(draft.sourceTitle)}</strong><p><span class="reference-label">User-entered source reference (not verified):</span> ${referenceMarkup}</p><p>Source page inventory: ${draft.pageCount} pages. Pages are checked against the activity list below.</p></div>
<div class="disclaimer"><strong>Study-help disclaimer:</strong> ${DISCLAIMER}<p dir="rtl">${DISCLAIMER_AR}</p><p>${DISCLAIMER_FR}</p></div>
<section class="review-box inventory"><h2>Source comparison checklist</h2><p>Every source page and inventoried item is shown below; compare the exported coverage with the user-entered source. No source file is embedded.</p><details><summary>Page checklist (${draft.pageCount})</summary><ul>${pages}</ul></details><details open><summary>Questions, diagrams, activities and examples</summary><ul>${activities}</ul></details></section>
${sections}${exerciseTemplate}${quizTemplate}${recapSection}${glossaryTemplate}
${progressActions}
<footer class="small-note">Progress stays in this browser only. No account, identity, analytics, network calls or remote assets are used by this package.</footer>
</main>
<script>
'use strict';
const DATA=${embeddedData};
const STORE_KEY='pridebac-chapter-progress-${chapterSlug(draft.chapter)}';
const LANG_LABELS={fr:{understood:'Compris',review:'À revoir',saved:'Progression enregistrée sur cet appareil.',clear:'Progression locale effacée.',choose:'Choisir une réponse',correct:'Bonne réponse.',incorrect:'Pas tout à fait.'},en:{understood:'Understood',review:'Review again',saved:'Progress saved on this device.',clear:'Local progress cleared.',choose:'Choose an answer',correct:'Correct.',incorrect:'Not quite.'},ar:{understood:'فهمت',review:'أراجعها لاحقاً',saved:'حُفظ التقدّم على هذا الجهاز.',clear:'مُسح التقدّم المحلي.',choose:'اختر إجابة',correct:'إجابة صحيحة.',incorrect:'ليس تماماً.'}};
let selectedLang='fr';let progress={};
function activeLangs(){return selectedLang==='ar-fr'?['ar','fr']:[selectedLang]}
function loadProgress(){try{const value=localStorage.getItem(STORE_KEY);if(!value)return{};const parsed=JSON.parse(value);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return{};const clean={};for(const [key,val] of Object.entries(parsed)){if(/^[a-z][a-z0-9-]*$/.test(key)&&(val==='understood'||val==='review'))clean[key]=val}return clean}catch(_error){return{}}}
function saveProgress(){try{localStorage.setItem(STORE_KEY,JSON.stringify(progress));document.getElementById('storageMessage').textContent=LANG_LABELS[selectedLang==='ar-fr'?'fr':selectedLang].saved}catch(_error){document.getElementById('storageMessage').textContent='Local storage is unavailable; progress was not saved.'}}
function setLanguage(lang){selectedLang=lang;document.documentElement.lang=lang==='ar'?'ar':'fr';document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.querySelectorAll('.localized').forEach(node=>{node.hidden=!activeLangs().includes(node.lang)});document.querySelectorAll('[data-lang-choice]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.langChoice===lang)));renderQuizzes();renderGlossary();renderExercises();renderStatuses()}
function localizedText(value,lang){const node=document.createElement('span');node.className='localized';node.lang=lang;node.dir=lang==='ar'?'rtl':'ltr';node.textContent=String(value&&value[lang]||'');return node}
function addText(parent,value,lang,tag='p',className=''){const node=document.createElement(tag);if(className)node.className=className;node.appendChild(localizedText(value,lang));parent.appendChild(node);return node}
function addDisclosure(parent,label,value,lang){const details=document.createElement('details');const summary=document.createElement('summary');summary.appendChild(localizedText(label,lang));details.appendChild(summary);const body=document.createElement('div');body.appendChild(localizedText(value,lang));details.appendChild(body);parent.appendChild(details)}
function renderExercises(){const host=document.getElementById('exerciseList');host.replaceChildren();for(const exercise of DATA.exercises){for(const lang of activeLangs()){const card=document.createElement('article');card.className='exercise-card';card.lang=lang;card.dir=lang==='ar'?'rtl':'ltr';addText(card,exercise.title[lang],lang,'h3');addText(card,exercise.given[lang],lang,'p');addText(card,exercise.simple[lang],lang,'p');addDisclosure(card,{ar:'تلميح',fr:'Indice',en:'Hint'}[lang],exercise.hint[lang],lang);exercise.steps.forEach((step,index)=>addDisclosure(card,{ar:'الخطوة',fr:'Étape',en:'Step'}[lang]+' '+(index+1),step[lang],lang));addDisclosure(card,{ar:'الوحدات والتحقق',fr:'Unités et vérification',en:'Units and verification'}[lang],exercise.units[lang],lang);addDisclosure(card,{ar:'ما أكتبه على الورقة',fr:'Réponse à rédiger',en:'Exam-ready response'}[lang],exercise.examAnswer[lang],lang);addDisclosure(card,{ar:'الفخّ الشائع',fr:'Piège fréquent',en:'Common trap'}[lang],exercise.trap[lang],lang);const source=document.createElement('p');source.className='small-note';source.textContent={ar:'مرجع النشاط في المصدر: ',fr:'Activité(s) source : ',en:'Source activity reference: '}[lang]+exercise.sourceTitles.join(' · ');card.appendChild(source);const verify=document.createElement('p');verify.className='small-note';verify.textContent={ar:'طريقة المراجعة المسجّلة: ',fr:'Méthode de vérification déclarée : ',en:'Submitted review method: '}[lang]+exercise.verificationNote;card.appendChild(verify);host.appendChild(card)}}}
function renderQuizzes(){const host=document.getElementById('quizList');host.replaceChildren();for(const quiz of DATA.quizzes){for(const lang of activeLangs()){const card=document.createElement('article');card.className='quiz-card';card.lang=lang;card.dir=lang==='ar'?'rtl':'ltr';addText(card,quiz.prompt[lang],lang,'h3');const feedback=document.createElement('p');feedback.className='quiz-feedback';feedback.setAttribute('aria-live','polite');card.appendChild(feedback);quiz.options.forEach((option,index)=>{const button=document.createElement('button');button.type='button';button.className='quiz-option';button.textContent=option[lang];button.addEventListener('click',()=>{feedback.textContent=(index===quiz.correctIndex?LANG_LABELS[lang].correct:LANG_LABELS[lang].incorrect)+' '+quiz.reasons[index][lang]});card.appendChild(button)});host.appendChild(card)}}}
function renderGlossary(){const host=document.getElementById('glossaryList');host.replaceChildren();for(const item of DATA.glossary){for(const lang of activeLangs()){const card=document.createElement('article');card.className='glossary-card';card.lang=lang;card.dir=lang==='ar'?'rtl':'ltr';addText(card,item.term[lang],lang,'h3','glossary-term');addText(card,item.meaning[lang],lang,'p');host.appendChild(card)}}}
function renderStatuses(){document.querySelectorAll('[data-progress]').forEach(button=>{const section=button.dataset.for;const status=progress[section];button.setAttribute('aria-pressed',String(status===button.dataset.progress));const label=LANG_LABELS[selectedLang==='ar-fr'?'fr':selectedLang][button.dataset.progress];button.setAttribute('aria-label',label+' — '+(DATA.sectionTitles[section][selectedLang==='ar-fr'?'fr':selectedLang]||''))});document.querySelectorAll('.progress-status').forEach(node=>{const value=progress[node.id.slice(7)];node.textContent=value?LANG_LABELS[selectedLang==='ar-fr'?'fr':selectedLang][value]:''})}
document.querySelectorAll('[data-lang-choice]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.langChoice)));
document.querySelectorAll('[data-progress]').forEach(button=>button.addEventListener('click',()=>{progress[button.dataset.for]=button.dataset.progress;saveProgress();renderStatuses()}));
document.getElementById('clearProgress').addEventListener('click',()=>{progress={};try{localStorage.removeItem(STORE_KEY)}catch(_error){}document.getElementById('storageMessage').textContent=LANG_LABELS[selectedLang==='ar-fr'?'fr':selectedLang].clear;renderStatuses()});
progress=loadProgress();renderExercises();renderQuizzes();renderGlossary();renderStatuses();
</script></body></html>`;
}

function safeHtmlFilename(filename: string): boolean {
  return typeof filename === 'string'
    && filename.length > 5
    && filename.toLowerCase().endsWith('.html')
    && filename === filename.split(/[\\/]/).pop()
    && filename !== '.'
    && filename !== '..'
    && !filename.includes('..')
    && /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.html$/i.test(filename);
}

/** Build a dependency-free local index; filenames are restricted to safe relative basenames. */
export function createChapterIndexHTML(entries: { chapter: string; filename: string }[]): string {
  if (!Array.isArray(entries)) throw new Error('Chapter index entries must be an array.');
  for (const entry of entries) {
    if (!entry || !safeHtmlFilename(entry.filename)) {
      throw new Error(`Unsafe chapter filename: ${String(entry?.filename ?? '')}`);
    }
    if (!nonEmpty(entry.chapter)) throw new Error('Each chapter index entry needs a chapter title.');
  }
  const rows = entries.map(entry => `<li><a href="${escapeHtml(entry.filename)}">${escapeHtml(entry.chapter)}</a></li>`).join('');
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="color-scheme" content="light dark"><title>Chapter library</title><style>:root{font-family:system-ui,sans-serif;line-height:1.6;color-scheme:light dark}body{margin:0;background:Canvas;color:CanvasText}main{max-width:760px;margin:auto;padding:20px}button{font:inherit;min-height:44px;padding:8px 14px;margin:3px;border-radius:9px}li{padding:8px 0}a{color:LinkText;overflow-wrap:anywhere}.disclaimer{margin-top:22px;border-inline-start:4px solid #b8860b;padding:10px 14px}@media(max-width:430px){main{padding:14px}}</style></head><body><main><header><h1><span class="localized" lang="fr">Bibliothèque des chapitres</span><span class="localized" lang="en" hidden>Chapter library</span><span class="localized" lang="ar" dir="rtl" hidden>مكتبة الفصول</span></h1><div role="group" aria-label="Language"><button type="button" data-lang="fr">Français</button><button type="button" data-lang="en">English</button><button type="button" data-lang="ar">العربية</button></div></header><ul>${rows}</ul><p class="disclaimer">Corrections in these locally authored pages are original study guidance, not official marking schemes or guaranteed answers.</p></main><script>'use strict';document.querySelectorAll('[data-lang]').forEach(function(button){button.addEventListener('click',function(){var lang=button.dataset.lang;document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.querySelectorAll('.localized').forEach(function(node){node.hidden=node.lang!==lang})})});</script></body></html>`;
}
