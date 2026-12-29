// Prize2Pride Academy — standalone single-file exporter.
//
// Builds ONE self-contained HTML file with the whole academy embedded:
// subjects, exercises with answer keys, chapter courses, timed tests,
// daily missions, XP/streaks/badges, spaced repetition, Boss mock exam,
// score simulator, past-paper links, and Prizer & Prizie (full-body
// pop-out panel, X closes to a persistent little box) teaching from the
// embedded content with browser voice in Arabic/French/English.
//
// The file opens straight into learning: no account, no sign-up, no
// sign-in, no waitlist, no external service needed. It works offline
// after download; progress is saved in the phone browser's local
// storage. Pre-made wardrobe outfit photos are embedded at export time
// (no photo generation inside the file).
//
// Founder-only: the download card verifies the owner on the server
// (checkFounder action) before building this file.

export interface StandaloneData {
  subjects: unknown;
  questions: unknown;
  courses: unknown;
  knowledge: unknown;
  radar: unknown;
  teacherMind: unknown;
  sourceIndex: unknown;
  coefficients: unknown;
  pastPapers: unknown;
  oldPapers: unknown;
  images: { prizer: string; prizie: string; prizerFace: string; prizieFace: string };
  outfits: { teacher: string; outfit: string; dataUrl: string }[];
  exportedOn: string;
}

