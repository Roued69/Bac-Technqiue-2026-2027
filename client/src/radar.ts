import { VERIFIED_SOURCES } from "./verifiedSources";
// Prize2Pride Academy — Teacher Mind / Exam Radar.
//
// Modèle honnête de la façon dont les professeurs tunisiens du Bac
// Sciences Techniques construisent leurs sujets, construit à partir de
// sources publiques: programme officiel, sujets et corrigés des années
// passées, devoirs de synthèse/contrôle publiés (voir SOURCE_INDEX).
// Ce n'est PAS de la lecture de pensée et cela ne connaît pas les
// questions futures: ce sont des estimations probabilistes d'après les
// motifs récurrents (fréquence des chapitres, formats favoris, pièges,
// rotation), toujours étiquetées comme telles, jamais des garanties.
// Les exercices « prédiction prof » sont originaux, inspirés de ces
// motifs, avec corrigés calculés par le code (generators.ts).

import { SUBJECTS, PAST_PAPERS, OLD_PAPERS, type Question, type SubjectId } from "./data";
import { ALL_QUESTIONS_KB, KNOWLEDGE } from "./knowledge";

export type RadarLabel = "very-likely" | "likely" | "possible";
export const RADAR_LABEL_TEXT: Record<RadarLabel, string> = {
  "very-likely": "Priorité forte",
  likely: "Priorité moyenne",
  possible: "À travailler",
};

export interface ChapterRadar {
  subject: SubjectId;
  subjectLabel: string;
  chapter: string;
  /** Estimation 0-100 d'après les motifs des sujets publics passés. */
  score: number;
  label: RadarLabel;
  /** Ce que les professeurs aiment proposer dans ce chapitre. */
  teacherLove: string;
  /** Rotation: récemment tombé / souvent présent / en attente. */
  rotation: string;
}

export interface TeacherMind {
  subject: SubjectId;
  /** Comment les professeurs de la matière pensent leur sujet. */
  mindset: string;
  favouriteFormats: string[];
  markingHabits: string[];
  difficultyProgression: string;
}

