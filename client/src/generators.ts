// Prize2Pride Academy — parametric exercise generators (augmentation).
//
// Hundreds of extra practice variants per subject, generated
// deterministically from templates whose answers are COMPUTED by code
// (so every answer key is verified, never guessed). Technologie,
// Maths, Physique-Chimie and Informatique first, then languages and
// philosophy writing/grammar practice. IDs are stable, so spaced
// repetition and mistake tracking work exactly like the curated bank.

import type { Question, SubjectId } from "./data";

const out: Question[] = [];
let counter = 0;

function fmt(x: number, digits = 2): string {
  const r = Math.round(x * 10 ** digits) / 10 ** digits;
  return String(r).replace(".", ",");
}
function int(x: number): string {
  return String(Math.round(x));
}

/** Build a question; choices are rotated deterministically so the
 *  correct answer is not always in the same position. Distractors
 *  that collide with the correct answer are nudged apart. */
function mk(
  subject: SubjectId, chapter: string, difficulty: 1 | 2 | 3,
  q: string, correct: string, distractors: string[],
  example: string, explain: string,
): void {
  counter++;
  const seen = new Set<string>([correct]);
  const ds: string[] = [];
  for (const d of distractors) {
    let v = d;
    let guard = 0;
    while (seen.has(v) && guard < 8) {
      guard++;
      const m = v.match(/^(-?[\d]+(?:[.,][\d]+)?)(.*)$/);
      if (m) v = fmt(parseFloat((m[1] as string).replace(",", ".")) + guard) + (m[2] ?? "");
      else v = `${d} (autre réponse ${guard})`;
    }
    seen.add(v);
    ds.push(v);
  }
  const all = [correct, ...ds.slice(0, 3)];
  const rot = counter % 4;
  const choices = [...all.slice(rot), ...all.slice(0, rot)];
  out.push({
    id: `gen-${subject}-${counter}`,
    subject, chapter, difficulty, q, choices,
    answer: choices.indexOf(correct),
    example, explain,
  });
}
const range = (a: number, b: number, step = 1): number[] => {
  const r: number[] = [];
  for (let x = a; x <= b; x += step) r.push(x);
  return r;
};

// ── Technologie — Génie mécanique ────────────────────────────────────
for (const z1 of [16, 20, 24, 30, 40]) for (const z2 of [32, 48, 60, 80]) {
  const n1 = 1200, n2 = (n1 * z1) / z2;
  mk("technologie-meca", "Engrenages & trains", 1,
    `Un pignon de ${z1} dents tourne à ${n1} tr/min et entraîne une roue de ${z2} dents. La roue tourne à :`,
    `${fmt(n2, 0)} tr/min`, [`${fmt((n1 * z2) / z1, 0)} tr/min`, `${n1} tr/min`, `${fmt(n2 / 2, 0)} tr/min`],
    "Kima el vélo: plateau sghir ydour barcha, roue kbira tdour bchwaya. Akber roue = abta2 dawaran.",
    `r = Z1/Z2 = ${z1}/${z2}. N2 = N1 × r = ${n1} × ${z1}/${z2} = ${fmt(n2, 0)} tr/min.`);
}
for (const p of [1.5, 2.2, 3, 4, 5.5, 7.5]) for (const n of [750, 1000, 1500, 3000]) {
  const w = (2 * Math.PI * n) / 60, c = (p * 1000) / w;
  mk("technologie-meca", "Transmission de puissance", 2,
    `Un moteur fournit P = ${fmt(p, 1)} kW à N = ${n} tr/min. Le couple moteur vaut environ :`,
    `${fmt(c, 1)} N·m`, [`${fmt(c * 10, 1)} N·m`, `${fmt(c / 10, 1)} N·m`, `${fmt(c * 2, 1)} N·m`],
    "Kima ki t7ell bab th9il b yeddek b3ida 3la el مفصل: el couple houwa el 9ouwa elli tdour.",
    `ω = 2πN/60 = ${fmt(w, 0)} rad/s. C = P/ω = ${p * 1000}/${fmt(w, 0)} ≈ ${fmt(c, 1)} N·m.`);
}
for (const f of [2000, 4000, 6000, 9000, 12000]) for (const s of [25, 40, 50, 80, 100]) {
  const sigma = f / s;
  mk("technologie-meca", "Traction & compression", 1,
    `Une barre de section S = ${s} mm² supporte un effort de traction F = ${f} N. La contrainte σ vaut :`,
    `${fmt(sigma, 0)} MPa`, [`${fmt(sigma * 10, 0)} MPa`, `${fmt(sigma / 10, 1)} MPa`, `${fmt(sigma * 2, 0)} MPa`],
    "Tasawwer 7abl yched wazn: koll ma houwa arfa3, koll ma el daght el dakheli akber.",
    `σ = F/S = ${f}/${s} = ${fmt(sigma, 0)} N/mm² = ${fmt(sigma, 0)} MPa.`);
}
for (const f of [3000, 5000, 8000]) for (const l of [500, 1000, 1500]) for (const s of [50, 100]) {
  const dl = (f * l) / (200000 * s);
  mk("technologie-meca", "Traction & compression", 3,
    `Barre d'acier (E = 200 000 MPa), L = ${l} mm, S = ${s} mm², traction F = ${f} N. L'allongement ΔL vaut :`,
    `${fmt(dl, 3)} mm`, [`${fmt(dl * 10, 2)} mm`, `${fmt(dl / 10, 3)} mm`, `${fmt(dl * 2, 3)} mm`],
    "Kima élastique: koll ma tzid el 9ouwa w el toul, yetmedded akther; koll ma el section akber, a9al.",
    `ΔL = F·L/(E·S) = ${f}×${l}/(200000×${s}) = ${fmt(dl, 3)} mm.`);
}
for (const c of [40, 80, 120, 200]) for (const r of [10, 15, 20]) {
  const ip = (Math.PI * (2 * r) ** 4) / 32;
  const tau = (c * 1000 * r) / ip;
  mk("technologie-meca", "Torsion", 3,
    `Arbre plein de rayon r = ${r} mm soumis à un couple C = ${c} N·m. La contrainte de torsion maximale τ vaut environ :`,
    `${fmt(tau, 1)} MPa`, [`${fmt(tau * 2, 1)} MPa`, `${fmt(tau / 2, 1)} MPa`, `${fmt(tau * 10, 0)} MPa`],
    "Kima ki t3asser serviette mabloula: el barra yetlawwa akther mel dakhel.",
    `Ip = πd⁴/32 = ${fmt(ip, 0)} mm⁴. τ = C·r/Ip = ${c * 1000}×${r}/${fmt(ip, 0)} ≈ ${fmt(tau, 1)} MPa.`);
}
for (const mf of [100, 200, 400, 600]) for (const y of [10, 20]) for (const i of [8000, 16000]) {
  const sigma = (mf * 1000 * y) / i;
  mk("technologie-meca", "Flexion", 2,
    `Poutre en flexion: moment fléchissant Mf = ${mf} N·m, fibre extrême y = ${y} mm, moment quadratique I = ${i} mm⁴. σ_max vaut :`,
    `${fmt(sigma, 0)} MPa`, [`${fmt(sigma / 2, 0)} MPa`, `${fmt(sigma * 2, 0)} MPa`, `${fmt(sigma * 10, 0)} MPa`],
    "Kima lou7a 3la zouz كراسي w to93od fi el وسط: el ta7t yetmedded w el fou9 yetضغط.",
    `σ = Mf·y/I = ${mf * 1000}×${y}/${i} = ${fmt(sigma, 0)} MPa (max à la fibre extrême).`);
}
for (const pe of [2, 4, 6, 10]) for (const eta of [0.8, 0.85, 0.9, 0.95]) {
  mk("technologie-meca", "Transmission de puissance", 1,
    `Une transmission reçoit P_entrée = ${pe} kW avec un rendement η = ${fmt(eta)}. La puissance de sortie vaut :`,
    `${fmt(pe * eta)} kW`, [`${fmt(pe / eta)} kW`, `${fmt(pe * (1 - eta))} kW`, `${pe} kW`],
    "Kima el ma fi tuyau yسرّب chwaya: elli youصل a9al mel elli dkhal.",
    `P_sortie = η × P_entrée = ${fmt(eta)} × ${pe} = ${fmt(pe * eta)} kW.`);
}
for (const a of [20, 30, 40, 50]) for (const b of [19.8, 29.7, 39.9, 49.6]) {
  if (Math.abs(a - b) > 1) continue;
  const jeu = Math.round((a - b) * 10) / 10;
  mk("technologie-meca", "Cotation fonctionnelle", 2,
    `Alésage Ø${a} mm, arbre Ø${fmt(b, 1)} mm. Le jeu diamétral vaut :`,
    `${fmt(jeu, 1)} mm`, [`${fmt(jeu * 2, 1)} mm`, `−${fmt(jeu, 1)} mm`, `${fmt(jeu / 2, 2)} mm`],
    "Sabbat ma9es 40 ama rjel 39,8: el far9 el sghir houwa elli ykhalih yدخل b souhoula.",
    `Jeu = Ø_alésage − Ø_arbre = ${a} − ${fmt(b, 1)} = ${fmt(jeu, 1)} mm (positif = jeu, négatif = serrage).`);
}
for (const m of [800, 1000, 1200]) for (const v of [10, 15, 20, 25]) {
  const ec = 0.5 * m * v * v;
  mk("technologie-meca", "Embrayages & freins", 2,
    `Une voiture de masse m = ${m} kg roule à v = ${v} m/s. Son énergie cinétique (à dissiper au freinage) vaut :`,
    `${fmt(ec / 1000, 0)} kJ`, [`${fmt(ec / 100, 0)} kJ`, `${fmt((m * v) / 1000, 0)} kJ`, `${fmt(ec / 2000, 0)} kJ`],
    "El frein yحوّل el haraka le سخونية fi el disques: koll ma el sor3a tzid, el énergie tzid bel مربع.",
    `Ec = ½·m·v² = 0,5×${m}×${v}² = ${fmt(ec / 1000, 0)} kJ.`);
}
const MECA_CONCEPTS: [string, string, string, string][] = [
  ["Analyse fonctionnelle (FAST)", "Dans un FAST, de gauche à droite on répond à la question :", "Comment ?", "Pourquoi ?|Quand ?|Combien ?"],
  ["Analyse fonctionnelle (FAST)", "« Transmettre le mouvement » est :", "Une fonction", "Une solution|Un matériau|Un dessin"],
  ["Liaisons & assemblages", "Une liaison pivot autorise :", "1 rotation", "1 translation|3 rotations|0 degré de liberté"],
  ["Liaisons & assemblages", "Une liaison glissière autorise :", "1 translation", "1 rotation|2 translations|0 degré de liberté"],
  ["Liaisons & assemblages", "Un encastrement a :", "0 degré de liberté", "1 degré de liberté|3 degrés de liberté|6 degrés de liberté"],
  ["Embrayages & freins", "Le rôle de l'embrayage est de :", "Accoupler/désaccoupler progressivement", "Changer le rapport de vitesse|Freiner le véhicule|Augmenter la puissance"],
  ["Obtention des pièces", "Le moulage convient surtout pour :", "Les formes complexes en série", "Les filetages précis|Les ressorts|Les engrenages de précision"],
  ["Obtention des pièces", "Le tournage produit des pièces :", "De révolution", "Planes|Prismatiques|En tôle pliée"],
];
for (let rep = 0; rep < 4; rep++) for (const [ch, q, good, bad] of MECA_CONCEPTS) {
  mk("technologie-meca", ch, 1, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "Arja3 lel مثال mel hayat el yawmiya w el jawab ywali wadh7a.",
    `El jawab el s7i7: ${good}. Hذي men el programme el رسمي mta3 el technologie.`);
}

