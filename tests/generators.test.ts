import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS, QUESTIONS } from '../client/src/data';
import { COURSES } from '../client/src/courses';
import {
  AUGMENTED_QUESTIONS, AUGMENTATION_TEMPLATES, buildAugmentedQuestions, stableHash,
  type EnhancedQuestion, type FormulaMetadata,
} from '../client/src/augmentation';
import {
  VALIDATED_QUESTIONS, RAW_QUESTIONS, QUALITY_COUNTS, QUESTIONS_BY_SUBJECT,
  DUPLICATE_QUESTIONS, REJECTED_QUESTIONS, normalizeQuestion, normalizeChoice,
  stripVariantLabels, questionIssues,
} from '../client/src/validatedBank';
import { getCourseDepth, COURSE_DEPTHS } from '../client/src/courseDepths';
import { independentlyRecompute, numericChoice, auditFormula, validateData } from '../scripts/validate-data';

const computations = AUGMENTED_QUESTIONS.filter(q => Boolean(q.formulaMetadata));
const firstComputation = computations[0];
assert.ok(firstComputation?.formulaMetadata);

test('6,048 quantitative additions + 24 individually authored language/philosophy questions', () => {
  assert.equal(computations.length, 6048);
  assert.equal(AUGMENTED_QUESTIONS.length - computations.length, 24);
  for (const subject of SUBJECTS.slice(0, 6)) {
    assert.equal(AUGMENTED_QUESTIONS.filter(q => q.subject === subject.id).length, 1008);
    assert.ok(QUESTIONS_BY_SUBJECT[subject.id].length >= 1000, subject.id);
    const templates = AUGMENTATION_TEMPLATES.filter(t => t.subject === subject.id);
    assert.ok(templates.length >= 4 && templates.length <= 8);
  }
  for (const subject of SUBJECTS.slice(6)) {
    assert.equal(AUGMENTED_QUESTIONS.filter(q => q.subject === subject.id).length, 6);
    assert.ok(QUESTIONS_BY_SUBJECT[subject.id].length < 1000, 'No padded language target');
  }
});

test('every new question has unique content, four meaningful distinct choices and complete pedagogy', () => {
  const ids = new Set<string>(), prompts = new Set<string>();
  for (const q of AUGMENTED_QUESTIONS) {
    assert.deepEqual(questionIssues(q), [], q.id);
    assert.ok(!ids.has(q.id), q.id); ids.add(q.id);
    const key = `${q.subject}|${normalizeQuestion(q.q)}`;
    assert.ok(!prompts.has(key), key); prompts.add(key);
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices.map(normalizeChoice)).size, 4, q.id);
    assert.doesNotMatch(q.q, /variante\s+(?:prof\s*)?\d+|\(تمرين\s+\d+\)/i);
    assert.doesNotMatch(q.choices.join(' '), /autre réponse|other answer/i);
    assert.ok((q.example?.length ?? 0) > 20);
    assert.ok((q.teacherTrap?.length ?? 0) > 20);
    assert.ok((q.derja?.length ?? 0) > 20);
    assert.ok((q.correctionSteps?.length ?? 0) >= 3);
    assert.ok((q.estimatedTimeSec ?? 0) > 0);
    assert.equal(q.sourceStyle, 'original');
    assert.ok(VALIDATED_QUESTIONS.some(retained => retained.id === q.id), `Not retained: ${q.id}`);
  }
});

// Each case is independently recomputed from the given numbers using a separate audit implementation.
for (const template of AUGMENTATION_TEMPLATES) {
  test(`${template.subject}/${template.key}: direct and inverse numerical keys independently audited`, () => {
    const family = computations.filter(q => q.formulaMetadata?.formula === template.key);
    assert.equal(family.length, template.parameterPairs * 2);
    for (const mode of template.modes) {
      assert.equal(family.filter(q => q.formulaMetadata?.solveFor === mode).length, template.parameterPairs);
    }
    for (const q of family) {
      const metadata = q.formulaMetadata as FormulaMetadata;
      assert.equal(metadata.solveFor in metadata.given, false, 'No hidden answer copied into inputs');
      assert.deepEqual(auditFormula(q), [], q.id);
      const independent = independentlyRecompute(metadata);
      const displayed = numericChoice(q.choices[q.answer] ?? '');
      assert.ok(Math.abs(independent - displayed) <= 0.500001 * 10 ** (-metadata.decimals), q.id);
      // Recompute from exactly the precision printed in the question, not just full internal parameters.
      const roundedInputs = Object.fromEntries(Object.entries(metadata.given).map(([key, value]) => [key, Number(value.toPrecision(12))]));
      const fromDisplayedData = independentlyRecompute({ ...metadata, given: roundedInputs });
      assert.ok(Math.abs(fromDisplayedData - displayed) <= 0.501 * 10 ** (-metadata.decimals), `Statement rounding: ${q.id}`);
    }
  });
}