// Scores par chapitre, dans l'ordre des chapitres de SUBJECTS (data.ts).
// Base: récurrence observée dans les sujets officiels publics et les
// devoirs de synthèse publiés (technologie: système industriel, méca
// 10 pts + élec 10 pts; maths: complexes + étude de fonction + suites
// + intégral; sciences physiques: chimie 7 pts + physique 13 pts;
// informatique: types/appels + trace/rôle + problème modulaire;
// langues: étude de texte + essai). Estimations, pas des certitudes.
const CHAPTER_SCORES: Record<SubjectId, [number, string, string][]> = {
  "technologie-meca": [
    [88, "Présent presque chaque année en ouverture du dossier", "Compléter le FAST / la chaîne d'énergie du système industriel étudié"],
    [82, "Régulier, souvent lié à un montage du dessin d'ensemble", "Chaîne de cotes et condition fonctionnelle Ja d'un assemblage"],
    [74, "Souvent en questions courtes sur le dessin d'ensemble", "Identifier liaisons, guidages et degrés de liberté sur le dessin"],
    [92, "Cœur du sujet chaque année (convoyeurs, malaxeurs, ponts roulants)", "Chaîne cinématique complète: rapports, vitesses, couple, puissance, rendement"],
    [90, "Très fréquent, y compris trains épicycloïdaux (Willis) en devoirs de synthèse", "Rapport global d'un réducteur, nombre de dents, entraxe, sens de rotation"],
    [72, "Alternance embrayage / frein / limiteur de couple selon les années", "Vérifier un embrayage ou un frein: couple transmissible, énergie dissipée"],
    [76, "Régulier en vérification de résistance d'une pièce", "Contrainte et allongement d'une tige, condition σ ≤ σ_adm"],
    [84, "Fréquent sur l'arbre de sortie du réducteur", "Vérification d'un arbre en torsion, diamètre minimal"],
    [86, "Très fréquent, parfois combiné flexion + torsion", "Diagramme des moments fléchissants puis contrainte maximale"],
    [74, "Régulier en fin de partie mécanique (usinage, CNC, G-code)", "Procédé d'obtention, gamme d'usinage, programme CNC simplifié"],
  ],
  "technologie-elec": [
    [66, "Surtout en appui du PIC et des compteurs", "Conversions binaire/décimal/hexadécimal liées à une carte de commande"],
    [76, "Régulier: logique câblée, comparateurs, UAL", "Équation logique, table de vérité, circuit de commande d'un actionneur"],
    [72, "Souvent associé au comptage de pièces ou d'accès", "Compteur modulo, chronogramme, division de fréquence"],
    [92, "Présent chaque année: GRAFCET synchronisé des tâches du système", "Compléter les GRAFCET des tâches et la coordination entre tâches"],
    [90, "Présent chaque année: PIC 16F876A, MikroC, LCD, PWM, CAN", "Compléter un programme MikroC, TRIS, TIMER0, conversion CAN d'un capteur"],
    [90, "Très fréquent: conditionnement de capteur (PT100, pont de Wheatstone)", "ALI inverseur/soustracteur/sommateur, comparateur à seuils, gain et saturation"],
    [80, "Régulier avec le moteur asynchrone du système", "Puissance triphasée, couplage étoile/triangle, courants de ligne"],
    [90, "Moteur du système presque chaque année, démarrage étoile-triangle", "Glissement, vitesse, puissances, rendement, schéma de démarrage"],
    [86, "Fréquent avec hacheur et variation de vitesse", "E, couple, rendement d'un MCC et réglage par la tension"],
    [82, "Régulier: variateur de vitesse du moteur du système", "Rapport cyclique α, tension moyenne, boucle d'asservissement"],
  ],
  maths: [
    [80, "Intégrées à l'étude de fonction chaque année", "Limites aux bornes, asymptotes, continuité"],
    [94, "Le grand exercice d'analyse presque chaque année", "Étude complète: dérivée, variations, courbe, tangentes"],
    [66, "En rotation, souvent en fin d'étude de fonction", "Bijection sur un intervalle, réciproque et sa courbe"],
    [86, "Régulier, souvent couplé à l'étude de fonction (aire)", "Intégrale par parties, aire entre courbe et droite"],
    [88, "Fonction ln très fréquente dans l'étude de fonction", "Domaine, dérivée de ln(u), équations, limites usuelles"],
    [80, "Alternance ln / exponentielle selon les sessions", "Équations e^x, dérivée de e^u, croissances comparées"],
    [92, "Exercice d'ouverture presque chaque année", "Équation du second degré dans ℂ, module/argument, géométrie du plan complexe"],
    [76, "En rotation avec les probabilités", "Plan, droite, sphère, distances et positions relatives"],
    [64, "Moins fréquent en sujet principal, présent en devoirs", "Système par Gauss, problème concret à inconnues"],
    [74, "En rotation avec la géométrie dans l'espace", "Arbre pondéré, probabilités conditionnelles, statistiques"],
    [88, "Suites récurrentes très fréquentes (2024, 2025)", "Suite auxiliaire géométrique/arithmétique, monotonie, convergence"],
  ],
  physique: [
    [86, "Dipôles RC/RL en alternance chaque année", "Charge/décharge, τ lu sur la courbe, équation différentielle"],
    [86, "Dipôles RL/RC en alternance chaque année", "Établissement du courant, τ = L/R, énergie magnétique"],
    [80, "Régulier dans le bloc oscillations (13 pts physique)", "Période propre T0 = 2π√(LC), amortissement, énergie"],
    [84, "Fréquent avec la résonance", "Résonance d'intensité, impédance, déphasage"],
    [86, "Filtres RC/RLC réguliers (gain, coupure)", "Gain en dB, fréquence de coupure à −3 dB, type de filtre"],
    [74, "Alternance avec les oscillations électriques", "T = 2π√(m/k), étude énergétique"],
    [80, "Régulier, parfois en texte scientifique", "λ = v/N, retard, phase entre deux points, courbes y(x)/y(t)"],
  ],
  chimie: [
    [80, "Bloc chimie de 7 points chaque année", "Tableau d'avancement, équilibre, déplacement"],
    [76, "Souvent couplée à l'équilibre ou à l'estérification", "K, quotient Q, sens d'évolution"],
    [86, "Acide-base au cœur du bloc chimie", "Ka/pKa, prédominance, réaction entre couples"],
    [80, "Régulier en calculs courts", "pH d'acide/base fort, dilution"],
    [90, "Dosage très fréquent (colorimétrique ou pH-métrique)", "Équivalence CA·VA = CB·VB, choix d'indicateur, courbe pH(V)"],
    [84, "Piles régulières (Daniell, Pb/Sn, Co/Ni…)", "Anode/cathode, f.é.m., demi-équations"],
    [70, "En alternance avec les piles", "Q = I·t, n(e−) = Q/F, masse déposée"],
  ],
  informatique: [
    [88, "Exercice 1 presque chaque année: types et traces", "Déclaration des objets, trace, rôle d'une séquence"],
    [72, "Intégrées au problème de synthèse", "Validation de saisie, classification, tests composés"],
    [86, "Partout: compteurs, accumulateurs, saisie contrôlée", "Répéter…Jusqu'à pour la saisie, Pour pour les traitements"],
    [92, "Problème de synthèse presque chaque année", "Remplissage, occurrences, recherche, tri, tableaux parallèles"],
    [84, "Fréquent: codes, identifiants, dates en chaînes", "Longueur, sous-chaînes, validation d'un code, inversion"],
    [90, "Exercices 1-2: appels valides/invalides, rôle de fonction", "Paramètres par valeur/variable, appels, modules réutilisés"],
    [78, "Régulier dans le problème (cartes, élèves, clients)", "Enregistrements, lecture/écriture de fichier, statistiques"],
  ],
  francais: [
    [92, "Étude de texte de 10 points chaque année", "Compréhension, thèse/arguments, reformulation justifiée"],
    [74, "Partie langue de l'étude de texte", "Synonymes en contexte, champs lexicaux, sens figuré"],
    [80, "Partie langue: conjugaison et transformations", "Temps/modes, accords, voix passive, discours rapporté"],
    [76, "Utile en compréhension et en essai", "Relations logiques entre phrases et paragraphes"],
    [95, "Essai de 10 points chaque année", "Problématique, thèse/antithèse, exemples, conclusion ouverte"],
    [58, "Moins fréquent au bac principal, présent en devoirs", "Résumé fidèle et reformulé, compte rendu objectif"],
  ],
  anglais: [
    [92, "Reading comprehension chaque année", "Idée principale, vrai/faux justifié, vocabulaire en contexte"],
    [80, "Language section régulière", "Synonymes/opposés, familles de mots, collocations"],
    [86, "Language section: temps et formes verbales", "Present perfect, conditionnels, comparatifs, prépositions"],
    [84, "Transformation régulière en language section", "Passive voice et reported speech"],
    [95, "Writing chaque année (paragraphe/essai/lettre)", "Opinion argumentée, avantages/inconvénients, linkers"],
  ],
  arabe: [
    [92, "دراسة نصّ كلّ سنة", "الفكرة العامة والجزئية، شرح المفردات، الاستنتاج"],
    [86, "أسئلة لغة منتظمة في دراسة النصّ", "إعراب، مشتقّات، تحويل جمل"],
    [80, "صور بيانية ومحسّنات في النصّ", "تشبيه، استعارة، كناية، طباق وجناس مع الشرح"],
    [95, "مقال أدبي كلّ سنة", "إشكالية، أطروحة ونقيض وتركيب، حجج وشواهد"],
    [58, "أقلّ حضوراً في الدورة الرئيسية، حاضر في الفروض", "تلخيص بأسلوب خاصّ دون رأي شخصي"],
  ],
  philosophie: [
    [76, "Rotation des notions du programme", "Descartes, Freud, connaissance de soi"],
    [82, "Notion centrale pour la section technique", "Travail, technique, aliénation, libération"],
    [84, "Sujet très fréquent, toutes sections scientifiques", "Sartre, déterminisme, responsabilité"],
    [80, "Régulier: science et vérité", "Popper, Bachelard, opinion vs connaissance"],
    [74, "Rotation avec les autres notions", "Rousseau, Montesquieu, justice et loi"],
    [95, "La méthode compte dans chaque dissertation", "Problématiser, dialectique, exemples, synthèse"],
  ],
};

