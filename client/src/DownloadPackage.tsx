import { useState } from 'react';
import { SUBJECTS, PAST_PAPERS, OLD_PAPERS, COEFFICIENTS } from './data';
import { VALIDATED_QUESTIONS } from './validatedBank';
import { COURSES } from './courses';
import { KNOWLEDGE } from './knowledge';
import { CHAPTER_RADAR, TEACHER_MIND, SOURCE_INDEX } from './radar';
import { buildProjectPackage, downloadBlob } from './exportPackage';
import { buildStandaloneHtml } from './standalone';
import { api } from './api';
import { prizerFull, prizieFull, prizerFace, prizieFace } from './teacherAssets';
async function imageDataUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Portrait unavailable');
  const blob = await response.blob();
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob); });
}
export function DownloadPackageCard(props: { generatedOutfits?: { teacher: string; outfit: string; url: string }[] }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [founderToken, setFounderToken] = useState('');
  async function offline() {
    setBusy(true); setMessage('Préparation du fichier hors connexion…');
    try {
      const portraits = await Promise.all([prizerFull, prizieFull, prizerFace, prizieFace].map(imageDataUrl));
      const html = buildStandaloneHtml({ subjects: SUBJECTS, questions: VALIDATED_QUESTIONS, courses: COURSES,
        knowledge: KNOWLEDGE, radar: CHAPTER_RADAR, teacherMind: TEACHER_MIND, sourceIndex: SOURCE_INDEX,
        coefficients: COEFFICIENTS, pastPapers: PAST_PAPERS, oldPapers: OLD_PAPERS,
        images: {prizer:portraits[0]!,prizie:portraits[1]!,prizerFace:portraits[2]!,prizieFace:portraits[3]!},
        outfits:[], exportedOn:new Date().toISOString().slice(0,10) });
      downloadBlob(new Blob([html], {type:'text/html;charset=utf-8'}),'prize2pride-offline.html');
      setMessage(`Fichier prêt : ${VALIDATED_QUESTIONS.length} exercices uniques et ${Object.keys(COURSES).length} cours écrits. Envoyer comme DOCUMENT WhatsApp. Télécharger puis ouvrir dans un navigateur; certains aperçus Messenger ne lancent pas le HTML. Sauvegarder aussi le progrès régulièrement.`);
    } catch { setMessage('Le fichier n’a pas pu être préparé. Le fichier préconstruit dans le dépôt reste disponible.'); }
    finally { setBusy(false); }
  }
  async function code() {
    setBusy(true); setMessage('Export fondateur…');
    try {
      sessionStorage.setItem('prize2pride-founder-token',founderToken.trim());
      sessionStorage.setItem('founder-token',founderToken.trim());
      const snapshot=await api.getProjectPackage({});
      if (!snapshot.ok) throw new Error(snapshot.error || 'Accès fondateur non configuré');
      const result=await buildProjectPackage({sourceFiles:snapshot.files,snapshotDate:snapshot.snapshotDate,
        exerciseCount:VALIDATED_QUESTIONS.length,courseCount:Object.keys(COURSES).length,
        contentJson:[{path:'content/exercises.json',value:VALIDATED_QUESTIONS},{path:'content/courses.json',value:COURSES},
          {path:'content/knowledge.json',value:KNOWLEDGE},{path:'content/radar.json',value:{chapters:CHAPTER_RADAR,teacherMind:TEACHER_MIND,sourceIndex:SOURCE_INDEX}}],
        assetUrls:[{path:'client/src/assets/prizer.webp',url:prizerFull},{path:'client/src/assets/prizie.webp',url:prizieFull},
          {path:'client/src/assets/prizer-face.webp',url:prizerFace},{path:'client/src/assets/prizie-face.webp',url:prizieFace},
          ...(props.generatedOutfits || []).map(o=>({path:`assets/outfits/${o.teacher}-${o.outfit}.webp`,url:o.url}))]});
      downloadBlob(result.blob,'prize2pride-founder-code.zip'); setMessage('Archive exportée, sans clé ni données personnelles.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Export indisponible'); }
    finally { setBusy(false); }
  }
  return <>
    <section className="mt-4 rounded-[var(--radius)] bg-[#14213d] p-4 text-white" aria-label="Académie hors connexion">
      <h2 className="text-lg font-extrabold">L’académie dans un seul fichier</h2>
      <p className="mt-2 text-sm leading-relaxed">{VALIDATED_QUESTIONS.length} exercices uniques, {Object.keys(COURSES).length} cours écrits, tests et corrections. Sans compte. Les professeurs utilisent la base intégrée hors connexion. Le micro et les voix dépendent du navigateur.</p>
      <button onClick={offline} disabled={busy} className="mt-3 w-full rounded-xl bg-[#c9a227] p-3 font-bold text-[#14213d]">Télécharger l’académie hors connexion (.html)</button>
    </section>
    <details className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <summary className="cursor-pointer font-bold">Outils privés du fondateur</summary>
      <p className="my-2 text-sm">Aucun compte pour l’élève. L’accès fondateur utilise un jeton serveur séparé.</p>
      <label className="text-sm">Jeton fondateur<input type="password" value={founderToken} onChange={e=>setFounderToken(e.target.value)} autoComplete="off" className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3" /></label>
      <button onClick={code} disabled={busy} className="mt-2 w-full rounded-xl bg-[var(--navy)] p-3 font-bold text-white">Exporter le code (.zip)</button>
      <a href="/founder" className="mt-2 block text-sm font-bold underline">Tableau de bord fondateur</a>
    </details>
    {message && <p role="status" className="mt-2 text-sm">{message}</p>}
  </>;
}