test('formula auditors detect a corrupted key, corrupted metadata, missing data and unsupported relation', () => {
  const q = firstComputation as EnhancedQuestion;
  const m = q.formulaMetadata as FormulaMetadata;
  const wrongKey = { ...q, answer: (q.answer + 1) % 4 };
  assert.ok(auditFormula(wrongKey).includes('incorrect numerical answer key'));
  const wrongMetadata = { ...q, formulaMetadata: { ...m, expected: m.expected + 1 } };
  assert.ok(auditFormula(wrongMetadata).includes('formula metadata disagrees with independent recomputation'));
  assert.throws(() => independentlyRecompute({ ...m, given: {} }), /Missing audit input/);
  assert.throws(() => independentlyRecompute({ ...m, formula: 'unverified-formula' }), /Unaudited formula/);
  assert.ok(auditFormula({ ...q, formulaMetadata: { ...m, given: { ...m.given, [m.solveFor]: m.expected } } }).includes('answer leaked into given parameters'));
});

test('numerical units and physical/template applicability conditions are respected', () => {
  for (const q of computations) {
    const m = q.formulaMetadata as FormulaMetadata;
    const p = m.given;
    assert.ok(Number.isFinite(m.expected));
    assert.ok(Object.values(p).every(Number.isFinite));
    if (m.formula === 'ali-noninverting') {
      const output = m.solveFor === 'result' ? m.expected : p.result;
      assert.ok(output !== undefined && Math.abs(output) < 15);
    }
    if (m.formula === 'pic-timer') {
      const ticks = m.solveFor === 'ticks' ? m.expected : p.ticks;
      assert.ok(ticks !== undefined && ticks > 0 && ticks <= 256 && Math.abs(ticks - Math.round(ticks)) < 1e-9);
    }
    if (m.formula === 'chopper-duty' || m.formula === 'equilibrium-extent') {
      const key = m.formula === 'chopper-duty' ? 'duty' : 'fraction';
      const fraction = m.solveFor === key ? m.expected : p[key];
      assert.ok(fraction !== undefined && fraction > 0 && fraction < 1);
    }
    if (m.formula === 'conditional-probability') {
      const probability = m.solveFor === 'result' ? m.expected : p.result;
      assert.ok(probability !== undefined && probability >= 0 && probability <= 1);
    }
    if (m.formula === 'division-remainder') {
      assert.ok(p.remainder !== undefined && p.divisor !== undefined && p.remainder >= 0 && p.remainder < p.divisor);
    }
    if (q.subject === 'informatique') assert.ok(Math.abs(m.expected - Math.round(m.expected)) < 1e-8, q.id);
    const expectedUnit = m.unit ? ` ${m.unit}` : '';
    assert.ok(q.choices.every(c => !expectedUnit || c.endsWith(expectedUnit)), q.id);
  }
});

test('generation is pure and IDs depend on content/parameters, never array positions', () => {
  const regenerated = buildAugmentedQuestions();
  assert.deepEqual(regenerated, AUGMENTED_QUESTIONS);
  assert.equal(stableHash('same input'), stableHash('same input'));
  assert.notEqual(stableHash('same input'), stableHash('different input'));
  assert.equal(new Set(RAW_QUESTIONS.map(q => q.id)).size, RAW_QUESTIONS.length);
});

