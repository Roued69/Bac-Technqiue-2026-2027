# Data Plan

## Current validation status — Manus portable version

The entries below are historical collaboration notes and describe earlier builds. Their old counts, probability claims, Muse calls and source-verification wording are not current acceptance evidence. The baseline audit records 2,950 raw questions and 74 written courses. The current shared bank exposes 8,216 unique records, with 6,048 independently recomputed new quantitative keys and 24 new individually authored language/philosophy questions. It removes 790 meaningful duplicate candidates and quarantines 16 invalid historical distractor records. See reports/coverage.md and reports/public-source-evidence.md.

The app now uses Vite/Express, browser-local progress and embedded tutoring with an optional founder-configured provider. It has no durable server student sync, no automatic paid outfit generation and no calibrated Radar probabilities. The 74 authored courses compose 222 study paths; examples and derived paths are not new authored courses. Official FG for 2026 is verified from orientation.tn; the 2027 guide and full chapter alignment remain open. Old past-paper links are retained but individually rechecked links are identified in the current source report.


## Context provenance
- `She is enrolled at the baccalaureate Of Technological Sciences baccalaureate Sciences Techniques in Tunisia.` (prior user statement; defines section, country, curriculum)
- `who doesn't understand unless she practices a lot` (prior user statement; core design = high-repetition practice engine with spaced repetition of mistakes, short series, instant correction)
- `you are going to web scrap all the subjects in the bac technique tonight. This year. And you are going to build this fully interactive SaaS.` (verbatim request; all subjects of the section included, interactive practice platform)
- The request's distress framing is NOT reproduced in the UI: no threats, no guaranteed-success claims, no shaming labels. Tone is calm and supportive, with a discreet wellbeing note (talk to a trusted adult/professional; Tunisia emergency 190, psychological listening line 80 105 050 per search results below).

## Tested sources
### Coefficients & subjects — Sciences Techniques (browser.search, fr)
**Used by**: subject list, weighted exam mode, moyenne/FG simulator
**Test command**: browser.search `Tunisie baccalauréat sciences techniques matières coefficients programme 2025 2026`
**Sample output**: Section Sciences techniques (total 16): Mathématiques 3, Sciences physiques 3, Technologie (écrit) 3, Technologie (pratique/TP) 1, Arabe 1, Philosophie 1, Français 1, Anglais 1, Informatique 0,5+0,5, Éducation physique 1. FG = 4×MG + 1.5×TE + 1.5×M + SP + F + Ang.
**Processing**: hard-coded as reference data in client; simulator computes weighted average /20 and FG from user-entered marks only (no invented marks).
**URLs (verbatim)**: https://examens.tn/fr/outils-scolaires/calcul-moyenne-score-bac-tunisie/ ; https://open-exam-prep.com/practice/tn-bac-techniques

