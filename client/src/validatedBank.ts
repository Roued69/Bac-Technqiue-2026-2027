import { QUESTIONS, SUBJECTS, type Question, type SubjectId } from './data';
import { EXTRA_QUESTIONS } from './bank';
import { GENERATED_QUESTIONS } from './generators';
import { COURSES } from './courses';
import { AUGMENTED_QUESTIONS, type EnhancedQuestion } from './augmentation';

/** Remove display-only copy labels; never remove genuine numbers in an exercise. */
export function stripVariantLabels(text: string): string {
  return text
    .replace(/\(\s*variante\s*(?:prof\s*)?\d+\s*\)/gi, '')
    .replace(/\[\s*variante\s*(?:prof\s*)?\d+\s*\]/gi, '')
    .replace(/\s*[—–-]?\s*variante\s+prof\s+\d+\s*$/gi, '')
    .replace(/\(\s*تمرين\s+\d+\s*\)/g, '')
    .replace(/\s+/g, ' ').trim();
}
export function normalizeQuestion(text: string): string {
  return stripVariantLabels(text)
    .replace(/^[\s🎯]*\[Prédiction prof\s*[—–-]\s*exercice original\]\s*/i, '')
    .normalize('NFKC').toLowerCase()
    .replace(/[’‘]/g, "'").replace(/[−–—]/g, '-')
    .replace(/\s*([:;,.!?=])\s*/g, '$1')
    .replace(/\s+/g, ' ').trim();
}
export function normalizeChoice(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'")
    .replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim();
}
export interface RejectedQuestion { id: string; subject: SubjectId; reason: string }
export interface DuplicateQuestion { id: string; keptId: string; subject: SubjectId }

/** Pure structural gate, also used by the CLI validator and regression tests. */
export function questionIssues(question: Question): string[] {
  const issues: string[] = [];
  const subject = SUBJECTS.find(s => s.id === question.subject);
  if (!question.id.trim()) issues.push('empty id');
  if (!subject) issues.push('unknown subject');
  else if (!subject.chapters.includes(question.chapter)) issues.push('unknown chapter');
  if (!question.q.trim() || !question.example.trim() || !question.explain.trim()) issues.push('empty pedagogy');
  if (![1, 2, 3].includes(question.difficulty)) issues.push('invalid difficulty');
  if (question.choices.length !== 4 || question.choices.some(c => !c.trim())) issues.push('four nonempty choices required');
  if (new Set(question.choices.map(normalizeChoice)).size !== 4) issues.push('duplicate choices');
  if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.choices.length) issues.push('invalid answer index');
  if (question.choices.some(c => /(?:autre|other)\s+(?:réponse|answer)\s*\d+/i.test(c))) issues.push('artificial distractor');
  return issues;
}

function enhance(question: Question): EnhancedQuestion {
  const course = COURSES[`${question.subject}|${question.chapter}`];
  const existing = question as EnhancedQuestion;
  return {
    ...question, q: stripVariantLabels(question.q),
    teacherTrap: existing.teacherTrap ?? course?.trap,
    estimatedTimeSec: existing.estimatedTimeSec ?? [60, 100, 150][question.difficulty - 1] ?? 100,
    sourceStyle: existing.sourceStyle ?? (question.id.startsWith('pred-') ? 'predicted' : 'original'),
    // A legacy correction remains a legacy correction, not a newly audited numerical derivation.
    correctionSteps: existing.correctionSteps ?? [question.explain, ...(course ? [`Piège du chapitre : ${course.trap}`] : [])],
    derja: existing.derja ?? question.example,
  };
}

export const RAW_QUESTIONS: Question[] = [...QUESTIONS, ...EXTRA_QUESTIONS, ...GENERATED_QUESTIONS, ...AUGMENTED_QUESTIONS];
export const DUPLICATE_QUESTIONS: DuplicateQuestion[] = [];
export const REJECTED_QUESTIONS: RejectedQuestion[] = [];
const seen = new Map<string, string>();
const retained: EnhancedQuestion[] = [];
for (const question of RAW_QUESTIONS) {
  const key = `${question.subject}|${normalizeQuestion(question.q)}`;
  const firstId = seen.get(key);
  if (firstId) {
    DUPLICATE_QUESTIONS.push({ id: question.id, keptId: firstId, subject: question.subject });
    continue;
  }
  const issues = questionIssues(question);
  if (issues.length) {
    REJECTED_QUESTIONS.push({ id: question.id, subject: question.subject, reason: issues.join('; ') });
    continue;
  }
  seen.set(key, question.id);
  retained.push(enhance(question));
}
/** This is the only bank that new web/offline consumers should use. Legacy files stay untouched. */
export const VALIDATED_QUESTIONS: EnhancedQuestion[] = retained;
export const QUESTIONS_BY_SUBJECT: Record<SubjectId, EnhancedQuestion[]> = Object.fromEntries(
  SUBJECTS.map(subject => [subject.id, VALIDATED_QUESTIONS.filter(q => q.subject === subject.id)]),
) as Record<SubjectId, EnhancedQuestion[]>;
export const QUALITY_COUNTS = {
  raw: RAW_QUESTIONS.length,
  retained: VALIDATED_QUESTIONS.length,
  duplicates: DUPLICATE_QUESTIONS.length,
  rejected: REJECTED_QUESTIONS.length,
  augmented: AUGMENTED_QUESTIONS.length,
  subjects: SUBJECTS.map(subject => ({
    id: subject.id,
    raw: RAW_QUESTIONS.filter(q => q.subject === subject.id).length,
    retained: QUESTIONS_BY_SUBJECT[subject.id].length,
    duplicates: DUPLICATE_QUESTIONS.filter(q => q.subject === subject.id).length,
    rejected: REJECTED_QUESTIONS.filter(q => q.subject === subject.id).length,
  })),
};
export const DATA_COVERAGE = SUBJECTS.map(subject => ({
  id: subject.id, label: subject.label, exercises: QUESTIONS_BY_SUBJECT[subject.id].length,
  authoredCourses: subject.chapters.filter(chapter => Boolean(COURSES[`${subject.id}|${chapter}`])).length,
  chapters: subject.chapters.map(chapter => {
    const questions = QUESTIONS_BY_SUBJECT[subject.id].filter(q => q.chapter === chapter);
    return {
      chapter, exercises: questions.length, authoredCourse: Boolean(COURSES[`${subject.id}|${chapter}`]),
      exerciseReferences: questions.length,
      augmented: questions.filter(q => q.id.startsWith('aug-')).length,
      formulaAuditable: questions.filter(q => Boolean(q.formulaMetadata)).length,
      difficulties: [1, 2, 3].map(d => questions.filter(q => q.difficulty === d).length),
    };
  }),
}));
