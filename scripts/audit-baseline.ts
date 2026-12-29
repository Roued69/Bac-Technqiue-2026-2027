import fs from 'node:fs';
import { SUBJECTS, QUESTIONS } from '../client/src/data';
import { EXTRA_QUESTIONS } from '../client/src/bank';
import { GENERATED_QUESTIONS } from '../client/src/generators';
import { COURSES } from '../client/src/courses';
const all = [...QUESTIONS, ...EXTRA_QUESTIONS, ...GENERATED_QUESTIONS];
const norm = (s: string) => s.toLowerCase().replace(/\(variante[^)]*\)/g, '').replace(/\s+/g, ' ').trim();
const seen = new Set<string>();
const duplicates: string[] = [];
for (const q of all) { const k = q.subject + '|' + norm(q.q); if (seen.has(k)) duplicates.push(q.id); seen.add(k); }
const report = {
  revision: '2866e5a15a807d3cc11c33eac8ff1b7435fbbf96',
  total: all.length, curated: QUESTIONS.length, extra: EXTRA_QUESTIONS.length, generated: GENERATED_QUESTIONS.length,
  chapters: SUBJECTS.reduce((n, s) => n + s.chapters.length, 0), courses: Object.keys(COURSES).length,
  lessonUnits: SUBJECTS.reduce((n,s)=> n+s.chapters.reduce((m,ch)=>m+1+Math.min(10,all.filter(q=>q.subject===s.id&&q.chapter===ch).length),0),0),
  duplicateQuestions: duplicates.length, duplicateQuestionIds: duplicates,
  duplicateIds: all.length - new Set(all.map(q => q.id)).size,
  badChoices: all.filter(q => q.choices.length !== 4 || new Set(q.choices.map(norm)).size !== 4).map(q => q.id),
  subjects: SUBJECTS.map(s => ({ id: s.id, label:s.label, exercises: all.filter(q => q.subject === s.id).length,
    chapters: s.chapters.map(ch => ({ chapter: ch, exercises: all.filter(q => q.subject === s.id && q.chapter === ch).length, course: Boolean(COURSES[s.id+'|'+ch]) })) }))
};
fs.mkdirSync('reports', {recursive:true});
fs.writeFileSync('reports/baseline-counts.json', JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report, subjects:report.subjects.map(s=>({id:s.id,exercises:s.exercises})),duplicateQuestionIds:undefined},null,2));
