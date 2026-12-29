from pathlib import Path
import re
root=Path(__file__).resolve().parent.parent
for name in ['App.tsx','teachers.tsx','DownloadPackage.tsx']:
 p=root/'client/src'/name;s=p.read_text()
 s=re.sub(r'import prizerFull from "./assets/prizer.webp";\nimport prizieFull from "./assets/prizie.webp";\nimport prizerFace from "./assets/prizer-face.webp";\nimport prizieFace from "./assets/prizie-face.webp";', 'import { prizerFull, prizieFull, prizerFace, prizieFace } from "./teacherAssets";',s)
 if name=='teachers.tsx':
  s=s.replace('import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };\nimport type { Actions } from "../../server/src/actions";\n\nconst FIELDS = actionFields<typeof Actions>();','const FIELDS = { astraChat: { message: { maxLength: 4000 } } };')
  s=s.replace('object-cover object-top','object-contain object-top')
  s=s.replace('                {m.content}', '                <span className="whitespace-pre-wrap break-words">{m.content}</span>')
 if name=='App.tsx':
  s=s.replace('import { SafeAreaTopScrim } from "@hatch/space-sdk/client";\n','')
  s=s.replace('  SUBJECTS, QUESTIONS as CURATED_QUESTIONS, PAST_PAPERS, OLD_PAPERS, COEFFICIENTS,','  SUBJECTS, PAST_PAPERS, OLD_PAPERS, COEFFICIENTS,')
  s=s.replace('import { EXTRA_QUESTIONS } from "./bank";\nimport { GENERATED_QUESTIONS } from "./generators";','import { VALIDATED_QUESTIONS } from "./validatedBank";\nimport { calculateBacScore, gradeSession } from "./scoring";')
  s=s.replace('const ALL_QUESTIONS: Question[] = [...CURATED_QUESTIONS, ...EXTRA_QUESTIONS, ...GENERATED_QUESTIONS];','const ALL_QUESTIONS: Question[] = VALIDATED_QUESTIONS;')
  s=re.sub(r'const LESSON_COUNT = SUBJECTS.reduce\([\s\S]*?0\);','const LESSON_COUNT = Object.keys(COURSES).length;',s,count=1)
  s=s.replace('      <SafeAreaTopScrim backgroundColor="var(--bg)" />','')
  s=s.replace('Bac Tech Tounsi — بشوية بشوية، تتعلّم وتنجح','Bac Tech Tounsi — بشوية بشوية، كل تمرين خطوة')
  s=s.replace('{LESSON_COUNT} leçons','{LESSON_COUNT} cours écrits')
  s=s.replace('{1 + lessonsForChapter(s.id, chapter).length} leçons','1 cours + {lessonsForChapter(s.id, chapter).length} exemples')
  s=s.replace('const [view, setView] = useState<View>("home");','const [view, setView] = useState<View>(() => {\n    const v = window.location.hash.slice(1);\n    return (["home", "subjects", "boss", "progress", "papers", "astra", "knowledge", "radar"] as View[]).includes(v as View) ? v as View : "home";\n  });\n  useEffect(() => { if (view !== "practice" && view !== "subject") history.replaceState(null, "", `#${view}`); }, [view]);')
  s=s.replace('const note = total ? Math.round((correctCount / total) * 20 * 2) / 2 : 0;', 'const note = gradeSession(results, total);')
  s=s.replace('const xpEarned = correctCount * 10 * (session.kind === "bonus" ? 2 : 1) + results.length * 2;', 'const xpEarned = correctCount * 10 + results.length * 2;')
  start=s.index('  const totalCoef = COEFFICIENTS.reduce',s.index('function Simulator'))
  end=s.index('\n\n  return (',start)
  s=s[:start]+'  const { moyenne, fg } = calculateBacScore(marks, option);'+s[end:]
  s=s.replace(' ~{radarForChapter(s.id, chapter)?.score}%', ' · indice {radarForChapter(s.id, chapter)?.score}/100')
  s=s.replace(' ~${radar.score}%', ' · indice ${radar.score}/100')
  s=s.replace(' ~{r.score}%', ' · indice {r.score}/100')
  s=s.replace('Probabilité estimée ${r.chapter}: ${r.score} pour cent', 'Priorité éditoriale ${r.chapter}: ${r.score} sur 100')
  s=s.replace('chapitres faibles × très probables', 'chapitres faibles × priorités éditoriales')
  s=s.replace('object-cover object-top','object-contain object-top')
  s=s.replace('              {radarForChapter(s.id, chapter)?.rotation}', '              {radarForChapter(s.id, chapter)?.rotation}')
  marker='        {state.isPending &&'
  idx=s.index(marker)
  s=s[:idx]+'''        <details className="mb-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm">
          <summary className="cursor-pointer font-semibold">À ton rythme · calme et soutien</summary>
          <p className="mt-2" dir="auto">إنتي موش وحدك. خذ راحة، اشرب ماء، والنوم مهم. كان الضغط كبير، احكي مع شخص كبير تثق فيه أو مختص. Urgence médicale en Tunisie : <a href="tel:190">SAMU 190</a>. Écoute psychologique : <a href="tel:80105050">80 105 050</a> (horaires à vérifier).</p>
        </details>
''' +s[idx:]
  marker='        <h3 className="mt-6 text-left text-lg font-extrabold">'
  idx=s.index(marker,s.index('function Practice'))
  s=s[:idx]+'''        <details className="mt-4 text-left rounded-[var(--radius)] border border-[var(--border)] p-3">
          <summary className="cursor-pointer font-bold">Résultats par chapitre</summary>
          {[...new Set(session.questions.map(qq => `${qq.subject}|${qq.chapter}`))].map(key => {
            const indices = session.questions.map((qq, i) => `${qq.subject}|${qq.chapter}` === key ? i : -1).filter(i => i >= 0);
            const good = indices.filter(i => results[i] === true).length;
            return <p key={key} className="mt-2 text-sm">{key.split('|')[1]} : {good}/{indices.length} · {gradeSession(indices.map(i => results[i] === true), indices.length)}/20</p>;
          })}
        </details>
''' +s[idx:]
  s=s.replace('    <div className="min-h-screen text-[var(--text)]">','    <div className="min-h-screen text-[var(--text)]">\n      <a href="#academy-main" className="sr-only focus:not-sr-only">Aller au contenu</a>')
  s=s.replace('<main className="mx-auto', '<main id="academy-main" className="mx-auto')
 p.write_text(s)
