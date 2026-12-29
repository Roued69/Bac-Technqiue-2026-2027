from pathlib import Path
p=Path(__file__).resolve().parents[1]/'client/src/App.tsx';s=p.read_text()
s=s.replace(' · indice {radarForChapter(s.id, chapter)?.score}/100','')
s=s.replace(' · indice ${radar.score}/100 (estimation)', ' (priorité éditoriale)')
s=s.replace(' · indice {r.score}/100','')
s=s.replace('Chapitres faibles × très probables, corrigé kamel. Estimations d\'après les sujets publics, pas les questions du bac.', 'Chapitres faibles × priorités éditoriales, corrigé kamel. Exercices originaux, pas les questions du prochain bac.')
s=s.replace('el fakhakh elli yet3awdou, w el chapitres el akther i7timalan.', 'el méthodes w el fakhakh elli lazem tet3allemhom.')
s=s.replace('Les chapitres les plus probables', 'Priorités de révision')
a=s.index('            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar"',s.index('function ExamRadar'))
b=s.index('            <p className="mt-1.5 text-sm">',a)
s=s[:a]+s[b:]
p.write_text(s)
