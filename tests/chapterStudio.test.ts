import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import {
  chapterSlug,
  createChapterHTML,
  createChapterIndexHTML,
  validateChapterDraft,
  type ChapterDraft,
  type LocalizedText,
  type StudioField,
  type StudioLang,
} from '../client/src/chapterStudioPackage';

const LANGS: StudioLang[] = ['ar', 'fr', 'en'];
const FIELDS: StudioField[] = [
  'chapterQuestion', 'prerequisites', 'recipe', 'essential', 'full', 'deep',
  'lifeExample', 'definition', 'formulaUnits', 'workedExample', 'interactiveNote', 'originalExamProblem', 'recap',
];
function trilingual(value: string): LocalizedText {
  return { ar: `${value} بالعربية`, fr: `${value} en français`, en: `${value} in English` };
}
function localizedContent(): Record<StudioField, LocalizedText> {
  return Object.fromEntries(FIELDS.map(field => [field, trilingual(field)])) as Record<StudioField, LocalizedText>;
}
function fixture(): ChapterDraft {
  return {
    subject: 'Sciences',
    chapter: 'Énergie & système',
    sourceTitle: 'Livre utilisateur — chapitre fourni',
    sourceReference: 'Livre de sciences, chapitre 2, pages 4–5',
    pageCount: 2,
    sourcePages: [
      { page: 1, read: true, unreadableNote: '', activities: [{ id: 'q-1', title: 'Question A', kind: 'question', status: 'covered', note: '' }] },
      { page: 2, read: true, unreadableNote: '', activities: [{ id: 'd-1', title: 'Schéma du système', kind: 'diagram', status: 'covered', note: 'Présenté dans l’explication complète.' }] },
    ],
    content: localizedContent(),
    exercises: [{
      id: 'exercise-a', title: trilingual('Exercice'), sourceActivityIds: ['q-1'],
      given: trilingual('Données'), simple: trilingual('En clair'), hint: trilingual('Indice'),
      steps: [trilingual('Étape 1'), trilingual('Étape 2')], units: trilingual('Unités'),
      examAnswer: trilingual('Réponse rédigée'), trap: trilingual('Piège'),
      verification: 'independent-check', verificationNote: 'Vérification indépendante soumise; cela ne garantit pas la justesse.',
    }],
    quizzes: [{
      id: 'quiz-a', prompt: trilingual('Choisir'), options: [0, 1, 2, 3].map(i => trilingual(`Choix ${i + 1}`)),
      correctIndex: 2, reasons: [0, 1, 2, 3].map(i => trilingual(`Raison ${i + 1}`)),
    }],
    glossary: [{ id: 'term-a', term: trilingual('Terme'), meaning: trilingual('Sens') }],
  };
}
function scriptFrom(html: string): string {
  const scripts = Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi));
  assert.equal(scripts.length, 1, 'the chapter package has one embedded script');
  assert.doesNotMatch(scripts[0][1], /\bsrc\s*=/i);
  return scripts[0][2];
}

test('validates source title/reference, page coverage, readability and source activity disposition', () => {
  assert.deepEqual(validateChapterDraft(fixture()), []);
  const isbnLocator = fixture();
  isbnLocator.sourceReference = 'ISBN-13: 978-1-23456-789-0, chapter 2';
  assert.deepEqual(validateChapterDraft(isbnLocator), []);
  const draft = fixture();
  draft.sourceTitle = ' ';
  draft.sourceReference = 'http://not-https.example/source';
  draft.pageCount = 3;
  draft.sourcePages[0].read = false;
  draft.sourcePages[1].unreadableNote = 'Equation in the diagram is illegible';
  draft.sourcePages[0].activities[0].status = 'pending';
  draft.sourcePages[1].activities[0].note = '';
  draft.sourcePages[1].activities[0].status = 'excluded';
  const blockers = validateChapterDraft(draft).join('\n');
  assert.match(blockers, /Source title is required/);
  assert.match(blockers, /valid HTTPS URL/);
  assert.match(blockers, /Page 1 has not been marked read/);
  assert.match(blockers, /unresolved unreadable-content note/);
  assert.match(blockers, /still pending review/);
  assert.match(blockers, /excluded activity.*needs a reason/);
  assert.match(blockers, /Page 3 is missing from the source inventory/);
});

