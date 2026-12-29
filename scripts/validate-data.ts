import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBJECTS } from '../client/src/data';
import { COURSES } from '../client/src/courses';
import { KNOWLEDGE } from '../client/src/knowledge';
import { AUGMENTED_QUESTIONS, AUGMENTATION_TEMPLATES, type EnhancedQuestion, type FormulaMetadata } from '../client/src/augmentation';
import {
  VALIDATED_QUESTIONS, RAW_QUESTIONS, QUALITY_COUNTS, DATA_COVERAGE,
  DUPLICATE_QUESTIONS, REJECTED_QUESTIONS, normalizeQuestion, questionIssues,
} from '../client/src/validatedBank';
import { getCourseDepth, COURSE_DEPTHS } from '../client/src/courseDepths';

/** Independent audit implementation: no generator functions or answer values are used here. */
export function independentlyRecompute(metadata: FormulaMetadata): number {
  const p = metadata.given;
  const n = (key: string): number => {
    const value = p[key];
    if (value === undefined || !Number.isFinite(value)) throw new Error(`Missing audit input ${key}`);
    return value;
  };
  const direct = metadata.solveFor === 'result';
  switch (metadata.formula) {
    case 'clearance': return direct ? n('bore') - n('shaft') : n('bore') - n('result');
    case 'screw-travel': return direct ? n('turns') * n('pitch') : n('result') / n('pitch');
    case 'torsion-solid': {
      const radius = n('diameter') / 2;
      const polar = Math.PI * n('diameter') ** 4 / 32;
      return direct ? n('torque') * 1000 * radius / polar : n('result') * polar / radius / 1000;
    }
    case 'beam-central': return direct ? (n('force') / 2) * (n('span') / 2) : n('result') / (n('span') / 2) * 2;
    case 'turning-speed': return direct ? (Math.PI * n('diameter') / 1000) * n('rpm') : n('result') / (Math.PI * n('diameter') / 1000);
    case 'brake-energy': return direct ? 0.5 * n('mass') * n('speed') ** 2 / 1000 : Math.sqrt(2 * n('result') * 1000 / n('mass'));
    case 'counter-divider': {
      let divisor = 1;
      for (let i = 0; i < n('bits'); i++) divisor *= 2;
      return direct ? n('clock') / divisor : n('result') * divisor;
    }
    case 'pic-timer': {
      const cycleSeconds = 4 / (n('fosc') * 1e6);
      return direct ? n('ticks') * n('prescaler') * cycleSeconds * 1e6 : (n('result') / 1e6) / (n('prescaler') * cycleSeconds);
    }
    case 'ali-noninverting': return direct ? n('input') + n('input') * n('ratio') : (n('result') - n('input')) / n('input');
    case 'dc-motor': return direct ? n('emf') + n('current') * n('resistance') : (n('result') - n('emf')) / n('resistance');
    case 'chopper-duty': return direct ? n('duty') * n('supply') : n('result') / n('supply');
    case 'three-phase-power': return direct ? 3 * (n('voltage') / Math.sqrt(3)) * n('current') * n('powerFactor') : n('result') / (3 * (n('voltage') / Math.sqrt(3)) * n('powerFactor'));
    case 'affine-inverse': return direct ? n('slope') * n('x') + n('intercept') : (n('result') - n('intercept')) / n('slope');
    case 'integral-linear': return direct ? (n('slope') / 2) * n('bound') ** 2 : Math.sqrt(n('result') / (n('slope') / 2));
    case 'log-product': return direct ? Math.log(n('factor')) + Math.log(n('x')) : Math.exp(n('result') - Math.log(n('factor')));
    case 'exponential-growth': return direct ? Math.exp(Math.log(n('initial')) + n('rate') * n('time')) : (Math.log(n('result')) - Math.log(n('initial'))) / n('rate');
    case 'conditional-probability': return direct ? n('intersection') / n('conditioning') : n('conditioning') * n('result');
    case 'arithmetic-sequence': {
      if (!direct) return (n('result') - n('initial')) / n('difference');
      let term = n('initial');
      for (let i = 0; i < n('index'); i++) term += n('difference');
      return term;
    }
    case 'rc-constant': return direct ? (n('resistance') * 1000) * (n('capacitance') / 1e6) * 1000 : (n('result') / 1000) / (n('resistance') * 1000) * 1e6;
    case 'rl-constant': return direct ? (n('inductance') / 1000) / n('resistance') * 1000 : (n('result') / 1000) * n('resistance') * 1000;
    case 'lc-period': return direct ? 2 * Math.PI * Math.sqrt((n('inductance') / 1000) * (n('capacitance') / 1e6)) * 1000 : (n('result') / 1000 / (2 * Math.PI)) ** 2 / (n('inductance') / 1000) * 1e6;
    case 'resonance-frequency': return direct ? 1 / (2 * Math.PI * Math.sqrt((n('inductance') / 1000) * (n('capacitance') / 1e6))) : (1 / (2 * Math.PI * n('result'))) ** 2 / (n('capacitance') / 1e6) * 1000;
    case 'filter-decibels': return direct ? 20 * (Math.log10(n('output')) - Math.log10(n('input'))) : 10 ** (Math.log10(n('input')) + n('result') / 20);
    case 'spring-period': return direct ? 2 * Math.PI * Math.sqrt(n('mass')) / Math.sqrt(n('stiffness')) : n('mass') / (n('result') / (2 * Math.PI)) ** 2;
    case 'wave-wavelength': return direct ? n('speed') * (1 / n('frequency')) : n('speed') / n('result');
    case 'equilibrium-extent': return direct ? n('fraction') * n('initial') : n('result') / n('initial');
    case 'mass-action': return direct ? n('product') / n('reactant') : n('reactant') * n('result');
    case 'buffer-ph': return direct ? -Math.log10(10 ** (-n('pka')) / n('ratio')) : 10 ** n('result') / 10 ** n('pka');
    case 'strong-acid-ph': return direct ? Math.log10(n('dilution')) - Math.log10(n('concentration')) : Math.exp(-n('result') * Math.LN10) * n('dilution');
    case 'acid-titration': return direct ? (n('acidConcentration') * (n('acidVolume') / 1000)) / n('baseConcentration') * 1000 : (n('baseConcentration') * (n('result') / 1000)) / (n('acidVolume') / 1000);
    case 'cell-emf': return direct ? n('cathode') - n('anode') : n('cathode') - n('result');
    case 'electrolysis-charge': return direct ? n('current') * (n('time') * 60) : (n('result') / n('current')) / 60;
    case 'division-remainder': return direct ? n('quotient') * n('divisor') + n('remainder') : Math.floor(n('result') / n('divisor'));
    case 'loop-sum': {
      let total = 0;
      for (let i = 1; i <= n('iterations'); i++) total += i;
      return direct ? n('initial') + total : n('result') - total;
    }
    case 'array-sum': {
      let offsets = 0;
      for (let i = 0; i < n('length'); i++) offsets += i;
      if (!direct) return (n('result') - offsets) / n('length');
      let total = 0;
      for (let i = 0; i < n('length'); i++) total += n('first') + i;
      return total;
    }
    case 'string-length': {
      if (!direct) return (n('result') - (n('words') - 1)) / n('words');
      let length = 0;
      for (let i = 0; i < n('words'); i++) {
        length += n('wordLength');
        if (i > 0) length++;
      }
      return length;
    }
    case 'function-affine': return direct ? n('argument') * n('multiplier') + 3 : (n('result') - 3) / n('multiplier');
    case 'record-file-size': {
      if (!direct) return (n('result') - 16) / n('recordSize');
      let bytes = 16;
      for (let i = 0; i < n('records'); i++) bytes += n('recordSize');
      return bytes;
    }
    default: throw new Error(`Unaudited formula: ${metadata.formula}`);
  }
}