### Programme Technologie (génie mécanique + génie électrique)
**Used by**: chapter taxonomy for Technologie, question bank topics, fiches
**Test command**: browser.search `programme officiel 4ème année secondaire sciences techniques Tunisie technologie mécanique électrique mathématiques physique`
**Sample output**: Génie mécanique: analyse fonctionnelle interne, communication technique (dessin d'ensemble, cotation fonctionnelle), assemblages, transmission de puissance (embrayages, freins, boîtes de vitesses, engrenages), solide déformable (traction, torsion, flexion), obtention des pièces. Génie électrique: microcontrôleur (interruptions, TIMER0, CAN), fonctions arithmétiques/logiques, compteurs, GRAFCET synchronisé, amplificateur linéaire intégré, réseau triphasé, moteur asynchrone, moteur CC et hacheur série. Manuel GE sommaire confirms: binaire, comparateurs, UAL, compteurs, API/GRAFCET, asservissement, monophasé/triphasé, transformateur, MAS, MCC, ALI.
**URLs (verbatim)**: https://www.na9ranal3ab.tn/niveau/concours-bac-techniques ; https://www.ibe.unesco.org/curricula/tunisia/ti_us_tc_2006_fre.pdf

### Programme Mathématiques & Sciences physiques 4ème ST
**Used by**: chapter taxonomy, question bank, fiches formules
**Test command**: browser.search `programme mathématiques 4ème sciences techniques Tunisie...` and `programme sciences physiques 4ème sciences techniques Tunisie RC RL RLC...`
**Sample output**: Maths ST (5h): limite et continuité, dérivabilité, fonction réciproque/étude de fonctions, primitives, logarithmes, exponentielles, calcul intégral, nombres complexes + équations, droites et plans de l'espace, produit scalaire/vectoriel/mixte, systèmes linéaires, statistiques à deux caractères, probabilités. Physique: condensateur/RC, bobine/RL, oscillations libres amorties et non amorties RLC, oscillations forcées sinusoïdales, filtres (passe-bas/haut/bande), ondes mécaniques progressives, pendule élastique. Chimie: équilibre chimique/loi d'action de masse/déplacement, acide-base (Ka, pH, dosages), piles (Daniell, potentiel standard), électrolyse.
**URLs (verbatim)**: https://www.reviserbac.tn/section/technique/sciences-physiques/exercices ; http://fr.scribd.com/document/781752522/Repartitions-24-25-Secondaire

### Sujets officiels récents (liens sortants uniquement, aucun contenu copié)
**Used by**: 'Sujets officiels' section linking out to real past papers
**Test command**: browser.search `sujets bac sciences techniques Tunisie 2024 2025 corrigés technologie`
**Sample output**: Bac Technologie 2025 principale: dossier technique 7p + réponses 8p, mécanique 10pts + électrique 10pts, système de fabrication de carreaux en céramique, PIC 16F876A. 2024 principale: bus électrique / rampe PMR / vérin électrique. Informatique 2025 ST: 9 questions, 3 exercices, 1h30, coef 0,5 écrit.
**URLs (verbatim)**: https://www.reviserbac.tn/sujets/technique/technologie/2025-principale ; https://www.reviserbac.tn/sujets/technique/technologie/2024-principale ; https://fahmio.tn/annales/techniques/genie-electrique/2025/principale ; https://fahmio.tn/annales/techniques/genie-electrique/2025/controle ; https://examens.tn/fr/bac-2025-epreuve-informatique-sciences-techniques-380/

### Ligne d'écoute Tunisie (note bien-être discrète)
**Used by**: supportive footer card only
**Test command**: browser.search `Tunisie numéro aide détresse psychologique suicide ligne écoute officielle`
**Sample output**: SAMU 190; ligne d'écoute psychologique gratuite du Ministère de la Santé 80 105 050; ATPS 8010 3666 (multiple listings).
**Processing**: show 190 (urgence) + 80 105 050 with wording 'si la pression devient trop lourde, parles-en'; no diagnosis, no alarmist framing.

### ctx.inference (AI exercise generator + tutor explanation)
**Used by**: generateExercise action (fresh variant QCM per subject/chapter/difficulty, structured), explainMistake action
**Test command**: `printf 'const r = await ctx.inference.complete("Dis bonjour...", { schema: z.object({ text: z.string() }) }); console.log(JSON.stringify(r));' > /tmp/probe2.ts && bun /opt/muse/assets/spaces/ts-runtime/dist/probe-ctx.js < /tmp/probe2.ts`
**Sample output**: `{"text":"Bonjour !"}` exit 0 in ~1.3s
**Processing**: strict zod schema (question, 4 choices, correctIndex, explanation, hint); prompt constrained to Tunisian 4ème ST programme, French (Arabic for Arabe subject), one unambiguous correct answer, numeric values checked step by step; generated items labeled 'Exercice généré — variante d'entraînement', never presented as official subjects. Curated bank remains the backbone so the app works even if generation fails (honest error + fallback to bank).

## Long-term data behavior
- **Refresh policy**: none; curriculum/coefficients are stable reference data baked in with source links. No schedule.
- **Growth**: attempts table grows with practice (one row per answered question); mistakes queue derived from latest attempt per question; daily goal + chapter checklist in settings/progress tables.
- **Ordering**: repetition queue = previously-wrong first, then unseen, then correct-but-old; exam mode weighted by coefficients (Techno/Maths/Physique dominant).
- **Time semantics**: attempt timestamps stored as instants, rendered viewer-local; streak computed on local calendar days client-side from attempt dates returned by server.

## Rejected approaches
- **Tried**: scraping/copying full official subjects & corrections into the app
  **Why rejected**: copyright + accuracy; instead link out verbatim to real sujet pages and build an original curated bank + generated variants aligned to the programme.
- **Tried**: guaranteeing success / pressure-based motivation copy from the request framing
  **Why rejected**: dishonest and harmful; replaced with mastery progress, repetition, and calm encouragement.

## Expansion (2026-12-29, user asked for hundreds of tests/keys/courses)
- Banque portée à 730 exercices : 72 rédigés + 620 variantes paramétriques
  (62 modèles × 10 valeurs, réponses/corrections calculées par le code dans
  `client/src/bank.ts`, donc vérifiées) + 38 questions rédigées langues/philo.
  Aucun sujet officiel copié ; modèles alignés sur le programme 4ème ST ci-dessus.
- Cours écrits pour les 73 chapitres (`client/src/courses.ts`) : exemple derja,
  règle officielle, piège du bac. L'explication IA reste en complément.
- Tests chronométrés 10/20/40 + test par matière + Boss, note /20 et corrigé
  complet (clé de réponses + explications) en fin de session.

## Astra 7.5 — Prizer & Prizie (2026-12-29)
- Two photorealistic full-body AI teacher personas (Prizer, 25, male; Prizie,
  female), Prize2Pride's own Astra 7.5 tutors — never presented as ChatGPT/OpenAI.
  Floating pop-out chat everywhere, X closes to a persistent little box.
  Voice conversation (browser speech synthesis with male/female voice selection +
  speech recognition, text fallback) in Arabic (Tunisian dialect), French, English.
  `astraChat` action: remembers conversation (astra_messages), receives weak
  chapters/mistakes/goal context, explains with everyday examples then official
  rule, returns formatted lesson card + daily plan + optional quiz (recorded as
  attempts), corrects spoken/typed quiz answers gently.
- Scope: all bac ST subjects/chapters, academy bank/courses/tests/coefficients,
  and old exams/courses 2000-2026. Old-paper outbound links verified via
  browser.search (verbatim): https://waelacademy.com/fr/ressources/bac-mathematiques/sciences-physiques/examen-bac-2010-session-principale-4d3d68 ;
  https://waelacademy.com/fr/ressources/bac-technique/sciences-physiques/examen-bac-2011-session-principale-564981 ;
  https://examens.tn/fr/examen-bac-technique-2012-rattrapage-sciences-techniques-160/ ;
  http://echoexam.edunet.tn/bacweb/bac/2013/principale/technique/physique_c.pdf ;
  https://waelacademy.com/fr/ressources/bac-technique/sciences-physiques/examen-bac-2013-session-de-controle-9ab97c ;
  https://waelacademy.com/fr/ressources/bac-technique/sciences-physiques/examen-bac-2014-session-de-controle-1e294c ;
  http://www.bacweb.tn/bac/2016/principale/technique/math_c.pdf ;
  https://archive.org/stream/bac_technique_physique_2021_2015/bac_technique_info_2021_2015_djvu.txt
  Where a specific old paper is not linked, tutors teach an original exercise in
  that era's style and say so (prompt-enforced honesty).
- Fashion wardrobe: outfit picker (Tunisian, graduation, scientist, sporty,
  royal, future 2030, superhero, Prize2Pride gold); some unlock with missions/
  levels. `dressTeacher` generates a photorealistic full-body photo once via
  ctx.tool.generate_media, stored as owned blob (teacher_outfits table).
- Avatar photos generated at build time into client/src/assets (prizer/prizie
  full-body + face crops), owned bytes.

## Founder code package (2026-12-29)
- User asked to pack the whole project code to develop further with ChatGPT,
  in the context of the student in Tunisia needing access with no Muse
  account (Muse unavailable there) and no sign-up.
- Added a clearly visible "Download project code package" card (Home +
  Progress): builds one ZIP in the browser (client/src/exportPackage.ts +
  DownloadPackage.tsx) with all source files (frontend, server actions with
  Prizer/Prizie prompts, schema, migrations), content JSON (exercises,
  courses, subjects, papers/coefficients), teacher photos + generated outfit
  photos when fetchable, PROMPTS-INDEX.md, and a README covering
  architecture, developing with ChatGPT, and replacing Muse-specific parts
  (ctx.inference, ctx.tool.generate_media, ctx.db/blobs, actions RPC) for
  standalone hosting with login-free student access.
- Sources come from server/src/projectSnapshot.ts, generated by
  scripts/make-snapshot.mjs (rerun after source edits) and served ONLY to
  the verified owner via the getProjectPackage action (ctx.viewer.isOwner);
  the snapshot is never bundled into the public client, so students and
  public-link visitors cannot download the source. Package excludes
  secrets/credentials/API keys, app.db/blobs, and all private student data.

## Standalone academy file + augmentation (2026-12-29)
- Problem: the public Muse link prompted the student in Tunisia (via
  Facebook/Messenger) to open an account and froze on a join-the-list
  page; she could not access the academy. User requires: absolutely no
  Muse account prompt/sign-up/sign-in/waitlist for her; opens straight
  into learning; only Prize2Pride branding in the file.
- Solution: founder-only "Download standalone academy (no account)"
  card (server-verified owner via checkFounder) builds ONE
  self-contained HTML file (client/src/standalone.ts): all subjects,
  exercises with keys + derja explanations, chapter courses + worked
  examples + mini-quizzes, timed 10/20/40 tests /20 with corrections,
  daily + weekly missions, XP/streaks/badges/reward chest, spaced
  repetition, Boss mock exam, moyenne/FG simulator, past-paper links,
  Prizer & Prizie full-body pop-out panel (X -> persistent little box).
  Works offline after download; progress in phone local storage.
  Founder sends it as a WhatsApp/Messenger document.
- Prizer & Prizie in the file are linked to ALL embedded baccalaureate
  data (exercises, courses, tests, coefficients, old-exam links),
  teach everyday-example-first with fun, light jokes and encouragement,
  daily plan + weak-chapter tracking, real-time microphone interaction
  (browser speech recognition + synthesis, ar/fr/en, text fallback,
  conversation mode). Wardrobe outfits are pre-made at export
  (dressTeacher core set, cached) and embedded; no photo generation
  inside the file. Honest two levels in card/README: (1) standalone
  file = no account + embedded data + mic + jokes; (2) true live AI
  brain linked to an account = small hosted backend with founder's own
  AI API key (student still no account), described in code-package
  README. Roadmap: send standalone first, then keep developing/
  augmenting the SaaS in later builds.
- Augmentation: client/src/generators.ts adds parametric exercise
  generators with computed answer keys. Bank now 2,595 exercises:
  technologie-meca 311, technologie-elec 354, maths 437, physique 230,
  chimie 206, informatique 219, francais 216, anglais 201, arabe 218,
  philosophie 203 (hundreds per subject; Technologie/Maths/Physique-
  Chimie/Informatique prioritized, then languages/philosophy writing
  practice). Lessons: 73 written courses + up to 10 worked examples
  per chapter + mini-quiz = 796 lessons, counted/labeled honestly in
  app and standalone file. Source-code package remains founder-only.

## Augmentation 2026-12-29 — whole-knowledge base, Teacher Mind / Exam Radar, scholar-teachers

User direction (2026-12-29, three messages): use the whole Baccalauréat
Technique knowledge base in all subjects; model how Tunisian Bac Technique
teachers think and what they might propose, inspired by publicly published
tests, so the SaaS keeps growing; upgrade Prizer & Prizie into greater
scholar-teachers (chatting, tutoring, interacting, explaining, fun tutoring,
coaching).

Implemented legitimately, with explicit rejections:
- NO literal mind-reading, NO claim to know future exam questions, NO
  verbatim scraping/copying of copyrighted tests or books. Predictions are
  probabilistic estimates from public past patterns, labelled
  Très probable / Probable / Possible with a visible disclaimer.
- Knowledge base (`client/src/knowledge.ts`): one original fiche per chapter
  — 74 fiches (Maths gained the missing "Suites numériques" chapter + course),
  847 knowledge items (definitions, formulas, methods, typical bac question
  types, teacher traps, multilingual keywords). Client-side retrieval ranks
  fiches per question (accent/Arabic-normalised, weak-chapter boost) and
  injects them into the Prizer/Prizie server prompt; the standalone teachers
  search the same fiches offline.
- Teacher Mind / Exam Radar (`client/src/radar.ts`): per-subject teacher
  mindset, favourite formats, marking habits, difficulty progression;
  per-chapter probability score + rotation note + "what teachers love";
  priorities = weak chapters × high probability; daily predicted mission
  and predicted mock exam.
- 355 original "🎯 [Prédiction prof — exercice original]" exercises added in
  `generators.ts` (computed keys, industrial-system contexts à la sujets:
  convoyeur, pont roulant, malaxeur, parking à vélos, presse, tapis de
  course, remplissage, ascenseur), total now 2,950 exercises.
- Scholar-teacher upgrade: server prompt + standalone behaviour — Socratic
  scaffolding, check-understanding, difficulty adaptation, explanation
  structure (everyday example → official rule → worked example → teacher
  trap → mini-quiz), fun games/challenges/jokes/rewards, streak protection,
  exam-day strategy, radar coaching. Warm, professional, trilingual.
- Standalone no-account file embeds knowledge fiches, radar, teacher mind
  and source index; new Ma3rifa + Radar views; predicted mission/mock.
  Founder ZIP gains content/knowledge-fiches.json + content/exam-radar.json;
  snapshot regenerated (33 files).

Public sources researched 2026-12-29 (patterns only; links in SOURCE_INDEX,
33 entries incl. existing past-paper links; URLs copied verbatim from
search results):
- https://www.ibe.unesco.org/curricula/tunisia/ti_us_tc_2006_fre.pdf
- https://www.na9ranal3ab.tn/niveau/concours-bac-techniques
- https://www.reviserbac.tn/section/technique
- https://www.reviserbac.tn/sujets/technique/technologie/2025-principale
- https://fahmio.tn/annales/techniques/genie-electrique/2025/principale
- https://examens.tn/fr/correction-bac-technique-2018-rattrapage-583/
- https://examens.tn/fr/correction-bac-technique-2012-rattrapage-182/
- https://examens.tn/fr/bac-technique-2025-reforme-epreuve-maths-522/
- https://waelacademy.com/fr/ressources/bac-technique/sciences-physiques/examen-bac-2025-session-principale-c15c46
- https://mo3dli.tn/corriges-bac.html
- https://examens.tn/fr/bac-2019-examen-informatique-sciences-techniques-230/
- https://fr.scribd.com/document/748577141/info-c
- https://www.inlumya.com/bac/annee/2022
- https://www.inlumya.com/bac/annee/2021
- https://www.inlumya.com/bac/annee/2020
- https://www.inlumya.com/bac/annee/2019
- https://archive.org/stream/bac_technique_physique_2021_2015/bac_technique_francais_2021_2015_djvu.txt

Observed patterns encoded in the radar: Technologie = dossier technique,
génie mécanique 10 + génie électrique 10, FAST/chaîne d'énergie, engrenages,
cotation fonctionnelle, GRAFCET synchronisé, moteur asynchrone, ALI, PIC
16F876A; Maths = 4 exercices (complexes, étude de fonction ln/exp, suites
récurrentes, intégrales, géométrie/probabilités en rotation); Sciences
physiques = chimie 7 (acide-base, dosage, piles, équilibre) + physique 13
(RC/RL, filtres, oscillations, ondes); Informatique = déclarations/appels,
trace de fonction, grand problème modulaire (tableaux, chaînes, fichiers);
Français/Anglais/Arabe = texte + langue + essai/writing/مقال; Philosophie =
dissertation ou explication de texte sur les notions du programme.