export const TEACHER_MIND: TeacherMind[] = [
  {
    subject: "technologie-meca",
    mindset: "Le professeur part d'un système industriel réel (fabrication de carreaux, pont roulant, convoyeur, parking à vélos) et demande de comprendre, vérifier et améliorer: fonction, transmission, résistance, fabrication.",
    favouriteFormats: ["Dossier technique + dossier réponses (méca 10 pts)", "FAST / chaîne d'énergie à compléter", "Calculs en chaîne: rapport → vitesse → couple → puissance", "Vérification de résistance avec conclusion rédigée", "Dessin/assemblage et usinage en fin de partie"],
    markingHabits: ["Points pour la formule écrite avant l'application numérique", "Unités et conversions surveillées (tr/min → rad/s, mm)", "Conclusion obligatoire: « la condition est vérifiée / non vérifiée »", "Justification du choix technologique notée, pas seulement le nom"],
    difficultyProgression: "Questions de lecture du dossier d'abord (points faciles), calculs guidés ensuite, vérification/dimensionnement en fin de partie.",
  },
  {
    subject: "technologie-elec",
    mindset: "Le même système, côté commande: capteurs, GRAFCET des tâches, carte PIC, conditionnement des signaux et moteurs. Le professeur aime les chaînes complètes capteur → traitement → actionneur.",
    favouriteFormats: ["GRAFCET synchronisé des tâches à compléter", "Programme MikroC PIC à compléter (TRIS, TIMER, CAN, LCD, PWM)", "ALI de conditionnement de capteur et comparateurs à seuils", "Moteur asynchrone ou MCC du système avec variateur"],
    markingHabits: ["Réceptivités exactes dans le GRAFCET (capteurs nommés du dossier)", "Régime de l'ALI justifié avant le calcul du gain", "Schéma de démarrage étoile-triangle complété proprement"],
    difficultyProgression: "Lecture des choix technologiques, puis GRAFCET, puis électronique analogique, puis programme et moteur.",
  },
  {
    subject: "maths",
    mindset: "Quatre exercices qui couvrent le programme: complexes en ouverture, grande étude de fonction, suites, puis intégral ou géométrie/probabilités en rotation.",
    favouriteFormats: ["Équation dans ℂ puis interprétation géométrique", "Étude de fonction complète avec courbe et aire", "Suite récurrente ramenée à une suite géométrique auxiliaire", "Intégrale par parties ou aire entre courbes"],
    markingHabits: ["Domaine de définition et limites justifiés", "Tableau de variation cohérent avec la courbe", "Récurrences prouvées par récurrence quand demandé"],
    difficultyProgression: "Exercice 1 accessible, étude de fonction progressive (limites → dérivée → courbe → intégrale), dernières questions de synthèse.",
  },
  {
    subject: "physique",
    mindset: "Physique 13 points: dipôles et oscillations d'abord, filtres ou ondes ensuite, parfois un texte scientifique à exploiter. Les courbes expérimentales sont au centre.",
    favouriteFormats: ["Courbe uC(t)/i(t) à exploiter graphiquement (τ, asymptote)", "Équation différentielle puis solution", "Gain de filtre et fréquence de coupure sur graphique", "Texte scientifique avec questions de compréhension et calculs"],
    markingHabits: ["Lecture graphique avec traits de construction", "Unités SI dans chaque formule (µF → F)", "Interprétation physique des résultats (régime permanent, résonance)"],
    difficultyProgression: "Questions de cours et lecture de courbe, calculs guidés, puis détermination expérimentale d'un paramètre.",
  },
  {
    subject: "chimie",
    mindset: "Chimie 7 points en deux exercices: acide-base/dosage et équilibre ou piles. Le professeur aime les tableaux d'avancement et les courbes de dosage.",
    favouriteFormats: ["Dosage avec courbe pH(V) et équivalence", "Comparaison de pKa et prédominance", "Pile: demi-équations, f.é.m., sens du courant", "Équilibre: K, Q et sens d'évolution"],
    markingHabits: ["Équation de réaction équilibrée avant tout calcul", "Tableau d'avancement complet", "Conclusion sur l'espèce prédominante ou le sens d'évolution"],
    difficultyProgression: "Calculs directs de pH/concentration, puis raisonnement d'équilibre ou de dosage complet.",
  },
  {
    subject: "informatique",
    mindset: "Deux exercices courts (types, appels, trace, rôle d'une fonction) puis un grand problème modulaire: analyse, algorithmes des modules, programme principal.",
    favouriteFormats: ["Appels de sous-programmes valide/invalide", "Trace et rôle d'une fonction inconnue", "Problème: saisie contrôlée, tableaux/chaînes/fichiers, modules réutilisés"],
    markingHabits: ["Tableaux de déclaration des objets (TDNT/TDO) complets", "Analyse avant algorithme: entrées, sorties, traitement", "Modules nommés et réutilisés comme demandé dans l'énoncé"],
    difficultyProgression: "Exercices courts de lecture de code, puis problème de synthèse découpé en modules guidés.",
  },
  {
    subject: "francais",
    mindset: "Étude de texte (compréhension + langue, 10 pts) puis essai argumenté (10 pts) sur un thème de société, culture ou technologie.",
    favouriteFormats: ["Questions de compréhension reformulées et justifiées", "Langue: vocabulaire, conjugaison, transformations", "Essai dialectique avec problématique"],
    markingHabits: ["Réponses rédigées, pas de citations longues copiées", "Plan visible: introduction, paragraphes argumentés, conclusion", "Exemples précis plutôt qu'idées générales"],
    difficultyProgression: "Compréhension guidée, langue ciblée, puis production autonome notée sur idées, organisation et langue.",
  },
  {
    subject: "anglais",
    mindset: "Reading comprehension, language (grammar/vocabulary) et writing. Les thèmes reviennent: éducation, technologie, environnement, jeunesse, santé.",
    favouriteFormats: ["True/false justifié par le texte", "Formes verbales et transformations (passive, reported)", "Paragraph/essay d'opinion avec linkers"],
    markingHabits: ["Justification citée du texte pour le vrai/faux", "Forme exacte du verbe après have/has, if, modaux", "Organisation du writing: topic sentences et conclusion"],
    difficultyProgression: "Compréhension, puis langue guidée, puis production libre.",
  },
  {
    subject: "arabe",
    mindset: "دراسة نصّ (فهم ولغة وبلاغة) ثمّ مقال أدبي منظّم حول قضية أدبية أو فكرية أو اجتماعية.",
    favouriteFormats: ["أسئلة فهم مبرّرة بشواهد من النصّ", "إعراب وصرف وبلاغة في سياق النصّ", "مقال: مقدّمة وإشكالية، عرض جدلي، خاتمة"],
    markingHabits: ["شاهد قصير مع كلّ إجابة فهم", "تحليل الشاهد في المقال لا سرده فقط", "سلامة اللغة وتنظيم الفقرات"],
    difficultyProgression: "فهم موجّه، ثمّ لغة وبلاغة، ثمّ إنتاج مقالي مستقلّ.",
  },
  {
    subject: "philosophie",
    mindset: "Dissertation ou explication de texte sur les notions du programme scientifique: conscience, travail/technique, liberté, vérité/science, État/justice.",
    favouriteFormats: ["Sujet-question à problématiser", "Dialectique thèse / antithèse / synthèse", "Références précises: Descartes, Freud, Sartre, Marx, Popper, Rousseau"],
    markingHabits: ["Problématique explicite dès l'introduction", "Chaque idée: argument + exemple + transition", "Conclusion qui répond de façon nuancée"],
    difficultyProgression: "Analyse du sujet, confrontation des thèses, synthèse personnelle argumentée.",
  },
];

