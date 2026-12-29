import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Script, createContext, type Context } from 'node:vm';
import { buildStandaloneHtml, type StandaloneData } from '../client/src/standalone';

const portrait = 'data:image/png;base64,aGVsbG8=';
function fixture(): StandaloneData {
  const subjects = [
    { id: 'maths', label: 'Mathématiques', short: 'Maths', coef: 3, icon: 'M', derja: 'Raisonne.', chapters: ['Algèbre', 'Géométrie'], fiche: ['Règle'] },
    { id: 'technologie-meca', label: 'Mécanique', short: 'Méca', coef: 3, icon: 'T', derja: 'Observe.', chapters: ['Transmission'], fiche: [] },
    { id: 'technologie-elec', label: 'Électricité', short: 'Élec', coef: 3, icon: 'E', derja: 'Observe.', chapters: ['Moteur'], fiche: [] },
  ];
  const questions = subjects.flatMap(s => s.chapters.map((chapter, i) => ({
    id: `${s.id}-${i}`, subject: s.id, chapter, q: `Question ${chapter} ?`, choices: ['Oui', 'Non', 'Autre', 'Jamais'], answer: i % 2,
    difficulty: 1, example: 'Exemple tunisien.', explain: 'Correction détaillée.',
  })));
  const courses = Object.fromEntries(questions.map(q => [`${q.subject}|${q.chapter}`, { ex: 'Exemple de la vie.', rule: 'Règle exacte.', trap: 'Piège à éviter.' }]));
  const knowledge = Object.fromEntries(questions.map(q => [`${q.subject}|${q.chapter}`, { definitions: ['Définition'], formulas: ['Formule'], methods: ['Méthode'], questionTypes: ['Calcul'], traps: ['Unités'], keywords: q.chapter }]));
  return {
    subjects, questions, courses, knowledge,
    radar: [{ subject: 'maths', subjectLabel: 'Maths', chapter: 'Algèbre', label: 'very-likely', score: 92, teacherLove: 'Calcul guidé', rotation: 'Unsupported historical claim' }],
    teacherMind: [{ subject: 'maths', mindset: 'Unsupported teacher certainty', favouriteFormats: ['Étude de fonction'], markingHabits: ['Justifier les étapes'], difficultyProgression: 'Unsupported calibrated format' }],
    sourceIndex: [], coefficients: [{ key: 'tech', label: 'Technologie', coef: 3 }, { key: 'math', label: 'Maths', coef: 3 }, { key: 'sp', label: 'Sciences physiques', coef: 3 }, { key: 'fr', label: 'Français', coef: 1 }, { key: 'en', label: 'Anglais', coef: 1 }, { key: 'ar', label: 'Arabe', coef: 1 }, { key: 'phil', label: 'Philo', coef: 1 }, { key: 'info', label: 'Info', coef: 1 }, { key: 'sport', label: 'Sport', coef: 1 }, { key: 'other', label: 'Autre', coef: 1 }],
    pastPapers: [], oldPapers: [], images: { prizer: portrait, prizie: portrait, prizerFace: portrait, prizieFace: portrait }, outfits: [], exportedOn: '2026-12-29',
  };
}
function embeddedScript(html: string): string {
  const scripts = Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi));
  assert.equal(scripts.length, 1, 'exactly one embedded script');
  assert.doesNotMatch(scripts[0][1], /\bsrc\s*=/i);
  return scripts[0][2];
}
class ElementStub {
  innerHTML = '';
  textContent = '';
  hidden = false;
  value = '';
  placeholder = '';
  scrollTop = 0;
  scrollHeight = 0;
  files: { size: number }[] = [];
  href = '';
  download = '';
  listeners: Record<string, (...args: any[]) => void> = {};
  classList = { add() {}, remove() {}, contains() { return false; } };
  addEventListener(name: string, callback: (...args: any[]) => void) { this.listeners[name] = callback; }
  querySelectorAll() { return []; }
  appendChild() {}
  click() {}
  remove() {}
}
function boot(data = fixture(), options: { storageFails?: boolean; saved?: string; confirm?: boolean } = {}) {
  const html = buildStandaloneHtml(data);
  const nodes = new Map<string, ElementStub>();
  const node = (id: string) => {
    if (!nodes.has(id)) nodes.set(id, new ElementStub());
    return nodes.get(id)!;
  };
  let saved = options.saved ?? null;
  const context: Context = createContext({
    document: {
      getElementById: node,
      querySelector: (selector: string) => node(selector),
      createElement: () => new ElementStub(),
      body: new ElementStub(),
    },
    window: { scrollTo() {} },
    localStorage: {
      getItem() { if (options.storageFails) throw new Error('blocked'); return saved; },
      setItem(_key: string, value: string) { if (options.storageFails) throw new Error('quota'); saved = value; },
    },
    alert() {}, confirm: () => options.confirm !== false,
    setTimeout() { return 1; }, setInterval() { return 1; }, clearInterval() {},
    Blob, URL,
  });
  new Script(embeddedScript(html), { filename: 'standalone-embedded.js' }).runInContext(context, { timeout: 2000 });
  return { context, node, html, saved: () => saved };
}
function evaluate(context: Context, expression: string): any {
  return new Script(expression).runInContext(context, { timeout: 2000 });
}