test('variant labels are not counted as meaningful differences, real parameters are retained', () => {
  assert.equal(stripVariantLabels('Calculer 120/4. (variante 9)'), 'Calculer 120/4.');
  assert.equal(stripVariantLabels('Question (variante prof 12)'), 'Question');
  assert.equal(stripVariantLabels('Question — variante prof 12'), 'Question');
  assert.equal(stripVariantLabels('سؤال (تمرين 3)'), 'سؤال');
  assert.equal(normalizeQuestion('Question : 3 ? (variante 2)'), normalizeQuestion('Question : 3 ?'));
  assert.notEqual(normalizeQuestion('Question : 3 ?'), normalizeQuestion('Question : 4 ?'));
  assert.equal(normalizeQuestion('🎯 [Prédiction prof — exercice original] Question ?'), normalizeQuestion('Question ?'));
});

test('validated bank preserves first valid IDs, legacy content and honest quality accounting', () => {
  const seen = new Map<string, string>();
  for (const q of RAW_QUESTIONS) {
    const key = `${q.subject}|${normalizeQuestion(q.q)}`;
    if (!seen.has(key) && questionIssues(q).length === 0) seen.set(key, q.id);
  }
  for (const q of VALIDATED_QUESTIONS) {
    assert.equal(seen.get(`${q.subject}|${normalizeQuestion(q.q)}`), q.id);
    assert.deepEqual(questionIssues(q), []);
  }
  for (const q of QUESTIONS) {
    assert.ok(VALIDATED_QUESTIONS.some(x => x.id === q.id) || DUPLICATE_QUESTIONS.some(x => x.id === q.id));
  }
  assert.equal(QUALITY_COUNTS.raw, QUALITY_COUNTS.retained + QUALITY_COUNTS.duplicates + QUALITY_COUNTS.rejected);
  assert.equal(QUALITY_COUNTS.duplicates, DUPLICATE_QUESTIONS.length);
  assert.equal(QUALITY_COUNTS.rejected, REJECTED_QUESTIONS.length);
  assert.ok(REJECTED_QUESTIONS.every(q => !q.id.startsWith('aug-')));
  assert.equal(new Set(VALIDATED_QUESTIONS.map(q => `${q.subject}|${normalizeQuestion(q.q)}`)).size, VALIDATED_QUESTIONS.length);
});

test('structural gate rejects invalid answer index, repeated choices and artificial padding', () => {
  const q = firstComputation as EnhancedQuestion;
  assert.ok(questionIssues({ ...q, answer: 4 }).includes('invalid answer index'));
  assert.ok(questionIssues({ ...q, choices: ['1', '1', '2', '3'] }).includes('duplicate choices'));
  assert.ok(questionIssues({ ...q, choices: ['1', '2', '3', 'autre réponse 7'] }).includes('artificial distractor'));
  assert.ok(questionIssues({ ...q, chapter: 'Invented chapter' }).includes('unknown chapter'));
});

test('74 actual courses compose three honest paths each with three unique difficulty-selected examples', () => {
  assert.equal(Object.keys(COURSES).length, 74);
  let count = 0;
  for (const subject of SUBJECTS) for (const chapter of subject.chapters) {
    for (const { depth } of COURSE_DEPTHS) {
      const studyPath = getCourseDepth(subject.id, chapter, depth);
      assert.ok(studyPath, `${subject.id}|${chapter}|${depth}`);
      assert.equal(studyPath.provenance, 'structured-study-path');
      assert.equal(studyPath.authoredCourse, COURSES[`${subject.id}|${chapter}`]);
      assert.equal(studyPath.workedExamples.length, 3);
      assert.equal(new Set(studyPath.workedExamples.map(q => q.id)).size, 3);
      assert.ok(studyPath.workedExamples.every(q => q.subject === subject.id && q.chapter === chapter));
      const matching = QUESTIONS_BY_SUBJECT[subject.id].filter(q => q.chapter === chapter && q.difficulty === depth).length;
      assert.equal(studyPath.workedExamples.filter(q => q.difficulty === depth).length, Math.min(3, matching));
      count++;
    }
  }
  assert.equal(count, 222);
  assert.equal(getCourseDepth('maths', 'Unknown chapter', 1), undefined);
});

test('complete validation has no invalid retained records, no hidden new defects and six target subjects', () => {
  const report = validateData();
  assert.equal(report.valid, true, JSON.stringify(report.errors));
  assert.deepEqual(report.errors, []);
  assert.equal(report.independentlyAuditedNewComputations, 6048);
  assert.equal(report.structuredStudyPaths, 222);
  assert.equal(report.authoredCourses, 74);
  assert.equal(report.metadata.formulaMetadata, 6048);
});