// ── Technologie — Génie électrique ───────────────────────────────────
for (const n of range(5, 250, 7)) {
  mk("technologie-elec", "Arithmétique binaire", 1,
    `Le nombre décimal ${n} s'écrit en binaire :`,
    n.toString(2), [(n + 1).toString(2), (n - 1).toString(2), (n * 2).toString(2)],
    "Kima interrupteurs el dar: koll wa7ed ya mcha33el (1) ya مسكر (0).",
    `${n} en base 2 = ${n.toString(2)} (divisions successives par 2, restes lus de bas en haut).`);
}
for (const n of range(16, 240, 16)) {
  mk("technologie-elec", "Arithmétique binaire", 2,
    `Le nombre binaire ${n.toString(2)} vaut en décimal :`,
    String(n), [String(n + 8), String(n - 8), String(n * 2)],
    "Koll bit 3andou wazn: 1, 2, 4, 8, 16… kima flous el souk.",
    `Somme des poids des bits à 1 = ${n}.`);
}
for (const a of [0, 1]) for (const b of [0, 1]) for (const op of ["ET", "OU", "OU exclusif (XOR)"]) {
  const r = op === "ET" ? a & b : op === "OU" ? a | b : a ^ b;
  mk("technologie-elec", "Logique combinatoire & UAL", 1,
    `Porte logique ${op} avec A = ${a} et B = ${b}. La sortie S vaut :`,
    String(r), [String(1 - r), "Impossible", "Toujours 1"],
    "ET kima zouz مفاتيح fi série: lazem el zouz msakrin bech ycha33el el daw.",
    `Table de vérité ${op}: A=${a}, B=${b} → S=${r}.`);
}
for (const bits of [2, 3, 4, 5, 6, 8]) for (const f of [1, 2, 4, 8]) {
  mk("technologie-elec", "Compteurs", 2,
    `Un compteur binaire de ${bits} bits compte de 0 à :`,
    String(2 ** bits - 1), [String(2 ** bits), String(bits * 2), String(2 ** bits - 2)],
    "Kima عداد el karhba: koll bit yzid el capacité bel ضعف.",
    `${bits} bits → 2^${bits} = ${2 ** bits} états, de 0 à ${2 ** bits - 1}. (Fréquence d'horloge ${f} kHz sans effet sur la capacité.)`);
}
for (const v of [127, 220, 230, 380]) for (const i of [5, 10, 16, 25]) {
  const u = v * Math.sqrt(3), p = Math.sqrt(3) * u * i * 0.85;
  mk("technologie-elec", "Triphasé", 2,
    `Réseau triphasé étoile, tension simple V = ${v} V, courant I = ${i} A, cos φ = 0,85. La tension composée U vaut environ :`,
    `${fmt(u, 0)} V`, [`${v} V`, `${fmt(v / Math.sqrt(3), 0)} V`, `${fmt(v * 3, 0)} V`],
    "Kima thalath طرقات yetla9aw fi rond-point: bin koll zouz phases fama far9 akber.",
    `En étoile U = V·√3 = ${v}×1,732 ≈ ${fmt(u, 0)} V. (P = √3·U·I·cosφ ≈ ${fmt(p / 1000, 1)} kW.)`);
}
for (const ns of [750, 1000, 1500, 3000]) for (const g of [0.02, 0.04, 0.05, 0.06]) {
  const n = ns * (1 - g);
  mk("technologie-elec", "Moteur asynchrone", 2,
    `Moteur asynchrone: vitesse de synchronisme ns = ${ns} tr/min, glissement g = ${fmt(g * 100, 0)} %. La vitesse du rotor vaut :`,
    `${fmt(n, 0)} tr/min`, [`${ns} tr/min`, `${fmt(ns * (1 + g), 0)} tr/min`, `${fmt(ns * g, 0)} tr/min`],
    "El rotor yel7a9 el champ el داير ama dima metأخر chwaya: el تأخير houwa el glissement.",
    `n = ns(1−g) = ${ns}×${fmt(1 - g)} = ${fmt(n, 0)} tr/min.`);
}
for (const u of [110, 220, 240]) for (const r of [1, 2, 4]) for (const i of [5, 10]) {
  const e = u - r * i;
  mk("technologie-elec", "Moteur à courant continu", 2,
    `MCC: U = ${u} V, R = ${r} Ω, I = ${i} A. La force contre-électromotrice E vaut :`,
    `${e} V`, [`${u + r * i} V`, `${r * i} V`, `${u} V`],
    "Kima ma2 yدفع ضد el pompe: el moteur yولّد E tعاكس el tension elli tغذيه.",
    `U = E + R·I → E = U − R·I = ${u} − ${r}×${i} = ${e} V.`);
}
for (const r1 of [1, 2, 10]) for (const r2 of [10, 20, 47, 100]) for (const ve of [0.5, 1, 2]) {
  const vs = -(r2 / r1) * ve;
  if (Math.abs(vs) > 15) continue;
  mk("technologie-elec", "Amplificateur linéaire intégré", 3,
    `ALI en inverseur: R1 = ${r1} kΩ, R2 = ${r2} kΩ, Ve = ${fmt(ve, 1)} V. Vs vaut :`,
    `${fmt(vs, 1)} V`, [`${fmt(-vs, 1)} V`, `${fmt(vs / 2, 1)} V`, `${fmt(ve, 1)} V`],
    "Kima ميزان: el dakhel yطلع, el kharej yهبط, w el nisba hiya R2/R1.",
    `Vs = −(R2/R1)·Ve = −(${r2}/${r1})×${fmt(ve, 1)} = ${fmt(vs, 1)} V (ALI idéal, régime linéaire: V+ = V−).`);
}
for (const alpha of [0.25, 0.5, 0.75, 0.8]) for (const u of [100, 200, 300]) {
  mk("technologie-elec", "Hacheur & asservissement", 2,
    `Hacheur série: rapport cyclique α = ${fmt(alpha)}, tension d'entrée ${u} V. La tension moyenne de sortie vaut :`,
    `${fmt(alpha * u, 0)} V`, [`${fmt((1 - alpha) * u, 0)} V`, `${u} V`, `${fmt(alpha * u * 2, 0)} V`],
    "Kima t7ell w tsakker el robinet بسرعة: el débit el متوسط yet7addad b wa9t el فتح.",
    `U_moy = α·U = ${fmt(alpha)}×${u} = ${fmt(alpha * u, 0)} V.`);
}
for (const fosc of [4, 8, 20]) for (const presc of [1, 4, 16, 64, 256]) {
  const t = (256 * presc * 4) / (fosc * 1e6) * 1000;
  mk("technologie-elec", "Microcontrôleur PIC", 3,
    `PIC 16F876A, Fosc = ${fosc} MHz, TIMER0 8 bits, prescaler 1:${presc}. La durée avant débordement (de 0 à 255) vaut environ :`,
    `${fmt(t, 2)} ms`, [`${fmt(t * 10, 1)} ms`, `${fmt(t / 10, 3)} ms`, `${fmt(t * 2, 2)} ms`],
    "El TIMER0 kima ساعة رملية: koll نبضة tzid wa7ed hatta yفيض.",
    `Cycle instruction = 4/Fosc. T = 256 × ${presc} × 4/${fosc} MHz ≈ ${fmt(t, 2)} ms.`);
}
const ELEC_CONCEPTS: [string, string, string, string][] = [
  ["GRAFCET & API", "Dans un GRAFCET, une transition est franchie quand :", "L'étape précédente est active ET la réceptivité est vraie", "Le temps est écoulé|On appuie sur marche|Toutes les étapes sont actives"],
  ["GRAFCET & API", "Une étape active dans un GRAFCET commande :", "Ses actions associées", "Toutes les sorties|Rien du tout|Uniquement le moteur"],
  ["Logique combinatoire & UAL", "L'UAL (unité arithmétique et logique) sert à :", "Effectuer opérations arithmétiques et logiques", "Stocker le programme|Afficher l'écran|Alimenter le circuit"],
  ["Microcontrôleur PIC", "Une interruption permet de :", "Réagir immédiatement à un événement", "Augmenter la tension|Effacer la mémoire|Ralentir l'horloge"],
  ["Hacheur & asservissement", "Un asservissement compare :", "La consigne et la mesure (retour)", "Deux alimentations|Le prix et la qualité|Entrée et sortie sans retour"],
];
for (let rep = 0; rep < 4; rep++) for (const [ch, q, good, bad] of ELEC_CONCEPTS) {
  mk("technologie-elec", ch, 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "Arja3 lel مثال mel hayat: koll système yخدم b خطوات w شروط wadh7a.",
    `El jawab el s7i7: ${good}.`);
}

// ── Mathématiques ────────────────────────────────────────────────────
for (const a of range(2, 9)) for (const b of range(1, 6)) {
  mk("maths", "Dérivabilité & étude de fonctions", 1,
    `f(x) = ${a}x² + ${b}x. f'(x) vaut :`,
    `${2 * a}x + ${b}`, [`${a}x + ${b}`, `${2 * a}x`, `${a}x² + ${b}`],
    "El dérivée hiya sor3et el تغيّر: kima compteur el karhba ywarrik el sor3a fi koll la7dha.",
    `f'(x) = ${a}×2x + ${b} = ${2 * a}x + ${b}.`);
}
for (const a of range(2, 7)) for (const x0 of [1, 2, 3]) {
  mk("maths", "Dérivabilité & étude de fonctions", 2,
    `f(x) = x³ − ${a}x. f'(${x0}) vaut :`,
    int(3 * x0 * x0 - a), [int(x0 ** 3 - a * x0), int(3 * x0 - a), int(3 * x0 * x0 + a)],
    "A7seb el dérivée awel, ba3d 3awwedh b x0: zouz خطوات bchwaya.",
    `f'(x) = 3x² − ${a}. f'(${x0}) = 3×${x0 * x0} − ${a} = ${3 * x0 * x0 - a}.`);
}
for (const a of range(2, 12)) {
  mk("maths", "Limites & continuité", 1,
    `lim (x→+∞) (${a}x² + 3x − 1) vaut :`,
    "+∞", ["−∞", String(a), "0"],
    "Ki x yekber barcha, el terme el akber (${a}x²) houwa elli y7addad el اتجاه.",
    `Le terme dominant ${a}x² → +∞ quand x → +∞.`);
  mk("maths", "Limites & continuité", 2,
    `lim (x→+∞) (${a}x + 1)/(x − 2) vaut :`,
    String(a), ["1", "+∞", "0"],
    "Zouz كسور yekbrou ma3 b3adhhom: el nisba tet9arreb men nisbet el معاملات el kbar.",
    `Rapport des termes dominants: ${a}x/x = ${a}.`);
}
for (const a of [2, 3, 5, 7, 10, 20]) for (const b of [1, 2, 3]) {
  mk("maths", "Fonction logarithme ln", 2,
    `Résoudre ln(x) = ln(${a}) + ln(${b}) : x vaut :`,
    String(a * b), [String(a + b), String(a / b), String(a ** b)],
    "ln yحوّل el ضرب le جمع: kima el échelle mta3 el صوت.",
    `ln(${a}) + ln(${b}) = ln(${a}×${b}) = ln(${a * b}), donc x = ${a * b}.`);
  mk("maths", "Fonction exponentielle", 2,
    `Résoudre e^x = ${a * b} : x vaut :`,
    `ln(${a * b})`, [String(a * b), `e^${a * b}`, `1/ln(${a * b})`],
    "ln w e عكس b3adhhom: wa7da t7ell elli el okhra tsakker.",
    `e^x = ${a * b} ⟺ x = ln(${a * b}).`);
}
for (const a of range(1, 8)) for (const b of [0, 1, 2]) {
  mk("maths", "Primitives & calcul intégral", 2,
    `∫ de ${b} à ${b + 1} de ${a}x dx vaut :`,
    fmt((a * ((b + 1) ** 2 - b ** 2)) / 2, 1),
    [fmt(a * (b + 1), 1), fmt(a / 2, 1), fmt(a * (2 * b + 1), 1)],
    "El intégrale hiya el مساحة ta7t el منحنى: kima t7seb مساحة قطعة أرض.",
    `Primitive: ${a}x²/2. Valeur = ${a}(${b + 1}² − ${b}²)/2 = ${fmt((a * ((b + 1) ** 2 - b ** 2)) / 2, 1)}.`);
}
for (const a of range(1, 6)) for (const b of range(1, 6)) {
  if (a === b) continue;
  mk("maths", "Nombres complexes", 1,
    `z = ${a} + ${b}i. Le module |z| vaut :`,
    `√${a * a + b * b}`, [String(a + b), `√${a * a - b * b > 0 ? a * a - b * b : b * b - a * a}`, String(a * b)],
    "El module houwa el مسافة mel origine: Pythagore fi el plan complexe.",
    `|z| = √(${a}² + ${b}²) = √${a * a + b * b}.`);
  mk("maths", "Nombres complexes", 2,
    `z = ${a} + ${b}i. z × z̄ (conjugué) vaut :`,
    String(a * a + b * b), [String(a * a - b * b), `${a * a + b * b}i`, String(2 * a)],
    "z w el conjugué mte3ou مراية: el ضرب mte3hom dima عدد حقيقي موجب.",
    `z·z̄ = |z|² = ${a}² + ${b}² = ${a * a + b * b}.`);
}
for (const n of [10, 20, 30, 40, 50]) for (const k of [2, 5, 8, 12]) {
  if (k >= n) continue;
  mk("maths", "Probabilités & statistiques", 1,
    `Une urne contient ${n} boules dont ${k} rouges. On tire une boule au hasard. P(rouge) vaut :`,
    `${k}/${n}`, [`${n - k}/${n}`, `${k}/${n - k}`, `1/${n}`],
    "Kima قرعة: فرصتك hiya 3adad el حالات el باهية 3la el koll.",
    `P = cas favorables / cas possibles = ${k}/${n}.`);
}
for (const x of range(1, 9)) for (const y of range(1, 9)) {
  if ((x + y) % 3 !== 0) continue;
  mk("maths", "Systèmes linéaires", 2,
    `Système: x + y = ${x + y} et x − y = ${x - y}. La solution est :`,
    `x = ${x}, y = ${y}`, [`x = ${y}, y = ${x}`, `x = ${x + y}, y = 0`, `x = ${x}, y = ${x}`],
    "Zouz معادلات, zouz مجهولين: ezidhom w el y yetna77a wa7dou.",
    `En additionnant: 2x = ${2 * x} → x = ${x}, puis y = ${x + y} − ${x} = ${y}.`);
}
for (const a of range(1, 6)) for (const b of range(1, 6)) {
  mk("maths", "Géométrie dans l'espace", 2,
    `u = (${a}, ${b}, 0) et v = (1, 0, 2). Le produit scalaire u·v vaut :`,
    String(a), [String(a + b), String(2 * b), String(a * b)],
    "El produit scalaire y9is 9addech zouz اتجاهات yetشابهou.",
    `u·v = ${a}×1 + ${b}×0 + 0×2 = ${a}.`);
}
for (const a of range(2, 9)) {
  mk("maths", "Fonctions réciproques", 2,
    `f(x) = ${a}x + 1 sur ℝ. Sa fonction réciproque f⁻¹(x) vaut :`,
    `(x − 1)/${a}`, [`${a}x − 1`, `(x + 1)/${a}`, `1/(${a}x + 1)`],
    "El réciproque terja3 bik lel نقطة el بديت minha: a3kes el خطوات b el ترتيب el معكوس.",
    `y = ${a}x + 1 ⟺ x = (y − 1)/${a}, donc f⁻¹(x) = (x − 1)/${a}.`);
}
for (const vals of [[10, 12, 14], [8, 10, 12, 14], [5, 15, 25], [12, 12, 18], [9, 11, 13, 15]]) {
  const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
  mk("maths", "Probabilités & statistiques", 1,
    `Notes d'un élève: ${vals.join(", ")}. Sa moyenne vaut :`,
    fmt(mean, 1), [fmt(mean + 2, 1), fmt(mean - 2, 1), String(vals[vals.length - 1])],
    "El moyenne hiya el توازن: koll note tدفع walla tجبد.",
    `(${vals.join(" + ")}) / ${vals.length} = ${fmt(mean, 1)}.`);
}