test('standalone preserves the HTML builder and embeds syntactically valid JS without external resources', () => {
  const data = fixture();
  (data.questions as any[])[0].q = '</script><script src="https://evil.test/x.js">\u2028 Arabic العربية';
  data.images.prizer = 'https://remote.test/teacher.png';
  data.outfits = [{ teacher: 'prizer', outfit: 'tunisian', dataUrl: 'https://remote.test/outfit.png' }];
  const { html, context } = boot(data);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=|<link\b[^>]*\bhref\s*=|<(?:img|iframe|video|audio)\b[^>]*\bsrc\s*=\s*["']?https?:|@import|url\(\s*["']?https?:/i);
  assert.doesNotMatch(embeddedScript(html), /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|https:\/\/remote\.test/);
  assert.match(html, /\.photos img\{[^}]*object-fit:contain/);
  assert.match(html, /\bid="teacherBox"/);
  assert.equal(evaluate(context, 'Object.keys(T).join(",")'), 'ar,fr,en');
  assert.match(embeddedScript(html), /hi\\b/);
  assert.match(embeddedScript(html), /\\u\{1F300\}/);
});

test('authored courses use Object.keys(COURSES), never worked examples or study paths', () => {
  const data = fixture();
  const courses = data.courses as Record<string, unknown>;
  for (let i = Object.keys(courses).length; i < 74; i++) courses[`authored-${i}`] = { ex: 'Exemple', rule: 'Règle', trap: 'Piège' };
  const { context, node } = boot(data);
  assert.equal(evaluate(context, 'lessonCount()'), 74);
  assert.match(node('app').innerHTML, /74 cours rédigés/);
  evaluate(context, 'currentSubject="maths"; renderSubject()');
  const output = node('app').innerHTML;
  assert.match(output, /1 cours rédigé/);
  assert.match(output, /5 min — essentiel/);
  assert.match(output, /Complet \/ Full/);
  assert.match(output, /Approfondi \/ Deep/);
  assert.match(output, /pas trois cours supplémentaires/);
  assert.doesNotMatch(output, /\d+ leçons|Leçon 2/);
});

test('Radar, fiches and trilingual teacher replies display editorial priorities without score percentages or mind certainty', () => {
  const { context, node } = boot();
  evaluate(context, 'renderRadar()');
  assert.match(node('app').innerHTML, /Haute priorité \/ High priority/);
  assert.doesNotMatch(node('app').innerHTML, /92%|~\s*92|Très probable|Unsupported|professeurs adorent|El asatdha y7ebbou/);
  assert.match(node('app').innerHTML, /pas une validation statistique/);
  const fiche = evaluate(context, 'ficheHtml("maths","Algèbre")');
  assert.doesNotMatch(fiche, /%|~\s*92|Très probable|Unsupported/);
  assert.match(fiche, /conseil éditorial/);
  for (const lang of ['ar', 'fr', 'en']) {
    evaluate(context, `state.lang=${JSON.stringify(lang)}; state.voice=false; askTeacher("Radar")`);
    const reply = evaluate(context, 'state.chat[state.chat.length-1].text');
    assert.doesNotMatch(reply, /%|~\s*92|Très probable|Teachers love|professeurs adorent/);
    assert.match(reply, /High priority/);
  }
  assert.doesNotMatch(embeddedScript(buildStandaloneHtml(fixture())), /\+r\.score\+'%|\+r\.score\+"%|width:'\+r\.score/);
  assert.equal(evaluate(context, 'radarLabel({label:"high-priority"})'), 'Haute priorité / High priority');
  assert.equal(evaluate(context, 'radarLabel({label:"priority"})'), 'Priorité / Priority');
  assert.equal(evaluate(context, 'radarLabel({label:"review"})'), 'À réviser / Review');
});

test('session /20 and chapter breakdown count every question, including unanswered questions', () => {
  const { context, node } = boot();
  evaluate(context, 'session={questions:Array(5).fill(QUESTIONS[0]).concat(Array(5).fill(QUESTIONS[1])),answers:[],startedXp:0,timed:true}; session.answers[0]=0; session.answers[5]=1; session.answers[2]=1; renderResult()');
  const output = node('app').innerHTML;
  assert.match(output, /Note: 4\/20/);
  assert.match(output, /toutes les 10 questions, y compris 7 sans réponse/);
  assert.match(output, /Bilan par chapitre/);
  assert.match(output, /1\/5 correctes · 1 incorrectes · 3 sans réponse · 4\/20/);
  assert.match(output, /1\/5 correctes · 0 incorrectes · 4 sans réponse · 4\/20/);
  evaluate(context, 'session.answers=[]; session.timed=false; renderResult()');
  assert.match(node('app').innerHTML, /Note: 0\/20/);
  assert.match(node('app').innerHTML, /10 sans réponse/);
});

test('finishing a timed session saves the current selected answer once', () => {
  const { context } = boot();
  evaluate(context, 'session={questions:[QUESTIONS[0],QUESTIONS[1]],answers:[],idx:0,chosen:0,startedXp:0,timed:true}; finishSession(); finishSession()');
  assert.equal(evaluate(context, 'state.attempts.length'), 1);
  assert.equal(evaluate(context, 'session.answers[0]'), 0);
});

test('simulator clamps all marks and option to 0–20 and keeps FG = 4MG + 1.5TE + 1.5M + SP + F + Ang', () => {
  const { context, node } = boot();
  for (const coefficient of fixture().coefficients as { key: string }[]) node(`[data-mark="${coefficient.key}"]`).value = '10';
  node('mark-option').value = '999';
  evaluate(context, 'bindSimulator()');
  // Capture the same input callback used by the generated UI.
  const callback = new Script('(function(){ var callbacks=[]; app.querySelectorAll=function(){return [{addEventListener:function(_event,fn){callbacks.push(fn);}}]}; bindSimulator(); return callbacks[0]; })()').runInContext(context);
  callback();
  assert.match(node('simResult').innerHTML, /10\.63\/20/);
  assert.match(node('simResult').innerHTML, /102\.50/);
  assert.match(node('simResult').innerHTML, /4×MG \+ 1,5×Techno \+ 1,5×Maths \+ Physique \+ Français \+ Anglais/);
  node('mark-option').value = '-200'; callback();
  assert.match(node('simResult').innerHTML, /10\.00\/20/);
  assert.match(node('simResult').innerHTML, /100\.00/);
  assert.equal(evaluate(context, 'boundedMark(99)'), 20);
  assert.equal(evaluate(context, 'boundedMark(-2)'), 0);
  assert.equal(evaluate(context, 'boundedMark("nan")'), 0);
  assert.equal(evaluate(context, 'boundedMark(Infinity)'), 0);
  assert.match(evaluate(context, 'simulatorHtml()'), /note bornée 0–20/);
});

test('storage failures warn visibly and learning stays usable', () => {
  const { context, node } = boot(fixture(), { storageFails: true });
  assert.equal(node('storageWarning').hidden, false);
  assert.match(node('storageWarning').textContent, /stockage local/);
  evaluate(context, 'record(QUESTIONS[0],true); renderProgress()');
  assert.equal(evaluate(context, 'state.attempts.length'), 1);
  assert.match(node('storageWarning').textContent, /Sauvegarde locale impossible/);
  assert.match(node('app').innerHTML, /Sauvegarde privée \/ Private backup/);
  assert.match(node('app').innerHTML, /locaux uniquement/);
  assert.match(node('app').innerHTML, /pas chiffré/);
  assert.match(node('app').innerHTML, /ne le mets pas dans Git/);
});

test('private progress JSON round-trips locally, strips imported HTML and rejects malformed or incompatible records atomically', () => {
  const { context, node, saved } = boot();
  evaluate(context, 'state.name="Amina"; state.done["maths|Algèbre"]=true; record(QUESTIONS[0],true); state.chat=[{who:"prizer",text:"Bonjour",html:"<script>alert(1)</script>"}]');
  const json = evaluate(context, 'progressBackup()');
  const parsed = JSON.parse(json);
  assert.equal(parsed.format, 'prize2pride-progress');
  assert.equal(parsed.version, 1);
  assert.equal(parsed.progress.chat[0].html, '');
  assert.equal(parsed.progress.attempts.length, 1);
  evaluate(context, 'state=defaultProgress(); renderProgress()');
  context.backupText = json;
  assert.equal(evaluate(context, 'importProgress(backupText)'), true);
  assert.equal(evaluate(context, 'state.name'), 'Amina');
  assert.equal(evaluate(context, 'stats().xp'), 12);
  assert.equal(JSON.parse(saved()!).done['maths|Algèbre'], true);
  assert.match(node('backupMsg').textContent, /Aucun envoi externe/);
  const before = evaluate(context, 'JSON.stringify(state)');
  const invalid = [
    '{broken',
    JSON.stringify({ ...parsed, version: 2 }),
    JSON.stringify({ ...parsed, progress: { ...parsed.progress, goal: 999 } }),
    JSON.stringify({ ...parsed, progress: { ...parsed.progress, lang: 'xx' } }),
    JSON.stringify({ ...parsed, progress: { ...parsed.progress, attempts: [{ ...parsed.progress.attempts[0], q: 'unknown' }] } }),
    JSON.stringify({ ...parsed, progress: { ...parsed.progress, attempts: [{ ...parsed.progress.attempts[0], correct: 'yes' }] } }),
    JSON.stringify({ ...parsed, progress: { ...parsed.progress, attempts: [{ ...parsed.progress.attempts[0], chapter: 'Wrong' }] } }),
    JSON.stringify({ ...parsed, progress: { ...parsed.progress, done: { '__proto__': true, 'unknown|chapter': true } } }),
    JSON.stringify({ ...parsed, progress: { ...parsed.progress, chat: [{ who: 'evil', text: 'Bad' }] } }),
  ];
  for (const text of invalid) {
    context.backupText = text;
    assert.equal(evaluate(context, 'importProgress(backupText)'), false);
    assert.equal(evaluate(context, 'JSON.stringify(state)'), before);
  }
});

test('cancelled import and corrupted stored progress never replace existing state or crash startup', () => {
  const cancelled = boot(fixture(), { confirm: false });
  cancelled.context.backupText = evaluate(cancelled.context, 'progressBackup()');
  evaluate(cancelled.context, 'state.name="Keep me"');
  assert.equal(evaluate(cancelled.context, 'importProgress(backupText)'), false);
  assert.equal(evaluate(cancelled.context, 'state.name'), 'Keep me');
  const corrupted = boot(fixture(), { saved: '{"attempts":"bad"}' });
  assert.equal(evaluate(corrupted.context, 'state.attempts.length'), 0);
  assert.equal(corrupted.node('storageWarning').hidden, false);
});

test('original four-hour technology QCM is distinct from the preserved mixed 20-minute Boss', () => {
  const { context, node } = boot();
  evaluate(context, 'renderTests()');
  assert.match(node('app').innerHTML, /Boss mixte/);
  assert.match(node('app').innerHTML, /Technologie — entraînement original 4 h/);
  assert.match(node('app').innerHTML, /ni un vrai sujet officiel/);
  assert.match(node('app').innerHTML, /dossier technique et des réponses rédigées/);
  const tech = evaluate(context, 'technologyQuestions()');
  assert.equal(tech.length, 2);
  assert.ok(tech.every((q: any) => q.subject.startsWith('technologie-')));
  assert.match(embeddedScript(buildStandaloneHtml(fixture())), /technologyQuestions\(\),true,4\*60\*60/);
  assert.match(embeddedScript(buildStandaloneHtml(fixture())), /bossQuestions\(\),true,20\*60/);
});