function labelFor(score: number): RadarLabel {
  return score >= 84 ? "very-likely" : score >= 68 ? "likely" : "possible";
}

export const CHAPTER_RADAR: ChapterRadar[] = SUBJECTS.flatMap((subject) => {
  const rows = CHAPTER_SCORES[subject.id];
  return subject.chapters.map((chapter, i) => {
    const row = rows[i] ?? [60, "Présent dans le programme officiel", "Questions du chapitre dans le style des sujets passés"];
    return {
      subject: subject.id,
      subjectLabel: subject.label,
      chapter,
      score: row[0],
      label: labelFor(row[0]),
      rotation: "Rotation historique non mesurée · conseil éditorial",
      teacherLove: row[2],
    };
  });
});

export const RADAR_DISCLAIMER =
  "Indices éditoriaux de priorité, pas des probabilités calculées. Un sujet Technologie 2025 a été vérifié; aucune fréquence ni rotation historique n’est calibrée. Les exercices prédits sont originaux: aucun accès aux futurs examens. Travaille tout le programme à ton rythme.";

/** Exercices originaux « prédiction prof » (étiquetés dans l'énoncé). */
export const PREDICTED_QUESTIONS: Question[] = ALL_QUESTIONS_KB.filter(
  (q) => q.id.startsWith("pred-") || q.q.includes("Prédiction prof"),
);