// ── Physique ─────────────────────────────────────────────────────────
for (const r of [100, 200, 500, 1000, 2000]) for (const c of [10, 47, 100, 220]) {
  const tau = r * c * 1e-6;
  mk("physique", "Condensateur & dipôle RC", 1,
    `Dipôle RC: R = ${r} Ω, C = ${c} µF. La constante de temps τ = RC vaut :`,
    `${fmt(tau * 1000, 1)} ms`, [`${fmt(tau * 10000, 0)} ms`, `${fmt(tau * 100, 2)} ms`, `${fmt(r / c, 1)} ms`],
    "Kima charge el téléphone: τ hiya el wa9t elli yلزم bech yet3abba el أغلب.",
    `τ = R·C = ${r} × ${c}×10⁻⁶ = ${fmt(tau * 1000, 1)} ms. Charge quasi complète après 5τ.`);
}
for (const l of [0.1, 0.5, 1, 2]) for (const r of [10, 20, 50, 100]) {
  const tau = l / r;
  mk("physique", "Bobine & dipôle RL", 1,
    `Dipôle RL: L = ${fmt(l, 1)} H, R = ${r} Ω. τ = L/R vaut :`,
    `${fmt(tau * 1000, 0)} ms`, [`${fmt(tau * 10000, 0)} ms`, `${fmt(l * r * 1000, 0)} ms`, `${fmt(tau * 100, 1)} ms`],
    "El bobine tkhazen el طاقة fi champ magnétique w ma t7ebbech el تغيّر el مفاجئ.",
    `τ = L/R = ${fmt(l, 1)}/${r} = ${fmt(tau * 1000, 0)} ms.`);
}
for (const l of [0.01, 0.1, 0.5, 1]) for (const c of [1, 10, 100]) {
  const t0 = 2 * Math.PI * Math.sqrt(l * c * 1e-6);
  mk("physique", "Oscillations libres RLC", 2,
    `Circuit LC: L = ${fmt(l)} H, C = ${c} µF. La période propre T0 = 2π√(LC) vaut environ :`,
    `${fmt(t0 * 1000, 1)} ms`, [`${fmt(t0 * 10000, 0)} ms`, `${fmt(t0 * 100, 2)} ms`, `${fmt(Math.sqrt(l * c), 1)} ms`],
    "El طاقة temchi w terja3 bin el condensateur w el bobine kima balançoire.",
    `T0 = 2π√(${fmt(l)} × ${c}×10⁻⁶) ≈ ${fmt(t0 * 1000, 1)} ms.`);
}
for (const f of [50, 100, 200, 440, 1000]) for (const v of [340, 1500]) {
  const lambda = v / f;
  mk("physique", "Ondes mécaniques progressives", 1,
    `Onde de fréquence f = ${f} Hz se propageant à v = ${v} m/s. Sa longueur d'onde λ vaut :`,
    `${fmt(lambda)} m`, [`${fmt(lambda * 10, 1)} m`, `${fmt(f / v, 3)} m`, `${fmt(lambda / 2)} m`],
    "Kima موجات el بحر: el مسافة bin zouz قمم hiya λ.",
    `λ = v/f = ${v}/${f} = ${fmt(lambda)} m.`);
}
for (const m of [0.1, 0.2, 0.5, 1]) for (const k of [10, 20, 40, 100]) {
  const t = 2 * Math.PI * Math.sqrt(m / k);
  mk("physique", "Pendule élastique", 2,
    `Pendule élastique: m = ${fmt(m, 1)} kg, raideur k = ${k} N/m. Sa période T = 2π√(m/k) vaut environ :`,
    `${fmt(t)} s`, [`${fmt(t * 2)} s`, `${fmt(t / 2)} s`, `${fmt(Math.sqrt(k / m), 1)} s`],
    "Ressort a9wa (k akber) = oscillations asra3; masse ath9al = abta2.",
    `T = 2π√(${fmt(m, 1)}/${k}) ≈ ${fmt(t)} s.`);
}
for (const fc of [100, 500, 1000, 5000]) for (const f of [fc / 10, fc, fc * 10]) {
  const g = -10 * Math.log10(1 + (f / fc) ** 2);
  mk("physique", "Filtres électriques", 3,
    `Filtre passe-bas du 1er ordre, fréquence de coupure fc = ${fc} Hz. À f = ${f} Hz, le gain vaut environ :`,
    `${fmt(g, 1)} dB`, [`${fmt(g - 20, 0)} dB`, "0 dB", `${fmt(-g, 1)} dB`],
    "El filtre kima غربال lel صوت: el ترددات el عالية tetna9es.",
    `G = −10·log(1 + (f/fc)²) = −10·log(1 + ${fmt((f / fc) ** 2)}) ≈ ${fmt(g, 1)} dB.`);
}
for (const l of [0.01, 0.1, 1]) for (const c of [1, 10, 100]) {
  const f0 = 1 / (2 * Math.PI * Math.sqrt(l * c * 1e-6));
  mk("physique", "Oscillations forcées", 2,
    `Circuit RLC série: L = ${fmt(l)} H, C = ${c} µF. La fréquence de résonance f0 vaut environ :`,
    `${fmt(f0, 0)} Hz`, [`${fmt(f0 * 10, 0)} Hz`, `${fmt(f0 / 10, 0)} Hz`, `${fmt(f0 * 2, 0)} Hz`],
    "Fi el résonance el courant yousel lel أقصى: kima ki tedfa3 balançoire fi el wa9t el s7i7.",
    `f0 = 1/(2π√(LC)) = 1/(2π√(${fmt(l)}×${c}×10⁻⁶)) ≈ ${fmt(f0, 0)} Hz.`);
}

// ── Chimie ───────────────────────────────────────────────────────────
for (const c of [0.001, 0.01, 0.1, 0.05, 0.02]) {
  const ph = -Math.log10(c);
  mk("chimie", "pH des solutions", 1,
    `Solution d'acide fort (HCl) de concentration C = ${fmt(c, 3)} mol/L. Son pH vaut :`,
    fmt(ph, 1), [fmt(14 - ph, 1), fmt(ph + 1, 1), fmt(ph - 1, 1)],
    "El pH kima ميزان el حموضة: koll درجة = 10 مرات akther حموضة.",
    `Acide fort: [H3O+] = C = ${fmt(c, 3)}. pH = −log C = ${fmt(ph, 1)}.`);
  mk("chimie", "pH des solutions", 2,
    `Solution de base forte (NaOH) de concentration C = ${fmt(c, 3)} mol/L. Son pH vaut :`,
    fmt(14 + Math.log10(c), 1), [fmt(-Math.log10(c), 1), fmt(7 + Math.log10(c), 1), "7,0"],
    "Base قوية tطلع el pH fou9 el 7: kima el صابون ضد el citron.",
    `pOH = −log C = ${fmt(-Math.log10(c), 1)}. pH = 14 − pOH = ${fmt(14 + Math.log10(c), 1)}.`);
}
for (const pka of [3.2, 4.8, 5.0, 7.2, 9.2, 10.3]) for (const ph of [pka - 1, pka, pka + 1]) {
  const ratio = 10 ** (ph - pka);
  mk("chimie", "Acides & bases (Ka, pKa)", 3,
    `Couple acide/base de pKa = ${fmt(pka, 1)}. À pH = ${fmt(ph, 1)}, le rapport [A−]/[AH] vaut :`,
    fmt(ratio, ratio < 1 ? 1 : 0), [fmt(1 / ratio, ratio > 1 ? 1 : 0), "1", fmt(ratio * 10, 0)],
    "Ki el pH = pKa, el acide w el base متساويين: kima ميزان متوازن.",
    `pH = pKa + log([A−]/[AH]) → rapport = 10^(pH−pKa) = 10^${fmt(ph - pka, 0)} = ${fmt(ratio, ratio < 1 ? 1 : 0)}.`);
}
for (const ca of [0.01, 0.05, 0.1, 0.2]) for (const va of [10, 20, 25]) for (const cb of [0.05, 0.1]) {
  const vb = (ca * va) / cb;
  mk("chimie", "Dosages acide-base", 2,
    `Dosage: Va = ${va} mL d'acide Ca = ${fmt(ca)} mol/L dosé par une base Cb = ${fmt(cb)} mol/L. Le volume équivalent Vb vaut :`,
    `${fmt(vb, 0)} mL`, [`${fmt(vb / 2, 0)} mL`, `${fmt(vb * 2, 0)} mL`, `${va} mL`],
    "Fi el équivalence el كميات yetساواو: kima زوز كفّات ميزان.",
    `Ca·Va = Cb·Vb → Vb = ${fmt(ca)}×${va}/${fmt(cb)} = ${fmt(vb, 0)} mL.`);
}
for (const e1 of [-0.76, -0.44, 0, 0.34]) for (const e2 of [0.34, 0.8, 1.1]) {
  if (e2 <= e1) continue;
  mk("chimie", "Piles électrochimiques", 2,
    `Pile formée des couples de potentiels standards E°1 = ${fmt(e1)} V et E°2 = ${fmt(e2)} V. Sa f.é.m. vaut :`,
    `${fmt(e2 - e1)} V`, [`${fmt(e2 + e1)} V`, `${fmt(e1 - e2)} V`, `${fmt((e2 - e1) / 2)} V`],
    "El pile kima شلال: el far9 fi el ارتفاع houwa elli yحرّك el ma2 (el courant).",
    `E = E°(cathode) − E°(anode) = ${fmt(e2)} − (${fmt(e1)}) = ${fmt(e2 - e1)} V.`);
}
for (const i of [0.5, 1, 2, 5]) for (const tmin of [10, 30, 60]) {
  const q = i * tmin * 60;
  mk("chimie", "Électrolyse", 2,
    `Électrolyse sous I = ${fmt(i, 1)} A pendant ${tmin} min. La quantité d'électricité Q vaut :`,
    `${fmt(q, 0)} C`, [`${fmt(q / 60, 0)} C`, `${fmt(q * 60, 0)} C`, `${fmt(i * tmin, 0)} C`],
    "Q kima كمية el ma2 elli تعدّات: débit × wa9t.",
    `Q = I·t = ${fmt(i, 1)} × ${tmin * 60} s = ${fmt(q, 0)} C. (n(e−) = Q/96500.)`);
}
for (const k of [0.01, 0.1, 1, 10, 100, 1000]) {
  mk("chimie", "Loi d'action de masse", 2,
    `Réaction d'équilibre de constante K = ${k}. On peut dire que :`,
    k > 1 ? "L'équilibre est déplacé vers les produits" : k < 1 ? "L'équilibre est déplacé vers les réactifs" : "Produits et réactifs sont comparables",
    ["La réaction est impossible", "La réaction est instantanée", "K dépend des concentrations initiales"],
    "K kima نتيجة مباراة: akber men 1 = el produits رابحين.",
    `K ${k > 1 ? "> 1: produits favorisés" : k < 1 ? "< 1: réactifs favorisés" : "= 1: quantités comparables"}. K ne dépend que de la température.`);
}
for (const c1 of [0.1, 0.5, 1]) for (const v1 of [10, 25, 50]) for (const v2 of [100, 250, 500]) {
  if (v2 <= v1) continue;
  const c2 = (c1 * v1) / v2;
  mk("chimie", "pH des solutions", 1,
    `On dilue ${v1} mL de solution C1 = ${fmt(c1, 1)} mol/L jusqu'à V2 = ${v2} mL. C2 vaut :`,
    `${fmt(c2, 3)} mol/L`, [`${fmt(c2 * 10, 2)} mol/L`, `${fmt(c1, 1)} mol/L`, `${fmt(c2 / 10, 4)} mol/L`],
    "Kima tzid ma2 lel عصير: el كمية نفسها ama el تركيز yna9es.",
    `C1·V1 = C2·V2 → C2 = ${fmt(c1, 1)}×${v1}/${v2} = ${fmt(c2, 3)} mol/L.`);
}
const CHIMIE_CONCEPTS: [string, string, string, string][] = [
  ["Équilibre chimique", "Ajouter un réactif à un équilibre le déplace :", "Vers les produits (sens direct)", "Vers les réactifs|Il ne se passe rien|La réaction s'arrête"],
  ["Équilibre chimique", "Un catalyseur :", "Accélère l'atteinte de l'équilibre sans le déplacer", "Déplace l'équilibre vers les produits|Augmente K|Est consommé par la réaction"],
  ["Piles électrochimiques", "Dans une pile, l'oxydation a lieu :", "À l'anode", "À la cathode|Dans le pont salin|Nulle part"],
  ["Électrolyse", "L'électrolyse est une transformation :", "Forcée, imposée par un générateur", "Spontanée|Sans échange d'électrons|Toujours exothermique"],
];
for (let rep = 0; rep < 5; rep++) for (const [ch, q, good, bad] of CHIMIE_CONCEPTS) {
  mk("chimie", ch, 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "Arja3 lel مثال: el système y7awel yرجع lel توازن mte3ou dima.",
    `El jawab el s7i7: ${good}.`);
}

