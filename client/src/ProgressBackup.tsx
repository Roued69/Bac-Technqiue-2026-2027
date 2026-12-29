import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { localStore, LOCAL_NOTICE_EVENT } from './localStore';
import { downloadBlob } from './exportPackage';
export function StorageNotice() {
  const [notice,setNotice]=useState(localStore.getWarning());
  useEffect(()=>{setNotice(localStore.getWarning()); const handler=(event:Event)=>setNotice((event as CustomEvent<{message:string}>).detail.message); window.addEventListener(LOCAL_NOTICE_EVENT,handler); return()=>window.removeEventListener(LOCAL_NOTICE_EVENT,handler);},[]);
  if(!notice) return null;
  return <p role="alert" className="my-3 rounded-xl border border-[var(--red)] bg-[var(--surface)] p-3 text-sm font-bold">{notice} Ouvre Progress pour exporter une sauvegarde.</p>;
}
export function ProgressBackup() {
  const client=useQueryClient();
  const [message,setMessage]=useState('');
  function backup(){try{downloadBlob(new Blob([localStore.exportBackup()],{type:'application/json'}),'prize2pride-progres-prive.json');setMessage('Sauvegarde exportée. Conserve-la en privé.');}catch(error){setMessage(error instanceof Error?error.message:'Export impossible.');}}
  async function restore(file:File|undefined){if(!file)return;if(!window.confirm('Remplacer la progression sur cet appareil ? Exporte d’abord ta sauvegarde actuelle.'))return;try{const r=localStore.importBackup(await file.text());await client.invalidateQueries();setMessage(r.warning??'Sauvegarde validée et restaurée sur cet appareil.');}catch{setMessage('Fichier invalide ou stockage indisponible. La sauvegarde existante n’a pas été remplacée par des données invalides.');}}
  return <section aria-label="Sauvegarde privée de progression" className="my-4 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"><h3 className="font-extrabold">Ton progrès, sur ton appareil</h3><p className="text-sm">La progression et les conversations restent dans ce navigateur. Pas de synchronisation serveur. La sauvegarde peut contenir ton prénom et tes échanges : ne la publie jamais sur GitHub ou Drive partagé.</p><button type="button" onClick={backup} className="w-full rounded-xl bg-[var(--navy)] p-3 font-bold text-white">Exporter mon progrès (.json)</button><label className="block text-sm font-bold">Restaurer une sauvegarde privée<input type="file" accept="application/json,.json" onChange={e=>{void restore(e.target.files?.[0]);e.target.value='';}} className="mt-2 w-full min-w-0 text-sm" /></label>{message&&<p role="status" className="text-sm">{message}</p>}</section>;
}