export function numericChoice(choice: string): number {
  const match = choice.replace(/,/g, '.').replace(/−/g, '-').match(/^\s*(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)/i);
  if (!match?.[1]) throw new Error(`Not a numerical choice: ${choice}`);
  return Number(match[1]);
}
export function auditFormula(question: EnhancedQuestion): string[] {
  const metadata = question.formulaMetadata;
  if (!metadata) return [];
  const issues: string[] = [];
  try {
    if (metadata.solveFor in metadata.given) issues.push('answer leaked into given parameters');
    const actual = independentlyRecompute(metadata);
    if (!Number.isFinite(actual)) issues.push('nonfinite recomputed result');
    if (Math.abs(actual - metadata.expected) > 1e-9 * Math.max(1, Math.abs(actual))) issues.push('formula metadata disagrees with independent recomputation');
    const answer = question.choices[question.answer];
    if (!answer) issues.push('missing answer');
    else {
      const displayed = numericChoice(answer);
      const tolerance = 0.500001 * 10 ** (-metadata.decimals);
      if (Math.abs(actual - displayed) > tolerance) issues.push('incorrect numerical answer key');
      if (metadata.unit && !answer.endsWith(` ${metadata.unit}`)) issues.push('incorrect answer unit');
      for (let i = 0; i < question.choices.length; i++) {
        if (i !== question.answer && Math.abs(numericChoice(question.choices[i] ?? '') - displayed) < 1e-12) issues.push('numerically equivalent distractor');
      }
    }
  } catch (error) { issues.push(error instanceof Error ? error.message : String(error)); }
  return issues;
}