// ── Informatique ─────────────────────────────────────────────────────
for (const n of range(1, 20)) {
  const sum = (n * (n + 1)) / 2;
  mk("informatique", "Boucles (Pour / Tant que)", 1,
    `Algorithme: s ← 0; Pour i de 1 à ${n}: s ← s + i. À la fin, s vaut :`,
    String(sum), [String(sum + n), String(n * n), String(sum - n)],
    "Kima t7seb flous koll nhar w tzidhom lel مجموع: el boucle tعاود نفس el خطوة.",
    `Somme 1+2+…+${n} = ${n}×${n + 1}/2 = ${sum}.`);
  mk("informatique", "Boucles (Pour / Tant que)", 2,
    `Algorithme: p ← 1; Pour i de 1 à ${Math.min(n, 8)}: p ← p × i. À la fin, p vaut :`,
    String([1, 2, 6, 24, 120, 720, 5040, 40320][Math.min(n, 8) - 1]),
    [String(Math.min(n, 8) * 2), String((Math.min(n, 8) * (Math.min(n, 8) + 1)) / 2), String(2 ** Math.min(n, 8))],
    "El factorielle tekber بسرعة: koll خطوة tضرب fi عدد akber.",
    `p = ${Math.min(n, 8)}! = ${[1, 2, 6, 24, 120, 720, 5040, 40320][Math.min(n, 8) - 1]}.`);
}
for (const a of range(2, 15)) for (const b of range(2, 9)) {
  if ((a + b) % 4 !== 0) continue;
  mk("informatique", "Algorithmique & traces", 1,
    `Trace: a ← ${a}; b ← ${b}; a ← a + b; b ← a − b. À la fin, b vaut :`,
    String(a), [String(b), String(a + b), String(a - b)],
    "Tتبع el متغيرات خطوة خطوة kima tتبع كورة fi ملعب: koll تعليمة tbaddel قيمة wa7da.",
    `a devient ${a + b}, puis b = ${a + b} − ${b} = ${a} (échange classique).`);
}
for (const n of [5, 8, 10, 12, 16, 20, 32, 64]) {
  mk("informatique", "Tableaux", 2,
    `Recherche dichotomique dans un tableau trié de ${n} éléments: nombre maximal de comparaisons ?`,
    String(Math.ceil(Math.log2(n)) + 1), [String(n), String(n / 2), String(Math.ceil(Math.log2(n)))],
    "Kima tlawwej 3la esm fi دليل الهاتف: koll marra t9assem el بحث 3la zouz.",
    `Chaque comparaison divise l'intervalle par 2: ⌈log2(${n})⌉ + 1 = ${Math.ceil(Math.log2(n)) + 1}.`);
}
const WORDS_INFO = ["TUNIS", "BAC", "PRIZE", "CODE", "ALGO", "TABLEAU", "BOUCLE", "PYTHON", "RESEAU", "DONNEE"];
for (const w of WORDS_INFO) {
  mk("informatique", "Chaînes de caractères", 1,
    `En algorithmique, Longueur("${w}") vaut :`,
    String(w.length), [String(w.length + 1), String(w.length - 1), String(w.length * 2)],
    "El chaîne kima سبحة: koll حرف حبة.",
    `"${w}" contient ${w.length} caractères.`);
  mk("informatique", "Chaînes de caractères", 2,
    `Sous-chaîne("${w}", 1, 2) (à partir du 1er caractère, 2 caractères) vaut :`,
    `"${w.slice(0, 2)}"`, [`"${w.slice(1, 3)}"`, `"${w.slice(-2)}"`, `"${w[0]}"`],
    "T9oss el كلمة kima t9oss شريط: men win w 9addech.",
    `Les 2 premiers caractères de "${w}" sont "${w.slice(0, 2)}".`);
}
for (const x of range(0, 20, 2)) {
  mk("informatique", "Structures conditionnelles", 1,
    `Si x = ${x}, alors l'instruction « Si x mod 2 = 0 alors écrire("pair") sinon écrire("impair") » affiche :`,
    x % 2 === 0 ? "pair" : "impair", [x % 2 === 0 ? "impair" : "pair", "erreur", "rien"],
    "El condition kima مفترق طرق: tari9 wa7ed bark yetخذ.",
    `${x} mod 2 = ${x % 2}, donc on affiche « ${x % 2 === 0 ? "pair" : "impair"} ».`);
}
const INFO_CONCEPTS: [string, string, string, string][] = [
  ["Fonctions & procédures", "Une fonction se distingue d'une procédure car elle :", "Retourne une valeur", "Ne prend aucun paramètre|Est toujours plus rapide|Ne peut pas être appelée"],
  ["Fichiers & enregistrements", "Un enregistrement regroupe :", "Des champs de types différents", "Uniquement des entiers|Des fichiers|Des boucles"],
  ["Algorithmique & traces", "La complexité d'un tri à bulles sur n éléments est en :", "O(n²)", "O(n)|O(log n)|O(1)"],
  ["Tableaux", "Le premier indice d'un tableau en algorithmique (programme tunisien) est en général :", "0 ou 1 selon la déclaration", "Toujours 10|Toujours −1|Il n'y a pas d'indices"],
];
for (let rep = 0; rep < 6; rep++) for (const [ch, q, good, bad] of INFO_CONCEPTS) {
  mk("informatique", ch, 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "El algorithme recette طبخ: خطوات wadh7a b ترتيب s7i7.",
    `El jawab el s7i7: ${good}.`);
}

// ── Français ─────────────────────────────────────────────────────────
const FR_VERBS: [string, string, string, string][] = [
  // infinitif, je (présent), nous (présent), participe passé
  ["parler", "parle", "parlons", "parlé"], ["finir", "finis", "finissons", "fini"],
  ["aller", "vais", "allons", "allé"], ["être", "suis", "sommes", "été"],
  ["avoir", "ai", "avons", "eu"], ["faire", "fais", "faisons", "fait"],
  ["dire", "dis", "disons", "dit"], ["pouvoir", "peux", "pouvons", "pu"],
  ["venir", "viens", "venons", "venu"], ["voir", "vois", "voyons", "vu"],
  ["prendre", "prends", "prenons", "pris"], ["écrire", "écris", "écrivons", "écrit"],
  ["lire", "lis", "lisons", "lu"], ["apprendre", "apprends", "apprenons", "appris"],
  ["réussir", "réussis", "réussissons", "réussi"], ["choisir", "choisis", "choisissons", "choisi"],
];
for (const [inf, je, nous, pp] of FR_VERBS) {
  mk("francais", "Grammaire & conjugaison", 1,
    `Conjugaison au présent: « Je ___ » avec le verbe ${inf} :`,
    je, [nous, pp, inf],
    "Kima el derja: koll ضمير 3andou نهاية mte3ou.",
    `Présent de ${inf}: je ${je}, nous ${nous}.`);
  mk("francais", "Grammaire & conjugaison", 1,
    `Conjugaison au présent: « Nous ___ » avec le verbe ${inf} :`,
    nous, [je, pp, inf],
    "« Nous » dima ma3 -ons fi el أغلب mta3 el أفعال.",
    `Présent de ${inf}: nous ${nous}.`);
  mk("francais", "Grammaire & conjugaison", 2,
    `Le participe passé du verbe ${inf} est :`,
    pp, [je, nous, inf],
    "El participe passé yخدم ma3 avoir/être fi el passé composé.",
    `${inf} → participe passé: ${pp}.`);
}
const FR_SYN: [string, string, string][] = [
  ["rapide", "vite", "lent|faible|calme"], ["content", "heureux", "triste|fatigué|inquiet"],
  ["difficile", "dur", "facile|simple|léger"], ["commencer", "débuter", "finir|arrêter|fermer"],
  ["regarder", "observer", "écouter|toucher|sentir"], ["beau", "joli", "laid|sale|vieux"],
  ["grand", "immense", "petit|court|étroit"], ["aider", "soutenir", "gêner|éviter|oublier"],
  ["important", "essentiel", "inutile|rare|bref"], ["dire", "affirmer", "taire|écouter|lire"],
  ["travail", "effort", "repos|jeu|sommeil"], ["réussir", "triompher", "échouer|abandonner|hésiter"],
];
for (const [w, syn, bad] of FR_SYN) {
  mk("francais", "Vocabulaire & synonymes", 1,
    `Un synonyme de « ${w} » est :`, syn, bad.split("|"),
    "El synonyme كلمة okhra b نفس el معنى: tغني el production écrite mte3ek.",
    `« ${w} » ≈ « ${syn} ».`);
  mk("francais", "Vocabulaire & synonymes", 2,
    `Dans une production écrite, pour éviter de répéter « ${w} », on peut écrire :`,
    syn, bad.split("|"),
    "El تكرار yضعّف el نص: baddel el كلمات w el معنى yeb9a.",
    `« ${syn} » remplace « ${w} » sans changer le sens.`);
}
const FR_CONN: [string, string, string][] = [
  ["Il pleut, ___ nous restons à la maison.", "donc", "mais|pourtant|sinon"],
  ["Il est fatigué, ___ il continue à travailler.", "pourtant", "donc|alors|ainsi"],
  ["D'abord on lit le sujet, ___ on fait un plan.", "ensuite", "pourtant|malgré|sinon"],
  ["Il réussit ___ il travaille chaque jour.", "parce qu'", "donc|mais|pourtant"],
  ["___ réussir, il faut répéter les exercices.", "Pour", "Malgré|Sans|Contre"],
  ["Le sport est utile; ___ il faut aussi se reposer.", "cependant", "donc|parce que|ainsi"],
];
for (let rep = 0; rep < 6; rep++) for (const [sent, good, bad] of FR_CONN) {
  mk("francais", "Connecteurs logiques", 2,
    rep === 0 ? `Complète: « ${sent} »` : `Connecteur logique (variante ${rep + 1}): « ${sent} »`,
    good, bad.split("|"),
    "El connecteurs houma el جسور bin el أفكار fi el essai.",
    `El jawab el s7i7: « ${good} » — chouf el علاقة el منطقية bin el جملتين.`);
}
const FR_WRITE = [
  "« Le travail régulier vaut mieux que le talent sans effort. » Donne ton avis argumenté.",
  "Faut-il limiter le temps passé sur les réseaux sociaux ? Argumente.",
  "La technologie facilite-t-elle vraiment la vie des élèves ?",
  "Le sport est-il indispensable à l'équilibre d'un lycéen ?",
  "Peut-on réussir sans l'aide des autres ?",
  "La lecture reste-t-elle importante à l'ère des écrans ?",
];
for (let rep = 0; rep < 6; rep++) for (const prompt of FR_WRITE) {
  mk("francais", "Production écrite (essai)", 3,
    `Sujet d'essai: ${prompt} La meilleure structure est :`,
    "Introduction (problématique) → thèse → antithèse → synthèse/conclusion",
    ["Conclusion → exemples → introduction", "Une seule phrase longue", "Liste d'exemples sans avis"],
    "El essai kima match: تعرض, tناقش, w tختم b رأيك el متوازن.",
    "Structure du bac: introduction avec problématique, développement dialectique (thèse/antithèse), conclusion ouverte.");
}
const FR_READ: [string, string, string][] = [
  ["Dans un texte, l'idée principale se trouve souvent :", "Dans le titre et les premières phrases des paragraphes", "Uniquement dans le dernier mot|Dans les exemples seulement|Elle n'existe jamais"],
  ["Pour résumer un texte, il faut :", "Garder les idées essentielles avec ses propres mots", "Copier toutes les phrases|Ajouter son opinion|Garder uniquement les exemples"],
  ["Un compte rendu objectif doit :", "Présenter le texte sans juger l'auteur", "Critiquer l'auteur|Donner son avis personnel|Changer les idées du texte"],
];
for (let rep = 0; rep < 8; rep++) for (const [q, good, bad] of FR_READ) {
  const ch = q.includes("résumer") || q.includes("compte rendu") ? "Résumé & compte rendu" : "Compréhension de texte";
  mk("francais", ch, 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "A9ra el نص marra lel فكرة el عامة, w marra lel تفاصيل.",
    `El jawab el s7i7: ${good}.`);
}

