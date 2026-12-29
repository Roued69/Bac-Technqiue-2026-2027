# Prize2Pride baseline audit — 29 December 2026

The supplied repository is recoverable but does not run outside Muse as checked out. Its data modules execute independently. The original install fails because @hatch/space-sdk points to an unavailable local archive. This audit records original revision 2866e5a15a807d3cc11c33eac8ff1b7435fbbf96 before fixes.

## What is present

The React application, courses, knowledge fiches, generator bank, timed tests, missions, local standalone builder, score simulator and teacher widget exist in source. Their browser flows cannot be verified in the original checkout until the build dependencies and missing assets are repaired.

## Exact original counts

There are 2950 stored/generated exercise records, 74 chapter entries and 74 authored written courses. The interface calls 814 course-plus-exercise references ‘lessons’; these are not that many independently written courses.

| Subject | Exercise records | Chapters | Written courses |
| --- | ---: | ---: | ---: |
| Technologie — Génie mécanique | 403 | 10 | 10 |
| Technologie — Génie électrique | 405 | 10 | 10 |
| Mathématiques | 490 | 11 | 11 |
| Sciences physiques — Physique | 248 | 7 | 7 |
| Sciences physiques — Chimie | 229 | 7 | 7 |
| Informatique | 261 | 7 | 7 |
| Français | 238 | 6 | 6 |
| Anglais | 217 | 5 | 5 |
| العربية | 240 | 5 | 5 |
| Philosophie | 219 | 6 | 6 |

## Broken or unsupported claims

Missing tracked assets: client/src/assets/prizer.webp, prizie.webp, prizer-face.webp and prizie-face.webp. server/src/actions.ts imports missing projectSnapshot.ts. The SDK macros, hosted database and inference require the original Muse runtime. The standalone export is unnecessarily owner-gated through Muse. Student progress depends on a shared server database and is not isolated by student. No install lockfile or portable dev command is present.

Validation found 611 meaningful duplicate questions after removing numbered variant suffixes; 0 records have non-distinct/invalid choices. Duplicate IDs: 0. Generator formulas are not covered by persistent tests.

Radar scores are hand-written values, not measured historical frequencies. Percent signs imply probabilities that the repository does not support with tagged papers. Old-paper links and source titles must be checked rather than treated as verified official evidence. The requested 1,000+ exercises per subject, three fully authored course depths, live native voice and durable private founder sync are not already implemented.

## Chapter coverage

