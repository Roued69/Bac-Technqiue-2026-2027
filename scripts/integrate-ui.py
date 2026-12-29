from pathlib import Path
p=Path(__file__).resolve().parents[1]/'client/src/App.tsx'
s=p.read_text()
def change(old,new):
 global s
 assert old in s, old[:120]
 s=s.replace(old,new,1)
change('import { COURSES } from "./courses";','import { COURSES } from "./courses";\nimport { StudyPaths } from "./StudyPaths";\nimport { ProgressBackup, StorageNotice } from "./ProgressBackup";')
change('        {state.isPending && <p','        <StorageNotice />\n        {state.isPending && <p')
change('onSave={(g, name) => saveSettings.mutate({ dailyGoal: g, studentName: name })}', 'onSave={async (g, name) => { try { const r = await saveSettings.mutateAsync({ dailyGoal: g, studentName: name }); return r.ok && !r.warning; } catch { return false; } }}')
change('  onSave: (goal: number, name: string) => void;', '  onSave: (goal: number, name: string) => Promise<boolean>;')
change('onClick={() => { props.onSave(goal, name); setSaved(true); }}', 'onClick={async () => { setSaved(await props.onSave(goal, name)); }}')
change('      <DownloadPackageCard generatedOutfits={props.generatedOutfits} />\n    </section>\n  );\n}\n\n// ── Bibliothèque', '      <ProgressBackup />\n      <DownloadPackageCard generatedOutfits={props.generatedOutfits} />\n    </section>\n  );\n}\n\n// ── Bibliothèque')
change('                  <p><strong>🌍 مثال mel 7ayat:</strong>', '                  <StudyPaths subject={s.id} chapter={chapter} />\n                  <p><strong>🌍 مثال mel 7ayat:</strong>')
s=s.replace('<strong>Leçon {i + 2}.</strong>', '<strong>Exemple {i + 1}.</strong>')
s=s.replace('Fasserli akther (IA)', 'Fasserli akther (base locale)')
s=s.replace('centaines par matière, dont', 'questions uniques, dont')
p.write_text(s)