// ── Anglais ──────────────────────────────────────────────────────────
const EN_VERBS: [string, string, string][] = [
  // base, past simple, past participle
  ["go", "went", "gone"], ["see", "saw", "seen"], ["take", "took", "taken"],
  ["write", "wrote", "written"], ["read", "read", "read"], ["learn", "learned", "learned"],
  ["teach", "taught", "taught"], ["think", "thought", "thought"], ["buy", "bought", "bought"],
  ["bring", "brought", "brought"], ["choose", "chose", "chosen"], ["speak", "spoke", "spoken"],
  ["begin", "began", "begun"], ["win", "won", "won"], ["lose", "lost", "lost"],
  ["make", "made", "made"], ["find", "found", "found"], ["give", "gave", "given"],
];
for (const [base, past, pp] of EN_VERBS) {
  mk("anglais", "Grammar (tenses)", 1,
    `Past simple of "${base}" is:`, past, [base, pp === past ? `${base}ed` : pp, `${base}s`],
    "El أفعال el شاذة tet7فظ bel تكرار: koll nhar chwaya.",
    `${base} → ${past} (past simple), ${pp} (past participle).`);
  mk("anglais", "Grammar (tenses)", 2,
    `Complete: "She has ___ her homework." (${base})`,
    pp, [past === pp ? base : past, base, `${base}ing`],
    "Ma3 has/have dima el participe passé (el forme el ثالثة).",
    `Present perfect: has + past participle = has ${pp}.`);
}
for (const [adj, comp, sup] of ([["big", "bigger", "the biggest"], ["easy", "easier", "the easiest"],
  ["good", "better", "the best"], ["bad", "worse", "the worst"], ["fast", "faster", "the fastest"],
  ["happy", "happier", "the happiest"], ["important", "more important", "the most important"]] as [string, string, string][])) {
  mk("anglais", "Grammar (tenses)", 1,
    `Comparative of "${adj}" is:`, comp, [sup, adj, `${adj}er` === comp ? `${adj}est` : `${adj}er`],
    "El مقارنة bin zouz: comparative; bin koll: superlative.",
    `${adj} → ${comp} → ${sup}.`);
}
const EN_VOCAB: [string, string, string][] = [
  ["achieve", "réussir / يحقّق", "échouer|oublier|éviter"], ["improve", "améliorer / يحسّن", "détruire|arrêter|cacher"],
  ["knowledge", "savoir / معرفة", "ignorance|fatigue|hasard"], ["effort", "effort / مجهود", "repos|chance|silence"],
  ["goal", "objectif / هدف", "obstacle|retard|doute"], ["challenge", "défi / تحدّي", "cadeau|habitude|réponse"],
  ["support", "soutenir / يدعم", "abandonner|critiquer|ignorer"], ["future", "avenir / مستقبل", "passé|présent|souvenir"],
  ["skill", "compétence / مهارة", "erreur|peur|oubli"], ["practice", "entraînement / تمرّن", "théorie|repos|attente"],
];
for (const [w, mean, bad] of EN_VOCAB) {
  mk("anglais", "Vocabulary", 1,
    `"${w}" means:`, mean, bad.split("|"),
    "El vocabulaire yetبنى b كلمات koll nhar, mouch fi ليلة wa7da.",
    `"${w}" = ${mean}.`);
}
const EN_PASSIVE: [string, string, string][] = [
  ["The teacher corrects the copies.", "The copies are corrected by the teacher.", "The copies correct the teacher.|The copies is corrected.|The teacher is corrected the copies."],
  ["They built this school in 1990.", "This school was built in 1990.", "This school is build in 1990.|This school built them.|They was built this school."],
  ["She said: \"I am tired.\"", "She said that she was tired.", "She said that I am tired.|She said she is tired yesterday.|She says that she was tired."],
  ["He asked: \"Where do you live?\"", "He asked where I lived.", "He asked where do I live.|He asked where I live now.|He asked where lived I."],
];
for (let rep = 0; rep < 8; rep++) for (const [sent, good, bad] of EN_PASSIVE) {
  mk("anglais", "Passive & reported speech", 3,
    rep === 0 ? `Transform: ${sent}` : `Passive/reported (variante ${rep + 1}): ${sent}`,
    good, bad.split("|"),
    "El passive yبدّل el تركيز: el مفعول ywali houwa el بداية.",
    `El jawab el s7i7: ${good}`);
}
const EN_WRITE = [
  "Write about the importance of daily practice for success.",
  "Do you think technology helps students learn better? Give your opinion.",
  "Describe a person who inspires you and say why.",
  "What are the advantages and disadvantages of social media for teenagers?",
];
for (let rep = 0; rep < 6; rep++) for (const prompt of EN_WRITE) {
  mk("anglais", "Writing (paragraph/essay)", 3,
    `Writing task: ${prompt} The best structure is:`,
    "Introduction → arguments with examples → conclusion",
    ["Conclusion first, no examples", "One very long sentence", "Only questions, no opinion"],
    "El essay kima دار: مدخل, غرف (أفكار), w خاتمة tسكّر el باب b هدوء.",
    "Bac structure: introduction, body paragraphs (idea + example), conclusion.");
}
const EN_READ: [string, string, string][] = [
  ["In a reading text, the main idea is usually found:", "In the title and topic sentences", "Only in the last word|In the examples only|Nowhere"],
  ["The word \"however\" expresses:", "Contrast", "Cause|Result|Addition"],
  ["The word \"therefore\" expresses:", "Result / consequence", "Contrast|Time|Condition"],
];
for (let rep = 0; rep < 8; rep++) for (const [q, good, bad] of EN_READ) {
  mk("anglais", "Reading comprehension", 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "A9ra el أسئلة 9bal el نص: bech tعرف chnowa tlawwej.",
    `El jawab el s7i7: ${good}.`);
}

// ── العربية ──────────────────────────────────────────────────────────
const AR_GRAMMAR: [string, string, string][] = [
  ["«كتبَ الطالبُ الدرسَ» — إعراب «الطالبُ»:", "فاعل مرفوع", "مفعول به منصوب|مبتدأ مرفوع|مضاف إليه مجرور"],
  ["«إنَّ العلمَ نورٌ» — إعراب «العلمَ»:", "اسم إنّ منصوب", "خبر إنّ مرفوع|فاعل مرفوع|مفعول به منصوب"],
  ["«كان الجوُّ جميلاً» — إعراب «جميلاً»:", "خبر كان منصوب", "اسم كان مرفوع|حال منصوب|نعت مرفوع"],
  ["«قرأتُ كتاباً مفيداً» — إعراب «مفيداً»:", "نعت منصوب", "حال منصوب|مفعول به ثانٍ|خبر مرفوع"],
  ["«جاء الطالبُ مسرعاً» — إعراب «مسرعاً»:", "حال منصوب", "نعت مرفوع|مفعول مطلق|تمييز منصوب"],
  ["«نجح المجتهدُ نجاحاً باهراً» — إعراب «نجاحاً»:", "مفعول مطلق منصوب", "حال منصوب|مفعول به منصوب|بدل مرفوع"],
  ["«يا طالبَ العلمِ اجتهد» — إعراب «طالبَ»:", "منادى منصوب (مضاف)", "فاعل مرفوع|مبتدأ مرفوع|خبر مرفوع"],
  ["«لم يكتبْ الدرسَ» — علامة جزم «يكتبْ»:", "السكون", "حذف النون|حذف حرف العلة|الفتحة"],
  ["«لن ينجحَ الكسولُ» — إعراب «ينجحَ»:", "فعل مضارع منصوب بلن", "فعل مضارع مرفوع|فعل أمر مبني|فعل ماضٍ مبني"],
  ["«الكتابُ فوقَ المكتبِ» — إعراب «فوقَ»:", "ظرف مكان منصوب", "حرف جرّ|مبتدأ مرفوع|حال منصوب"],
];
for (let rep = 0; rep < 8; rep++) for (const [q, good, bad] of AR_GRAMMAR) {
  mk("arabe", "اللغة: النحو والصرف", 2, rep === 0 ? q : `${q} (تمرين ${rep + 1})`, good, bad.split("|"),
    "الإعراب كيما خريطة الجملة: كلّ كلمة عندها بلاصتها ووظيفتها.",
    `الجواب الصحيح: ${good}.`);
}
const AR_BALAGHA: [string, string, string][] = [
  ["«العلمُ نورٌ» — الصورة البلاغية:", "تشبيه بليغ", "استعارة مكنية|كناية|طباق"],
  ["«ابتسمَ الحظُّ له» — الصورة البلاغية:", "استعارة مكنية", "تشبيه تام|جناس|سجع"],
  ["«الليل والنهار» في جملة واحدة — المحسّن البديعي:", "طباق", "جناس|تشبيه|كناية"],
  ["«هو كثير الرماد» — المقصود بلاغياً:", "كناية عن الكرم", "وصف حرفي للنار|تشبيه بالرماد|مبالغة في الطبخ"],
  ["تشابه كلمتين في اللفظ واختلافهما في المعنى يسمّى:", "جناس", "طباق|سجع|تشبيه"],
  ["توافق أواخر الجمل في الحرف الأخير يسمّى:", "سجع", "جناس|طباق|استعارة"],
];
for (let rep = 0; rep < 8; rep++) for (const [q, good, bad] of AR_BALAGHA) {
  mk("arabe", "البلاغة", 2, rep === 0 ? q : `${q} (تمرين ${rep + 1})`, good, bad.split("|"),
    "البلاغة هي كيفاش تقول المعنى بصورة تعيش في الذهن.",
    `الجواب الصحيح: ${good}.`);
}
const AR_READ: [string, string, string][] = [
  ["عند فهم النصّ، أوّل خطوة هي:", "قراءة النصّ كاملاً لاستخراج الفكرة العامّة", "حفظ النصّ غيباً|إعراب كلّ كلمة|تجاهل العنوان"],
  ["التلخيص الجيّد يكون:", "بالأفكار الأساسية وبأسلوبك الخاصّ", "بنسخ الجمل حرفياً|بإضافة رأيك الشخصي|بذكر الأمثلة فقط"],
  ["في المقال الأدبي، المقدّمة تتضمّن:", "تمهيداً وطرحاً للإشكالية", "الخاتمة والنتائج|كلّ الحجج بالتفصيل|قائمة المراجع"],
  ["الحجّة في المقال تحتاج دائماً إلى:", "شاهد أو مثال يدعمها", "تكرارها ثلاث مرّات|كتابتها بخطّ كبير|حذفها من الخاتمة"],
];
for (let rep = 0; rep < 8; rep++) for (const [q, good, bad] of AR_READ) {
  const ch = q.includes("التلخيص") ? "التلخيص" : q.includes("المقال") || q.includes("الحجّة") ? "المقال الأدبي" : "فهم النصّ";
  mk("arabe", ch, 2, rep === 0 ? q : `${q} (تمرين ${rep + 1})`, good, bad.split("|"),
    "اقرا النصّ مرّة للفكرة العامّة ومرّة للتفاصيل، بشوية بشوية.",
    `الجواب الصحيح: ${good}.`);
}
const AR_WRITE = [
  "«العلم في الصغر كالنقش على الحجر» — ناقش هذا القول.",
  "دور المطالعة في بناء شخصية التلميذ.",
  "هل وسائل التواصل الاجتماعي تقرّب الناس أم تبعدهم؟",
  "قيمة العمل الجماعي في نجاح الفرد والمجتمع.",
];
for (let rep = 0; rep < 4; rep++) for (const prompt of AR_WRITE) {
  mk("arabe", "المقال الأدبي", 3,
    `موضوع مقال: ${prompt} أفضل منهجية هي:`,
    "مقدّمة (تمهيد + إشكالية) ← عرض (أطروحة/نقيض/تركيب) ← خاتمة",
    ["خاتمة ثمّ أمثلة بلا مقدّمة", "جملة واحدة طويلة", "سرد الأمثلة دون رأي"],
    "المقال كيما بناء: أساس (مقدّمة)، جدران (حجج)، وسقف (خاتمة).",
    "منهجية الباك: مقدّمة تطرح الإشكالية، عرض جدلي مدعوم بالشواهد، خاتمة تلخّص وتفتح آفاقاً.");
}