| Subject | Chapter | Exercise records | Written course |
| --- | --- | ---: | --- |
| Technologie — Génie mécanique | Analyse fonctionnelle (FAST) | 17 | Yes |
| Technologie — Génie mécanique | Cotation fonctionnelle | 21 | Yes |
| Technologie — Génie mécanique | Liaisons & assemblages | 21 | Yes |
| Technologie — Génie mécanique | Transmission de puissance | 99 | Yes |
| Technologie — Génie mécanique | Engrenages & trains | 78 | Yes |
| Technologie — Génie mécanique | Embrayages & freins | 25 | Yes |
| Technologie — Génie mécanique | Traction & compression | 74 | Yes |
| Technologie — Génie mécanique | Torsion | 23 | Yes |
| Technologie — Génie mécanique | Flexion | 27 | Yes |
| Technologie — Génie mécanique | Obtention des pièces | 18 | Yes |
| Technologie — Génie électrique | Arithmétique binaire | 72 | Yes |
| Technologie — Génie électrique | Logique combinatoire & UAL | 37 | Yes |
| Technologie — Génie électrique | Compteurs | 39 | Yes |
| Technologie — Génie électrique | GRAFCET & API | 23 | Yes |
| Technologie — Génie électrique | Microcontrôleur PIC | 32 | Yes |
| Technologie — Génie électrique | Amplificateur linéaire intégré | 60 | Yes |
| Technologie — Génie électrique | Triphasé | 43 | Yes |
| Technologie — Génie électrique | Moteur asynchrone | 44 | Yes |
| Technologie — Génie électrique | Moteur à courant continu | 29 | Yes |
| Technologie — Génie électrique | Hacheur & asservissement | 26 | Yes |
| Mathématiques | Limites & continuité | 34 | Yes |
| Mathématiques | Dérivabilité & étude de fonctions | 87 | Yes |
| Mathématiques | Fonctions réciproques | 16 | Yes |
| Mathématiques | Primitives & calcul intégral | 38 | Yes |
| Mathématiques | Fonction logarithme ln | 38 | Yes |
| Mathématiques | Fonction exponentielle | 34 | Yes |
| Mathématiques | Nombres complexes | 85 | Yes |
| Mathématiques | Géométrie dans l'espace | 47 | Yes |
| Mathématiques | Systèmes linéaires | 37 | Yes |
| Mathématiques | Probabilités & statistiques | 39 | Yes |
| Mathématiques | Suites numériques | 35 | Yes |
| Sciences physiques — Physique | Condensateur & dipôle RC | 67 | Yes |
| Sciences physiques — Physique | Bobine & dipôle RL | 42 | Yes |
| Sciences physiques — Physique | Oscillations libres RLC | 23 | Yes |
| Sciences physiques — Physique | Oscillations forcées | 20 | Yes |
| Sciences physiques — Physique | Filtres électriques | 42 | Yes |
| Sciences physiques — Physique | Pendule élastique | 27 | Yes |
| Sciences physiques — Physique | Ondes mécaniques progressives | 27 | Yes |
| Sciences physiques — Chimie | Équilibre chimique | 21 | Yes |
| Sciences physiques — Chimie | Loi d'action de masse | 17 | Yes |
| Sciences physiques — Chimie | Acides & bases (Ka, pKa) | 29 | Yes |
| Sciences physiques — Chimie | pH des solutions | 62 | Yes |
| Sciences physiques — Chimie | Dosages acide-base | 43 | Yes |
| Sciences physiques — Chimie | Piles électrochimiques | 30 | Yes |
| Sciences physiques — Chimie | Électrolyse | 27 | Yes |
| Informatique | Algorithmique & traces | 70 | Yes |
| Informatique | Structures conditionnelles | 26 | Yes |
| Informatique | Boucles (Pour / Tant que) | 55 | Yes |
| Informatique | Tableaux | 33 | Yes |
| Informatique | Chaînes de caractères | 35 | Yes |
| Informatique | Fonctions & procédures | 24 | Yes |
| Informatique | Fichiers & enregistrements | 18 | Yes |
| Français | Compréhension de texte | 15 | Yes |
| Français | Vocabulaire & synonymes | 43 | Yes |
| Français | Grammaire & conjugaison | 75 | Yes |
| Français | Connecteurs logiques | 39 | Yes |
| Français | Production écrite (essai) | 43 | Yes |
| Français | Résumé & compte rendu | 23 | Yes |
| Anglais | Reading comprehension | 25 | Yes |
| Anglais | Vocabulary | 43 | Yes |
| Anglais | Grammar (tenses) | 79 | Yes |
| Anglais | Passive & reported speech | 39 | Yes |
| Anglais | Writing (paragraph/essay) | 31 | Yes |
| العربية | فهم النصّ | 46 | Yes |
| العربية | اللغة: النحو والصرف | 84 | Yes |
| العربية | البلاغة | 56 | Yes |
| العربية | المقال الأدبي | 39 | Yes |
| العربية | التلخيص | 15 | Yes |
| Philosophie | La conscience & l'inconscient | 28 | Yes |
| Philosophie | Le travail & la technique | 33 | Yes |
| Philosophie | La liberté | 33 | Yes |
| Philosophie | La vérité & la science | 34 | Yes |
| Philosophie | L'État & la justice | 28 | Yes |
| Philosophie | Méthode de la dissertation | 63 | Yes |

## Fix order

Replace SDK/build ties while retaining React features; make progress local-first and private; recover teacher binaries; connect standard server-only founder AI with embedded fallback; deduplicate the exposed bank with source history preserved; add validation and scoring tests; then augment original computed exercises and honest source evidence.

The next augmentation should prioritize under-covered chapters and teacher-reviewed language/philosophy responses, not padded variants.