export function validateData() {
  const errors: { id: string; issues: string[] }[] = [];
  const ids = new Set<string>(), prompts = new Set<string>();
  for (const question of RAW_QUESTIONS) {
    if (ids.has(question.id)) errors.push({ id: question.id, issues: ['duplicate raw id'] });
    ids.add(question.id);
  }
  for (const question of VALIDATED_QUESTIONS) {
    const issues = [...questionIssues(question), ...auditFormula(question)];
    const key = `${question.subject}|${normalizeQuestion(question.q)}`;
    if (prompts.has(key)) issues.push('meaningful retained duplicate');
    prompts.add(key);
    if (!question.teacherTrap?.trim() || !question.derja?.trim() || !question.correctionSteps?.length) issues.push('missing enhanced pedagogy');
    if (!question.estimatedTimeSec || question.estimatedTimeSec <= 0) issues.push('invalid estimated time');
    if (!question.sourceStyle || !['original', 'past-exam-style', 'predicted'].includes(question.sourceStyle)) issues.push('invalid source style');
    if (issues.length) errors.push({ id: question.id, issues });
  }
  // Filtering must never hide a defect or duplicate in our own new bank.
  for (const question of AUGMENTED_QUESTIONS) {
    const issues = [...questionIssues(question), ...auditFormula(question)];
    if (!VALIDATED_QUESTIONS.some(q => q.id === question.id)) issues.push('new question rejected or deduplicated');
    if (issues.length) errors.push({ id: question.id, issues });
  }
  const quantitative = SUBJECTS.slice(0, 6);
  for (const subject of quantitative) {
    const count = VALIDATED_QUESTIONS.filter(q => q.subject === subject.id).length;
    if (count < 1000) errors.push({ id: subject.id, issues: [`quantitative target not reached: ${count}/1000`] });
  }
  let composedPaths = 0;
  for (const subject of SUBJECTS) for (const chapter of subject.chapters) {
    for (const { depth } of COURSE_DEPTHS) {
      const studyPath = getCourseDepth(subject.id, chapter, depth);
      if (!studyPath || studyPath.workedExamples.length !== 3) errors.push({ id: `${subject.id}|${chapter}|${depth}`, issues: ['missing course/knowledge or three worked examples'] });
      else composedPaths++;
    }
  }
  const fields = ['teacherTrap', 'estimatedTimeSec', 'sourceStyle', 'correctionSteps', 'derja', 'formulaMetadata'] as const;
  const metadata = Object.fromEntries(fields.map(field => [field, VALIDATED_QUESTIONS.filter(q => Boolean(q[field])).length]));
  const sourceStyles = Object.fromEntries(['original', 'past-exam-style', 'predicted'].map(style => [style, VALIDATED_QUESTIONS.filter(q => q.sourceStyle === style).length]));
  return {
    generatedAt: new Date().toISOString(), valid: errors.length === 0, quality: QUALITY_COUNTS,
    authoredCourses: Object.keys(COURSES).length, knowledgeFiches: Object.keys(KNOWLEDGE).length,
    exerciseReferences: VALIDATED_QUESTIONS.length, structuredStudyPaths: composedPaths,
    metadata, sourceStyles,
    independentlyAuditedNewComputations: AUGMENTED_QUESTIONS.filter(q => Boolean(q.formulaMetadata)).length,
    curatedNewInterpretationQuestions: AUGMENTED_QUESTIONS.filter(q => !q.formulaMetadata).length,
    templates: AUGMENTATION_TEMPLATES,
    subjects: DATA_COVERAGE,
    duplicates: DUPLICATE_QUESTIONS, rejectedLegacyRecords: REJECTED_QUESTIONS,
    errors,
    limits: [
      'Quantitative totals include meaningful parameterized direct/inverse practice, not 1,000 separately authored templates.',
      'Language/philosophy expansion is 24 authored exercises; no inflated 1,000-question claim.',
      '74 authored chapter courses compose three structured study paths each; 222 paths are not 222 separately written courses.',
      'Independent formula auditing covers all 6,048 new computations, not the entire legacy answer bank.',
      '16 legacy records with artificial distractors are quarantined; source files and IDs remain unchanged.',
      'Original and predicted source labels are editorial practice categories, not verified papers or success probabilities.',
      'French, English, Arabic and philosophy additions are substantive original material but still require qualified teacher review.',
    ],
  };
}