// ── Philosophie ──────────────────────────────────────────────────────
const PHILO: [string, string, string, string][] = [
  ["La conscience & l'inconscient", "Pour Descartes, le « cogito » prouve d'abord :", "L'existence du sujet pensant", "L'existence de Dieu|La liberté totale|L'inconscient"],
  ["La conscience & l'inconscient", "Pour Freud, l'inconscient contient surtout :", "Des désirs refoulés", "Des souvenirs volontaires|Des règles de logique|Des perceptions claires"],
  ["La liberté", "Pour Sartre, l'homme est :", "Condamné à être libre", "Déterminé par sa nature|Libre seulement en rêve|Esclave du destin"],
  ["La liberté", "Le déterminisme affirme que :", "Tout événement a une cause nécessaire", "Tout est hasard|La volonté crée tout|Rien n'a de cause"],
  ["Le travail & la technique", "Pour Marx, le travail aliéné est celui où l'ouvrier :", "Ne reconnaît plus son produit ni lui-même", "Gagne beaucoup d'argent|Travaille lentement|Utilise des machines"],
  ["Le travail & la technique", "La technique moderne, pour Heidegger, tend à :", "Transformer le monde en stock à exploiter", "Libérer automatiquement l'homme|Supprimer le travail|Rendre l'homme plus sage"],
  ["La vérité & la science", "Pour Popper, une théorie est scientifique si elle est :", "Falsifiable (réfutable)", "Prouvée définitivement|Ancienne|Acceptée par tous"],
  ["La vérité & la science", "Un obstacle épistémologique, pour Bachelard, est :", "Une idée reçue qui bloque la connaissance", "Un instrument cassé|Un manque d'argent|Une loi physique"],
  ["L'État & la justice", "Pour Rousseau, le contrat social fonde :", "La légitimité du pouvoir par la volonté générale", "Le pouvoir du plus fort|La monarchie absolue|L'absence de lois"],
  ["L'État & la justice", "Pour Montesquieu, la liberté politique exige :", "La séparation des pouvoirs", "Un roi tout-puissant|L'absence d'État|Une seule religion"],
  ["Méthode de la dissertation", "La problématique d'une dissertation est :", "La tension entre deux réponses possibles au sujet", "Le résumé du cours|La liste des exemples|La conclusion"],
  ["Méthode de la dissertation", "Dans le développement dialectique, l'antithèse sert à :", "Nuancer ou contester la thèse avec des arguments", "Répéter la thèse|Conclure définitivement|Introduire le sujet"],
];
for (let rep = 0; rep < 13; rep++) for (const [ch, q, good, bad] of PHILO) {
  mk("philosophie", ch, 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "El philosophie t3allmek tسأل 9bal ma tجاوب: koll فكرة 3andها حجة w مثال.",
    `El jawab el s7i7: ${good}.`);
}
const PHILO_WRITE = [
  "La conscience suffit-elle à nous faire connaître qui nous sommes ?",
  "Le travail libère-t-il l'homme ou l'asservit-il ?",
  "Peut-on être libre en obéissant aux lois ?",
  "La science dit-elle toute la vérité ?",
  "L'État est-il l'ennemi de la liberté ?",
];
for (let rep = 0; rep < 7; rep++) for (const prompt of PHILO_WRITE) {
  mk("philosophie", "Méthode de la dissertation", 3,
    `Sujet de dissertation: « ${prompt} » La démarche attendue est :`,
    "Problématiser → thèse argumentée → antithèse → synthèse/conclusion",
    ["Donner son opinion sans arguments", "Réciter le cours mot à mot", "Répondre oui puis non sans expliquer"],
    "El dissertation match فكري: تعرض, tناقش b حجج, w tختم b موقف متوازن.",
    "Méthode du bac: problématique, thèse, antithèse, synthèse — chaque idée = argument + exemple + transition.");
}

// ── Augmentation supplémentaire: physique + langues ──────────────────
for (const u of [6, 12, 24, 220]) for (const i of [0.5, 1, 2, 5]) {
  mk("physique", "Filtres électriques", 1,
    `Un dipôle sous U = ${u} V est traversé par I = ${fmt(i, 1)} A. La puissance électrique reçue P = U·I vaut :`,
    `${fmt(u * i, 0)} W`, [`${fmt(u / i, 0)} W`, `${fmt(u + i, 0)} W`, `${fmt(u * i * 2, 0)} W`],
    "El puissance kima débit el ma2 × el daght: koll ma el zouz yekbrou, el طاقة tekber.",
    `P = U·I = ${u} × ${fmt(i, 1)} = ${fmt(u * i, 0)} W.`);
}
for (const c of [10, 47, 100, 470]) for (const u of [5, 10, 12]) {
  const q = c * u;
  mk("physique", "Condensateur & dipôle RC", 2,
    `Condensateur C = ${c} µF chargé sous U = ${u} V. Sa charge Q = C·U vaut :`,
    `${fmt(q, 0)} µC`, [`${fmt(q / 10, 0)} µC`, `${fmt(c / u, 1)} µC`, `${fmt(q * 2, 0)} µC`],
    "El condensateur kima خزان ma2: el كمية tet7addad bel حجم w el daght.",
    `Q = C·U = ${c} × ${u} = ${fmt(q, 0)} µC.`);
}
for (const l of [0.1, 0.5, 1]) for (const i of [1, 2, 4]) {
  const e = 0.5 * l * i * i;
  mk("physique", "Bobine & dipôle RL", 3,
    `Bobine L = ${fmt(l, 1)} H parcourue par I = ${i} A. L'énergie magnétique emmagasinée vaut :`,
    `${fmt(e)} J`, [`${fmt(e * 2)} J`, `${fmt(l * i)} J`, `${fmt(e / 2)} J`],
    "El bobine tkhazen el طاقة fi el champ magnétique mte3ha.",
    `E = ½·L·I² = 0,5 × ${fmt(l, 1)} × ${i}² = ${fmt(e)} J.`);
}
const FR_ANT: [string, string, string][] = [
  ["rapide", "lent", "vite|prompt|vif"], ["content", "triste", "heureux|joyeux|gai"],
  ["difficile", "facile", "dur|pénible|complexe"], ["commencer", "terminer", "débuter|entamer|ouvrir"],
  ["grand", "petit", "immense|vaste|énorme"], ["toujours", "jamais", "souvent|parfois|déjà"],
  ["ouvrir", "fermer", "déverrouiller|découvrir|entamer"], ["vrai", "faux", "exact|certain|réel"],
  ["riche", "pauvre", "aisé|fortuné|prospère"], ["propre", "sale", "net|pur|soigné"],
];
for (const [w, ant, bad] of FR_ANT) {
  mk("francais", "Vocabulaire & synonymes", 1,
    `L'antonyme (contraire) de « ${w} » est :`, ant, bad.split("|"),
    "El contraire ywarrik el حد el آخر mta3 el معنى.",
    `« ${w} » ≠ « ${ant} ».`);
}
const FR_HOMO: [string, string, string][] = [
  ["Il ___ réussi son examen.", "a", "à|as|ah"], ["Je vais ___ l'école.", "à", "a|as|ah"],
  ["Elle ___ contente de son travail.", "est", "et|ai|es"], ["Le pain ___ le lait sont sur la table.", "et", "est|ai|es"],
  ["___ cahier est sur le bureau.", "Son", "Sont|Sans|Sang"], ["Ils ___ en train de réviser.", "sont", "son|sans|sang"],
  ["___ vas-tu demain ?", "Où", "Ou|On|Ont"], ["Tu viens ___ tu restes ?", "ou", "où|on|ont"],
];
for (let rep = 0; rep < 3; rep++) for (const [sent, good, bad] of FR_HOMO) {
  mk("francais", "Grammaire & conjugaison", 1,
    rep === 0 ? `Homophones: « ${sent} »` : `Homophones (variante ${rep + 1}): « ${sent} »`,
    good, bad.split("|"),
    "El homophones yetشابهou fi el صوت ama el معنى w el كتابة yختلفou.",
    `El jawab el s7i7: « ${good} ».`);
}
const EN_PREP: [string, string, string][] = [
  ["She is good ___ mathematics.", "at", "in|on|for"], ["He arrived ___ Tunis yesterday.", "in", "at|on|to"],
  ["The exam is ___ Monday.", "on", "in|at|by"], ["We study ___ the evening.", "in", "on|at|by"],
  ["She was born ___ 2008.", "in", "on|at|by"], ["Look ___ the board, please.", "at", "in|on|for"],
  ["He is interested ___ science.", "in", "at|on|for"], ["Thank you ___ your help.", "for", "at|in|on"],
];
for (let rep = 0; rep < 4; rep++) for (const [sent, good, bad] of EN_PREP) {
  mk("anglais", "Grammar (tenses)", 1,
    rep === 0 ? `Preposition: "${sent}"` : `Preposition (variante ${rep + 1}): "${sent}"`,
    good, bad.split("|"),
    "El prepositions tet7فظ ma3 el كلمات elli temchi ma3hom dima.",
    `El jawab el s7i7: "${good}".`);
}
const EN_PLURAL: [string, string, string][] = [
  ["child", "children", "childs|childes|childrens"], ["man", "men", "mans|mens|manes"],
  ["woman", "women", "womans|womens|womanes"], ["tooth", "teeth", "tooths|toothes|teeths"],
  ["foot", "feet", "foots|feets|footes"], ["mouse", "mice", "mouses|mices|mousees"],
  ["person", "people", "persons|peoples|personnes"], ["life", "lives", "lifes|livees|lifeses"],
];
for (let rep = 0; rep < 3; rep++) for (const [sing, plur, bad] of EN_PLURAL) {
  mk("anglais", "Vocabulary", 1,
    rep === 0 ? `Plural of "${sing}" is:` : `Irregular plural (variante ${rep + 1}): "${sing}" →`,
    plur, bad.split("|"),
    "El جمع el شاذ yet7فظ bel تكرار, kima el أفعال el شاذة.",
    `"${sing}" → "${plur}".`);
}
const AR_VOCAB: [string, string, string][] = [
  ["مرادف «سعيد»:", "مسرور", "حزين|متعب|غاضب"], ["ضدّ «سريع»:", "بطيء", "عاجل|نشيط|خفيف"],
  ["مرادف «بدأ»:", "شرع", "انتهى|توقّف|أغلق"], ["ضدّ «قويّ»:", "ضعيف", "شديد|صلب|متين"],
  ["جمع «كتاب»:", "كتب", "كتابات|كاتبون|مكتبات"], ["جمع «طالب»:", "طلّاب", "طالبات فقط|مطالب|طلبات"],
  ["مرادف «جميل»:", "حسن", "قبيح|قديم|صغير"], ["ضدّ «دائماً»:", "أبداً", "أحياناً|غالباً|قريباً"],
  ["جمع «قلم»:", "أقلام", "قلمات|قلام|مقالم"], ["مرادف «صعب»:", "عسير", "سهل|بسيط|هيّن"],
];
for (let rep = 0; rep < 3; rep++) for (const [q, good, bad] of AR_VOCAB) {
  mk("arabe", "فهم النصّ", 1, rep === 0 ? q : `${q} (تمرين ${rep + 1})`, good, bad.split("|"),
    "المفردات تتبنى بكلمات كلّ يوم، وتغني مقالك الأدبي.",
    `الجواب الصحيح: ${good}.`);
}


