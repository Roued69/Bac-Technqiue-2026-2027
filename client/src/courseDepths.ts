import { COURSES, type Course } from './courses';
import { KNOWLEDGE, type KnowledgeFiche } from './knowledge';
import { QUESTIONS_BY_SUBJECT } from './validatedBank';
import type { SubjectId } from './data';
import type { EnhancedQuestion } from './augmentation';

export type CourseDepth = 1 | 2 | 3;
export const COURSE_DEPTHS = [
  { depth: 1 as const, label: 'Express · 5 min', minutes: 5 },
  { depth: 2 as const, label: 'Cours complet', minutes: 20 },
  { depth: 3 as const, label: 'Approfondissement bac', minutes: 30 },
];
export interface CourseStudyPath {
  subject: SubjectId;
  chapter: string;
  depth: CourseDepth;
  label: string;
  provenance: 'structured-study-path';
  authoredCourse: Course;
  knowledge: KnowledgeFiche;
  example: string;
  rule: string;
  trap: string;
  steps: string[];
  workedExamples: EnhancedQuestion[];
  miniCheck: string;
  estimatedTimeMin: number;
}
/** Three structured study paths per chapter, NOT 222 separately authored courses. */
export function getCourseDepth(subject: SubjectId, chapter: string, depth: CourseDepth = 1): CourseStudyPath | undefined {
  const key = `${subject}|${chapter}`;
  const course = COURSES[key];
  const knowledge = KNOWLEDGE[key];
  const definition = COURSE_DEPTHS.find(d => d.depth === depth);
  if (!course || !knowledge || !definition) return undefined;
  const pool = QUESTIONS_BY_SUBJECT[subject].filter(q => q.chapter === chapter);
  // Prefer independently auditable additions and the requested difficulty. No repeated examples.
  const ranked = [...pool].sort((a, b) => {
    const difficulty = Math.abs(a.difficulty - depth) - Math.abs(b.difficulty - depth);
    if (difficulty) return difficulty;
    const auditPriority = Number(Boolean(b.formulaMetadata)) - Number(Boolean(a.formulaMetadata));
    return auditPriority || a.id.localeCompare(b.id);
  });
  const workedExamples = ranked.slice(0, 3);
  const steps = depth === 1 ? [
    `Partir de la vie quotidienne : ${course.ex}`,
    `Nommer les notions : ${knowledge.definitions.slice(0, 2).join(' ; ')}`,
    `Retenir la règle : ${course.rule}`,
    'Lire trois exemples corrigés puis refaire le premier sans regarder la réponse.',
  ] : depth === 2 ? [
    `Rappeler la règle et ses unités : ${course.rule}`,
    `Appliquer la méthode : ${knowledge.methods.join(' ; ')}`,
    `Relier les formules : ${knowledge.formulas.join(' ; ')}`,
    'Refaire les trois exemples, comparer chaque étape avec la correction et expliquer une erreur.',
  ] : [
    `Cibler les tâches du chapitre : ${knowledge.questionTypes.join(' ; ')}`,
    'Résoudre les trois exemples avec un chronomètre, sans consulter immédiatement les réponses.',
    `Justifier la méthode et les conditions d’application : ${knowledge.methods.join(' ; ')}`,
    `Relire les pièges : ${[course.trap, ...knowledge.traps].join(' ; ')}`,
    'Corriger, noter une action précise pour progresser et prendre une pause.',
  ];
  return {
    subject, chapter, depth, label: definition.label, provenance: 'structured-study-path',
    authoredCourse: course, knowledge, example: course.ex, rule: course.rule, trap: course.trap,
    steps, workedExamples,
    miniCheck: `Sans regarder : expliquer la règle, son domaine d’application et ce piège : ${course.trap}`,
    estimatedTimeMin: definition.minutes,
  };
}