p=root/'client/src/knowledge.ts';s=p.read_text();s=s.replace('SUBJECTS, QUESTIONS as CURATED, type Question','SUBJECTS, type Question');s=s.replace('import { EXTRA_QUESTIONS } from "./bank";\nimport { GENERATED_QUESTIONS } from "./generators";','import { VALIDATED_QUESTIONS } from "./validatedBank";');s=s.replace('export const ALL_QUESTIONS_KB: Question[] = [...CURATED, ...EXTRA_QUESTIONS, ...GENERATED_QUESTIONS];','export const ALL_QUESTIONS_KB: Question[] = VALIDATED_QUESTIONS;');p.write_text(s)
p=root/'client/src/radar.ts';s=p.read_text();s='import { VERIFIED_SOURCES } from "./verifiedSources";\n'+s;s=s.replace('"Très probable"','"Priorité forte"').replace('likely: "Probable"','likely: "Priorité moyenne"').replace('possible: "Possible"','possible: "À travailler"');s=s.replace('  "Estimations d\'après les motifs des sujets publics passés (programme officiel, sujets et devoirs publiés) — jamais des garanties ni les questions du prochain examen. La meilleure stratégie reste de maîtriser tout le programme, en commençant par les chapitres très probables ET tes chapitres faibles.";','  "Indices éditoriaux de priorité, pas des probabilités calculées. Un sujet Technologie 2025 a été vérifié; aucune fréquence ni rotation historique n’est calibrée. Les exercices prédits sont originaux: aucun accès aux futurs examens. Travaille tout le programme à ton rythme.";');s=s.replace('rotation: row[1],','rotation: "Rotation historique non mesurée · conseil éditorial",');s=s.replace('~${r.score}%', 'indice éditorial ${r.score}/100');s=s.replace('export const SOURCE_INDEX: SourceEntry[] = [','const LEGACY_SOURCE_INDEX: SourceEntry[] = [');s += '\nexport const SOURCE_INDEX: SourceEntry[] = [...VERIFIED_SOURCES, ...LEGACY_SOURCE_INDEX.map(s => ({...s, kind: "Lien historique non revérifié · " + s.kind}))];\n';p.write_text(s)
