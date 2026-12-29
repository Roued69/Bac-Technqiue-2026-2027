import { useState } from 'react';
import { getCourseDepth, type CourseDepth } from './courseDepths';
import type { SubjectId } from './data';
export function StudyPaths({subject,chapter}:{subject:SubjectId;chapter:string}) {
  const [depth,setDepth]=useState<CourseDepth>(1);
  const path=getCourseDepth(subject,chapter,depth);
  if(!path) return null;
  return <section aria-label="Trois parcours du cours" className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
    <h4 className="font-extrabold">À ton rythme : trois parcours</h4>
    <div className="flex flex-wrap gap-2">{([[1,'Express · 5 min'],[2,'Cours complet'],[3,'Approfondissement bac']] as [CourseDepth,string][]).map(([d,label])=><button key={d} type="button" aria-pressed={depth===d} onClick={()=>setDepth(d)} className={`rounded-xl px-3 py-2 font-bold ${depth===d?'bg-[var(--navy)] text-white':'border border-[var(--border)]'}`}>{label}</button>)}</div>
    <p className="text-xs text-[var(--dim)]">Parcours structurés à partir du même cours écrit, pas des cours séparément rédigés.</p>
    <ol className="list-decimal space-y-1 ps-5">{path.steps.map(step=><li key={step}>{step}</li>)}</ol>
    {path.workedExamples.slice(0,depth===1?1:3).map(q=><details key={q.id} className="rounded-xl bg-[var(--bg)] p-3"><summary className="cursor-pointer font-bold" dir="auto">{q.q}</summary><p className="mt-2" dir="auto">Réponse : {q.choices[q.answer]}</p><p className="mt-2" dir="auto">{q.example}</p><ol className="mt-2 list-decimal ps-5">{(q.correctionSteps??[q.explain]).map((step,i)=><li key={i} dir="auto">{step}</li>)}</ol><p className="mt-2">Piège : {q.teacherTrap??path.trap}</p></details>)}
    <p><strong>Résumé :</strong> {path.rule}</p><p><strong>Sans regarder :</strong> {path.miniCheck}</p>
  </section>;
}
