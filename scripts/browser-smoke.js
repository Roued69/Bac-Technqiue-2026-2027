// Run on a fresh development browser: import('/@fs/home/ubuntu/pridebac/scripts/browser-smoke.js').then(m=>m.runSmoke()).
// This uses only synthetic local progress, never uploads a student backup.
export async function runSmoke(){
  const failures=[],passed=[],errors=[];
  const err=e=>errors.push(String(e.message??e.reason));
  window.addEventListener('error',err);window.addEventListener('unhandledrejection',err);
  const wait=async(fn,label)=>{const start=Date.now();while(Date.now()-start<5000){if(fn())return;await new Promise(r=>setTimeout(r,40));}throw new Error('Timeout: '+label);};
  const check=(ok,label)=>{if(!ok)throw new Error(label);passed.push(label);};
  const click=(text,root=document)=>{const b=[...root.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')??b.textContent).includes(text));if(!b)throw new Error('Button missing: '+text);b.click();};
  const set=(el,v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));};
  const bank=(await import('/src/validatedBank.ts')).VALIDATED_QUESTIONS;
  try{
    check(document.title.includes('Prize2Pride'),'No-account academy entry loads');
    click('Mission el youm — 10');
    for(let i=0;i<10;i++){
      await wait(()=>document.querySelector('[aria-label="Avancement de la session"]'),'daily question');
      const q=bank.find(q=>[...document.querySelectorAll('p')].some(p=>p.textContent===q.q));
      check(Boolean(q),'Daily question '+(i+1)+' comes from validated bank');
      click('Choix '+String.fromCharCode(65+q.answer)+':');
      await wait(()=>document.querySelector('[role="status"]')?.textContent.includes(q.explain),'correction');
      click(i===9?'Chouf el natija':'El question elli ba3dha');
    }
    await wait(()=>document.querySelector('[aria-label="Résultat de la session"]'),'daily result');
    check(document.body.textContent.includes('10/10 s7a7'),'Daily mission completes with full score');
    check(document.body.textContent.includes('Résultats par chapitre'),'Per-chapter results available');
    const raw=JSON.parse(localStorage.getItem('prize2pride-local-v1'));
    check(raw.state.attempts.length>=10,'Actual local attempts persisted without server');
    click('Erja3 lel Mission');click('Mawed');
    await wait(()=>document.body.textContent.includes('Koll el mawed'),'subjects');click('Mathématiques, coefficient');
    await wait(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.includes('A9ra el cours')),'subject detail');
    click('A9ra el cours');await wait(()=>document.querySelector('[aria-label="Trois parcours du cours"]'),'course paths');
    click('Approfondissement bac');check(document.body.textContent.includes('Sans regarder'),'Deep course path and check available');
    click('Mission');await wait(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.includes('Bibliothèque el ma3rifa')),'home');click('Bibliothèque el ma3rifa');
    await wait(()=>document.querySelector('input[type="search"]'),'knowledge search');
    set(document.querySelector('input[type="search"]'),'logarithme');await new Promise(r=>setTimeout(r,100));
    check(document.body.textContent.toLowerCase().includes('logarithme'),'Knowledge search returns chapter');
    click('Tests');await wait(()=>document.body.textContent.includes('Test rapide'),'test intro');
    click('Test rapide, 10 questions');await wait(()=>document.querySelector('[aria-label="Temps restant"]'),'timer');
    check(document.querySelector('[aria-label="Temps restant"]').textContent.includes('10:'),'Timed 10-question test starts');
    click('Quitter la session');click('Progress');await wait(()=>document.body.textContent.includes('Ton progrès, sur ton appareil'),'backup UI');
    check(Boolean(document.querySelector('input[type="file"]')),'Private progress restore input available');
    click('احكي مع Prizer');await wait(()=>document.querySelector('[role="dialog"]'),'teacher popup');
    check(document.querySelectorAll('[role="dialog"] img').length>=2,'Teacher popup shows real portrait assets');
    check(document.documentElement.scrollWidth<=window.innerWidth,'No horizontal page overflow');
    check(errors.length===0,'No captured runtime errors during interactions');
  }catch(e){failures.push(String(e.message));}
  window.removeEventListener('error',err);window.removeEventListener('unhandledrejection',err);
  return {passed,failures,errors,viewport:{width:innerWidth,height:innerHeight},timestamp:new Date().toISOString()};
}