export function coverageMarkdown(report: ReturnType<typeof validateData>): string {
  const lines = [
    '# Couverture et qualité des données', '',
    `Validation : **${report.valid ? 'réussie' : 'ÉCHEC'}**. ${report.quality.raw} enregistrements bruts → **${report.quality.retained} exercices retenus**, ${report.quality.duplicates} doublons retirés, ${report.quality.rejected} anciens enregistrements mis en quarantaine.`, '',
    `${report.independentlyAuditedNewComputations} calculs nouveaux ont une recomputation indépendante (problèmes directs et inverses) ; ${report.curatedNewInterpretationQuestions} nouveaux exercices de langue/philosophie sont rédigés individuellement. Aucun ajout numéroté artificiel.`, '',
    '## Matières', '', '| Matière | Bruts | Retenus | Doublons | Quarantaine | Cours rédigés |', '| --- | ---: | ---: | ---: | ---: | ---: |',
  ];
  for (const subject of report.subjects) {
    const quality = report.quality.subjects.find(s => s.id === subject.id)!;
    lines.push(`| ${subject.label} | ${quality.raw} | ${quality.retained} | ${quality.duplicates} | ${quality.rejected} | ${subject.authoredCourses} |`);
  }
  lines.push('', '## Cours et références', '',
    `**${report.authoredCourses} cours rédigés**, ${report.knowledgeFiches} fiches de connaissances et **${report.exerciseReferences} références d’exercices**. Les **${report.structuredStudyPaths} parcours structurés** composent chaque cours existant, sa fiche et trois exemples corrigés sélectionnés par difficulté. Il s’agit de trois chemins d’étude, pas de 222 cours indépendamment écrits.`, '',
    '## Métadonnées des exercices retenus', '', '| Champ | Nombre |', '| --- | ---: |');
  for (const [field, count] of Object.entries(report.metadata)) lines.push(`| ${field} | ${count} |`);
  lines.push('', `Styles éditoriaux : ${Object.entries(report.sourceStyles).map(([style, count]) => `${style} : ${count}`).join(' ; ')}. Aucun nouveau contenu n’est présenté comme un sujet officiel ou une prédiction garantie.`, '',
    '## Chapitres', '', '| Matière | Chapitre | Exercices / références | Ajouts | Calculs nouveaux auditables | Cours rédigé |', '| --- | --- | ---: | ---: | ---: | --- |');
  for (const subject of report.subjects) for (const chapter of subject.chapters) {
    lines.push(`| ${subject.id} | ${chapter.chapter} | ${chapter.exercises} | ${chapter.augmented} | ${chapter.formulaAuditable} | ${chapter.authoredCourse ? 'Oui' : 'Non'} |`);
  }
  lines.push('', '## Gabarits quantitatifs', '', '| Matière | Relation | Chapitre | Paires de paramètres | Types de calcul |', '| --- | --- | --- | ---: | --- |');
  for (const template of report.templates) lines.push(`| ${template.subject} | ${template.key} | ${template.chapter} | ${template.parameterPairs} | direct + inverse (${template.modes[1]}) |`);
  lines.push('', '## Déduplication et exclusions', '',
    'L’export conserve le premier identifiant valide pour un énoncé normalisé, sans changer les fichiers historiques. Les étiquettes « variante N », « variante prof N » et « تمرين N » ne créent pas de nouveaux exercices. Le décor « Prédiction prof — exercice original » n’est pas une différence pédagogique. Les chiffres, paramètres, formules et distinctions de fond sont conservés.', '',
    'Les 16 exclusions historiques ont des distracteurs « autre réponse N ». Elles ne sont pas exposées à l’élève. Leur liste complète et les correspondances des doublons vers leur premier identifiant se trouvent dans coverage.json. La validation échoue pour tout défaut de la banque retenue, tout ajout rejeté/dédupliqué ou toute erreur de calcul nouveau.', '',
    '## Limites honnêtes', '', ...report.limits.map(limit => `- ${limit}`), '',
    'Reproduction : `npx tsx scripts/validate-data.ts` puis `npx tsx --test tests/generators.test.ts`.', '');
  if (report.errors.length) lines.push('## Erreurs', '', ...report.errors.map(error => `- ${error.id}: ${error.issues.join('; ')}`), '');
  return lines.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const report = validateData();
  const directory = path.resolve('reports');
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'coverage.json'), JSON.stringify(report, null, 2) + '\n');
  fs.writeFileSync(path.join(directory, 'coverage.md'), coverageMarkdown(report));
  console.log(JSON.stringify({ valid: report.valid, quality: report.quality, independentlyAuditedNewComputations: report.independentlyAuditedNewComputations, authoredCourses: report.authoredCourses, structuredStudyPaths: report.structuredStudyPaths, errors: report.errors }, null, 2));
  if (!report.valid) process.exitCode = 1;
}