export function buildStandaloneHtml(data: StandaloneData): string {
  // Only embedded raster portraits can become image resources in the offline file.
  const blankPhoto = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=";
  const embeddedPhoto = (url: string) => /^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(url) ? url : blankPhoto;
  const embeddedData = {
    ...data,
    images: {
      prizer: embeddedPhoto(data.images.prizer), prizie: embeddedPhoto(data.images.prizie),
      prizerFace: embeddedPhoto(data.images.prizerFace), prizieFace: embeddedPhoto(data.images.prizieFace),
    },
    outfits: data.outfits.map(outfit => ({ ...outfit, dataUrl: embeddedPhoto(outfit.dataUrl) })),
  };
  const json = JSON.stringify(embeddedData).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Prize2Pride Academy — Bac Sciences Techniques</title>
<meta name="theme-color" content="#14213d">
<style>
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f7f5ef;color:#14213d;padding-bottom:calc(84px + env(safe-area-inset-bottom))}
header{background:#14213d;color:#fff;padding:14px 16px 12px;border-bottom:4px solid #c9a227}
header h1{margin:0;font-size:20px;line-height:1.25}
header p{margin:4px 0 0;font-size:13px;color:#f2c14e;font-weight:700}
main{max-width:760px;margin:0 auto;padding:14px 14px 8px}
.card{background:#fffdf8;border:1px solid #e3ded2;border-radius:16px;padding:16px;margin:0 0 12px;box-shadow:0 1px 3px rgba(20,33,61,.08)}
.navy{background:#14213d;color:#fff;border-color:#14213d}
.gold{color:#b8860b}.dim{color:#5b6472;font-size:14px}
h2{font-size:19px;margin:0 0 8px}h3{font-size:16px;margin:14px 0 6px}
button{font:inherit;cursor:pointer;border-radius:14px;border:1px solid #e3ded2;background:#fffdf8;color:#14213d;padding:12px 14px;font-weight:700;min-height:48px}
button:active{transform:scale(.99)}
.btn{background:#e8590c;color:#fff;border-color:#e8590c;width:100%;font-size:16px}
.btn-navy{background:#14213d;color:#fff;border-color:#14213d;width:100%}
.btn-gold{background:#c9a227;color:#14213d;border-color:#c9a227;width:100%;font-size:16px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.stat{text-align:center}.stat b{display:block;font-size:26px}.stat span{font-size:12px;opacity:.85}
.bar{height:12px;background:rgba(255,255,255,.25);border-radius:99px;overflow:hidden;margin-top:8px}
.bar i{display:block;height:100%;background:#f2c14e;border-radius:99px}
.subj{display:flex;gap:12px;align-items:center;width:100%;text-align:left;margin-bottom:10px}
.subj .ic{font-size:30px}.subj small{display:block;color:#5b6472;font-weight:600;margin-top:2px}
.choice{display:block;width:100%;text-align:left;margin:8px 0;font-size:16px;line-height:1.4}
.choice.good{background:#e6f6ee;border-color:#1e7f4f;color:#14532d}
.choice.bad{background:#fdecea;border-color:#c0392b;color:#7b1d12}
.choice.sel{border-color:#14213d;background:#eef1f8}
.feedback{border-radius:14px;padding:12px 14px;margin:12px 0;line-height:1.55}
.feedback.ok{background:#e6f6ee}.feedback.no{background:#fff4e5}
.tag{display:inline-block;background:#14213d;color:#f2c14e;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:800;margin:0 6px 6px 0}
nav{position:fixed;left:0;right:0;bottom:0;background:#14213d;display:flex;z-index:40;padding-bottom:env(safe-area-inset-bottom)}
nav button{flex:1;background:none;border:none;color:#cfd6e4;border-radius:0;font-size:12px;padding:10px 2px;min-height:60px}
nav button.on{color:#f2c14e}
nav button span{display:block;font-size:20px}
input,select{font:inherit;padding:11px;border:1px solid #e3ded2;border-radius:12px;background:#fff;width:100%}
label{font-weight:700;font-size:14px}
.row{display:flex;gap:10px;align-items:center}.row>*{flex:1}
.badge{display:inline-block;text-align:center;width:23%;vertical-align:top;padding:8px 2px;font-size:12px;font-weight:700}
.badge i{display:block;font-size:26px;font-style:normal}.badge.off{opacity:.35}
a{color:#b8860b;font-weight:700}
.paper{display:block;padding:12px 4px;border-bottom:1px solid #e3ded2;text-decoration:none;color:#14213d}
.chapter{border-top:1px solid #e3ded2;padding:12px 0}
.lesson{background:#fff8e6;border:1px solid #ecd9a0;border-radius:14px;padding:12px 14px;margin:10px 0;line-height:1.6}
.timer{font-size:20px;font-weight:900;text-align:center}
.big{font-size:34px;font-weight:900;text-align:center}
#teacherBox{position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:60;background:#14213d;border:3px solid #c9a227;border-radius:18px;padding:6px;display:flex;gap:4px;box-shadow:0 6px 20px rgba(0,0,0,.35);min-height:0}
#teacherBox img{width:46px;height:46px;object-fit:cover;object-position:top;border-radius:12px;display:block}
#teacherPanel{position:fixed;inset:0;z-index:70;background:rgba(11,15,26,.72);display:none}
#teacherPanel.open{display:block}
.panel{position:absolute;left:0;right:0;bottom:0;top:4%;background:#fffdf8;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;max-width:760px;margin:0 auto}
.panelHead{background:#14213d;color:#fff;padding:10px 14px;display:flex;align-items:center;gap:10px}
.panelHead b{flex:1}.panelHead small{display:block;color:#f2c14e;font-weight:700}
#closeTeachers{background:#c9a227;color:#14213d;border:none;width:44px;height:44px;border-radius:50%;font-size:20px;font-weight:900;padding:0;min-height:44px}
.photos{display:grid;grid-template-columns:1fr 1fr;gap:0;background:#0b0f1a}
.photos figure{margin:0;position:relative}
.photos img{width:100%;height:34vh;object-fit:contain;object-position:center;display:block}
.photos figcaption{position:absolute;left:8px;bottom:8px;background:rgba(20,33,61,.85);color:#f2c14e;font-weight:900;border-radius:99px;padding:3px 12px;font-size:13px}
.controls{padding:10px 12px 0;display:flex;gap:8px;flex-wrap:wrap}
.controls button{padding:8px 12px;min-height:40px;font-size:14px}
.controls button.on{background:#14213d;color:#f2c14e;border-color:#14213d}
#chatLog{flex:1;overflow-y:auto;padding:12px}
.msg{max-width:88%;padding:10px 13px;border-radius:16px;margin:0 0 10px;line-height:1.55;white-space:pre-wrap;word-wrap:break-word}
.msg.me{margin-left:auto;background:#14213d;color:#fff;border-bottom-right-radius:4px}
.msg.prizer{background:#eef1f8;border-bottom-left-radius:4px}
.msg.prizie{background:#fdeef4;border-bottom-left-radius:4px}
.msg b.who{display:block;font-size:12px;color:#b8860b;margin-bottom:3px}
.msg .lesson{margin:8px 0 2px}
.chips{padding:0 12px 8px;display:flex;gap:8px;flex-wrap:wrap}
.chips button{font-size:13px;padding:8px 11px;min-height:38px;border-radius:99px}
.composer{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #e3ded2;background:#fffdf8}
.composer input{flex:1}.composer button{min-height:48px}
.wardrobe{padding:10px 12px 0}
.wardrobe select{margin-top:4px}
@media (prefers-color-scheme:dark){
body{background:#10131c;color:#f2efe6}.card,button{background:#1a1f2e;color:#f2efe6;border-color:#2c3348}
.dim,.subj small{color:#a7adbb}input,select{background:#10131c;color:#f2efe6;border-color:#2c3348}
.lesson{background:#2a2410;border-color:#5c4d1a}.feedback.ok{background:#123324}.feedback.no{background:#3a2a12}
.choice.good{background:#123324;color:#b9f0d2}.choice.bad{background:#3d1a14;color:#ffc9c0}.choice.sel{background:#232b42}
.paper{color:#f2efe6;border-color:#2c3348}.chapter{border-color:#2c3348}
.panel,.composer{background:#1a1f2e}.msg.prizer{background:#232b42}.msg.prizie{background:#38222e}
.composer{border-color:#2c3348}
}
</style>
</head>
<body>
<header>
<h1>🏆 Prize2Pride Academy</h1>
<p>Of All Sciences, Arts and Humanities · Bac Sciences Techniques · Founder: Roued Fadhel</p>
</header>
<p id="storageWarning" role="status" hidden style="max-width:760px;margin:12px auto;padding:12px;background:#fff4e5;color:#7b1d12;border-radius:12px"></p>
<main id="app"></main>
<nav id="mainNav" aria-label="Academy"></nav>
<button id="teacherBox" type="button" aria-label="Open Prizer and Prizie"></button>
<div id="teacherPanel" role="dialog" aria-label="Prizer and Prizie"></div>
<script>
"use strict";
var DATA = ${json};
var SUBJECTS = DATA.subjects, QUESTIONS = DATA.questions, COURSES = DATA.courses;
var KNOWLEDGE = DATA.knowledge || {}, RADAR = DATA.radar || [], TEACHER_MIND = DATA.teacherMind || [], SOURCE_INDEX = DATA.sourceIndex || [];
var PREDICTED = QUESTIONS.filter(function(q){ return String(q.id).indexOf("pred-")===0; });
function ficheCount(){ return Object.keys(KNOWLEDGE).length; }
function radarOf(sid,ch){ for(var i=0;i<RADAR.length;i++){ if(RADAR[i].subject===sid&&RADAR[i].chapter===ch) return RADAR[i]; } return null; }
function radarLabel(r){ return r.label==="high-priority"||r.label==="very-likely"?"Haute priorité / High priority":r.label==="priority"||r.label==="likely"?"Priorité / Priority":"À réviser / Review"; }
var COEFFICIENTS = DATA.coefficients;
var LS_KEY = "prize2pride-academy-v1";
var storageError="";
var state = load();
function defaultProgress(){
  return { attempts:[], done:{}, name:"", goal:20, lang:"ar", teacher:"both",
           outfits:{prizer:"elegant",prizie:"elegant"}, chat:[], voice:true };
}
function validateProgress(s){
  function invalid(){ throw new Error("Sauvegarde invalide ou incompatible avec cette édition."); }
  function obj(v){ return v&&typeof v==="object"&&!Array.isArray(v); }
  if(!obj(s)||!Array.isArray(s.attempts)||s.attempts.length>8000||!obj(s.done)) invalid();
  var clean=defaultProgress(), known={};
  QUESTIONS.forEach(function(q){ known[q.id]=q; });
  clean.attempts=s.attempts.map(function(a){
    if(!obj(a)||typeof a.q!=="string"||!Object.prototype.hasOwnProperty.call(known,a.q)) invalid();
    var q=known[a.q];
    if(a.subject!==q.subject||a.chapter!==q.chapter||typeof a.correct!=="boolean"||!Number.isFinite(a.ts)||a.ts<0||a.ts>8640000000000000) invalid();
    return {q:q.id,subject:q.subject,chapter:q.chapter,correct:a.correct,ts:a.ts};
  });
  var chapterKeys={};
  SUBJECTS.forEach(function(subject){ subject.chapters.forEach(function(ch){ chapterKeys[subject.id+"|"+ch]=true; }); });
  Object.keys(s.done).forEach(function(k){
    if(!Object.prototype.hasOwnProperty.call(chapterKeys,k)||typeof s.done[k]!=="boolean") invalid();
    clean.done[k]=s.done[k];
  });
  if(s.name!==undefined){ if(typeof s.name!=="string"||s.name.length>40) invalid(); clean.name=s.name; }
  if(s.goal!==undefined){ if(!Number.isFinite(s.goal)||s.goal<5||s.goal>200) invalid(); clean.goal=s.goal; }
  if(s.lang!==undefined){ if(["ar","fr","en"].indexOf(s.lang)<0) invalid(); clean.lang=s.lang; }
  if(s.teacher!==undefined){ if(["both","prizer","prizie"].indexOf(s.teacher)<0) invalid(); clean.teacher=s.teacher; }
  if(s.voice!==undefined){ if(typeof s.voice!=="boolean") invalid(); clean.voice=s.voice; }
  if(s.outfits!==undefined){
    if(!obj(s.outfits)) invalid();
    ["prizer","prizie"].forEach(function(who){
      var outfit=s.outfits[who];
      if(typeof outfit!=="string"||["elegant","tunisian","graduation","scientist","sporty","royal","future2030","superhero","prize2pride"].indexOf(outfit)<0) invalid();
      clean.outfits[who]=outfit;
    });
  }
  if(s.chat!==undefined){
    if(!Array.isArray(s.chat)||s.chat.length>60) invalid();
    clean.chat=s.chat.map(function(m){
      if(!obj(m)||["me","prizer","prizie"].indexOf(m.who)<0||typeof m.text!=="string"||m.text.length>12000) invalid();
      // Never trust executable markup in a backup or stored chat. Text remains available.
      return {who:m.who,text:m.text,html:""};
    });
  }
  return clean;
}
function load(){
  try{ var s = JSON.parse(localStorage.getItem(LS_KEY) || "null"); if(s) return validateProgress(s); }
  catch(e){ storageError="Le stockage local est indisponible ou contient des données invalides. Ta progression peut être temporaire : exporte une sauvegarde privée depuis Taqaddom."; }
  return defaultProgress();
}
function showStorageWarning(){
  var el=document.getElementById("storageWarning");
  if(el){ el.hidden=!storageError; el.textContent=storageError; }
}
function save(){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); storageError=""; }
  catch(e){ storageError="Sauvegarde locale impossible (stockage bloqué ou plein). La progression reste dans cette page seulement : exporte ton JSON privé avant de fermer."; }
  showStorageWarning();
}
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; } return a; }
function subj(id){ for(var i=0;i<SUBJECTS.length;i++) if(SUBJECTS[i].id===id) return SUBJECTS[i]; return SUBJECTS[0]; }
function dayKey(ts){ var d=new Date(ts); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function stats(){
  var total=state.attempts.length, correct=0, today=0, days={}, latest={}, byChapter={}, bySubject={};
  var todayK=dayKey(Date.now());
  state.attempts.forEach(function(a){
    if(a.correct) correct++;
    if(dayKey(a.ts)===todayK) today++;
    days[dayKey(a.ts)]=1; latest[a.q]=a.correct;
    var ck=a.subject+"|"+a.chapter;
    byChapter[ck]=byChapter[ck]||{subject:a.subject,chapter:a.chapter,total:0,correct:0};
    byChapter[ck].total++; if(a.correct) byChapter[ck].correct++;
    bySubject[a.subject]=bySubject[a.subject]||{total:0,correct:0};
    bySubject[a.subject].total++; if(a.correct) bySubject[a.subject].correct++;
  });
  var xp=correct*10+total*2;
  var level=Math.floor(Math.sqrt(xp/60))+1;
  var streak=0, cursor=new Date();
  if(!days[dayKey(cursor.getTime())]) cursor.setDate(cursor.getDate()-1);
  while(days[dayKey(cursor.getTime())]){ streak++; cursor.setDate(cursor.getDate()-1); }
  var mistakes=QUESTIONS.filter(function(q){ return latest[q.id]===false; });
  var mastered=QUESTIONS.filter(function(q){ return latest[q.id]===true; }).length;
  var weak=Object.keys(byChapter).map(function(k){return byChapter[k];})
    .filter(function(c){return c.total>=2;})
    .sort(function(a,b){ return (a.correct/a.total)-(b.correct/b.total) || b.total-a.total; })
    .slice(0,6);
  return {total:total,correct:correct,xp:xp,level:level,today:today,streak:streak,
          mistakes:mistakes,mastered:mastered,latest:latest,weak:weak,bySubject:bySubject};
}
function badges(st){
  var acc=st.total?st.correct/st.total:0;
  return [
    {icon:"🌱",label:"Awla khotwa",got:st.total>=1},
    {icon:"🔥",label:"10 fi nhar",got:st.today>=10},
    {icon:"⭐",label:"50 s7a7",got:st.correct>=50},
    {icon:"🎯",label:"80% de9a",got:st.total>=20&&acc>=0.8},
    {icon:"📚",label:"Koll el mawed",got:SUBJECTS.every(function(s){return (st.bySubject[s.id]||{}).total>0;})},
    {icon:"🏆",label:"100 exercice",got:st.total>=100},
    {icon:"👑",label:"Niveau 5",got:st.level>=5},
    {icon:"🧹",label:"Bla aghlat",got:st.total>=10&&st.mistakes.length===0}
  ];
}
function record(q,correct){
  state.attempts.push({q:q.id,subject:q.subject,chapter:q.chapter,correct:!!correct,ts:Date.now()});
  if(state.attempts.length>8000) state.attempts=state.attempts.slice(-8000);
  save();
}
function chapterQuestions(sid,ch){ return QUESTIONS.filter(function(q){return q.subject===sid&&q.chapter===ch;}); }
function lessonCount(){
  return Object.keys(COURSES).length;
}
var view="home", currentSubject=null, session=null, timerId=null;
var app=document.getElementById("app"), nav=document.getElementById("mainNav");
function renderNav(){
  var items=[["home","🏠","Dar"],["subjects","📚","Mawed"],["knowledge","🧠","Ma3rifa"],["radar","📡","Radar"],["tests","🧪","Tests"],["papers","📄","Sujets"],["progress","📈","Taqaddom"]];
  nav.innerHTML=items.map(function(it){
    return '<button type="button" data-nav="'+it[0]+'" class="'+(view===it[0]||(it[0]==="subjects"&&view==="subject")?"on":"")+'"><span>'+it[1]+'</span>'+it[2]+'</button>';
  }).join("");
}
function go(v){ stopTimer(); session=null; view=v; render(); window.scrollTo(0,0); }
nav.addEventListener("click",function(e){
  var b=e.target.closest("[data-nav]"); if(b) go(b.getAttribute("data-nav"));
});
function stopTimer(){ if(timerId){ clearInterval(timerId); timerId=null; } }
function render(){
  showStorageWarning();
  renderNav();
  if(view==="home") renderHome();
  else if(view==="subjects") renderSubjects();
  else if(view==="subject") renderSubject();
  else if(view==="knowledge") renderKnowledge();
  else if(view==="radar") renderRadar();
  else if(view==="tests") renderTests();
  else if(view==="papers") renderPapers();
  else if(view==="progress") renderProgress();
  else if(view==="session") renderSession();
  else if(view==="result") renderResult();
}
function renderHome(){
  var st=stats(), goalPct=Math.min(100,Math.round(st.today/state.goal*100));
  var html='<section class="card navy"><h2>'+(state.name?("Ahla "+esc(state.name)+" 👋"):"Ahla bik fi Prize2Pride 👋")+'</h2>'
    +'<p style="margin:0 0 10px;opacity:.92">Mission el youm testanna fik: '+QUESTIONS.length+' exercices, '
    +lessonCount()+' cours rédigés (exemples et quiz non comptés comme cours), '+ficheCount()+' fiches de connaissances, Exam Radar, w Prizer w Prizie ma3ak fi el صندوق el sghir louta. Beshwaya beshwaya, koll nhar khotwa.</p>'
    +'<div class="grid3"><div class="stat"><b>'+st.level+'</b><span>Niveau</span></div>'
    +'<div class="stat"><b>'+st.xp+'</b><span>XP</span></div>'
    +'<div class="stat"><b>🔥 '+st.streak+'</b><span>Jours de suite</span></div></div>'
    +'<p style="margin:12px 0 0;font-weight:700">El youm: '+st.today+' / '+state.goal+' exercice ('+goalPct+'%)'
    +(goalPct>=100?" — kammeltha! Bravo 🎉":" — rak 9rib, kamel!")+'</p>'
    +'<div class="bar"><i style="width:'+goalPct+'%"></i></div></section>'
    +'<section class="card"><h2>🎯 Mission el youm</h2>'
    +'<p class="dim">10 questions: aghlatek el 9dom awel, ba3d jdod. Koll ghalta terja3lek hatta tet9anha — heka el تكرار elli yثبت.</p>'
    +'<button class="btn" data-act="daily">▶️ Abda mission el youm</button>'
    +'<div class="grid2" style="margin-top:10px">'
    +'<button data-act="mistakes">🧹 Aghlati ('+st.mistakes.length+')</button>'
    +'<button data-act="bonus">🎁 Question bonus</button>'
    +'<button data-act="boss">👑 Boss Level</button>'
    +'<button data-act="tests">🧪 Tests /20</button></div>'
    +'<div class="grid2" style="margin-top:10px">'
    +'<button data-act="knowledge">🧠 Bibliothèque el ma3rifa ('+ficheCount()+' fiches)</button>'
    +'<button data-act="radar">📡 Teacher Mind / Exam Radar</button></div>'
    +'<button class="btn" data-act="predicted" style="margin-top:10px;background:#6741d9;border-color:#6741d9">🎯 Mission priorités Radar el youm (10)</button>'
    +'<p class="dim">Conseils éditoriaux de révision, pas des probabilités ni des prédictions du bac. Travaille tout le programme.</p></section>'
    +weeklyMission(st)
    +'<section class="card"><h2>🏅 Badges</h2><div>'
    +badges(st).map(function(b){ return '<span class="badge'+(b.got?"":" off")+'"><i>'+b.icon+'</i>'+esc(b.label)+'</span>'; }).join("")
    +'</div></section>'
    +'<section class="card"><h2>📚 El mawed</h2>'+subjectButtons()+'</section>'
    +wellbeing();
  app.innerHTML=html;
}
function weeklyMission(st){
  var weekAgo=Date.now()-7*24*3600*1000, weekCount=0, weekCorrect=0;
  state.attempts.forEach(function(a){ if(a.ts>=weekAgo){ weekCount++; if(a.correct) weekCorrect++; } });
  var target=100, pct=Math.min(100,Math.round(weekCount/target*100));
  var chest=weekCount>=target?"🎁 صندوق el مكافأة tfata7! Enti بطلة el أسبوع 👑"
    :weekCount>=50?"🎁 El صندوق 9rib yetfata7: kamel lel "+target+" exercice fi el أسبوع!"
    :"🎁 صندوق مكافأة yestanna fik ki tousel "+target+" exercice fi 7 أيام.";
  return '<section class="card"><h2>🗓️ Mission el أسبوع w صندوق el مكافأة</h2>'
    +'<p class="dim">El أسبوع heda: <b>'+weekCount+' / '+target+' exercice</b> ('+weekCorrect+' s7a7). '+chest+'</p>'
    +'<div class="bar" style="background:#e3ded2"><i style="width:'+pct+'%;background:#c9a227"></i></div>'
    +'<p class="dim" style="margin-top:8px">🎯 Mission sghira el youm: a3mel mission, a3awed 5 aghlat, w es2el Prizer walla Prizie 3la ders wa7ed bel مايك.</p></section>';
}
function subjectButtons(){
  var st=stats();
  return SUBJECTS.map(function(s){
    var n=QUESTIONS.filter(function(q){return q.subject===s.id;}).length;
    var done=s.chapters.filter(function(c){return state.done[s.id+"|"+c];}).length;
    var att=(st.bySubject[s.id]||{}).total||0;
    return '<button class="subj" data-subject="'+s.id+'"><span class="ic">'+s.icon+'</span><span><b>'+esc(s.label)+'</b>'
      +'<small>Coef '+esc(s.coef)+' · '+n+' exercice · '+done+'/'+s.chapters.length+' chapitres mراجعين'+(att?" · "+att+" محاولة":"")+'</small></span></button>';
  }).join("");
}
function wellbeing(){
  return '<section class="card"><h2>💛 Kalma mel 9alb</h2><p class="dim" style="line-height:1.6">'
    +'El bac tari9, mouch 9ima mta3 ensen. Ken el daght wella th9il barcha, a7ki ma3 ensen tثق fih walla ostadh. '
    +'Fi Tounes: urgence <b>190</b> · ligne d’écoute psychologique gratuite <b>80 105 050</b>. Enti mouch wa7dek.</p></section>';
}
function renderSubjects(){
  app.innerHTML='<section class="card"><h2>📚 Koll el mawed — Bac Sciences Techniques</h2>'
    +'<p class="dim">Ekhtar matière: tel9a el cours mta3 koll chapitre (exemple mel hayat, ba3d el 9a3da el رسمية, ba3d el fakh), fiche formules, w exercices.</p>'
    +subjectButtons()+'</section>';
}
function renderSubject(){
  var s=subj(currentSubject), st=stats();
  var qs=QUESTIONS.filter(function(q){return q.subject===s.id;});
  var html='<button data-act="subjects" style="margin-bottom:10px">⬅️ El mawed</button>'
    +'<section class="card"><h2>'+s.icon+' '+esc(s.label)+'</h2>'
    +'<p class="dim">Coef '+esc(s.coef)+' · '+qs.length+' exercice</p><p style="line-height:1.6">'+esc(s.derja)+'</p>'
    +'<div class="grid2"><button class="btn" data-act="practice-subject">▶️ Entraînement (10)</button>'
    +'<button class="btn-navy" data-act="test-subject">🧪 Test matière /20</button></div>'
    +'<h3>📌 Fiche formules</h3>'+s.fiche.map(function(f){return '<p style="margin:6px 0">• '+esc(f)+'</p>';}).join("")
    +'</section><section class="card"><h2>Chapitres w cours</h2>';
  s.chapters.forEach(function(ch){
    var key=s.id+"|"+ch, course=COURSES[key], done=!!state.done[key];
    var chQs=qs.filter(function(q){return q.chapter===ch;});
    var n=chQs.length;
    html+='<div class="chapter"><b>'+(done?"✅ ":"")+esc(ch)+'</b> <span class="dim">('+n+' exercices · '
      +(course?"1 cours rédigé":"cours à compléter")+' · exemples et mini-quiz séparés)</span>';
    if(course){
      html+=coursePathsHtml(s.id,ch,chQs);
    }
    html+='<div class="grid2"><button data-chapter-practice="'+esc(ch)+'">🎯 Mini-quiz el chapitre</button>'
      +'<button data-chapter-done="'+esc(ch)+'">'+(done?"↩️ Mazel ma kammaltouch":"✅ Rاجعtou")+'</button></div></div>';
  });
  app.innerHTML=html+'</section>';
}

function coursePathsHtml(sid,ch,qs){
  var course=COURSES[sid+"|"+ch]; if(!course) return "";
  var example=qs[0];
  return '<p class="dim">Trois parcours du même cours existant, pas trois cours supplémentaires. Durées indicatives; prends une pause.</p>'
    +'<details><summary style="font-weight:800;padding:8px 0">⚡ 5 min — essentiel</summary>'
    +'<div class="lesson"><p>📐 '+esc(course.rule)+'</p><p>⚠️ '+esc(course.trap)+'</p>'
    +'<p>Mini-check: reformule la règle avec tes mots, puis essaie le mini-quiz sans regarder la correction.</p></div></details>'
    +'<details open><summary style="font-weight:800;padding:8px 0">📚 Complet / Full — cours et fiche</summary>'
    +'<div class="lesson"><p style="margin:0 0 8px">🏠 <b>Exemple mel hayat:</b> '+esc(course.ex)+'</p>'
    +'<p style="margin:0 0 8px">📐 <b>El 9a3da el رسمية:</b> '+esc(course.rule)+'</p>'
    +'<p style="margin:0 0 8px">⚠️ <b>Fakh el bac:</b> '+esc(course.trap)+'</p>'+ficheHtml(sid,ch)+'</div></details>'
    +'<details><summary style="font-weight:800;padding:8px 0">🔎 Approfondi / Deep — exemples corrigés ('+Math.min(6,qs.length)+')</summary>'
    +'<p class="dim">Cherche seul, compare chaque étape, explique le piège, puis refais une question sans aide.</p>'
    +qs.slice(0,6).map(function(q,i){
      return '<div class="lesson"><p style="margin:0 0 6px" dir="auto"><b>Exemple corrigé '+(i+1)+'.</b> '+esc(q.q)+'</p>'
        +'<p style="margin:0 0 6px" dir="auto">✅ <b>'+esc(q.choices[q.answer])+'</b></p>'
        +'<p style="margin:0 0 6px">🏠 '+esc(q.example)+'</p><p style="margin:0">📐 '+esc(q.explain)+'</p></div>';
    }).join("")+(example?'':'<p class="dim">Aucun exemple disponible dans ce chapitre.</p>')+'</details>';
}
function ficheHtml(sid,ch){
  var f=KNOWLEDGE[sid+"|"+ch]; if(!f) return "";
  var r=radarOf(sid,ch);
  return '<div style="border-top:1px dashed #c9a227;margin-top:8px;padding-top:8px">'
    +'<p style="margin:0 0 6px"><b>🧠 Fiche de connaissances</b></p>'
    +'<p style="margin:0 0 6px">📖 <b>Définitions:</b> '+esc(f.definitions.join(" · "))+'</p>'
    +'<p style="margin:0 0 6px">📐 <b>Formules:</b> '+esc(f.formulas.join(" · "))+'</p>'
    +'<p style="margin:0 0 6px">🪜 <b>Méthodes:</b> '+esc(f.methods.join(" · "))+'</p>'
    +'<p style="margin:0 0 6px">🎯 <b>Types de questions au bac:</b> '+esc(f.questionTypes.join(" · "))+'</p>'
    +'<p style="margin:0 0 6px">🪤 <b>Pièges des professeurs:</b> '+esc(f.traps.join(" · "))+'</p>'
    +(r?'<p style="margin:0">📡 <b>Exam Radar:</b> '+radarLabel(r)+' — angle de travail proposé: '+esc(r.teacherLove)+' (conseil éditorial, pas une probabilité).</p>':"")
    +'</div>';
}
var knowledgeQuery="";
function renderKnowledge(){
  var toks=tokens(knowledgeQuery);
  var rows=[];
  SUBJECTS.forEach(function(s){ s.chapters.forEach(function(ch){
    var f=KNOWLEDGE[s.id+"|"+ch]; if(!f) return;
    var hay=norm(s.label+" "+s.short+" "+ch+" "+f.keywords+" "+f.definitions.join(" ")+" "+f.formulas.join(" ")+" "+f.methods.join(" "));
    var score=0; toks.forEach(function(w){ if(hay.indexOf(w)>=0) score+=w.length; });
    if(!toks.length||score>0) rows.push({s:s,ch:ch,score:score});
  }); });
  rows.sort(function(a,b){ return b.score-a.score; });
  var html='<section class="card"><h2>🧠 Bibliothèque el ma3rifa — koll el mawed</h2>'
    +'<p class="dim">'+ficheCount()+' fiches: définitions, formules, méthodes, types de questions, pièges des professeurs. Lawwej b kelma (français, derja, عربي, English). Prizer w Prizie yesta3mlou nafs el fiches.</p>'
    +'<input id="knowledgeSearch" type="search" placeholder="Lawwej: logarithme, GRAFCET, dosage, مقال, passive…" value="'+esc(knowledgeQuery)+'" aria-label="Rechercher dans la base de connaissances">'
    +'<p class="dim" role="status">'+rows.length+' fiche(s)</p></section>';
  rows.slice(0,40).forEach(function(row){
    var course=COURSES[row.s.id+"|"+row.ch];
    html+='<section class="card"><h3 style="margin-top:0">'+esc(row.ch)+'</h3>'
      +'<p class="dim">'+esc(row.s.label)+'</p>'
      +(course?'<p>🏠 <b>Exemple mel hayat:</b> '+esc(course.ex)+'</p><p>📐 <b>El 9a3da:</b> '+esc(course.rule)+'</p>':"")
      +ficheHtml(row.s.id,row.ch)
      +'<button class="btn-navy" data-chapter-practice="'+esc(row.ch)+'" data-subject-practice="'+row.s.id+'" style="margin-top:10px">▶️ Entraîner ce chapitre</button></section>';
  });
  if(!rows.length) html+='<section class="card"><p>Ma l9ina hata fiche. Jarreb esm el chapitre, walla es2el Prizer w Prizie bel مايك 🎙️</p></section>';
  app.innerHTML=html;
  var input=document.getElementById("knowledgeSearch");
  if(input){ input.addEventListener("input",function(){ knowledgeQuery=input.value; var pos=input.selectionStart; renderKnowledge(); var el=document.getElementById("knowledgeSearch"); if(el){ el.focus(); try{ el.setSelectionRange(pos,pos); }catch(e){} } }); }
}
function predictedQuestions(count){
  var st=stats(), weakKeys={};
  st.weak.forEach(function(w){ weakKeys[w.subject+"|"+w.chapter]=true; });
  var sorted=RADAR.slice().sort(function(a,b){
    return (b.score+(weakKeys[b.subject+"|"+b.chapter]?25:0))-(a.score+(weakKeys[a.subject+"|"+a.chapter]?25:0));
  });
  var picked=[], seen={};
  sorted.slice(0,8).forEach(function(r){
    PREDICTED.filter(function(q){ return q.subject===r.subject&&q.chapter===r.chapter&&!seen[q.id]; })
      .slice(0,2).forEach(function(q){ if(picked.length<count){ picked.push(q); seen[q.id]=true; } });
  });
  shuffle(PREDICTED).forEach(function(q){ if(picked.length<count&&!seen[q.id]){ picked.push(q); seen[q.id]=true; } });
  return picked.slice(0,count);
}
function renderRadar(){
  var st=stats(), weakKeys={};
  st.weak.forEach(function(w){ weakKeys[w.subject+"|"+w.chapter]=true; });
  var priorities=RADAR.slice().sort(function(a,b){
    return (b.score+(weakKeys[b.subject+"|"+b.chapter]?25:0))-(a.score+(weakKeys[a.subject+"|"+a.chapter]?25:0));
  }).slice(0,5);
  var html='<section class="card navy"><h2>📡 Teacher Mind / Exam Radar</h2>'
    +'<p style="opacity:.92;line-height:1.6">Des priorités éditoriales pour organiser la révision et retravailler tes chapitres faibles. Haute priorité / High priority · Priorité / Priority · À réviser / Review.</p>'
    +'<p style="line-height:1.6">⚖️ Pas de probabilités calculées, de fréquences mesurées ou de rotation historique calibrée. Aucun accès aux pensées des professeurs ni aux futurs examens. Les '+SOURCE_INDEX.length+' liens publics sont une bibliographie, pas une validation statistique. Révise tout le programme.</p>'
    +'<div class="grid2"><button class="btn" data-act="predicted">🎯 Mission priorités (10)</button>'
    +'<button class="btn-gold" data-act="predicted-mock">📡 Test Radar original (20)</button></div>'
    +'<p class="dim" style="color:#f2c14e">'+PREDICTED.length+' exercices originaux de révision avec corrigés; aucun sujet officiel reproduit.</p></section>'
    +'<section class="card"><h2>🎯 Priorités mta3ek: révision × chapitres faibles</h2>'
    +priorities.map(function(r,i){
        return '<p style="margin:8px 0"><b>'+(i+1)+'. '+esc(r.chapter)+'</b> — '+radarLabel(r)
          +(weakKeys[r.subject+"|"+r.chapter]?" · chapitre faible 🎯":"")
          +'<br><span class="dim">'+esc(r.subjectLabel)+' · Angle de travail proposé: '+esc(r.teacherLove)+'</span></p>';
      }).join("")+'</section>'
    +'<section class="card"><h2>🧠 Teacher Mind — conseils de méthode éditoriaux</h2><p class="dim">Formats de travail proposés, pas une description certaine des choix des professeurs ou du prochain sujet.</p>'
    +TEACHER_MIND.map(function(m){
        var s=subj(m.subject);
        return '<details style="margin:8px 0"><summary style="font-weight:800;cursor:pointer">'+s.icon+' '+esc(s.label)+'</summary>'
          +'<p><b>Formats à travailler:</b> '+esc(m.favouriteFormats.join(" · "))+'</p>'
          +'<p><b>Conseils de rédaction et correction:</b> '+esc(m.markingHabits.join(" · "))+'</p>'
          +'<p><b>Parcours conseillé:</b> lecture et rappel du cours, calculs guidés, puis synthèse autonome. Adapte le rythme et fais une pause.</p></details>';
      }).join("")+'</section>'
    +'<section class="card"><h2>📊 Koll el chapitres bel Radar</h2>'
    +RADAR.slice().sort(function(a,b){ return b.score-a.score; }).map(function(r){
        return '<div class="chapter"><b>'+esc(r.chapter)+'</b> <span class="tag">'+radarLabel(r)+'</span>'
          +'<p class="dim" style="margin:4px 0">'+esc(r.subjectLabel)+' · Conseil éditorial de révision</p>'
          +'<p style="margin:6px 0">🎯 Angle de travail proposé: '+esc(r.teacherLove)+'</p></div>';
      }).join("")+'</section>';
  app.innerHTML=html;
}

function renderTests(){
  var opts=SUBJECTS.map(function(s){
    var n=QUESTIONS.filter(function(q){return q.subject===s.id;}).length;
    return '<option value="'+s.id+'">'+s.icon+' '+esc(s.label)+' ('+n+' ex.)</option>';
  }).join("");
  app.innerHTML='<section class="card navy"><h2>👑 Boss Level — Examen blanc</h2>'
    +'<p style="opacity:.92;line-height:1.6">Boss mixte: 20 questions mel koll el mawed, موزعة 7asb el coefficients, 20 دقيقة, note /20 w corrigé kamel fi el aخير. QCM original de la banque, pas un vrai sujet officiel. Ma t5afch: el Boss yet3awed.</p>'
    +'<button class="btn-gold" data-act="boss">⚔️ Abda el Boss Level</button></section>'
    +'<section class="card"><h2>⚙️ Technologie — entraînement original 4 h</h2>'
    +'<p class="dim">Mécanique + électricité, jusqu’à 40 QCM originaux avec corrigés. Créneau de travail de 4 heures, avec pauses conseillées; tu peux terminer plus tôt. Ce n’est ni un vrai sujet officiel, ni une reproduction du dossier technique et des réponses rédigées du bac. Le Boss mixte de 20 min reste séparé.</p>'
    +'<button class="btn-navy" data-act="technology-mock">▶️ QCM Technologie original · 4 h</button></section>'
    +'<section class="card"><h2>🧪 Tests b wa9t w corrigé kamel</h2>'
    +'<p class="dim">Koll test yetسحب mel banque ('+QUESTIONS.length+' exercice). Fi el aخير: note /20, el jawab el s7i7 w تفسير koll question.</p>'
    +'<div class="grid3">'
    +'<button data-test="10">🧪 Rapide<span style="display:block" class="dim">10 q · 10 min</span></button>'
    +'<button data-test="20">🧪 Kamel<span style="display:block" class="dim">20 q · 20 min</span></button>'
    +'<button data-test="40">🧪 Grand<span style="display:block" class="dim">40 q · 40 min</span></button></div>'
    +'<h3>Test b matière</h3><div class="row"><select id="testSubject" aria-label="Matière du test">'+opts+'</select>'
    +'<button class="btn" style="flex:0 0 38%" data-act="test-chosen">▶️ Test</button></div></section>'
    +simulatorHtml();
  bindSimulator();
}
function simulatorHtml(){
  var rows=COEFFICIENTS.map(function(c){
    return '<div class="row" style="margin:8px 0"><label for="mark-'+c.key+'">'+esc(c.label)+' <span class="dim">×'+c.coef+'</span></label>'
      +'<input id="mark-'+c.key+'" data-mark="'+c.key+'" type="number" min="0" max="20" step="0.25" inputmode="decimal" placeholder="/20" style="flex:0 0 96px;text-align:right"></div>';
  }).join("");
  return '<section class="card"><h2>🧮 Simulateur el moyenne w score FG</h2>'
    +'<p class="dim">7ot el notes elli tetwa9a3hom w chouf el moyenne. El hadaf el awel: moyenne ≥ 10.</p>'
    +rows
    +'<div class="row" style="margin:8px 0"><label for="mark-option">Matière optionnelle <span class="dim">(note bornée 0–20; bonus au-dessus de 10, maximum 10 points)</span></label>'
    +'<input id="mark-option" type="number" min="0" max="20" step="0.25" inputmode="decimal" placeholder="/20" style="flex:0 0 96px;text-align:right"></div>'
    +'<div id="simResult" class="feedback ok" style="text-align:center;font-weight:700">3ammar koll el notes bech tchouf el moyenne.</div></section>';
}
function boundedMark(value){ var n=Number(value); return Number.isFinite(n)?Math.max(0,Math.min(20,n)):0; }
function bindSimulator(){
  function calc(){
    var marks={}, filled=0, points=0, totalCoef=0;
    COEFFICIENTS.forEach(function(c){
      totalCoef+=c.coef;
      var el=document.querySelector('[data-mark="'+c.key+'"]');
      var v=el&&el.value!==""?boundedMark(el.value):null;
      marks[c.key]=v;
      if(v!==null){ filled++; points+=v*c.coef; }
    });
    var optEl=document.getElementById("mark-option");
    var bonus=Math.max(0,boundedMark(optEl&&optEl.value)-10);
    var box=document.getElementById("simResult"); if(!box) return;
    if(filled<COEFFICIENTS.length){
      box.innerHTML="3ammar koll el notes ("+filled+"/"+COEFFICIENTS.length+") bech tchouf el moyenne.";
      return;
    }
    var moy=(points+bonus)/totalCoef;
    var fg=4*moy+1.5*marks.tech+1.5*marks.math+marks.sp+marks.fr+marks.en;
    box.innerHTML='<span class="big">'+moy.toFixed(2)+'/20</span><br>'
      +(moy>=10?"🎉 Fou9 el 10 — zone el naje7! Thabbet-ha bel تكرار."
        :moy>=7?"🌱 Bin 7 w 10: zone el contrôle — w b chwaya تكرار tousel lel 10 direct."
        :"🌱 Mazel el tari9, ama koll point yetربح bel pratique el yawmiya. Abda bel mawed coef 3.")
      +'<br><span class="dim">Score FG: <b>'+fg.toFixed(2)+'</b> = 4×MG + 1,5×Techno + 1,5×Maths + Physique + Français + Anglais</span>';
  }
  app.querySelectorAll("[data-mark],#mark-option").forEach(function(el){
    el.addEventListener("input",calc);
  });
}
function renderPapers(){
  function list(items){
    return items.map(function(p){
      return '<a class="paper" href="'+esc(p.url)+'" target="_blank" rel="noopener">📄 '+esc(p.label)+'</a>';
    }).join("");
  }
  app.innerHTML='<section class="card"><h2>📄 Sujets officiels w corrigés</h2>'
    +'<p class="dim">El liens hedhom y7ellou sujets رسمية mel internet (lazem connexion lel liens bark; el academy el kolha tekhdem offline). '
    +'W ken t7eb, es2el Prizer w Prizie: y3allmouk men ay examen 9dim خطوة بخطوة.</p>'
    +'<h3>Sujets récents</h3>'+list(DATA.pastPapers)
    +'<h3>Examens 9dom (2010–2021)</h3>'+list(DATA.oldPapers)
    +'<h3>📡 Index des sources publiques ('+SOURCE_INDEX.length+') — yekber koll 3am</h3>'
    +'<p class="dim">Programme officiel, sujets/corrigés publiés, devoirs de synthèse publiés: liens seulement, aucun contenu copié. Inspiration du Radar et des exercices originaux.</p>'
    +SOURCE_INDEX.map(function(src){
        return '<a class="paper" href="'+esc(src.url)+'" target="_blank" rel="noopener">📚 '+esc(src.label)
          +'<small style="display:block" class="dim">'+esc(src.kind)+' · Inspire: '+esc(src.inspires)+'</small></a>';
      }).join("")+'</section>';
}
function renderProgress(){
  var st=stats(), acc=st.total?Math.round(st.correct/st.total*100):0;
  var weak=st.weak.length?st.weak.map(function(c){
    return '<p style="margin:6px 0">• <b>'+esc(subj(c.subject).short)+' / '+esc(c.chapter)+'</b> — '+c.correct+'/'+c.total+' s7a7</p>';
  }).join(""):'<p class="dim">A3mel chwaya exercices w tawwa nwarriwek win lazem terkkez.</p>';
  app.innerHTML='<section class="card"><h2>📈 Taqaddomek</h2>'
    +'<div class="grid3"><div class="stat"><b>'+st.total+'</b><span>Exercices</span></div>'
    +'<div class="stat"><b>'+acc+'%</b><span>S7a7</span></div>'
    +'<div class="stat"><b>'+st.mastered+'</b><span>Maîtrisés</span></div></div>'
    +'<p class="dim" style="text-align:center">Niveau '+st.level+' · '+st.xp+' XP · 🔥 '+st.streak+' jours · aghlat testanna: '+st.mistakes.length+'</p>'
    +'<h3>🎯 Chapitres lazem terkkez 3lihom</h3>'+weak
    +'<button class="btn" data-act="mistakes" style="margin-top:8px">🧹 A3awed aghlati tawwa</button></section>'
    +weeklyMission(st)
    +'<section class="card"><h2>🏅 Badges</h2><div>'
    +badges(st).map(function(b){ return '<span class="badge'+(b.got?"":" off")+'"><i>'+b.icon+'</i>'+esc(b.label)+'</span>'; }).join("")
    +'</div></section>'
    +'<section class="card"><h2>⚙️ Réglages</h2>'
    +'<label for="studentName">Esmek (bech Prizer w Prizie ynadiwek bih)</label>'
    +'<input id="studentName" maxlength="40" value="'+esc(state.name)+'" placeholder="Esmek el awel">'
    +'<label for="dailyGoal" style="display:block;margin-top:12px">Hadaf koll nhar (exercices)</label>'
    +'<input id="dailyGoal" type="number" min="5" max="200" value="'+state.goal+'">'
    +'<button class="btn-navy" data-act="save-settings" style="margin-top:12px">💾 Sajjel</button>'
    +'<p id="settingsMsg" class="dim" role="status"></p>'
    +'<button data-act="reset" style="width:100%;margin-top:6px;color:#c0392b">🗑️ Ebda men jdid (yemsa7 el taqaddom el kol)</button>'
    +'<p class="dim">La progression et le tutorat écrit restent sur cet appareil (local storage), sans compte ni synchronisation. Les liens vers les sujets demandent internet uniquement si tu les ouvres. Le micro est facultatif: selon le navigateur, sa reconnaissance peut utiliser un service en ligne. Le texte reste disponible hors ligne; les voix dépendent des voix installées.</p></section>'
    +'<section class="card"><h2>🔒 Sauvegarde privée / Private backup</h2>'
    +'<p class="dim">Le stockage peut être effacé par le navigateur, le mode privé ou un changement de téléphone/fichier. Exporte régulièrement ton JSON et garde-le dans un dossier privé sur ton appareil. Il contient ton prénom, tes réponses, dates et conversations: ne le publie pas, ne le mets pas dans Git et ne le partage pas sur un appareil commun. Ce fichier est lisible, pas chiffré.</p>'
    +'<p class="dim">Export et import sont locaux uniquement: aucun envoi, compte, synchronisation ni requête externe. Pour restaurer sur un autre appareil, transfère toi-même ce JSON en privé puis ouvre cette même édition de l’Academy. Un import valide remplace la progression actuelle après confirmation; sauvegarde-la avant. Les conversations sont restaurées en texte, sans HTML interactif.</p>'
    +'<p class="dim" dir="auto">احفظ نسخة JSON في مكان خاص؛ ما تبعثهاش للناس. Keep a private copy; never upload it publicly.</p>'
    +(storageError?'<p class="feedback no" role="status">'+esc(storageError)+'</p>':'')
    +'<div class="grid2"><button data-act="export-progress">💾 Exporter mon JSON</button><button data-act="import-progress">📂 Importer un JSON</button></div>'
    +'<input id="progressFile" type="file" accept="application/json,.json" hidden>'
    +'<p id="backupMsg" class="dim" role="status"></p></section>'
    +wellbeing();
  var fileInput=document.getElementById("progressFile");
  if(fileInput) fileInput.addEventListener("change",function(){
    var file=fileInput.files&&fileInput.files[0]; if(!file) return;
    if(file.size>5*1024*1024){ backupMessage("Fichier trop volumineux: maximum 5 Mo. Rien n’a été modifié."); fileInput.value=""; return; }
    var reader=new FileReader();
    reader.onload=function(){ importProgress(String(reader.result||"")); fileInput.value=""; };
    reader.onerror=function(){ backupMessage("Lecture impossible. Rien n’a été modifié."); fileInput.value=""; };
    reader.readAsText(file);
  });
}
function backupMessage(message){ var el=document.getElementById("backupMsg"); if(el) el.textContent=message; }
function progressBackup(){
  return JSON.stringify({format:"prize2pride-progress",version:1,exportedAt:new Date().toISOString(),progress:validateProgress(state)},null,2);
}
function exportProgress(){
  var url="";
  try{
    var blob=new Blob([progressBackup()],{type:"application/json"});
    url=URL.createObjectURL(blob);
    var link=document.createElement("a"); link.href=url; link.download="prize2pride-progress-private-"+new Date().toISOString().slice(0,10)+".json";
    document.body.appendChild(link); link.click(); link.remove();
    backupMessage("JSON préparé localement. Vérifie le téléchargement et garde-le privé; aucune donnée envoyée.");
    setTimeout(function(){ URL.revokeObjectURL(url); },1000);
  }catch(e){ if(url) URL.revokeObjectURL(url); backupMessage("Export impossible dans ce navigateur. Essaie un navigateur permettant les téléchargements locaux."); }
}
function importProgress(text){
  var next;
  try{
    if(text.length>5*1024*1024) throw new Error("Fichier trop volumineux.");
    var backup=JSON.parse(text);
    if(!backup||backup.format!=="prize2pride-progress"||backup.version!==1) throw new Error("Format/version de sauvegarde non reconnu.");
    next=validateProgress(backup.progress);
  }catch(e){ backupMessage("JSON invalide ou incompatible. Rien n’a été modifié; utilise une sauvegarde exportée par cette édition."); return false; }
  if(!confirm("Remplacer toute la progression locale par ce JSON? Exporte d’abord la progression actuelle si tu veux la garder.")){ backupMessage("Import annulé. Rien n’a été modifié."); return false; }
  stopTimer(); session=null; state=next; save(); view="progress"; render(); renderTeachers();
  backupMessage(storageError?"JSON restauré dans cette page, mais le stockage reste indisponible: exporte avant de fermer.":"JSON validé et restauré localement. Aucun envoi externe.");
  return true;
}
function startSession(kind,title,questions,timed,seconds){
  if(!questions.length){ alert("Ma fama hata exercice hna tawwa."); return; }
  session={kind:kind,title:title,questions:questions,idx:0,answers:[],timed:!!timed,
           secondsLeft:seconds||0,endsAt:Date.now()+(seconds||0)*1000,answered:false,chosen:null,startedXp:stats().xp};
  view="session"; render(); window.scrollTo(0,0);
  if(session.timed&&session.secondsLeft>0){
    stopTimer();
    timerId=setInterval(function(){
      if(!session){ stopTimer(); return; }
      session.secondsLeft=Math.max(0,Math.ceil((session.endsAt-Date.now())/1000));
      var el=document.getElementById("timer");
      if(el) el.textContent=fmtTime(session.secondsLeft);
      if(session.secondsLeft<=0){ finishSession(); }
    },1000);
  }
}
function fmtTime(s){ s=Math.max(0,s); var m=Math.floor(s/60), r=s%60; return m+":"+(r<10?"0":"")+r; }
function dailyQuestions(){
  var st=stats();
  var unseen=shuffle(QUESTIONS.filter(function(q){return !(q.id in st.latest);}));
  var oldOk=shuffle(QUESTIONS.filter(function(q){return st.latest[q.id]===true;}));
  var queue=shuffle(st.mistakes).concat(unseen,oldOk).slice(0,10);
  return queue.length?queue:shuffle(QUESTIONS).slice(0,10);
}
function bossQuestions(){
  var weights=[["technologie-meca",3],["technologie-elec",3],["maths",4],["physique",3],
               ["chimie",2],["informatique",1],["francais",1],["anglais",1],["arabe",1],["philosophie",1]];
  var qs=[];
  weights.forEach(function(w){
    qs=qs.concat(shuffle(QUESTIONS.filter(function(q){return q.subject===w[0];})).slice(0,w[1]));
  });
  return shuffle(qs).slice(0,20);
}
function technologyQuestions(){
  var qs=[];
  ["technologie-meca","technologie-elec"].forEach(function(sid){
    qs=qs.concat(shuffle(QUESTIONS.filter(function(q){return q.subject===sid;})).slice(0,20));
  });
  return shuffle(qs);
}
function renderSession(){
  if(!session){ go("home"); return; }
  var q=session.questions[session.idx], s=subj(q.subject);
  var html='<section class="card"><p class="dim" style="margin:0">'+esc(session.title)+' · Question '
    +(session.idx+1)+' / '+session.questions.length+'</p>'
    +(session.timed?'<p class="timer" id="timer">⏱️ '+fmtTime(session.secondsLeft)+'</p>':"")
    +'<p><span class="tag">'+s.icon+' '+esc(s.short)+'</span><span class="tag">'+esc(q.chapter)+'</span>'
    +'<span class="tag">'+(["","Sahl 🌱","Moyen ⭐","Niveau bac 🔥"][q.difficulty]||"")+'</span></p>'
    +'<h2 style="line-height:1.5" dir="auto">'+esc(q.q)+'</h2><div id="choices">';
  q.choices.forEach(function(c,i){
    var cls="choice";
    if(session.answered&&!session.timed){
      if(i===q.answer) cls+=" good";
      else if(i===session.chosen) cls+=" bad";
    }else if(session.chosen===i) cls+=" sel";
    html+='<button class="'+cls+'" data-choice="'+i+'" '+(session.answered&&!session.timed?"disabled":"")
      +' dir="auto"><b>'+"ABCD"[i]+'.</b> '+esc(c)+'</button>';
  });
  html+='</div>';
  if(session.answered&&!session.timed){
    var ok=session.chosen===q.answer;
    html+='<div class="feedback '+(ok?"ok":"no")+'"><b>'+(ok?"✅ S7i7! Bravo 🎉":"🌱 9rib! El jawab el s7i7 houwa "+"ABCD"[q.answer])+'</b>'
      +'<p style="margin:8px 0">🏠 '+esc(q.example)+'</p><p style="margin:0">📐 '+esc(q.explain)+'</p></div>'
      +'<button class="btn" data-act="next">'+(session.idx+1<session.questions.length?"➡️ Question elli ba3dha":"🏁 Chouf el natija")+'</button>';
  }else if(session.timed){
    html+='<button class="btn" data-act="next" '+(session.chosen===null?"disabled style=opacity:.5":"")+'>'
      +(session.idx+1<session.questions.length?"➡️ Question elli ba3dha":"🏁 Kammel w chouf el note")+'</button>'
      +'<p class="dim" style="text-align:center">Corrigé à la fin. QCM original de formation, non officiel; toutes les questions, même sans réponse, comptent dans la note /20.</p>'
      +'<button data-act="finish" style="width:100%;margin-top:8px">🏁 Terminer maintenant et corriger</button>';
  }
  html+='<button data-act="quit" style="width:100%;margin-top:10px">✕ A7bes hna</button></section>';
  app.innerHTML=html;
}
function choose(i){
  if(!session) return;
  var q=session.questions[session.idx];
  if(session.timed){ session.chosen=i; renderSession(); return; }
  if(session.answered) return;
  session.chosen=i; session.answered=true;
  var ok=i===q.answer;
  session.answers[session.idx]=i;
  record(q,ok);
  renderSession();
}
function nextQuestion(){
  if(!session) return;
  if(session.timed){
    if(session.chosen===null) return;
    var q=session.questions[session.idx];
    session.answers[session.idx]=session.chosen;
    record(q,session.chosen===q.answer);
  }
  if(session.idx+1<session.questions.length){
    session.idx++; session.answered=false; session.chosen=null; renderSession(); window.scrollTo(0,0);
  }else finishSession();
}
function finishSession(){
  stopTimer();
  if(!session){ go("home"); return; }
  if(session.timed&&session.answers[session.idx]===undefined&&session.chosen!==null){
    var current=session.questions[session.idx];
    session.answers[session.idx]=session.chosen;
    record(current,session.chosen===current.answer);
  }
  // Any timed questions never reached count as unanswered in the correction.
  view="result"; render(); window.scrollTo(0,0);
}
function renderResult(){
  if(!session){ go("home"); return; }
  var total=session.questions.length, correct=0, unanswered=0, breakdown={};
  session.questions.forEach(function(q,i){
    var answer=session.answers[i], blank=answer===undefined||answer===null, key=q.subject+"|"+q.chapter;
    if(answer===q.answer) correct++; if(blank) unanswered++;
    var row=breakdown[key]||(breakdown[key]={subject:q.subject,chapter:q.chapter,total:0,correct:0,unanswered:0});
    row.total++; if(answer===q.answer) row.correct++; if(blank) row.unanswered++;
  });
  var note=total?Math.round(correct/total*20*4)/4:0;
  var xpEarned=stats().xp-session.startedXp;
  var html='<section class="card" style="text-align:center"><h2>'
    +(correct===total?"Kollhom s7a7! Enti نجمة ⭐":"Kammalt el mission! 🎉")+'</h2>'
    +'<p class="big">'+correct+' / '+total+' s7a7</p>'
    +'<p class="big" style="color:#b8860b">Note: '+note+'/20</p>'
    +'<p class="dim">Dénominateur: toutes les '+total+' questions, y compris '+unanswered+' sans réponse (0 point). '+(total-correct-unanswered)+' incorrectes. Note de cette session uniquement, pas une moyenne officielle du bac.</p>'
    +'<p class="dim">+'+xpEarned+' XP · koll ghalta tawwa terja3lek fi mission ghodwa hatta tet9anha.</p>'
    +'<div class="grid2"><button class="btn" data-act="daily">🎯 Mission okhra</button>'
    +'<button class="btn-navy" data-act="home">🏠 El dar</button></div></section>'
    +'<section class="card"><h2>📊 Bilan par chapitre / Chapter breakdown</h2>'
    +Object.keys(breakdown).map(function(key){
      var row=breakdown[key], chapterNote=Math.round(row.correct/row.total*20*4)/4;
      return '<div class="chapter"><b>'+esc(subj(row.subject).short)+' / '+esc(row.chapter)+'</b>'
        +'<p>'+row.correct+'/'+row.total+' correctes · '+(row.total-row.correct-row.unanswered)+' incorrectes · '+row.unanswered+' sans réponse · '+chapterNote+'/20</p></div>';
    }).join("")+'</section>'
    +'<section class="card"><h2>📝 El corrigé el kamel</h2>';
  session.questions.forEach(function(q,i){
    var chosen=session.answers[i], ok=chosen===q.answer;
    html+='<div class="chapter"><b>'+(ok?"✅":"❌")+' '+(i+1)+'. '+esc(subj(q.subject).short)+' / '+esc(q.chapter)+'</b>'
      +'<p dir="auto" style="line-height:1.55">'+esc(q.q)+'</p>'
      +'<p dir="auto">Jawabek: <b>'+(chosen===undefined||chosen===null?"— (ma jawbtech)":"ABCD"[chosen]+". "+esc(q.choices[chosen]))+'</b><br>'
      +'El s7i7: <b>'+"ABCD"[q.answer]+'. '+esc(q.choices[q.answer])+'</b></p>'
      +'<p>🏠 '+esc(q.example)+'</p><p>📐 '+esc(q.explain)+'</p></div>';
  });
  app.innerHTML=html+'</section>';
}
app.addEventListener("click",function(e){
  var subjBtn=e.target.closest("[data-subject]");
  if(subjBtn){ currentSubject=subjBtn.getAttribute("data-subject"); view="subject"; render(); window.scrollTo(0,0); return; }
  var chP=e.target.closest("[data-chapter-practice]");
  if(chP){
    if(chP.getAttribute("data-subject-practice")) currentSubject=chP.getAttribute("data-subject-practice");
    var ch=chP.getAttribute("data-chapter-practice");
    var pool=QUESTIONS.filter(function(q){return q.subject===currentSubject&&q.chapter===ch;});
    startSession("chapter","Entraînement — "+ch,shuffle(pool).slice(0,10),false,0); return;
  }
  var chD=e.target.closest("[data-chapter-done]");
  if(chD){
    var key=currentSubject+"|"+chD.getAttribute("data-chapter-done");
    state.done[key]=!state.done[key]; save(); renderSubject(); return;
  }
  var testBtn=e.target.closest("[data-test]");
  if(testBtn){
    var n=Number(testBtn.getAttribute("data-test"));
    startSession("test","Test "+n+" questions — koll el mawed 🧪",shuffle(QUESTIONS).slice(0,n),true,n*60); return;
  }
  var choice=e.target.closest("[data-choice]");
  if(choice){ choose(Number(choice.getAttribute("data-choice"))); return; }
  var act=e.target.closest("[data-act]");
  if(!act) return;
  var a=act.getAttribute("data-act"), st=stats();
  if(a==="home") go("home");
  else if(a==="subjects") go("subjects");
  else if(a==="tests") go("tests");
  else if(a==="knowledge") go("knowledge");
  else if(a==="radar") go("radar");
  else if(a==="predicted") startSession("test","🎯 Mission priorités Radar — QCM original",predictedQuestions(10),true,10*60);
  else if(a==="predicted-mock") startSession("test","📡 Test Radar — QCM original, non officiel",shuffle(PREDICTED).slice(0,20),true,20*60);
  else if(a==="daily") startSession("daily","Mission el youm 🎯",dailyQuestions(),false,0);
  else if(a==="mistakes"){
    if(!st.mistakes.length){ alert("Ma 3andek hata ghalta testanna — bravo! 🎉 A3mel mission jdida."); return; }
    startSession("mistakes","Aghlati — na3awdouhom hatta yetثبتou 🧹",shuffle(st.mistakes).slice(0,15),false,0);
  }
  else if(a==="bonus"){
    var hard=QUESTIONS.filter(function(q){return q.difficulty===3;});
    startSession("bonus","Question bonus surprise 🎁",shuffle(hard).slice(0,1),false,0);
  }
  else if(a==="boss") startSession("boss","Boss mixte original — 20 min 👑",bossQuestions(),true,20*60);
  else if(a==="technology-mock") startSession("technology-mock","Technologie — QCM original non officiel · 4 h",technologyQuestions(),true,4*60*60);
  else if(a==="practice-subject"){
    var pool2=QUESTIONS.filter(function(q){return q.subject===currentSubject;});
    startSession("subject","Entraînement — "+subj(currentSubject).short,shuffle(pool2).slice(0,10),false,0);
  }
  else if(a==="test-subject"){
    var pool3=QUESTIONS.filter(function(q){return q.subject===currentSubject;});
    startSession("test","Test — "+subj(currentSubject).label+" 🧪",shuffle(pool3).slice(0,20),true,20*60);
  }
  else if(a==="test-chosen"){
    var sel=document.getElementById("testSubject");
    var sid=sel?sel.value:"maths";
    var pool4=QUESTIONS.filter(function(q){return q.subject===sid;});
    startSession("test","Test — "+subj(sid).label+" 🧪",shuffle(pool4).slice(0,20),true,20*60);
  }
  else if(a==="next") nextQuestion();
  else if(a==="finish") finishSession();
  else if(a==="quit"){ stopTimer(); session=null; go("home"); }
  else if(a==="export-progress") exportProgress();
  else if(a==="import-progress"){ var fileInput=document.getElementById("progressFile"); if(fileInput) fileInput.click(); }
  else if(a==="save-settings"){
    var nameEl=document.getElementById("studentName"), goalEl=document.getElementById("dailyGoal");
    state.name=(nameEl?nameEl.value:"").trim().slice(0,40);
    state.goal=Math.min(200,Math.max(5,Number(goalEl&&goalEl.value)||20));
    save();
    var msg=document.getElementById("settingsMsg");
    if(msg) msg.textContent=storageError||"✅ Tsajjel! Prizer w Prizie ynadiwek b esmek tawwa.";
  }
  else if(a==="reset"){
    if(confirm("Metأكدة? El taqaddom el kol (exercices, XP, badges, محادثات) yetمسح w tebda men jdid.")){
      state={attempts:[],done:{},name:"",goal:20,lang:state.lang,teacher:"both",
             outfits:{prizer:"elegant",prizie:"elegant"},chat:[],voice:true};
      save(); renderTeachers(); go("home");
    }
  }
});
// ── Prizer & Prizie — Astra 7.5 teachers inside the file ─────────────
// They are linked to ALL the baccalaureate data embedded in this file:
// every exercise with its correction, every chapter course, tests,
// coefficients and old-exam links. They teach with everyday examples,
// fun, light jokes and encouragement, and talk in real time through
// the phone microphone (browser speech recognition + synthesis) in
// Arabic / French / English, with text always available.
var OUTFITS=[
  {id:"elegant",icon:"🤵",label:"Élégant Prize2Pride",unlock:function(st){return true;},hint:""},
  {id:"tunisian",icon:"🇹🇳",label:"Traditionnel tunisien",unlock:function(st){return true;},hint:""},
  {id:"graduation",icon:"🎓",label:"Graduation",unlock:function(st){return st.total>=10;},hint:"10 exercices"},
  {id:"scientist",icon:"🔬",label:"Scientist",unlock:function(st){return st.correct>=20;},hint:"20 s7a7"},
  {id:"sporty",icon:"🏃",label:"Sporty",unlock:function(st){return st.total>=30;},hint:"30 exercices"},
  {id:"royal",icon:"👑",label:"Royal",unlock:function(st){return st.level>=3;},hint:"Niveau 3"},
  {id:"future2030",icon:"🚀",label:"Future 2030",unlock:function(st){return st.level>=4;},hint:"Niveau 4"},
  {id:"superhero",icon:"🦸",label:"Superhero Teacher",unlock:function(st){return st.level>=5;},hint:"Niveau 5"},
  {id:"prize2pride",icon:"🏆",label:"Prize2Pride Gold",unlock:function(st){return st.total>=100;},hint:"100 exercices"}
];
var JOKES={
  ar:["علاش الرياضيات ما تخافش؟ خاطر عندها ديما حلّ! 😄","شنوّة قال الصفر للثمانية؟ حزامك محلّيك! 😂","علاش الكمبيوتر ما يجوعش؟ خاطر ياكل البيانات! 🖥️","شنوّة أسرع حاجة في الدنيا؟ الفكرة، توصل قبل ما تقولها! 💡","علاش الفيزياء تحبّ المدرسة؟ خاطر فيها قوانين تحترمها! ⚛️"],
  fr:["Pourquoi les maths n'ont-elles jamais peur ? Parce qu'elles ont toujours une solution ! 😄","Que dit le zéro au huit ? Belle ceinture ! 😂","Pourquoi l'ordinateur n'a-t-il jamais faim ? Il mange des données ! 🖥️","Pourquoi le livre de physique est-il calme ? Il connaît toutes les lois ! ⚛️"],
  en:["Why are maths never afraid? They always have a solution! 😄","What did zero say to eight? Nice belt! 😂","Why is the computer never hungry? It eats data! 🖥️","Why is the physics book so calm? It knows all the laws! ⚛️"]
};
var PRAISE_T={
  ar:["برافو عليك! هذي هي الطريقة 🎉","صحيح! بشوية بشوية وانت تتقدّم ⭐","ممتاز! التكرار يخدم خدمتو 💪"],
  fr:["Bravo, c'est exactement ça ! 🎉","Correct ! Doucement, tu avances ⭐","Excellent ! La répétition fait son travail 💪"],
  en:["Bravo, exactly right! 🎉","Correct! Step by step, you are advancing ⭐","Excellent! Repetition is doing its magic 💪"]
};
var T={
  ar:{title:"Prizer & Prizie — Astra 7.5",sub:"أساتذتك في Prize2Pride · عربي · Français · English",
    both:"الزوز مع بعضهم",placeholder:"اكتب سؤالك… أي مادة، أي درس، أي تمرين",send:"ابعث",mic:"🎙️ احكي",
    listening:"نسمع فيك… احكي توا 🎙️",voiceOn:"🔊 الصوت",voiceOff:"🔇 الصوت",convo:"🗣️ محادثة بالمايك",
    chips:["علّمني درس صعيب بمثال من الحياة","درّبني بسؤال من أضعف فصل عندي","علّمني من امتحان قديم","شنوّة خطتي اليوم؟","شنوّة أولويات المراجعة؟ Radar 📡","تحدّي ممتع 🎮","قولي نكتة 😄"],
    greet:function(n,st){return "أهلا "+(n||"بطلتي")+"! احنا Prizer و Prizie، أساتذتك. عندي في يدي "+QUESTIONS.length+" تمرين بالتصحيح، "+Object.keys(COURSES).length+" درس، "+ficheCount()+" fiche معرفة، Exam Radar، والتيستات والامتحانات القديمة. اليوم عملت "+st.today+" من "+state.goal+" تمرين"+(st.mistakes.length?"، وعندك "+st.mistakes.length+" غلطة نعاودوها مع بعضنا":"")+". اسألني بالمايك ولا اكتب، على أي حاجة في الباك!";},
    planTitle:"📋 خطتك اليوم",quizTitle:"سؤال التمرين",another:"سؤال آخر",teachMore:"فسّرلي الدرس",
    micNo:"المايك ما يخدمش في المتصفح هذا. جرّب Chrome، ولا اكتب سؤالك هنا — أنا معاك في الحالتين.",
    notFound:"سؤال باهي! ما لقيتش الدرس هذا بالضبط في البيانات اللي عندي. جرّب تسمّي المادة والفصل، مثال: «علّمني اللوغاريتم» ولا «درّبني فيزياء»، ولا اختار من الأزرار اللي تحت.",
    wardrobe:"👗 خزانة الملابس (صور جاهزة في الملف)",locked:"مقفلة — كمّل: ",notIncluded:"الصورة هذي ما هيش في الملف هذا"},
  fr:{title:"Prizer & Prizie — Astra 7.5",sub:"Tes professeurs Prize2Pride · عربي · Français · English",
    both:"Les deux ensemble",placeholder:"Écris ta question… toute matière، tout cours",send:"Envoyer",mic:"🎙️ Parler",
    listening:"On t'écoute… parle maintenant 🎙️",voiceOn:"🔊 Voix",voiceOff:"🔇 Voix",convo:"🗣️ Conversation micro",
    chips:["Explique-moi un cours difficile","Entraîne-moi sur mon chapitre faible","Apprends-moi un ancien examen","Quel est mon plan aujourd'hui ?","Quelles priorités de révision ? Radar 📡","Défi fun 🎮","Raconte-moi une blague 😄"],
    greet:function(n,st){return "Bonjour "+(n||"championne")+" ! Nous sommes Prizer et Prizie, tes professeurs. J'ai avec moi "+QUESTIONS.length+" exercices corrigés, "+Object.keys(COURSES).length+" cours, "+ficheCount()+" fiches de connaissances, l\\'Exam Radar, les tests et les anciens examens. Aujourd'hui : "+st.today+"/"+state.goal+" exercices"+(st.mistakes.length?", et "+st.mistakes.length+" erreurs à refaire ensemble":"")+". Parle au micro ou écris, demande-moi tout sur le bac !";},
    planTitle:"📋 Ton plan aujourd'hui",quizTitle:"Question d'entraînement",another:"Autre question",teachMore:"Explique le cours",
    micNo:"Le micro ne marche pas dans ce navigateur. Essaie Chrome, ou écris ta question ici — je suis avec toi dans les deux cas.",
    notFound:"Bonne question ! Je n'ai pas trouvé exactement ce cours dans mes données. Nomme la matière et le chapitre, par exemple « explique-moi le logarithme » ou « entraîne-moi en physique », ou choisis un bouton ci-dessous.",
    wardrobe:"👗 Garde-robe (photos incluses dans le fichier)",locked:"Verrouillé — il faut : ",notIncluded:"Cette photo n'est pas dans ce fichier"},
  en:{title:"Prizer & Prizie — Astra 7.5",sub:"Your Prize2Pride teachers · عربي · Français · English",
    both:"Both together",placeholder:"Ask anything… any subject, lesson, exercise",send:"Send",mic:"🎙️ Speak",
    listening:"Listening… speak now 🎙️",voiceOn:"🔊 Voice",voiceOff:"🔇 Voice",convo:"🗣️ Mic conversation",
    chips:["Teach me a hard lesson","Train me on my weakest chapter","Teach me from an old exam","What is my plan today?","What are my revision priorities? Radar 📡","Fun challenge 🎮","Tell me a joke 😄"],
    greet:function(n,st){return "Hello "+(n||"champion")+"! We are Prizer and Prizie, your teachers. I carry "+QUESTIONS.length+" corrected exercises, "+Object.keys(COURSES).length+" authored courses (worked examples are separate), "+ficheCount()+" knowledge fiches, the Exam Radar, the tests and the old exams. Today: "+st.today+"/"+state.goal+" exercises"+(st.mistakes.length?", with "+st.mistakes.length+" mistakes to redo together":"")+". Speak into the mic or type — ask me anything about the bac!";},
    planTitle:"📋 Your plan today",quizTitle:"Training question",another:"Another question",teachMore:"Explain the lesson",
    micNo:"The mic does not work in this browser. Try Chrome, or type your question here — I am with you either way.",
    notFound:"Good question! I could not find that exact lesson in my data. Name the subject and chapter, for example “teach me logarithms” or “train me in physics”, or tap a button below.",
    wardrobe:"👗 Wardrobe (photos included in this file)",locked:"Locked — need: ",notIncluded:"This photo is not in this file"}
};
function t(){ return T[state.lang]||T.ar; }
function outfitPhoto(teacher){
  var chosen=state.outfits[teacher]||"elegant";
  if(chosen!=="elegant"){
    for(var i=0;i<DATA.outfits.length;i++){
      if(DATA.outfits[i].teacher===teacher&&DATA.outfits[i].outfit===chosen) return DATA.outfits[i].dataUrl;
    }
  }
  return teacher==="prizer"?DATA.images.prizer:DATA.images.prizie;
}
var teacherBox=document.getElementById("teacherBox");
var teacherPanel=document.getElementById("teacherPanel");
var pendingQuiz=null, convoMode=false, recognition=null, speaking=false;
function renderTeachers(){
  teacherBox.innerHTML='<img src="'+DATA.images.prizerFace+'" alt="Prizer"><img src="'+DATA.images.prizieFace+'" alt="Prizie">';
  var st=stats(), tt=t();
  function wardrobeOptions(teacher){
    return OUTFITS.map(function(o){
      var unlocked=o.unlock(st);
      var has=o.id==="elegant"||DATA.outfits.some(function(x){return x.teacher===teacher&&x.outfit===o.id;});
      var label=o.icon+" "+o.label+(!unlocked?" 🔒 "+tt.locked+o.hint:(!has?" ("+tt.notIncluded+")":""));
      return '<option value="'+o.id+'"'+(state.outfits[teacher]===o.id?" selected":"")
        +((!unlocked||!has)?" disabled":"")+'>'+esc(label)+'</option>';
    }).join("");
  }
  teacherPanel.innerHTML='<div class="panel">'
    +'<div class="panelHead"><b>'+tt.title+'<small>'+tt.sub+'</small></b>'
    +'<button id="closeTeachers" type="button" aria-label="Close">✕</button></div>'
    +'<div class="photos">'
    +'<figure><img src="'+outfitPhoto("prizer")+'" alt="Prizer, full body"><figcaption>Prizer</figcaption></figure>'
    +'<figure><img src="'+outfitPhoto("prizie")+'" alt="Prizie, full body"><figcaption>Prizie</figcaption></figure></div>'
    +'<div class="controls" id="teacherControls">'
    +'<button data-lang="ar" class="'+(state.lang==="ar"?"on":"")+'">العربية</button>'
    +'<button data-lang="fr" class="'+(state.lang==="fr"?"on":"")+'">Français</button>'
    +'<button data-lang="en" class="'+(state.lang==="en"?"on":"")+'">English</button>'
    +'<button data-teacher="both" class="'+(state.teacher==="both"?"on":"")+'">'+tt.both+'</button>'
    +'<button data-teacher="prizer" class="'+(state.teacher==="prizer"?"on":"")+'">Prizer</button>'
    +'<button data-teacher="prizie" class="'+(state.teacher==="prizie"?"on":"")+'">Prizie</button>'
    +'<button id="voiceToggle">'+(state.voice?tt.voiceOn:tt.voiceOff)+'</button>'
    +'<button id="convoToggle" class="'+(convoMode?"on":"")+'">'+tt.convo+'</button>'
    +'</div>'
    +'<p class="dim" dir="auto" style="margin:8px 12px 0">'+(state.lang==="ar"?'الكتابة تخدم بلا إنترنت. المايك اختياري وقد يحتاج خدمة أونلاين حسب المتصفح؛ الصوت حسب الأصوات الموجودة.':state.lang==="fr"?'Texte disponible hors ligne. Micro facultatif: il peut utiliser un service en ligne selon le navigateur; voix selon les voix installées.':'Text works offline. Optional microphone recognition may use an online browser service; speech depends on installed voices.')+'</p>'
    +'<div class="wardrobe"><label>'+tt.wardrobe+'</label><div class="row">'
    +'<select id="wardrobePrizer" aria-label="Prizer outfit">'+wardrobeOptions("prizer")+'</select>'
    +'<select id="wardrobePrizie" aria-label="Prizie outfit">'+wardrobeOptions("prizie")+'</select>'
    +'</div></div>'
    +'<div id="chatLog"></div>'
    +'<div class="chips" id="chatChips">'+tt.chips.map(function(c,i){
        return '<button data-chip="'+i+'">'+esc(c)+'</button>';}).join("")+'</div>'
    +'<form class="composer" id="composer"><input id="chatInput" autocomplete="off" placeholder="'+esc(tt.placeholder)+'">'
    +'<button type="button" id="micBtn">'+tt.mic+'</button>'
    +'<button type="submit" class="btn" style="width:auto">'+tt.send+'</button></form>'
    +'</div>';
  renderChat();
  document.getElementById("closeTeachers").addEventListener("click",closeTeachers);
  document.getElementById("teacherControls").addEventListener("click",function(e){
    var lb=e.target.closest("[data-lang]"), tb=e.target.closest("[data-teacher]");
    if(lb){ state.lang=lb.getAttribute("data-lang"); save(); renderTeachers(); return; }
    if(tb){ state.teacher=tb.getAttribute("data-teacher"); save(); renderTeachers(); return; }
    if(e.target.id==="voiceToggle"){ state.voice=!state.voice; save(); if(!state.voice&&window.speechSynthesis) speechSynthesis.cancel(); renderTeachers(); return; }
    if(e.target.id==="convoToggle"){
      convoMode=!convoMode; renderTeachers();
      if(convoMode) startListening();
      else if(recognition){ try{recognition.stop();}catch(err){} }
    }
  });
  document.getElementById("wardrobePrizer").addEventListener("change",function(e){
    state.outfits.prizer=e.target.value; save(); renderTeachers();
  });
  document.getElementById("wardrobePrizie").addEventListener("change",function(e){
    state.outfits.prizie=e.target.value; save(); renderTeachers();
  });
  document.getElementById("chatChips").addEventListener("click",function(e){
    var b=e.target.closest("[data-chip]"); if(!b) return;
    askTeacher(t().chips[Number(b.getAttribute("data-chip"))]);
  });
  document.getElementById("composer").addEventListener("submit",function(e){
    e.preventDefault();
    var input=document.getElementById("chatInput");
    var text=input.value.trim(); if(!text) return;
    input.value=""; askTeacher(text);
  });
  document.getElementById("micBtn").addEventListener("click",startListening);
  document.getElementById("chatLog").addEventListener("click",function(e){
    var qc=e.target.closest("[data-quiz-choice]");
    if(qc){ answerQuiz(Number(qc.getAttribute("data-quiz-choice"))); return; }
    var qa=e.target.closest("[data-quiz-another]");
    if(qa){ giveQuiz(qa.getAttribute("data-quiz-another")||null); return; }
    var tl=e.target.closest("[data-teach]");
    if(tl){ var parts=tl.getAttribute("data-teach").split("|"); teachChapter(parts[0],parts.slice(1).join("|")); }
  });
}
function openTeachers(){
  teacherPanel.classList.add("open");
  if(!state.chat.length){
    pushMsg(state.teacher==="prizie"?"prizie":"prizer",t().greet(state.name,stats()));
    speakLast();
  }
  renderChat();
}
function closeTeachers(){
  teacherPanel.classList.remove("open");
  convoMode=false;
  if(recognition){ try{recognition.stop();}catch(e){} }
  if(window.speechSynthesis) speechSynthesis.cancel();
}
teacherBox.addEventListener("click",openTeachers);
teacherPanel.addEventListener("click",function(e){ if(e.target===teacherPanel) closeTeachers(); });
function pushMsg(who,text,extraHtml){
  state.chat.push({who:who,text:text,html:extraHtml||""});
  if(state.chat.length>60) state.chat=state.chat.slice(-60);
  save(); renderChat();
}
function renderChat(){
  var log=document.getElementById("chatLog"); if(!log) return;
  log.innerHTML=state.chat.map(function(m){
    var who=m.who==="me"?"":'<b class="who">'+(m.who==="prizie"?"Prizie":"Prizer")+'</b>';
    return '<div class="msg '+m.who+'">'+who+esc(m.text)+(m.html||"")+'</div>';
  }).join("");
  log.scrollTop=log.scrollHeight;
}
function speak(text,who){
  if(!state.voice||!window.speechSynthesis) { maybeListenAgain(); return; }
  try{
    speechSynthesis.cancel();
    var u=new SpeechSynthesisUtterance(text.replace(/[\\u{1F300}-\\u{1FAFF}\\u2600-\\u27BF]/gu,""));
    u.lang=state.lang==="ar"?"ar-TN":state.lang==="fr"?"fr-FR":"en-US";
    var voices=speechSynthesis.getVoices()||[];
    var female=/female|woman|zira|samantha|amelie|amélie|hortense|aicha|salma|mariam|google.*(français|english us|العربية)/i;
    var male=/male|man|david|daniel|thomas|pierre|karim|omar|google uk english male/i;
    var wantFemale=(who==="prizie");
    var pool=voices.filter(function(v){ return v.lang&&v.lang.toLowerCase().indexOf(u.lang.slice(0,2))===0; });
    var pick=pool.filter(function(v){ return wantFemale?female.test(v.name):male.test(v.name); })[0]
      ||pool[0]||voices[0];
    if(pick) u.voice=pick;
    u.rate=0.98; u.pitch=wantFemale?1.12:0.92;
    speaking=true;
    u.onend=function(){ speaking=false; maybeListenAgain(); };
    u.onerror=function(){ speaking=false; maybeListenAgain(); };
    speechSynthesis.speak(u);
  }catch(e){ speaking=false; maybeListenAgain(); }
}
function speakLast(){
  var msgs=state.chat.filter(function(m){return m.who!=="me";});
  var last=msgs[msgs.length-1];
  if(last) speak(last.text,last.who);
}
function maybeListenAgain(){
  if(convoMode&&teacherPanel.classList.contains("open")){
    setTimeout(function(){ if(convoMode&&!speaking) startListening(); },450);
  }
}
function startListening(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ pushMsg("prizer",t().micNo); convoMode=false; return; }
  if(recognition){ try{recognition.stop();}catch(e){} }
  recognition=new SR();
  recognition.lang=state.lang==="ar"?"ar-TN":state.lang==="fr"?"fr-FR":"en-US";
  recognition.interimResults=false; recognition.maxAlternatives=1;
  var input=document.getElementById("chatInput");
  if(input) input.placeholder=t().listening;
  recognition.onresult=function(ev){
    var text=ev.results[0][0].transcript;
    if(input) input.placeholder=t().placeholder;
    if(text&&text.trim()) askTeacher(text.trim());
  };
  recognition.onerror=function(){
    if(input) input.placeholder=t().placeholder;
    if(convoMode) setTimeout(function(){ if(convoMode&&!speaking) startListening(); },1200);
  };
  recognition.onend=function(){
    if(input) input.placeholder=t().placeholder;
  };
  try{ recognition.start(); }catch(e){}
}
function norm(s){
  return String(s||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")
    .replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
}
function tokens(s){
  return norm(s).split(/[^a-z0-9\\u0600-\\u06FF]+/).filter(function(w){return w.length>2;});
}
function findChapter(text){
  var toks=tokens(text), best=null, bestScore=0;
  SUBJECTS.forEach(function(s){
    s.chapters.forEach(function(ch){
      var f=KNOWLEDGE[s.id+"|"+ch], r=radarOf(s.id,ch);
      var hay=norm(s.label+" "+s.short+" "+ch+" "+(f?f.keywords+" "+f.definitions.join(" ")+" "+f.formulas.join(" "):"")+" "+(r?r.teacherLove:""));
      var score=0;
      toks.forEach(function(w){ if(hay.indexOf(w)>=0) score+=w.length; });
      if(score>bestScore){ bestScore=score; best={subject:s.id,chapter:ch,score:score}; }
    });
  });
  return bestScore>=4?best:null;
}
function findQuestion(text){
  var toks=tokens(text), best=null, bestScore=0;
  QUESTIONS.forEach(function(q){
    var hay=norm(q.q+" "+q.chapter+" "+subj(q.subject).label);
    var score=0;
    toks.forEach(function(w){ if(hay.indexOf(w)>=0) score+=w.length; });
    if(score>bestScore){ bestScore=score; best=q; }
  });
  return bestScore>=8?best:null;
}
function lessonHtml(subjectId,chapter){
  var course=COURSES[subjectId+"|"+chapter];
  if(!course) return "";
  var worked=QUESTIONS.filter(function(q){return q.subject===subjectId&&q.chapter===chapter;})[0];
  var html='<div class="lesson"><b>📚 '+esc(subj(subjectId).label)+' — '+esc(chapter)+'</b>'
    +'<p style="margin:8px 0">🏠 <b>Exemple mel hayat:</b> '+esc(course.ex)+'</p>'
    +'<p style="margin:8px 0">📐 <b>El 9a3da el رسمية:</b> '+esc(course.rule)+'</p>'
    +'<p style="margin:8px 0">⚠️ <b>Fakh el bac:</b> '+esc(course.trap)+'</p>'
    +ficheHtml(subjectId,chapter);
  if(worked){
    html+='<p style="margin:8px 0">✏️ <b>Exemple corrigé:</b> <span dir="auto">'+esc(worked.q)+'</span><br>'
      +'El jawab: <b dir="auto">'+esc(worked.choices[worked.answer])+'</b> — '+esc(worked.explain)+'</p>';
  }
  html+='<button data-quiz-another="'+esc(subjectId+"|"+chapter)+'">🎯 Mini-quiz 3la el chapitre</button></div>';
  return html;
}
function teachChapter(subjectId,chapter){
  var course=COURSES[subjectId+"|"+chapter];
  var who=state.teacher==="prizie"?"prizie":"prizer";
  var intro=state.lang==="ar"
    ?"باهي، نعلّمك "+chapter+" بمثال من الحياة أولا، وبعد القاعدة الرسمية، وبعد مثال مصحّح. اقرا بشوية، وبعد جرّب الـ mini-quiz."
    :state.lang==="fr"
    ?"D'accord, je t'explique "+chapter+" : d'abord un exemple de la vie, puis la règle officielle, puis un exemple corrigé. Lis doucement, puis essaie le mini-quiz."
    :"Okay, let me teach you "+chapter+": first an everyday example, then the official rule, then a worked example. Read slowly, then try the mini-quiz.";
  var check=state.lang==="ar"?" قبل ما نكملوا: جرّب تقولّي بكلماتك شنوّة فهمت من المثال، وبعد نصلّحوا مع بعضنا."
    :state.lang==="fr"?" Avant de continuer : réexplique-moi avec tes mots ce que tu as compris de l\\'exemple, on corrige ensemble."
    :" Before we continue: tell me in your own words what you understood from the example, we will fix it together.";
  pushMsg(who,intro+check,lessonHtml(subjectId,chapter));
  speak(intro+(course?" "+course.ex+" "+course.rule:""),who);
  if(state.teacher==="both") addPrizieLine();
}
function addPrizieLine(){
  var lines={
    ar:"وأنا معاك زادة! كان فهمت المثال متاع الحياة، القاعدة تولّي ساهلة. جرّب سؤال واحد توا ونشوفوا مع بعضنا 💛",
    fr:"Et moi aussi je suis là ! Si l\\'exemple de la vie est clair, la règle devient facile. Essaie une question maintenant, on regarde ensemble 💛",
    en:"And I am here too! If the everyday example makes sense, the rule becomes easy. Try one question now and we will look together 💛"
  };
  setTimeout(function(){ pushMsg("prizie",lines[state.lang]||lines.ar); },600);
}
function quizHtml(q){
  return '<div class="lesson"><b>🎯 '+t().quizTitle+' — '+esc(subj(q.subject).short)+' / '+esc(q.chapter)+'</b>'
    +'<p dir="auto" style="line-height:1.55">'+esc(q.q)+'</p>'
    +q.choices.map(function(c,i){
      return '<button class="choice" data-quiz-choice="'+i+'" dir="auto"><b>'+"ABCD"[i]+'.</b> '+esc(c)+'</button>';
    }).join("")
    +'<p class="dim">Ekhtar jawab, walla 9oul el 7arf bel مايك: A, B, C, D.</p></div>';
}
function giveQuiz(scope){
  var st=stats(), pool=QUESTIONS;
  if(scope&&scope.indexOf("|")>0){
    var parts=scope.split("|");
    pool=QUESTIONS.filter(function(q){return q.subject===parts[0]&&q.chapter===parts.slice(1).join("|");});
  }else if(st.weak.length){
    var w=st.weak[0];
    pool=QUESTIONS.filter(function(q){return q.subject===w.subject&&q.chapter===w.chapter;});
  }
  if(!pool.length) pool=QUESTIONS;
  var fresh=pool.filter(function(q){return st.latest[q.id]!==true;});
  var q=shuffle(fresh.length?fresh:pool)[0];
  pendingQuiz=q;
  var who=state.teacher==="prizie"?"prizie":"prizer";
  var intro=state.lang==="ar"
    ?"يالله، سؤال تمرين من "+q.chapter+". خذ وقتك، ما فمّا حتى ضغط. جاوب بالضغط ولا بالمايك."
    :state.lang==="fr"
    ?"Allez, une question d'entraînement sur "+q.chapter+". Prends ton temps, aucune pression. Réponds en touchant ou au micro."
    :"Here we go, a training question on "+q.chapter+". Take your time, no pressure. Answer by tapping or by mic.";
  pushMsg(who,intro,quizHtml(q));
  speak(intro+" "+q.q,who);
}
function answerQuiz(i){
  if(!pendingQuiz) return;
  var q=pendingQuiz; pendingQuiz=null;
  var ok=i===q.answer;
  record(q,ok);
  pushMsg("me","ABCD"[i]+". "+q.choices[i]);
  var who=state.teacher==="prizer"?"prizer":"prizie";
  var praise=PRAISE_T[state.lang][Math.floor(Math.random()*3)];
  var joke=Math.random()<0.35?" "+JOKES[state.lang][Math.floor(Math.random()*JOKES[state.lang].length)]:"";
  var text=ok?praise+joke
    :(state.lang==="ar"?"قريب! ما يهمّش، الغلطة هي المعلّم الأوّل 🌱 الجواب الصحيح هو "+"ABCD"[q.answer]+". شوف المثال والتصحيح، وبعد نعاودوها حتى تثبت."
      :state.lang==="fr"?"Presque ! Ce n'est rien, l'erreur est le premier professeur 🌱 La bonne réponse est "+"ABCD"[q.answer]+". Regarde l\\'exemple et la correction, on la refera jusqu'à ce qu'elle soit solide."
      :"Almost! It is okay, mistakes are the first teacher 🌱 The right answer is "+"ABCD"[q.answer]+". Look at the example and correction; we will redo it until it sticks.");
  var html='<div class="lesson"><p style="margin:0 0 8px">🏠 '+esc(q.example)+'</p>'
    +'<p style="margin:0 0 8px">📐 '+esc(q.explain)+'</p>'
    +'<button data-quiz-another="">🎯 '+t().another+'</button> '
    +'<button data-teach="'+esc(q.subject+"|"+q.chapter)+'">📚 '+t().teachMore+'</button></div>';
  pushMsg(who,text,html);
  speak(text+" "+q.example,who);
}
function dailyPlan(){
  var st=stats(), who=state.teacher==="prizie"?"prizie":"prizer";
  var weak=st.weak[0];
  var left=Math.max(0,state.goal-st.today);
  var steps;
  if(state.lang==="fr"){
    steps=["1) Refais "+Math.min(st.mistakes.length,10)+" erreurs en attente (bouton Aghlati) — c'est là que les points reviennent.",
      weak?("2) Un cours + 10 exercices sur ton chapitre faible : "+subj(weak.subject).short+" / "+weak.chapter+" ("+weak.correct+"/"+weak.total+").")
          :"2) Choisis une matière coef 3 (Technologie, Maths, Physique) et fais un chapitre complet.",
      left>0?("3) Encore "+left+" exercices pour atteindre ton objectif du jour ("+state.goal+"), puis un petit test de 10 questions /20.")
            :"3) Objectif du jour atteint 🎉 Termine par un test de 10 questions /20 ou le Boss Level."];
  }else if(state.lang==="en"){
    steps=["1) Redo "+Math.min(st.mistakes.length,10)+" waiting mistakes (Aghlati button) — that is where points come back.",
      weak?("2) One lesson + 10 exercises on your weakest chapter: "+subj(weak.subject).short+" / "+weak.chapter+" ("+weak.correct+"/"+weak.total+").")
          :"2) Pick a coefficient-3 subject (Technologie, Maths, Physique) and finish one full chapter.",
      left>0?("3) "+left+" more exercises to reach today's goal ("+state.goal+"), then a quick 10-question test /20.")
            :"3) Today's goal reached 🎉 Finish with a 10-question test /20 or the Boss Level."];
  }else{
    steps=["1) عاود "+Math.min(st.mistakes.length,10)+" غلطة تستنّى (زرّ Aghlati) — من غادي ترجع النقاط.",
      weak?("2) درس + 10 تمارين في أضعف فصل عندك: "+subj(weak.subject).short+" / "+weak.chapter+" ("+weak.correct+"/"+weak.total+").")
          :"2) اختار مادة coef 3 (تكنولوجيا، رياضيات، فيزياء) وكمّل فصل كامل.",
      left>0?("3) مازال "+left+" تمرين باش توصل لهدف اليوم ("+state.goal+")، وبعد تيست صغير 10 أسئلة /20.")
            :"3) هدف اليوم وصلتلو 🎉 اختم بتيست 10 أسئلة /20 ولا Boss Level."];
  }
  var intro=state.lang==="ar"?"هذي خطتك اليوم، مرتّبة على أغلاطك وأضعف فصولك. بشوية بشوية، خطوة خطوة:"
    :state.lang==="fr"?"Voici ton plan d'aujourd'hui, organisé selon tes erreurs et tes chapitres faibles. Doucement, pas à pas :"
    :"Here is your plan today, built from your mistakes and weakest chapters. Gently, step by step:";
  pushMsg(who,intro,'<div class="lesson"><b>'+t().planTitle+'</b>'+steps.map(function(s){
    return '<p style="margin:8px 0">'+esc(s)+'</p>';}).join("")+'</div>');
  speak(intro+" "+steps.join(" "),who);
  if(state.teacher==="both") addPrizieLine();
}
function askTeacher(text){
  pushMsg("me",text);
  var n=norm(text);
  // Answering a pending quiz by letter or by choice text.
  if(pendingQuiz){
    var letter=n.trim().match(/^[abcd]$/);
    if(letter){ answerQuiz("abcd".indexOf(letter[0])); return; }
    for(var i=0;i<pendingQuiz.choices.length;i++){
      if(n.indexOf(norm(pendingQuiz.choices[i]))>=0&&norm(pendingQuiz.choices[i]).length>2){
        answerQuiz(i); return;
      }
    }
  }
  if(/نكت|ضحك|blague|joke|funny/.test(n)){
    var joke=JOKES[state.lang][Math.floor(Math.random()*JOKES[state.lang].length)];
    var whoJ=state.teacher==="prizer"?"prizer":"prizie";
    pushMsg(whoJ,joke); speak(joke,whoJ);
    if(state.teacher==="both") setTimeout(function(){ giveQuiz(null); },900);
    return;
  }
  if(/رادار|radar|يحبّوا الأساتذة|يحبو الاساتذه|proposent les professeurs|teachers love|prédiction|prediction|احتمال/.test(n)){
    var stR=stats(), weakKeysR={};
    stR.weak.forEach(function(w){ weakKeysR[w.subject+"|"+w.chapter]=true; });
    var prio=RADAR.slice().sort(function(a,b){
      return (b.score+(weakKeysR[b.subject+"|"+b.chapter]?25:0))-(a.score+(weakKeysR[a.subject+"|"+a.chapter]?25:0));
    }).slice(0,3);
    var whoR=state.teacher==="prizie"?"prizie":"prizer";
    var msgR=(state.lang==="ar"
      ?"هذي أولويات مراجعة تحريرية، موش احتمالات محسوبة ولا قراءة لأفكار الأساتذة. راجع البرنامج الكل: "
      :state.lang==="fr"
      ?"Voici des conseils éditoriaux de révision, pas des probabilités ni une lecture des pensées des professeurs. Révise tout le programme : "
      :"These are editorial revision priorities, not probabilities or certainty about teachers. Study the whole syllabus: ")
      +prio.map(function(r){ return r.chapter+" ("+radarLabel(r)+")"; }).join(" · ")
      +(state.lang==="ar"?". ندرّبك بسؤال أصلي من البنك:"
        :state.lang==="fr"?". Entraînons-nous avec une question originale de la banque :"
        :". Let us practise an original question from the bank:");
    pushMsg(whoR,msgR); speak(msgR,whoR);
    setTimeout(function(){
      var pool=prio.length?PREDICTED.filter(function(q){ return q.subject===prio[0].subject&&q.chapter===prio[0].chapter; }):[];
      if(pool.length){ pendingQuiz=shuffle(pool)[0];
        pushMsg(whoR,state.lang==="ar"?"يالله، سؤال التحدّي:":state.lang==="fr"?"Allez, question défi :":"Here is your challenge question:",quizHtml(pendingQuiz));
      } else giveQuiz(null);
    },800);
    return;
  }
  if(/تحدّي|تحدي|لعبة|défi|defi|jeu|game|challenge/.test(n)){
    var whoG2=state.teacher==="prizer"?"prizer":"prizie";
    var jokeG=JOKES[state.lang][Math.floor(Math.random()*JOKES[state.lang].length)];
    var msgG=(state.lang==="ar"?"تحدّي ممتع! نقاط، ضحكة، وسؤال بسؤال — نبداو ساهل ونصعّبوا بشوية. "
      :state.lang==="fr"?"Défi fun ! Points, blague, question par question — on commence facile et on monte doucement. "
      :"Fun challenge! Points, a joke, one question at a time — start easy, then level up. ")+jokeG;
    pushMsg(whoG2,msgG); speak(msgG,whoG2);
    setTimeout(function(){ giveQuiz(null); },900);
    return;
  }
  if(/خطت|خطة|plan|programme du jour|today/.test(n)){ dailyPlan(); return; }
  if(/ضعف|faible|weak|اغلاط|أغلاط|erreurs|mistakes/.test(n)&&!/درّب|درب|سؤال|question|quiz|entrain|train/.test(n)){
    var st=stats(), whoW=state.teacher==="prizie"?"prizie":"prizer";
    var msg=st.weak.length
      ?(state.lang==="ar"?"أضعف فصولك توا: "+st.weak.map(function(c){return subj(c.subject).short+"/"+c.chapter+" ("+c.correct+"/"+c.total+")";}).join("، ")+". ندرّبك على الأوّل توا؟"
        :state.lang==="fr"?"Tes chapitres les plus faibles : "+st.weak.map(function(c){return subj(c.subject).short+"/"+c.chapter+" ("+c.correct+"/"+c.total+")";}).join(", ")+". Je t'entraîne sur le premier ?"
        :"Your weakest chapters: "+st.weak.map(function(c){return subj(c.subject).short+"/"+c.chapter+" ("+c.correct+"/"+c.total+")";}).join(", ")+". Shall I train you on the first one?")
      :(state.lang==="ar"?"مازال ما عنديش بيانات كافية. اعمل شوية تمارين وبعد نوريك وين تركّز. نبداو بسؤال؟"
        :state.lang==="fr"?"Je n'ai pas encore assez de données. Fais quelques exercices et je te montrerai où te concentrer. On commence par une question ?"
        :"I do not have enough data yet. Do a few exercises and I will show you where to focus. Start with a question?");
    pushMsg(whoW,msg); speak(msg,whoW);
    setTimeout(function(){ giveQuiz(null); },700);
    return;
  }
  var oldExam=/قديم|ancien|old exam|امتحان|examen|باك 20|bac 20/.test(n);
  if(oldExam&&!/علّمني درس|explique.*cours|teach me a hard/.test(n)){
    var year=(text.match(/20[0-2][0-9]/)||[])[0];
    var paper=null;
    if(year){ DATA.oldPapers.concat(DATA.pastPapers).forEach(function(p){
      if(p.label.indexOf(year)>=0&&!paper) paper=p; }); }
    var whoO=state.teacher==="prizie"?"prizie":"prizer";
    var msgO=paper
      ?(state.lang==="ar"?"لقيتلك امتحان "+year+" في الروابط اللي عندي: "+paper.label+" (الرابط يحتاج إنترنت). وتوا ندرّبك بسؤال في نفس الأسلوب من البنك متاعي، خطوة بخطوة:"
        :state.lang==="fr"?"J'ai l'examen "+year+" dans mes liens : "+paper.label+" (le lien demande internet). Et maintenant je t'entraîne avec une question du même style, pas à pas :"
        :"I have the "+year+" exam in my links: "+paper.label+" (the link needs internet). Now let me train you with a question in the same style, step by step:")
      :(state.lang==="ar"?"الامتحان هذا بالضبط ما هوش في الروابط اللي عندي (عندي 2010–2021 و2024–2025). ما نخترعش مصادر: نعلّمك نفس الموضوع بسؤال أصلي في أسلوب الامتحانات القديمة، خطوة بخطوة:"
        :state.lang==="fr"?"Cet examen précis n'est pas dans mes liens (j'ai 2010–2021 et 2024–2025). Je n'invente pas de sources : je t'enseigne le même thème avec une question originale dans le style des anciens sujets, pas à pas :"
        :"That exact exam is not in my links (I have 2010–2021 and 2024–2025). I never invent sources: let me teach the same topic with an original question in the old-exam style, step by step:");
    var linkHtml=paper?'<div class="lesson"><a href="'+esc(paper.url)+'" target="_blank" rel="noopener">📄 '+esc(paper.label)+'</a></div>':"";
    pushMsg(whoO,msgO,linkHtml); speak(msgO,whoO);
    setTimeout(function(){ giveQuiz(null); },800);
    return;
  }
  if(/درّب|درب|سؤال|تمرين|quiz|question|entrain|train|test me/.test(n)){
    var foundQ=findChapter(text);
    giveQuiz(foundQ?foundQ.subject+"|"+foundQ.chapter:null);
    return;
  }
  var found=findChapter(text);
  if(found){ teachChapter(found.subject,found.chapter); return; }
  var fq=findQuestion(text);
  if(fq){
    var whoQ=state.teacher==="prizie"?"prizie":"prizer";
    var introQ=state.lang==="ar"?"لقيت تمرين يشبه سؤالك في البنك متاعي. شوف المثال من الحياة والتصحيح:"
      :state.lang==="fr"?"J'ai trouvé un exercice proche de ta question dans ma banque. Regarde l\\'exemple de la vie et la correction :"
      :"I found an exercise close to your question in my bank. Look at the everyday example and the correction:";
    var htmlQ='<div class="lesson"><b>'+esc(subj(fq.subject).short)+' / '+esc(fq.chapter)+'</b>'
      +'<p dir="auto">'+esc(fq.q)+'</p><p>El jawab: <b dir="auto">'+esc(fq.choices[fq.answer])+'</b></p>'
      +'<p>🏠 '+esc(fq.example)+'</p><p>📐 '+esc(fq.explain)+'</p>'
      +'<button data-teach="'+esc(fq.subject+"|"+fq.chapter)+'">📚 '+t().teachMore+'</button></div>';
    pushMsg(whoQ,introQ,htmlQ); speak(introQ+" "+fq.example,whoQ);
    return;
  }
  if(/سلام|اهلا|أهلا|bonjour|salut|hello|hi\\b/.test(n)){
    var greet=t().greet(state.name,stats());
    var whoG=state.teacher==="prizie"?"prizie":"prizer";
    pushMsg(whoG,greet); speak(greet,whoG);
    return;
  }
  var whoN=state.teacher==="prizie"?"prizie":"prizer";
  pushMsg(whoN,t().notFound); speak(t().notFound,whoN);
}
render();
renderTeachers();
</script>
</body>
</html>
`;
}