export function radarForChapter(subject: string, chapter: string): ChapterRadar | undefined {
  return CHAPTER_RADAR.find((r) => r.subject === subject && r.chapter === chapter);
}

/** Priorités du jour: chapitres très probables croisés avec les faiblesses. */
export function radarPriorities(
  weakChapters: { subject: string; chapter: string }[] = [],
  limit = 5,
): (ChapterRadar & { weak: boolean })[] {
  const weakKeys = new Set(weakChapters.map((w) => `${w.subject}|${w.chapter}`));
  return CHAPTER_RADAR
    .map((r) => ({ ...r, weak: weakKeys.has(`${r.subject}|${r.chapter}`) }))
    .sort((a, b) => (b.score + (b.weak ? 25 : 0)) - (a.score + (a.weak ? 25 : 0)))
    .slice(0, limit);
}

/** Mission prédiction du jour: questions originales style professeur,
 *  d'abord dans les chapitres faibles et très probables. */
export function predictedMission(
  weakChapters: { subject: string; chapter: string }[] = [],
  count = 10,
): Question[] {
  const priorities = radarPriorities(weakChapters, 8);
  const picked: Question[] = [];
  const seen = new Set<string>();
  for (const p of priorities) {
    const pool = PREDICTED_QUESTIONS.filter(
      (q) => q.subject === p.subject && q.chapter === p.chapter && !seen.has(q.id));
    for (const q of pool.slice(0, 2)) {
      if (picked.length >= count) break;
      picked.push(q); seen.add(q.id);
    }
    if (picked.length >= count) break;
  }
  if (picked.length < count) {
    for (const q of PREDICTED_QUESTIONS) {
      if (picked.length >= count) break;
      if (!seen.has(q.id)) { picked.push(q); seen.add(q.id); }
    }
  }
  return picked.slice(0, count);
}