test('requires one unique source record per page and a covered source activity linked to exactly one exercise', () => {
  const draft = fixture();
  draft.pageCount = 3;
  draft.sourcePages[0].activities[0].status = 'covered';
  draft.exercises[0].sourceActivityIds = [];
  draft.sourcePages.push({ page: 1, read: true, unreadableNote: '', activities: [] });
  const blockers = validateChapterDraft(draft).join('\n');
  assert.match(blockers, /Page 1 has duplicate inventory records/);
  assert.match(blockers, /Page 3 is missing from the source inventory/);
  assert.match(blockers, /must link to exactly one existing exercise/);
  const missingInventory = fixture();
  (missingInventory.sourcePages[0] as unknown as { activities?: unknown }).activities = undefined;
  assert.match(validateChapterDraft(missingInventory).join('\n'), /missing its source activity inventory/);
});

test('blocks missing Arabic, French or English fields across chapter, exercise steps and glossary', () => {
  const draft = fixture();
  draft.content.deep.ar = ' ';
  draft.exercises[0].hint.en = '';
  draft.exercises[0].steps[0].fr = '';
  draft.glossary[0].meaning.ar = '';
  const blockers = validateChapterDraft(draft).join('\n');
  assert.match(blockers, /Go deeper: Arabic text is missing/);
  assert.match(blockers, /Exercise “exercise-a” hint: English text is missing/);
  assert.match(blockers, /Exercise “exercise-a” step 1: French text is missing/);
  assert.match(blockers, /Glossary item “term-a” meaning: Arabic text is missing/);
});

test('requires four localized quiz choices and four localized reasons, plus a valid answer index', () => {
  const draft = fixture();
  draft.quizzes[0].options.pop();
  draft.quizzes[0].reasons.splice(0, 2);
  draft.quizzes[0].correctIndex = 4;
  const blockers = validateChapterDraft(draft).join('\n');
  assert.match(blockers, /must have exactly four choices/);
  assert.match(blockers, /must explain all four choices/);
  assert.match(blockers, /correct choice index from 0 to 3/);
});

test('requires exercise verification, a submitted-method note, valid links and unique ids', () => {
  const draft = fixture();
  draft.exercises[0].verification = 'pending';
  draft.exercises[0].verificationNote = '';
  draft.exercises[0].sourceActivityIds = ['missing-activity'];
  draft.exercises.push({ ...draft.exercises[0], sourceActivityIds: [] });
  const blockers = validateChapterDraft(draft).join('\n');
  assert.match(blockers, /still has pending verification/);
  assert.match(blockers, /needs a note describing the submitted review method/);
  assert.match(blockers, /links to unknown source activity/);
  assert.match(blockers, /Exercise ID “exercise-a” is duplicated/);
});

test('requires every mandatory chapter section, at least one exercise, quiz and glossary item', () => {
  const draft = fixture();
  for (const field of FIELDS) draft.content[field].fr = '';
  draft.exercises = [];
  draft.quizzes = [];
  draft.glossary = [];
  const blockers = validateChapterDraft(draft).join('\n');
  assert.equal((blockers.match(/French text is missing/g) ?? []).length, FIELDS.length);
  assert.match(blockers, /At least one worked exercise/);
  assert.match(blockers, /At least one immediate-feedback quiz/);
  assert.match(blockers, /At least one trilingual glossary item/);
});