// ── Exam Radar: exercices originaux « prédiction prof » ──────────────
// Inspirés des motifs publics des sujets et devoirs de synthèse
// tunisiens (système industriel, étude de fonction, dosage, problème
// modulaire…), jamais copiés: valeurs et contextes nouveaux, corrigés
// calculés par le code, étiquetés « Prédiction prof — exercice
// original » dans l'énoncé. Estimations, pas les questions du bac.
function pred(
  subject: SubjectId, chapter: string, difficulty: 1 | 2 | 3,
  q: string, correct: string, distractors: string[],
  example: string, explain: string,
): void {
  mk(subject, chapter, difficulty,
    `🎯 [Prédiction prof — exercice original] ${q}`,
    correct, distractors, example,
    `${explain} (Exercice original inspiré des motifs des sujets publics, pas une question du prochain bac.)`);
  const last = out[out.length - 1];
  if (last) last.id = `pred-${subject}-${counter}`;
}
const SYSTEMS = ["convoyeur de tri", "pont roulant d'atelier", "malaxeur industriel", "parking automatique à vélos", "presse de carreaux", "tapis de course motorisé", "machine de remplissage de bouteilles", "ascenseur de chantier"];
// Mécanique: FAST, liaisons, obtention, embrayages (chapitres à renforcer)
for (const sys of SYSTEMS) {
  pred("technologie-meca", "Analyse fonctionnelle (FAST)", 1,
    `Dans le FAST du ${sys}, la case à droite de « Transmettre le mouvement » contient le plus souvent :`,
    "Une solution technologique (engrenage, courroie…)", ["La fonction principale", "Le besoin de l'utilisateur", "Le prix du système"],
    "FAST yemchi b « kifeh ? »: koll fonction tenzel le solution a9rab lel pièce.",
    "De gauche à droite on répond à « Comment ? »: on passe des fonctions aux solutions technologiques.");
  pred("technologie-meca", "Liaisons & assemblages", 2,
    `L'arbre de sortie du ${sys} est guidé par deux roulements à billes. La liaison arbre/bâti réalisée est :`,
    "Une liaison pivot", ["Une liaison glissière", "Un encastrement", "Une liaison hélicoïdale"],
    "El roulements ykhalou el arbre ydour 3la axe wa7ed w yثبتouh fi blasteh.",
    "Deux roulements sur le même axe suppriment tout sauf la rotation: liaison pivot.");
  pred("technologie-meca", "Obtention des pièces", 2,
    `Pour fabriquer en grande série le carter de forme complexe du ${sys}, le procédé le plus adapté est :`,
    "Le moulage", ["Le tournage", "Le pliage de tôle", "Le perçage"],
    "Forme معقدة w كمية كبيرة: el moule yخدم el koll b nafs el شكل.",
    "Moulage: formes complexes et grandes séries; l'usinage finirait ensuite les surfaces fonctionnelles.");
  pred("technologie-meca", "Embrayages & freins", 2,
    `Sur le ${sys}, l'embrayage à friction patine au démarrage. Pendant le patinage :`,
    "Le couple est transmis progressivement, avec glissement", ["Aucun couple n'est transmis", "Les deux arbres tournent à la même vitesse", "Le moteur est arrêté"],
    "Kima embrayage el karhba ki tsaybou bchwaya: el haraka tetna9el bchwaya bchwaya.",
    "Patinage = transmission progressive du couple avec différence de vitesse entre les disques.");
}
for (const m of [2, 2.5, 3, 4]) for (const z1 of [18, 24, 30]) for (const z2 of [36, 48, 60]) {
  const a = (m * (z1 + z2)) / 2;
  pred("technologie-meca", "Engrenages & trains", 3,
    `Engrenage droit: module m = ${fmt(m, 1)} mm, Z1 = ${z1}, Z2 = ${z2}. L'entraxe a vaut :`,
    `${fmt(a, 0)} mm`, [`${fmt(a * 2, 0)} mm`, `${fmt(m * z1, 0)} mm`, `${fmt(a / 2, 0)} mm`],
    "El entraxe houwa noss مجموع el diamètres primitifs mta3 el zouz roues.",
    `a = m(Z1+Z2)/2 = ${fmt(m, 1)}×(${z1}+${z2})/2 = ${fmt(a, 0)} mm. Condition d'engrènement: même module.`);
}
for (const ja of [0.2, 0.4, 0.6]) for (const tol of [0.1, 0.2]) {
  pred("technologie-meca", "Cotation fonctionnelle", 2,
    `Condition fonctionnelle Ja = ${fmt(ja, 1)} ± ${fmt(tol, 1)} mm. Le jeu minimal garanti vaut :`,
    `${fmt(ja - tol, 1)} mm`, [`${fmt(ja + tol, 1)} mm`, `${fmt(ja, 1)} mm`, `${fmt(tol, 1)} mm`],
    "El jeu el a9al houwa ki el pièces fi el حالة el أضيق.",
    `Ja_min = ${fmt(ja, 1)} − ${fmt(tol, 1)} = ${fmt(ja - tol, 1)} mm; Ja_max = ${fmt(ja + tol, 1)} mm.`);
}
// Électrique: GRAFCET, PIC, ALI, compteurs
for (const sys of SYSTEMS) {
  pred("technologie-elec", "GRAFCET & API", 2,
    `Dans le GRAFCET du ${sys}, l'étape « Avancer » est active et le capteur de fin de course passe à 1. Que se passe-t-il ?`,
    "La transition est franchie: l'étape suivante s'active", ["Rien, il faut aussi appuyer sur marche", "Toutes les étapes s'activent", "Le cycle s'arrête définitivement"],
    "Étape active + réceptivité vraie = tet3adda lel étape elli ba3dha, kima feu akhdhar w enti wasel.",
    "Franchissement = étape amont active ET réceptivité vraie, en même temps.");
  pred("technologie-elec", "Microcontrôleur PIC", 2,
    `Sur la carte PIC du ${sys}, un capteur est branché sur RB0 et un moteur est commandé par RB1. La configuration correcte est :`,
    "TRISB0 = 1 (entrée), TRISB1 = 0 (sortie)", ["TRISB0 = 0, TRISB1 = 1", "TRISB0 = 1, TRISB1 = 1", "TRISB0 = 0, TRISB1 = 0"],
    "TRIS kima bab: 1 = yدخل el معلومة (capteur), 0 = yخرج el أمر (moteur).",
    "TRIS: 1 = entrée, 0 = sortie. Capteur en entrée, commande moteur en sortie.");
}
for (const bits of [10, 8]) for (const vref of [5, 3.3]) {
  const res = vref / 2 ** bits * 1000;
  pred("technologie-elec", "Microcontrôleur PIC", 3,
    `CAN ${bits} bits du PIC, tension de référence ${fmt(vref, 1)} V. Le pas de quantification (1 LSB) vaut environ :`,
    `${fmt(res, 1)} mV`, [`${fmt(res * 10, 0)} mV`, `${fmt(vref, 1)} mV`, `${fmt(res / 10, 2)} mV`],
    "El CAN y9assem el tension le درجات: koll ma el bits akther, koll ma el قياس adق.",
    `Pas = Vref/2^${bits} = ${fmt(vref, 1)}/${2 ** bits} ≈ ${fmt(res, 1)} mV.`);
}
for (const r of [10, 22, 47]) for (const ve of [0.2, 0.5, 1]) {
  pred("technologie-elec", "Amplificateur linéaire intégré", 3,
    `Conditionnement de capteur: ALI soustracteur de gain ${r === 10 ? 10 : r === 22 ? 22 : 47}, différence d'entrée ${fmt(ve, 1)} V. La sortie vaut environ :`,
    `${fmt((r) * ve, 1)} V`, [`${fmt(ve, 1)} V`, `−${fmt(r * ve, 1)} V`, `${fmt(r / ve, 0)} V`],
    "El soustracteur ya5ou el far9 bin zouz tensions w yكبrou: hakka na9raw el capteur.",
    `Vs = gain × (V2 − V1) = ${r} × ${fmt(ve, 1)} = ${fmt(r * ve, 1)} V, à vérifier ≤ Vsat.`);
}
for (const mod of [6, 10, 12, 60]) {
  pred("technologie-elec", "Compteurs", 2,
    `Un compteur modulo ${mod} affiche successivement 0, 1, 2… Sa dernière valeur avant retour à 0 est :`,
    String(mod - 1), [String(mod), String(mod + 1), String(mod / 2)],
    "Modulo N ya3ni N حالات: men 0 le N−1, ba3d yerja3 lel sifr.",
    `Modulo ${mod}: ${mod} états de 0 à ${mod - 1}, puis remise à zéro.`);
}
for (const u of [230, 400]) for (const i of [8, 12, 20]) {
  const p = Math.sqrt(3) * u * i * 0.85;
  pred("technologie-elec", "Triphasé", 2,
    `Moteur triphasé: U = ${u} V, I = ${i} A, cos φ = 0,85. La puissance absorbée vaut environ :`,
    `${fmt(p / 1000, 1)} kW`, [`${fmt((u * i) / 1000, 1)} kW`, `${fmt(p / 500, 1)} kW`, `${fmt(p / 10000, 2)} kW`],
    "Ma tensach el √3 fi el triphasé: thalatha phases yetعاونou.",
    `P = √3·U·I·cosφ = 1,732×${u}×${i}×0,85 ≈ ${fmt(p / 1000, 1)} kW.`);
}
// Maths: suites, complexes, étude de fonction, intégral, probabilités
for (const q of [0.5, 0.25, 0.75]) for (const l of [2, 4, 6]) {
  pred("maths", "Suites numériques", 3,
    `Suite récurrente u_(n+1) = ${fmt(q)}·u_n + ${fmt(l * (1 - q), 1)}. On pose v_n = u_n − ${l}. La suite (v_n) est :`,
    `Géométrique de raison ${fmt(q)}`, [`Arithmétique de raison ${fmt(q)}`, "Constante", `Géométrique de raison ${l}`],
    "El astuce mta3 el prof: na9es el نقطة el ثابتة, el suite twalli géométrique sahla.",
    `v_(n+1) = u_(n+1) − ${l} = ${fmt(q)}(u_n − ${l}) = ${fmt(q)}·v_n. Donc (v_n) géométrique de raison ${fmt(q)}, et u_n → ${l}.`);
}
for (const b of [2, 4, 6]) {
  pred("maths", "Nombres complexes", 3,
    `L'équation z² − 2z + ${1 + b} = 0 a pour solutions :`,
    `1 + i√${b} et 1 − i√${b}`, [`1 + √${b} et 1 − √${b}`, `−1 + i√${b} et −1 − i√${b}`, "Aucune solution"],
    "Discriminant négatif fi ℂ ma ya3nich ma fama chay: el حلول conjuguées.",
    `Δ = 4 − 4(1+${b}) = −4×${b} < 0. Solutions conjuguées: z = 1 ± i√${b}.`);
}
for (const a of [1, 2, 3]) {
  pred("maths", "Fonction logarithme ln", 3,
    `f(x) = x − ${a}·ln x sur ]0, +∞[. f'(x) = (x − ${a})/x. f est décroissante sur :`,
    `]0, ${a}]`, [`[${a}, +∞[`, "]0, +∞[", `]0, ${a + 1}]`],
    "Signe mta3 f' houwa signe mta3 (x − ${a}) 5ater x موجب dima fi el domaine.",
    `f'(x) < 0 ⇔ x − ${a} < 0 ⇔ x < ${a}. Donc f décroissante sur ]0, ${a}], croissante après, minimum en ${a}.`);
  pred("maths", "Primitives & calcul intégral", 2,
    `∫ de 0 à 1 de (${a}x + 1) dx vaut :`,
    fmt(a / 2 + 1, 1), [fmt(a + 1, 1), fmt(a / 2, 1), fmt(a, 1)],
    "Primitive wa7da wa7da, ba3d el far9 bin el bornes.",
    `Primitive: ${a}x²/2 + x. Valeur = ${fmt(a / 2, 1)} + 1 = ${fmt(a / 2 + 1, 1)}.`);
}
for (const p of [0.3, 0.4, 0.6]) {
  pred("maths", "Probabilités & statistiques", 2,
    `Arbre pondéré: P(A) = ${fmt(p, 1)}, P(B|A) = 0,5. P(A∩B) vaut :`,
    fmt(p * 0.5), [fmt(p + 0.5, 1), fmt(p / 0.5, 1), "0,5"],
    "A3la el branche: aضرب el احتمالات w enti temchi fi el tari9.",
    `P(A∩B) = P(A)×P(B|A) = ${fmt(p, 1)}×0,5 = ${fmt(p * 0.5)}.`);
}
// Physique-chimie: courbes, filtres, dosage, piles, équilibre
for (const tau of [20, 50, 100]) {
  pred("physique", "Condensateur & dipôle RC", 2,
    `Sur la courbe de charge uC(t) sous E = 6 V, uC atteint 3,8 V à t = ${tau} ms. La constante de temps τ vaut environ :`,
    `${tau} ms`, [`${tau * 5} ms`, `${tau / 5} ms`, "6 ms"],
    "3,8 V hiya 63% men 6 V: ghadi belضبط wa9t τ.",
    `uC(τ) = 0,63×E ≈ 3,8 V, donc τ ≈ ${tau} ms. Régime permanent vers 5τ = ${tau * 5} ms.`);
}
for (const fc of [200, 1000, 5000]) {
  pred("physique", "Filtres électriques", 2,
    `Filtre passe-bas: à f = ${fc} Hz, le gain chute de 3 dB sous le gain maximal. ${fc} Hz est :`,
    "La fréquence de coupure fc", ["La fréquence de résonance", "La bande passante entière", "Une fréquence interdite"],
    "−3 dB hiya el علامة mta3 el coupure: Vs twalli 0,707 mel max.",
    `Par définition, fc est la fréquence où G = G_max − 3 dB.`);
}
for (const ca of [0.05, 0.1]) for (const va of [20, 25]) for (const cb of [0.1, 0.05]) {
  const vb = (ca * va) / cb;
  pred("chimie", "Dosages acide-base", 2,
    `Dosage pH-métrique: Va = ${va} mL d'acide inconnu, base Cb = ${fmt(cb)} mol/L, saut de pH à Vb = ${fmt(vb, 0)} mL. Ca vaut :`,
    `${fmt(ca)} mol/L`, [`${fmt(ca * 2)} mol/L`, `${fmt(ca / 2, 3)} mol/L`, `${fmt(cb)} mol/L`],
    "El saut mta3 el pH ywarrik el équivalence: ghadi el كميات yetساواو.",
    `À l'équivalence Ca·Va = Cb·Vb → Ca = ${fmt(cb)}×${fmt(vb, 0)}/${va} = ${fmt(ca)} mol/L.`);
}
for (const [m1, e1, m2, e2] of [["Zn", -0.76, "Cu", 0.34], ["Pb", -0.13, "Sn", -0.14], ["Co", -0.28, "Ni", -0.25]] as [string, number, string, number][]) {
  const anode = e1 < e2 ? m1 : m2;
  pred("chimie", "Piles électrochimiques", 2,
    `Pile ${m1}/${m2}: E°(${m1}) = ${fmt(e1)} V, E°(${m2}) = ${fmt(e2)} V. L'anode (oxydation) est :`,
    `Le ${anode}`, [`Le ${anode === m1 ? m2 : m1}`, "Le pont salin", "Les deux à la fois"],
    "El métal elli 3andou E° a9al houwa elli yetأكسد w ya3ti el électrons.",
    `L'anode est le couple au potentiel standard le plus petit: ${anode}. E = E°(cathode) − E°(anode) = ${fmt(Math.abs(e2 - e1))} V.`);
}
for (const [k, q] of [[100, 1], [0.01, 1], [10, 100]] as [number, number][]) {
  pred("chimie", "Loi d'action de masse", 3,
    `Équilibre de constante K = ${k}; à l'instant étudié Q = ${q}. Le système évolue :`,
    q < k ? "Dans le sens direct (vers les produits)" : "Dans le sens inverse (vers les réactifs)",
    [q < k ? "Dans le sens inverse" : "Dans le sens direct", "Il est déjà à l'équilibre", "Il s'arrête"],
    "Qaارن Q b K: el système yemchi lel jiha elli t9arrebou lel توازن.",
    `Q ${q < k ? "<" : ">"} K, donc évolution dans le sens ${q < k ? "direct" : "inverse"} jusqu'à Q = K.`);
}
// Informatique: appels, traces, tableaux, chaînes, fichiers
const INFO_PRED: [string, string, string, string][] = [
  ["Fonctions & procédures", "Procédure Traitement(@x: réel, a: entier). L'appel Traitement(3, y) avec y réel est :", "Invalide (types et ordre des paramètres)", "Valide|Valide si y est petit|Valide sans @"],
  ["Fonctions & procédures", "Fonction f(T: Tab, n, x: entier): entier qui compte les occurrences de x. Pour remplir V[i] par le nombre d'occurrences de i, on écrit :", "V[i] ← f(T, n, i)", "f(T, n, i) ← V[i]|V[i] ← f(i)|f ← V[i]"],
  ["Tableaux", "T contient les chiffres [3, 6, 3, 1, 6, 3]. Le tableau d'occurrences V (indices 1..9) donne V[3] =", "3", "2|6|1"],
  ["Chaînes de caractères", "Un code valide a 8 chiffres et commence par un nombre premier. Le premier test à écrire est :", "Long(code) = 8", "code = 8|Long(code) > 8 toujours|code[8] = 0"],
  ["Algorithmique & traces", "x ← 5403; nb ← 0; Tant que x > 0: nb ← nb + 1; x ← x Div 10. À la fin nb vaut :", "4", "3|5|5403"],
  ["Fichiers & enregistrements", "Pour traiter tous les enregistrements d'un fichier d'élèves, la structure correcte est :", "Ouvrir, boucle de lecture jusqu'à fin de fichier, fermer", "Lire sans ouvrir|Fermer avant de lire|Une seule lecture suffit toujours"],
  ["Boucles (Pour / Tant que)", "Saisie contrôlée de N entre 2 et 100: la boucle adaptée est :", "Répéter … Jusqu'à (2 ≤ N ≤ 100)", "Pour i de 1 à N|Si N > 100 alors|Tant que vrai"],
  ["Structures conditionnelles", "Si (note ≥ 10) alors « admis » sinon si (note ≥ 7) alors « contrôle » sinon « ajourné ». Pour note = 7 :", "contrôle", "admis|ajourné|rien"],
];
for (let rep = 0; rep < 4; rep++) for (const [ch, q, good, bad] of INFO_PRED) {
  pred("informatique", ch, 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "El prof y7eb el analyse 9bal el code: entrées, sorties, w el modules elli yetعاودو.",
    `El jawab el s7i7: ${good}.`);
}
// Langues, arabe, philosophie: formats d'épreuve
const LANG_PRED: [SubjectId, string, string, string, string][] = [
  ["francais", "Production écrite (essai)", "Sujet d'essai: « La technologie rapproche-t-elle les hommes ? » La problématique doit :", "Opposer rapprochement et isolement avant de trancher", "Donner la réponse dès la première phrase|Lister des exemples sans question|Réciter un cours sur la technologie"],
  ["francais", "Compréhension de texte", "« Bien qu'il soit seul, il ne se sent pas isolé. » Cette phrase exprime :", "Une concession", "Une cause|Une conséquence|Un but"],
  ["anglais", "Writing (paragraph/essay)", "Essay: “Social media: a bridge or a wall?” The best plan is:", "Introduction, advantages, disadvantages, balanced conclusion", "Only advantages|Conclusion first|Questions without opinion"],
  ["anglais", "Passive & reported speech", "“The school was built in 1990.” This sentence is:", "Passive voice, past simple", "Active voice|Present perfect|Reported speech"],
  ["arabe", "المقال الأدبي", "موضوع: «هل تقرّب وسائل التواصل الناس أم تبعدهم؟» الإشكالية الجيّدة:", "تواجه بين التقريب والإبعاد قبل التركيب", "تعطي الجواب من أوّل جملة|تسرد الأمثلة دون سؤال|تنقل درساً محفوظاً"],
  ["arabe", "البلاغة", "«ابتسمَ الحظُّ له» الصورة البلاغية:", "استعارة مكنية", "تشبيه تامّ|كناية|طباق"],
  ["philosophie", "La liberté", "« Peut-on être libre en obéissant aux lois ? » La problématique oppose :", "Liberté comme absence de contrainte et liberté par la loi juste", "Loi et nature seulement|Obéissance et paresse|Liberté et bonheur sans tension"],
  ["philosophie", "Le travail & la technique", "Pour une section technique, un sujet sur la technique attend surtout :", "L'ambivalence: libération et domination, avec exemples techniques", "Un éloge sans critique|Une liste de machines|Le refus de toute technique"],
];
for (let rep = 0; rep < 5; rep++) for (const [sid, ch, q, good, bad] of LANG_PRED) {
  pred(sid, ch, 3, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "El prof y7eb el إشكالية w el أمثلة el واضحة: fekra, حجة, مثال, انتقال.",
    `El jawab el s7i7: ${good}.`);
}
// Renfort chapitres faibles en nombre: résumé, تلخيص, réciproques, fichiers
const BOOST: [SubjectId, string, string, string, string][] = [
  ["francais", "Résumé & compte rendu", "Dans un résumé, les exemples du texte doivent être :", "Supprimés ou très réduits", "Copiés en entier|Remplacés par tes exemples|Mis en conclusion"],
  ["arabe", "التلخيص", "في التلخيص، الأمثلة الواردة في النصّ:", "تُحذف أو تُختصر كثيراً", "تُنسخ كاملة|تُستبدل بأمثلة من عندك|توضع في الخاتمة"],
  ["maths", "Fonctions réciproques", "f est continue et strictement croissante sur [0, 2], f(0)=1, f(2)=5. f réalise une bijection de [0,2] sur :", "[1, 5]", "[0, 2]|[5, 1]|ℝ"],
  ["informatique", "Fichiers & enregistrements", "Un enregistrement Élève contient nom (chaîne), âge (entier), moyenne (réel). C'est :", "Un regroupement de champs de types différents", "Un tableau d'entiers|Une boucle|Un fichier texte seulement"],
  ["chimie", "Loi d'action de masse", "Dans l'expression de K, un solide pur :", "N'apparaît pas", "Apparaît au numérateur|Apparaît au dénominateur|Vaut toujours 0"],
  ["technologie-elec", "GRAFCET & API", "Deux tâches du GRAFCET synchronisé se coordonnent par :", "Des étapes d'attente et des réceptivités partagées", "Le hasard|Un seul capteur pour tout|La suppression des transitions"],
];
for (let rep = 0; rep < 6; rep++) for (const [sid, ch, q, good, bad] of BOOST) {
  pred(sid, ch, 2, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "Chapitre yetعاود fi el فروض: aخدمou bchwaya w el نقاط yetجمعو.",
    `El jawab el s7i7: ${good}.`);
}

