// The dashboard shell is public; no sensitive report is embedded. Every server
// report request needs Authorization: Bearer FOUNDER_TOKEN. Imported student
// backups stay in this browser's memory, never uploaded or stored by the server.
export const founderHtml = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prize2Pride — Tableau fondateur</title><style>
body{font:16px/1.6 system-ui;background:#faf7ee;color:#14213d;margin:0}main{max-width:850px;margin:auto;padding:24px}section{background:white;border:1px solid #dccfaa;border-radius:16px;padding:20px;margin:16px 0}input,button{font:inherit;padding:12px;border-radius:10px;max-width:100%;box-sizing:border-box}button{background:#14213d;color:#fff;cursor:pointer;border:0;margin:5px}input{border:1px solid #8c805b}label{display:block}pre{white-space:pre-wrap;overflow-wrap:anywhere}#notice{font-weight:700}a{color:#14213d}small{display:block}table{border-collapse:collapse;width:100%}th,td{text-align:left;border-bottom:1px solid #ddd;padding:8px}.scroll{overflow-x:auto}
</style></head><body><main><h1>Prize2Pride — Fondateur</h1><a href="/">Retour à l’académie</a>
<p>Les élèves apprennent sans compte. Le progrès appartient à leur navigateur. Ce serveur ne conserve pas de dossiers élèves et ne propose aucune synchronisation durable.</p>
<section><h2>État du serveur</h2><label for="token">Jeton fondateur (configuré uniquement côté serveur)</label><input id="token" type="password" autocomplete="off" placeholder="Jeton fondateur">
<button id="connect">Vérifier</button><button id="forget">Oublier le jeton</button><button id="serverCsv">Rapport serveur CSV</button><small>Le jeton saisi reste dans sessionStorage de cet onglet, jamais dans une URL. Déconnecte-toi sur un ordinateur partagé.</small><pre id="report">Rapport protégé, pas encore chargé.</pre></section>
<section><h2>Analyser une sauvegarde locale</h2><p>Choisis un JSON exporté avec accord de l’élève. Il sera lu dans ce navigateur seulement, sans envoi au serveur. Aucun nom ni message de chat n’est affiché ni exporté.</p>
<label for="backup">Sauvegarde JSON (8 Mo maximum)</label><input type="file" id="backup" accept="application/json,.json"><button id="localCsv">Résumé local CSV</button><button id="clearLocal">Effacer l’analyse</button><div id="localReport" class="scroll">Aucune sauvegarde importée.</div></section>
<p id="notice" role="status"></p></main><script src="/founder.js" defer></script></body></html>`;

export const founderJs = `"use strict";
const KEY="prize2pride-founder-token";
const $=(id)=>document.getElementById(id);
let rows=[];
function notice(text){$("notice").textContent=text;}
function token(){return $("token").value.trim();}
try{$("token").value=sessionStorage.getItem(KEY)||"";}catch{notice("Le stockage de session est bloqué : le jeton restera dans le champ seulement.");}
async function protectedFetch(path){
 if(!token())throw new Error("Saisis le jeton fondateur.");
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),8000);
 try{const r=await fetch(path,{headers:{Authorization:"Bearer "+token()},credentials:"omit",cache:"no-store",signal:controller.signal});if(!r.ok)throw new Error(r.status===401?"Jeton refusé.":"Serveur indisponible ("+r.status+").");return r;}finally{clearTimeout(timer);}
}
function csvCell(value){let text=String(value);if(/^[\\s]*[=+@-]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
function download(text,name){const blob=new Blob(["\\uFEFF"+text],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("connect").onclick=async()=>{try{const data=await (await protectedFetch("/api/founder/report")).json();try{sessionStorage.setItem(KEY,token());}catch{notice("Session non persistante.");}$("report").textContent=JSON.stringify(data,null,2);notice("Jeton vérifié. Pas de synchronisation ni de données élèves côté serveur.");}catch(e){notice(e.message||"Vérification impossible.");}};
$("forget").onclick=()=>{try{sessionStorage.removeItem(KEY);}catch{}$("token").value="";$("report").textContent="Déconnecté.";notice("Jeton effacé de cet onglet.");};
$("serverCsv").onclick=async()=>{try{download(await (await protectedFetch("/api/founder/report.csv")).text(),"prize2pride-serveur.csv");}catch(e){notice(e.message||"Export impossible.");}};
$("backup").onchange=async()=>{
 try{const file=$("backup").files[0];if(!file)return;if(file.size>8000000)throw new Error("Maximum 8 Mo.");const data=JSON.parse(await file.text());
 const state=data.state||data;if(!Array.isArray(state.attempts)||state.attempts.length>10000)throw new Error("Sauvegarde incompatible ou trop longue.");
 const summary=new Map();for(const a of state.attempts){if(!a||typeof a.subject!=="string"||a.subject.length>60||typeof a.chapter!=="string"||a.chapter.length>120||typeof a.correct!=="boolean")throw new Error("Tentative invalide. Rien n’a été importé.");const key=JSON.stringify([a.subject,a.chapter]);const r=summary.get(key)||{subject:a.subject,chapter:a.chapter,total:0,correct:0};r.total++;if(a.correct)r.correct++;summary.set(key,r);}
 rows=[...summary.values()];const table=document.createElement("table");const head=document.createElement("tr");for(const title of ["Matière","Chapitre","Réponses","Justes"]){const th=document.createElement("th");th.textContent=title;head.appendChild(th);}table.appendChild(head);
 for(const r of rows){const tr=document.createElement("tr");for(const value of [r.subject,r.chapter,r.total,r.correct]){const td=document.createElement("td");td.textContent=String(value);tr.appendChild(td);}table.appendChild(tr);}$("localReport").replaceChildren(table);notice("Analyse locale de "+state.attempts.length+" réponses. Aucun envoi, aucun nom, aucun message de chat.");
 }catch(e){rows=[];$("localReport").textContent="Aucune sauvegarde importée.";notice(e.message||"Fichier illisible.");}
};
$("localCsv").onclick=()=>{if(!rows.length){notice("Importe une sauvegarde valide avant l’export.");return;}const content=[["subject","chapter","total","correct"],...rows.map(r=>[r.subject,r.chapter,r.total,r.correct])].map(r=>r.map(csvCell).join(",")).join("\\r\\n");download(content,"prize2pride-analyse-locale.csv");};
$("clearLocal").onclick=()=>{rows=[];$("backup").value="";$("localReport").textContent="Aucune sauvegarde importée.";notice("Analyse effacée de la mémoire de cette page.");};
`;