test('chapter slugs are deterministic, lowercase and restricted to safe ASCII characters', () => {
  assert.equal(chapterSlug('  Énergie & Système / 2  '), 'energie-systeme-2');
  assert.equal(chapterSlug('AR: قواعد'), 'ar');
  assert.equal(chapterSlug('العربية'), 'chapter');
  assert.equal(chapterSlug(''), 'chapter');
  assert.match(chapterSlug('../../x <script>'), /^[a-z0-9-]+$/);
});

test('chapter index escapes labels, is self-contained, and refuses traversal or non-HTML filenames', () => {
  const html = createChapterIndexHTML([{ chapter: '<script>alert(1)</script>', filename: 'energie-2.html' }]);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /href="energie-2\.html"/);
  assert.match(html, /not official marking schemes/);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=|<link\b[^>]*\bhref\s*=|@import|url\(\s*["']?https?:/i);
  assert.throws(() => createChapterIndexHTML([{ chapter: 'X', filename: '../other.html' }]), /Unsafe chapter filename/);
  assert.throws(() => createChapterIndexHTML([{ chapter: 'X', filename: 'folder\\chapter.html' }]), /Unsafe chapter filename/);
  assert.throws(() => createChapterIndexHTML([{ chapter: 'X', filename: 'remote.html?url=https://x' }]), /Unsafe chapter filename/);
});

test('emits valid standalone HTML and syntactically valid embedded code without external resources', () => {
  const html = createChapterHTML(fixture());
  const script = scriptFrom(html);
  assert.doesNotThrow(() => new Script(script, { filename: 'chapter-studio-embedded.js' }));
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1/);
  assert.match(html, /User-entered source reference \(not verified\)/);
  assert.match(html, /Source comparison checklist/);
  assert.match(html, /original study guidance, not official marking schemes/i);
  assert.match(html, /Original Bac-style problem/);
  assert.match(html, /data-for="exercises"/);
  assert.match(html, /data-for="quizzes"/);
  assert.match(html, /data-for="glossary"/);
  assert.ok(html.indexOf('id="exercises"') < html.indexOf('id="section-recap"'));
  assert.ok(html.indexOf('id="quizzes"') < html.indexOf('id="section-recap"'));
  assert.match(html, /Page 1/);
  assert.match(html, /Question A/);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc\s*=|<link\b[^>]*\bhref\s*=|<img\b[^>]*\bsrc\s*=|@import|url\(\s*["']?https?:/i);
  assert.doesNotMatch(script, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\.sendBeacon/);
  assert.doesNotMatch(html, /innerHTML/);
  assert.throws(() => createChapterHTML({ ...fixture(), quizzes: [] }), /incomplete/);
});

test('neutralizes hostile HTML, script-closing strings, Unicode separators and unsafe URL schemes', () => {
  const draft = fixture();
  const payload = '</script><script>alert("xss")</script><img src=x onerror=alert(1)>\u2028\u2029';
  draft.sourceTitle = payload;
  draft.sourceReference = payload;
  draft.content.essential.en = payload;
  draft.exercises[0].examAnswer.ar = payload;
  draft.quizzes[0].options[0].fr = payload;
  const html = createChapterHTML(draft);
  const script = scriptFrom(html);
  assert.equal((html.match(/<script\b/gi) ?? []).length, 1);
  assert.doesNotMatch(html, /<img\s+src=x|<script>alert|<[^>]+\bonerror=/);
  assert.match(html, /&lt;\/script&gt;&lt;script&gt;alert/);
  assert.match(script, /\\u003c\/script\\u003e/);
  assert.match(script, /\\u2028/);
  assert.match(script, /\\u2029/);
  assert.doesNotMatch(script, /<\/script>/i);
  const invalidUrl = fixture();
  invalidUrl.sourceReference = 'javascript:alert(1)';
  assert.match(validateChapterDraft(invalidUrl).join('\n'), /valid HTTPS URL/);
});

test('sets Arabic RTL and formula/unit text LTR, with French, English, Arabic and Arabic-plus-French controls', () => {
  const html = createChapterHTML(fixture());
  assert.match(html, /lang="ar" dir="rtl"/);
  assert.match(html, /class="formula" dir="ltr"/);
  assert.match(html, /data-lang-choice="fr"/);
  assert.match(html, /data-lang-choice="en"/);
  assert.match(html, /data-lang-choice="ar"/);
  assert.match(html, /data-lang-choice="ar-fr"/);
  const script = scriptFrom(html);
  assert.match(script, /function activeLangs\(\)\{return selectedLang==='ar-fr'\?\['ar','fr'\]/);
  assert.match(script, /document\.documentElement\.dir=lang==='ar'\?'rtl':'ltr'/);
});

class MiniElement {
  id = '';
  lang = '';
  dir = '';
  hidden = false;
  type = '';
  className = '';
  textContent = '';
  dataset: Record<string, string> = {};
  children: MiniElement[] = [];
  attributes: Record<string, string> = {};
  handlers: Record<string, (...args: unknown[]) => void> = {};
  appendChild(child: MiniElement) { this.children.push(child); return child; }
  replaceChildren() { this.children = []; }
  setAttribute(name: string, value: string) { this.attributes[name] = value; }
  addEventListener(name: string, callback: (...args: unknown[]) => void) { this.handlers[name] = callback; }
  click() { this.handlers.click?.(); }
}

test('understood/review controls write only local section state and can clear that state', () => {
  const html = createChapterHTML(fixture());
  const ids = new Map<string, MiniElement>();
  const getElementById = (id: string) => {
    if (!ids.has(id)) { const node = new MiniElement(); node.id = id; ids.set(id, node); }
    return ids.get(id)!;
  };
  const progressButtons = [
    Object.assign(new MiniElement(), { dataset: { progress: 'understood', for: 'chapterQuestion' } }),
    Object.assign(new MiniElement(), { dataset: { progress: 'review', for: 'chapterQuestion' } }),
  ];
  const langButtons = ['fr', 'en', 'ar', 'ar-fr'].map(lang => Object.assign(new MiniElement(), { dataset: { langChoice: lang } }));
  const status = Object.assign(new MiniElement(), { id: 'status-chapterQuestion' });
  const localized = LANGS.map(lang => Object.assign(new MiniElement(), { lang }));
  const documentElement = new MiniElement();
  const document = {
    documentElement,
    createElement: () => new MiniElement(),
    getElementById,
    querySelectorAll(selector: string) {
      if (selector === '.localized') return localized;
      if (selector === '[data-lang-choice]') return langButtons;
      if (selector === '[data-progress]') return progressButtons;
      if (selector === '.progress-status') return [status];
      return [];
    },
  };
  const memory = new Map<string, string>();
  const localStorage = {
    getItem(key: string) { return memory.get(key) ?? null; },
    setItem(key: string, value: string) { memory.set(key, value); },
    removeItem(key: string) { memory.delete(key); },
  };
  new Script(scriptFrom(html)).runInNewContext({ document, localStorage });
  progressButtons[0].click();
  const key = 'pridebac-chapter-progress-energie-systeme';
  assert.deepEqual(JSON.parse(memory.get(key)!), { chapterQuestion: 'understood' });
  assert.equal(progressButtons[0].attributes['aria-pressed'], 'true');
  progressButtons[1].click();
  assert.deepEqual(JSON.parse(memory.get(key)!), { chapterQuestion: 'review' });
  assert.equal(progressButtons[1].attributes['aria-pressed'], 'true');
  getElementById('clearProgress').click();
  assert.equal(memory.has(key), false);
  assert.equal(progressButtons[0].attributes['aria-pressed'], 'false');
  assert.match(getElementById('storageMessage').textContent, /effacée/);
  assert.doesNotMatch(scriptFrom(html), /document\.cookie|localStorage\.setItem\([^,]*(?:email|name|user|identity)/i);
});