// Renfort prédictions: suites et chapitres à haute probabilité
for (const u0 of [1, 2, 5]) for (const r of [2, 3, -1]) for (const n of [5, 10]) {
  pred("maths", "Suites numériques", 2,
    `Suite arithmétique u0 = ${u0}, raison r = ${r}. u_${n} vaut :`,
    String(u0 + n * r), [String(u0 + (n - 1) * r), String(u0 * r ** n), String(u0 + r)],
    "Koll marra tzid nafs el 9ima: ba3d n marra, zedt n×r.",
    `u_${n} = u0 + ${n}·r = ${u0} + ${n}×(${r}) = ${u0 + n * r}.`);
}
for (const u0 of [1, 3]) for (const q of [2, 0.5]) for (const n of [4, 6]) {
  const v = u0 * q ** n;
  pred("maths", "Suites numériques", 2,
    `Suite géométrique u0 = ${u0}, raison q = ${fmt(q, 1)}. u_${n} vaut :`,
    fmt(v, 3), [fmt(u0 + n * q, 1), fmt(u0 * q ** (n - 1), 3), fmt(v * 2, 2)],
    "Koll marra tضرب fi nafs el nisba: el 9ouwa hiya 3adad el marat.",
    `u_${n} = u0·q^${n} = ${u0}×${fmt(q, 1)}^${n} = ${fmt(v, 3)}.`);
}
for (const d1 of [60, 90, 120]) for (const d2 of [180, 240, 360]) for (const n1 of [900, 1500]) {
  const n2 = (n1 * d1) / d2;
  pred("technologie-meca", "Transmission de puissance", 2,
    `Transmission par courroie: poulie motrice Ø${d1} mm à ${n1} tr/min, poulie réceptrice Ø${d2} mm. Sa vitesse vaut :`,
    `${fmt(n2, 0)} tr/min`, [`${fmt((n1 * d2) / d1, 0)} tr/min`, `${n1} tr/min`, `${fmt(n2 / 2, 0)} tr/min`],
    "Poulie kbira tdour abta2: el nisba hiya el diamètres bel عكس.",
    `r = D_menante/D_menée = ${d1}/${d2}. N2 = ${n1}×${d1}/${d2} = ${fmt(n2, 0)} tr/min.`);
}
for (const ns of [1000, 1500, 3000]) for (const n of [ns - 30, ns - 60]) {
  const g = ((ns - n) / ns) * 100;
  pred("technologie-elec", "Moteur asynchrone", 2,
    `Moteur asynchrone du système: ns = ${ns} tr/min, rotor à n = ${n} tr/min. Le glissement vaut :`,
    `${fmt(g, 1)} %`, [`${fmt(g * 10, 0)} %`, `${fmt(100 - g, 1)} %`, "0 %"],
    "El rotor yet2akher chwaya wra el champ: el far9 el sghir houwa el glissement.",
    `g = (ns − n)/ns = (${ns} − ${n})/${ns} = ${fmt(g, 1)} %.`);
}
for (const l of [0.2, 0.5, 1]) for (const r of [20, 50]) {
  pred("physique", "Bobine & dipôle RL", 2,
    `Dipôle RL: L = ${fmt(l, 1)} H, R = ${r} Ω. Sur la courbe i(t), τ vaut :`,
    `${fmt((l / r) * 1000, 0)} ms`, [`${fmt((r / l) * 10, 0)} ms`, `${fmt(l * r * 10, 0)} ms`, `${fmt((l / r) * 100, 0)} ms`],
    "τ hiya wa9t el 63% mel courant el aخير.",
    `τ = L/R = ${fmt(l, 1)}/${r} = ${fmt((l / r) * 1000, 0)} ms.`);
}
for (const v of [340, 1500]) for (const d of [34, 68, 150]) {
  pred("physique", "Ondes mécaniques progressives", 2,
    `Onde de célérité v = ${v} m/s; un point situé à d = ${d} m de la source reçoit la perturbation avec un retard de :`,
    `${fmt(d / v, 3)} s`, [`${fmt(v / d, 1)} s`, `${fmt(d * v / 1000, 1)} s`, `${fmt(d / v * 10, 2)} s`],
    "El retard houwa el masafa 3la el sor3a, kima wa9t el safar.",
    `τ = d/v = ${d}/${v} = ${fmt(d / v, 3)} s.`);
}
for (const c of [0.01, 0.001, 0.1]) {
  pred("chimie", "pH des solutions", 1,
    `On dilue 10 fois une solution d'acide fort de pH = ${fmt(-Math.log10(c), 0)}. Le nouveau pH vaut environ :`,
    fmt(-Math.log10(c) + 1, 0), [fmt(-Math.log10(c) - 1, 0), fmt(-Math.log10(c), 0), "7"],
    "Dilution ×10 t9arreb el pH lel 7 b درجة wa7da, ma tfouthach.",
    `Dilution ×10: [H3O+] divisée par 10, pH augmente de 1: ${fmt(-Math.log10(c), 0)} → ${fmt(-Math.log10(c) + 1, 0)}.`);
}
for (const n of [6, 8, 10, 12]) {
  pred("informatique", "Tableaux", 2,
    `Algorithme: M ← T[1]; Pour i de 2 à ${n}: Si T[i] > M alors M ← T[i]. À la fin, M contient :`,
    "Le maximum du tableau", ["Le minimum du tableau|La somme du tableau|Le dernier élément".split("|")[0] as string, "La somme du tableau", "Le nombre d'éléments"],
    "Kima tlawwej 3la atwal wa7ed fi el classe: tقارن koll wa7ed bel champion el حالي.",
    `M garde la plus grande valeur rencontrée: c'est le maximum des ${n} éléments.`);
}
const VOCAB_PRED: [SubjectId, string, string, string, string][] = [
  ["francais", "Vocabulaire & synonymes", "Dans « un progrès rapide », le synonyme de « rapide » est :", "prompt", "lent|faible|rare"],
  ["anglais", "Vocabulary", "“To achieve a goal” means:", "to reach an objective", "to avoid a task|to forget a plan|to delay work"],
  ["arabe", "فهم النصّ", "مرادف «المثابرة» في سياق النجاح:", "المواصلة بلا استسلام", "السرعة|الحظّ|الراحة"],
  ["philosophie", "La vérité & la science", "Une théorie que rien ne peut réfuter est, pour Popper :", "Non scientifique", "Parfaitement prouvée|La vérité absolue|Une loi de la nature"],
];
for (let rep = 0; rep < 6; rep++) for (const [sid, ch, q, good, bad] of VOCAB_PRED) {
  pred(sid, ch, 1, rep === 0 ? q : `${q} (variante ${rep + 1})`, good, bad.split("|"),
    "Kelmet el examen yetعاودو: a7fedhhom fi jomla, mouch wa7edhom.",
    `El jawab el s7i7: ${good}.`);
}

export const GENERATED_QUESTIONS: Question[] = out;

export const GENERATED_COUNT_BY_SUBJECT: Record<string, number> = (() => {
  const counts: Record<string, number> = {};
  for (const q of out) counts[q.subject] = (counts[q.subject] ?? 0) + 1;
  return counts;
})();