/** Radar formaté pour le prompt de Prizer & Prizie. */
export function formatRadarForTeachers(
  weakChapters: { subject: string; chapter: string }[] = [],
): string[] {
  const lines = radarPriorities(weakChapters, 5).map((r) =>
    `[Radar ${RADAR_LABEL_TEXT[r.label]} indice éditorial ${r.score}/100] ${r.subjectLabel} / ${r.chapter}: ` +
    `les professeurs aiment: ${r.teacherLove}. Rotation: ${r.rotation}.` +
    (r.weak ? " C'est aussi un chapitre faible de l'élève: priorité double." : ""));
  const traps = radarPriorities(weakChapters, 3)
    .flatMap((r) => (KNOWLEDGE[`${r.subject}|${r.chapter}`]?.traps ?? [])
      .map((t) => `[Piège aimé des professeurs — ${r.chapter}] ${t}`));
  return [...lines, ...traps].slice(0, 8);
}

// ── Index de sources publiques (liens seulement, aucun contenu copié) ──
// Il grandit chaque année: programme officiel, sujets/corrigés publiés,
// devoirs de synthèse et de contrôle publiés. Inspiration pour les
// motifs du radar et les exercices originaux, jamais copie verbatim.
export interface SourceEntry {
  label: string;
  url: string;
  kind: string;
  inspires: string;
}
const LEGACY_SOURCE_INDEX: SourceEntry[] = [
  {
    label: "Programme officiel Technologie 3ème & 4ème ST (ministère, PDF)",
    url: "https://www.ibe.unesco.org/curricula/tunisia/ti_us_tc_2006_fre.pdf",
    kind: "Programme officiel",
    inspires: "Taxonomie des chapitres génie mécanique et électrique",
  },
  {
    label: "Préparation Bac Sciences techniques — programme toutes matières",
    url: "https://www.na9ranal3ab.tn/niveau/concours-bac-techniques",
    kind: "Programme / préparation",
    inspires: "Chapitres maths, physique, chimie, français, anglais, philosophie, technologie",
  },
  {
    label: "ReviserBac — Bac Technique: sujets officiels depuis 2009, toutes matières",
    url: "https://www.reviserbac.tn/section/technique",
    kind: "Sujets officiels + corrigés (liens)",
    inspires: "Fréquence des chapitres et formats d'épreuves année par année",
  },
  {
    label: "Technologie 2025 principale — système de fabrication de carreaux en céramique",
    url: "https://www.reviserbac.tn/sujets/technique/technologie/2025-principale",
    kind: "Sujet officiel récent",
    inspires: "Dossier système industriel, méca 10 + élec 10, GRAFCET, PIC, ALI capteur",
  },
  {
    label: "Bac 2025 Technique principale — sujet et corrigé détaillé",
    url: "https://fahmio.tn/annales/techniques/genie-electrique/2025/principale",
    kind: "Sujet + corrigé",
    inspires: "Chaîne d'énergie, engrenages, cotation, moteur, MikroC",
  },
  {
    label: "Corrigé Bac 2018 Technologie contrôle — films plastiques, GRAFCET synchronisé",
    url: "https://examens.tn/fr/correction-bac-technique-2018-rattrapage-583/",
    kind: "Corrigé d'ancien sujet",
    inspires: "FAST, limiteur de couple, flexion d'arbre, GRAFCET tâches",
  },
  {
    label: "Corrigé Bac 2012 Technologie contrôle — tapis convoyeur",
    url: "https://examens.tn/fr/correction-bac-technique-2012-rattrapage-182/",
    kind: "Corrigé d'ancien sujet",
    inspires: "Courroie crantée, rapports de réduction, contrainte de flexion",
  },
  {
    label: "Maths Technique 2025 principale — complexes, étude de fonction, suites, intégral",
    url: "https://examens.tn/fr/bac-technique-2025-reforme-epreuve-maths-522/",
    kind: "Sujet + corrigé",
    inspires: "Structure en 4 exercices et poids des chapitres d'analyse",
  },
  {
    label: "Physique Technique 2025 principale — chimie 7 pts + physique 13 pts",
    url: "https://waelacademy.com/fr/ressources/bac-technique/sciences-physiques/examen-bac-2025-session-principale-c15c46",
    kind: "Sujet officiel récent",
    inspires: "Répartition chimie/physique et formats d'exercices",
  },
  {
    label: "Corrigés Bac 2023–2026 maths, physique, informatique (Technique incluse)",
    url: "https://mo3dli.tn/corriges-bac.html",
    kind: "Corrigés pas à pas (non officiels)",
    inspires: "Barèmes, enchaînement des questions, pièges fréquents",
  },
  {
    label: "Informatique 2019 Technique — types, rôle de séquence, problème cartes",
    url: "https://examens.tn/fr/bac-2019-examen-informatique-sciences-techniques-230/",
    kind: "Sujet + corrigé",
    inspires: "Structure ex1/ex2/problème modulaire tableaux et chaînes",
  },
  {
    label: "Corrigé Informatique Bac 2022 — appels, occurrences, modules",
    url: "https://fr.scribd.com/document/748577141/info-c",
    kind: "Corrigé et barème",
    inspires: "Appels valide/invalide, fonction compteur, tableau d'occurrences",
  },
  {
    label: "Inlumya — Bac 2022 Tunisie: sujets et corrigés toutes matières (Technique incluse)",
    url: "https://www.inlumya.com/bac/annee/2022",
    kind: "Archive de sujets par année",
    inspires: "Rotation des thèmes en langues, arabe, philosophie, technologie",
  },
  {
    label: "Inlumya — Bac 2021 Tunisie: sujets et corrigés",
    url: "https://www.inlumya.com/bac/annee/2021",
    kind: "Archive de sujets par année",
    inspires: "Formats français/anglais/arabe/philosophie année par année",
  },
  {
    label: "Inlumya — Bac 2020 Tunisie: sujets et corrigés",
    url: "https://www.inlumya.com/bac/annee/2020",
    kind: "Archive de sujets par année",
    inspires: "Rotation des chapitres et thèmes d'essais",
  },
  {
    label: "Inlumya — Bac 2019 Tunisie: sujets et corrigés",
    url: "https://www.inlumya.com/bac/annee/2019",
    kind: "Archive de sujets par année",
    inspires: "Formats d'épreuves et barèmes des sessions passées",
  },
  {
    label: "Archive sujets + corrections 2015–2021 (français Technique inclus)",
    url: "https://archive.org/stream/bac_technique_physique_2021_2015/bac_technique_francais_2021_2015_djvu.txt",
    kind: "Archive historique",
    inspires: "Étude de texte 10 pts + essai 10 pts, thèmes récurrents",
  },
  ...PAST_PAPERS.map((p) => ({
    label: p.label, url: p.url, kind: "Sujet officiel récent (lien)",
    inspires: "Motifs récents des épreuves et coefficients",
  })),
  ...OLD_PAPERS.map((p) => ({
    label: p.label, url: p.url, kind: "Ancien sujet 2010–2021 (lien)",
    inspires: "Styles d'exercices des anciennes sessions, rotation des chapitres",
  })),
];

export const SOURCE_INDEX: SourceEntry[] = [...VERIFIED_SOURCES, ...LEGACY_SOURCE_INDEX.map(s => ({...s, kind: "Lien historique non revérifié · " + s.kind}))];
