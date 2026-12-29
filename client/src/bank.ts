// Prize2Pride Academy — moteur d'exercices paramétriques.
// Chaque modèle ci-dessous génère 10 variantes numériques différentes,
// avec la bonne réponse et la correction calculées par le code (donc
// toujours justes). Modélisés sur le programme 4ème Sciences Techniques
// et le style des sujets de bac ; aucune question officielle copiée.
import type { Question, SubjectId } from "./data";

function fmt(n: number, dec = 2): string {
  const r = Number(n.toFixed(dec));
  return String(r).replace(".", ",");
}
function at<T>(arr: T[], v: number): T {
  return arr[v % arr.length] ?? (arr[0] as T);
}
// Mélange déterministe des choix (même question = même ordre à chaque visite)
function seeded(seed: number): () => number {
  let s = seed * 2654435761 % 4294967296;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

let counter = 0;
function makeQ(
  subject: SubjectId, chapter: string, difficulty: 1 | 2 | 3, q: string,
  correct: string, wrong: string[], example: string, explain: string,
): Question {
  counter += 1;
  const seen = new Set([correct]);
  const distractors: string[] = [];
  for (const w of wrong) {
    if (!seen.has(w) && distractors.length < 3) { seen.add(w); distractors.push(w); }
  }
  let pad = 2;
  while (distractors.length < 3) { distractors.push(`${correct} × ${pad}`); pad += 1; }
  const choices = [correct, ...distractors];
  const rnd = seeded(counter * 7919 + q.length);
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const t = choices[i] as string; choices[i] = choices[j] as string; choices[j] = t;
  }
  return {
    id: `bank-${counter}`, subject, chapter, difficulty, q, choices,
    answer: choices.indexOf(correct), example, explain,
  };
}
function numQ(
  subject: SubjectId, chapter: string, difficulty: 1 | 2 | 3, q: string,
  value: number, unit: string, wrongValues: number[],
  example: string, explain: string, dec = 2,
): Question {
  const u = unit ? ` ${unit}` : "";
  return makeQ(subject, chapter, difficulty, q, `${fmt(value, dec)}${u}`,
    wrongValues.map((w) => `${fmt(w, dec)}${u}`), example, explain);
}

type Template = (v: number) => Question;
const TEMPLATES: Template[] = [
  // ── Génie mécanique ──────────────────────────────────────────────
  (v) => { // engrenage simple
    const z1 = at([12, 15, 18, 20, 24, 25, 30, 16, 21, 27], v);
    const z2 = z1 * at([2, 3, 4, 2.5, 3, 2, 4, 3.5, 2, 3], v);
    const n1 = at([600, 900, 1200, 1000, 750, 1500, 800, 1050, 500, 1350], v);
    const n2 = (n1 * z1) / z2;
    return numQ("technologie-meca", "Engrenages & trains", 1,
      `Un pignon de ${z1} dents tourne à ${n1} tr/min et entraîne une roue de ${z2} dents. La roue tourne à :`,
      n2, "tr/min", [n1 * (z2 / z1), n1, n2 * 2],
      "Kima el vélo: el plateau el sghir ydour barcha, el roue el kbira tdour bchwaya. Akber roue = abta2.",
      `N2 = N1 × Z1/Z2 = ${n1} × ${z1}/${z2} = ${fmt(n2)} tr/min.`);
  },
  (v) => { // train d'engrenages
    const z1 = at([20, 16, 18, 24, 15, 20, 12, 25, 18, 20], v);
    const z2 = z1 * 2, z3 = at([25, 20, 30, 18, 24, 16, 20, 15, 27, 22], v), z4 = z3 * at([2, 3, 2, 2.5, 3, 4, 2.5, 3, 2, 3], v);
    const r = (z1 / z2) * (z3 / z4);
    return numQ("technologie-meca", "Engrenages & trains", 3,
      `Train d'engrenages : Z1=${z1} (menante), Z2=${z2}, Z3=${z3} (menante, même arbre que Z2), Z4=${z4}. Le rapport global N4/N1 vaut :`,
      r, "", [1 / r, r * 2, (z1 / z2) + (z3 / z4)],
      "Koll mar7la tna9es el sor3a, w el mar7lat yetضربou fi b3adhhom, ma yetjem3ouch.",
      `r = (Z1/Z2)×(Z3/Z4) = (${z1}/${z2})×(${z3}/${z4}) = ${fmt(r, 3)}.`, 3);
  },
  (v) => { // couple
    const p = at([1.5, 2.2, 3, 4, 5.5, 7.5, 1.1, 3.7, 11, 0.75], v);
    const n = at([1500, 1440, 3000, 1000, 750, 1500, 2880, 960, 1500, 1400], v);
    const c = (p * 1000) / ((2 * Math.PI * n) / 60);
    return numQ("technologie-meca", "Transmission de puissance", 2,
      `Un moteur fournit P = ${fmt(p)} kW à N = ${n} tr/min. Son couple vaut environ :`,
      c, "N·m", [c * 10, c / 2, (p * 1000) / n],
      "Kima ki t7ell bab th9il: akther sor3a, a9al couple لنفس el puissance.",
      `ω = 2πN/60 = ${fmt((2 * Math.PI * n) / 60, 1)} rad/s. C = P/ω = ${p * 1000}/${fmt((2 * Math.PI * n) / 60, 1)} ≈ ${fmt(c, 1)} N·m.`, 1);
  },
  (v) => { // puissance
    const c = at([10, 20, 25, 40, 50, 15, 30, 60, 12, 80], v);
    const n = at([1500, 1000, 3000, 750, 1440, 2000, 960, 500, 2880, 600], v);
    const p = (c * 2 * Math.PI * n) / 60 / 1000;
    return numQ("technologie-meca", "Transmission de puissance", 2,
      `Un arbre transmet un couple C = ${c} N·m à N = ${n} tr/min. La puissance transmise vaut environ :`,
      p, "kW", [p * 2, (c * n) / 1000, p / 10],
      "El puissance hiya el couple مضروب fi el sor3a el zawiya ω, mouch fi N direct.",
      `P = C·ω = C·2πN/60 = ${c}×2π×${n}/60 ≈ ${fmt(p)} kW.`);
  },
  (v) => { // ω
    const n = at([60, 120, 300, 600, 900, 1500, 3000, 450, 750, 1800], v);
    const w = (2 * Math.PI * n) / 60;
    return numQ("technologie-meca", "Transmission de puissance", 1,
      `Un arbre tourne à N = ${n} tr/min. Sa vitesse angulaire ω vaut environ :`,
      w, "rad/s", [n / 60, w * 2, (Math.PI * n) / 60],
      "Dawra kamla = 2π radian. N tr/min ya3ni N/60 dawra fi el thenya.",
      `ω = 2πN/60 = 2π×${n}/60 ≈ ${fmt(w, 1)} rad/s.`, 1);
  },
  (v) => { // traction
    const s = at([25, 40, 50, 80, 100, 20, 64, 125, 32, 200], v);
    const sig = at([80, 100, 120, 60, 90, 150, 75, 40, 110, 50], v);
    const f = s * sig;
    return numQ("technologie-meca", "Traction & compression", 1,
      `Une barre de section S = ${s} mm² supporte un effort de traction F = ${f} N. La contrainte σ vaut :`,
      sig, "MPa", [sig * 10, f / (s * 10), sig / 2],
      "Kima 7abl yched wazn: el contrainte hiya el daght el dakheli 3la koll mm².",
      `σ = F/S = ${f}/${s} = ${sig} N/mm² = ${sig} MPa.`);
  },
  (v) => { // section nécessaire
    const f = at([4000, 6000, 10000, 3000, 8000, 5000, 12000, 2500, 9000, 15000], v);
    const sigAdm = at([80, 100, 125, 60, 100, 50, 120, 50, 90, 150], v);
    const s = f / sigAdm;
    return numQ("technologie-meca", "Traction & compression", 2,
      `Un tirant supporte F = ${f} N. La contrainte admissible est σ_adm = ${sigAdm} MPa. La section minimale nécessaire vaut :`,
      s, "mm²", [s * 2, f / (sigAdm * 10), s / 2],
      "Bech el 7abl ma yet9ata3ch, lazem yekoun 3ridh barcha: S = F/σ.",
      `S_min = F/σ_adm = ${f}/${sigAdm} = ${fmt(s)} mm².`);
  },
  (v) => { // allongement
    const f = at([5000, 10000, 4000, 8000, 2000, 6000, 12000, 3000, 10000, 5000], v);
    const l = at([1000, 500, 2000, 800, 1500, 1000, 600, 1200, 250, 2000], v);
    const s = at([50, 100, 40, 80, 25, 60, 120, 30, 50, 100], v);
    const dl = (f * l) / (200000 * s);
    return numQ("technologie-meca", "Traction & compression", 3,
      `Barre d'acier (E = 200 000 MPa), L = ${l} mm, S = ${s} mm², effort de traction F = ${f} N. L'allongement ΔL vaut :`,
      dl, "mm", [dl * 10, dl / 2, dl * 2],
      "Kima el élastique: akther 9ouwa w akther toul = akther تمدد; akther section = a9al.",
      `ΔL = F·L/(E·S) = ${f}×${l}/(200000×${s}) = ${fmt(dl, 3)} mm.`, 3);
  },
  (v) => { // tolérance
    const ja = at([1, 0.5, 2, 0.8, 1.5, 0.3, 2.5, 0.6, 1.2, 0.4], v);
    const tol = at([0.2, 0.1, 0.4, 0.2, 0.3, 0.1, 0.5, 0.15, 0.3, 0.1], v);
    return makeQ("technologie-meca", "Cotation fonctionnelle", 2,
      `Une condition fonctionnelle s'écrit Ja = ${fmt(ja)} ± ${fmt(tol)} mm. Le jeu Ja doit rester entre :`,
      `${fmt(ja - tol)} et ${fmt(ja + tol)} mm`,
      [`${fmt(ja)} et ${fmt(ja + tol)} mm`, `${fmt(ja - tol)} et ${fmt(ja)} mm`, `0 et ${fmt(tol)} mm`],
      "Kima ma9es el sabbat: 40 ± chwaya yمشي zeda. El tolérance hiya el marge el ma9boula.",
      `Ja_min = ${fmt(ja)} − ${fmt(tol)} = ${fmt(ja - tol)} mm ; Ja_max = ${fmt(ja)} + ${fmt(tol)} = ${fmt(ja + tol)} mm.`);
  },
  (v) => { // vitesse linéaire poulie
    const d = at([0.1, 0.2, 0.15, 0.3, 0.25, 0.12, 0.4, 0.18, 0.22, 0.5], v);
    const n = at([1500, 1000, 2000, 750, 1200, 3000, 500, 1440, 960, 600], v);
    const vel = (Math.PI * d * n) / 60;
    return numQ("technologie-meca", "Transmission de puissance", 2,
      `Une poulie de diamètre D = ${fmt(d * 1000, 0)} mm tourne à N = ${n} tr/min. La vitesse linéaire de la courroie vaut environ :`,
      vel, "m/s", [vel * 2, (d * n) / 60, vel / 2],
      "El courroie temchi b sor3et el محيط mta3 el poulie: koll dawra = πD mètre.",
      `v = π·D·N/60 = π×${fmt(d)}×${n}/60 ≈ ${fmt(vel)} m/s.`);
  },
  (v) => { // flexion
    const mf = at([200, 300, 150, 400, 250, 500, 120, 360, 180, 600], v);
    const y = at([10, 15, 20, 12, 25, 30, 8, 18, 10, 20], v);
    const i = at([20000, 45000, 60000, 28800, 78125, 150000, 7680, 58320, 18000, 120000], v);
    const sig = (mf * 1000 * y) / i;
    return numQ("technologie-meca", "Flexion", 3,
      `Poutre en flexion : moment fléchissant Mf = ${mf} N·m, fibre extrême à y = ${y} mm, moment quadratique I = ${i} mm⁴. La contrainte maximale σ vaut :`,
      sig, "MPa", [sig * 2, sig / 10, (mf * y) / i],
      "Kima ki tثني règle: el barra yetmedded akther, el west (fibre neutre) ma yet7arrekch.",
      `σ = Mf·y/I = ${mf}×1000×${y}/${i} = ${fmt(sig, 1)} MPa (Mf converti en N·mm).`, 1);
  },
  (v) => { // torsion
    const c = at([50, 80, 100, 40, 120, 60, 200, 30, 90, 150], v);
    const r = at([10, 12, 15, 8, 20, 10, 25, 6, 15, 18], v);
    const ip = at([15708, 32572, 79522, 6434, 251327, 15708, 613592, 2036, 79522, 164896], v);
    const tau = (c * 1000 * r) / ip;
    return numQ("technologie-meca", "Torsion", 3,
      `Arbre en torsion : couple C = ${c} N·m, rayon r = ${r} mm, moment polaire Ip = ${ip} mm⁴. La contrainte tangentielle maximale τ vaut environ :`,
      tau, "MPa", [tau * 2, tau / 10, (c * r) / ip],
      "Kima ki telwi mنشفة: el barra yetlawwa akther mel dakhel, el centre ma yet7arrekch.",
      `τ = C·r/Ip = ${c}×1000×${r}/${ip} ≈ ${fmt(tau, 1)} MPa.`, 1);
  },

  // ── Génie électrique ─────────────────────────────────────────────
  (v) => { // binaire -> décimal
    const dec = at([5, 9, 11, 13, 10, 14, 7, 12, 15, 6], v);
    const bin = dec.toString(2);
    return numQ("technologie-elec", "Arithmétique binaire", 1,
      `Le nombre binaire ${bin} vaut en décimal :`,
      dec, "", [dec + 2, dec - 2, dec + 4],
      "Koll blasa 3andha 9ima: 8, 4, 2, 1 mel lisar lel limin.",
      `${bin}₂ = ${dec} en décimal (somme des poids 8-4-2-1 là où il y a un 1).`, 0);
  },
  (v) => { // décimal -> binaire
    const dec = at([6, 10, 12, 13, 9, 14, 11, 7, 15, 5], v);
    const bin = dec.toString(2);
    const wrong = [(dec + 1).toString(2), (dec - 1).toString(2), (dec + 2).toString(2)];
    return makeQ("technologie-elec", "Arithmétique binaire", 1,
      `Le nombre décimal ${dec} s'écrit en binaire :`,
      bin, wrong,
      "N9asmou 3la 2 w n5alliw el be9i, ba3d na9raw el be9i mel louta lel fou9.",
      `${dec} = ${bin}₂ (divisions successives par 2).`);
  },
  (v) => { // loi d'Ohm
    const u = at([12, 24, 6, 9, 230, 5, 48, 3.3, 15, 100], v);
    const r = at([4, 8, 3, 6, 115, 10, 16, 11, 5, 25], v);
    const i = u / r;
    return numQ("technologie-elec", "Logique combinatoire & UAL", 1,
      `Une résistance R = ${r} Ω est soumise à U = ${fmt(u)} V. Le courant qui la traverse vaut :`,
      i, "A", [i * 2, u * r, i / 2],
      "Kima el ma2 fi tuyau: akther daght (U) = akther courant; akther ضيق (R) = a9al courant.",
      `I = U/R = ${fmt(u)}/${r} = ${fmt(i)} A (loi d'Ohm).`);
  },
  (v) => { // diviseur de tension
    const e = at([12, 24, 10, 5, 20, 9, 15, 30, 6, 18], v);
    const r1 = at([10, 20, 30, 10, 40, 30, 50, 20, 20, 60], v);
    const r2 = at([20, 20, 10, 40, 40, 60, 50, 10, 40, 30], v);
    const vs = (e * r2) / (r1 + r2);
    return numQ("technologie-elec", "Amplificateur linéaire intégré", 2,
      `Diviseur de tension : E = ${e} V, R1 = ${r1} kΩ, R2 = ${r2} kΩ. La tension aux bornes de R2 vaut :`,
      vs, "V", [(e * r1) / (r1 + r2), e / 2, vs * 2],
      "El tension tet9assem 7asb el résistances: elli akber ta5ou 7essa akber.",
      `Vs = E·R2/(R1+R2) = ${e}×${r2}/(${r1}+${r2}) = ${fmt(vs)} V.`);
  },
  (v) => { // triphasé V
    const u = at([400, 690, 230, 400, 660, 380, 415, 400, 230, 690], v);
    const vv = u / Math.sqrt(3);
    return numQ("technologie-elec", "Triphasé", 2,
      `Réseau triphasé : tension composée U = ${u} V. La tension simple V vaut environ :`,
      vv, "V", [u * Math.sqrt(3), u / 2, u],
      "El dar yejiha 230 V: tension simple wa7da men triphasé 400 V.",
      `V = U/√3 = ${u}/1,732 ≈ ${fmt(vv, 0)} V.`, 0);
  },
  (v) => { // triphasé P
    const u = at([400, 400, 690, 400, 380, 400, 660, 400, 415, 400], v);
    const i = at([10, 16, 8, 25, 12, 5, 20, 32, 9, 14], v);
    const cos = at([0.8, 0.85, 0.9, 0.8, 0.75, 1, 0.85, 0.9, 0.8, 0.86], v);
    const p = (Math.sqrt(3) * u * i * cos) / 1000;
    return numQ("technologie-elec", "Triphasé", 3,
      `Charge triphasée équilibrée : U = ${u} V, I = ${i} A, cos φ = ${fmt(cos)}. La puissance active vaut environ :`,
      p, "kW", [(u * i * cos) / 1000, p * 2, (3 * u * i * cos) / 1000],
      "Fi triphasé ma nensawch el √3: P = √3·U·I·cos φ.",
      `P = √3×${u}×${i}×${fmt(cos)} ≈ ${fmt(p)} kW.`);
  },
  (v) => { // ns
    const p = at([1, 2, 3, 2, 1, 4, 2, 3, 1, 2], v);
    const f = at([50, 50, 50, 60, 50, 50, 60, 50, 60, 50], v);
    const ns = (60 * f) / p;
    return numQ("technologie-elec", "Moteur asynchrone", 2,
      `Moteur asynchrone à ${p * 2} pôles (${p} paire${p > 1 ? "s" : ""}), réseau ${f} Hz. La vitesse de synchronisme ns vaut :`,
      ns, "tr/min", [ns * 2, (60 * f) / (p * 2), ns / 2],
      "El champ magnétique ydour w yejbed el rotor wrah kima el مغناطيس.",
      `ns = 60f/p = 60×${f}/${p} = ${ns} tr/min.`, 0);
  },
  (v) => { // glissement
    const ns = at([1500, 3000, 1000, 1500, 750, 3000, 1500, 1000, 3000, 1500], v);
    const g = at([4, 3, 5, 2, 6, 2.5, 3.5, 4.5, 1.5, 5], v);
    const n = ns * (1 - g / 100);
    return numQ("technologie-elec", "Moteur asynchrone", 2,
      `Moteur asynchrone : ns = ${ns} tr/min, rotor à n = ${fmt(n, 0)} tr/min. Le glissement g vaut :`,
      g, "%", [g * 10, 100 - g, g / 2],
      "El rotor dima yet2akher chwaya wra el champ — el far9 el sghir hedha houwa el glissement.",
      `g = (ns−n)/ns = (${ns}−${fmt(n, 0)})/${ns} = ${fmt(g)} %.`);
  },
  (v) => { // ALI inverseur
    const r1 = at([10, 20, 5, 10, 4.7, 22, 10, 33, 15, 8.2], v);
    const r2 = at([100, 100, 50, 47, 47, 110, 220, 99, 60, 82], v);
    const gain = -r2 / r1;
    return numQ("technologie-elec", "Amplificateur linéaire intégré", 2,
      `Montage inverseur à ALI : R1 = ${fmt(r1)} kΩ, R2 = ${r2} kΩ. Le gain Vs/Ve vaut :`,
      gain, "", [r2 / r1, gain - 1, -r1 / r2],
      "Elli tedkhol men jiha, yekhrej ma9loub w مكبر 7asb nisbet el résistances.",
      `Gain = −R2/R1 = −${r2}/${fmt(r1)} = ${fmt(gain, 1)}. El signe − = sortie ma9louba.`, 1);
  },
  (v) => { // ALI non-inverseur
    const r1 = at([10, 20, 10, 5, 22, 10, 47, 15, 8.2, 33], v);
    const r2 = at([90, 80, 40, 45, 198, 20, 423, 60, 73.8, 297], v);
    const gain = 1 + r2 / r1;
    return numQ("technologie-elec", "Amplificateur linéaire intégré", 2,
      `Montage non-inverseur à ALI : R1 = ${fmt(r1)} kΩ, R2 = ${fmt(r2)} kΩ. Le gain Vs/Ve vaut :`,
      gain, "", [r2 / r1, -gain, gain + 1],
      "Non-inverseur: el sortie fi nafs el jiha, w el gain dima akber men 1 b wa7ed zeyed.",
      `Gain = 1 + R2/R1 = 1 + ${fmt(r2)}/${fmt(r1)} = ${fmt(gain, 1)}.`, 1);
  },
  (v) => { // MCC
    const u = at([24, 12, 48, 220, 24, 36, 110, 12, 60, 24], v);
    const r = at([2, 1, 4, 10, 0.5, 3, 5, 0.8, 2.5, 1.5], v);
    const i = at([3, 2, 5, 8, 4, 2, 10, 2.5, 6, 2], v);
    const e = u - r * i;
    return numQ("technologie-elec", "Moteur à courant continu", 2,
      `Moteur à courant continu : U = ${u} V, R = ${fmt(r)} Ω, I = ${fmt(i)} A. La f.é.m. E vaut :`,
      e, "V", [u + r * i, u, r * i],
      "Juz2 mel tension yemchi fi el résistance, w el be9i houwa E elli ykhal9ou el moteur ki ydour.",
      `E = U − R·I = ${u} − ${fmt(r)}×${fmt(i)} = ${fmt(e)} V.`);
  },
  (v) => { // compteur
    const bits = at([2, 3, 4, 5, 6, 8, 4, 3, 7, 10], v);
    const states = 2 ** bits;
    return numQ("technologie-elec", "Compteurs", 2,
      `Un compteur binaire de ${bits} bits (modulo ${states}) compte de 0 jusqu'à :`,
      states - 1, "", [states, states - 2, states * 2 - 1],
      "Modulo N ya3ni N 9ima, men 0 le N−1, ba3d yerja3 lel sifr.",
      `Modulo ${states} : ${states} états, de 0 à ${states - 1}.`, 0);
  },
  (v) => { // portes logiques
    const gates = [
      { name: "ET (AND)", f: (a: number, b: number) => a & b },
      { name: "OU (OR)", f: (a: number, b: number) => a | b },
      { name: "OU exclusif (XOR)", f: (a: number, b: number) => a ^ b },
      { name: "NON-ET (NAND)", f: (a: number, b: number) => 1 - (a & b) },
      { name: "NON-OU (NOR)", f: (a: number, b: number) => 1 - (a | b) },
    ];
    const g = at(gates, v);
    const a = v % 2, b = Math.floor(v / 2) % 2 === 0 ? 1 : 0;
    const out = g.f(a, b);
    return makeQ("technologie-elec", "Logique combinatoire & UAL", 1,
      `Porte ${g.name} avec A = ${a} et B = ${b}. La sortie S vaut :`,
      String(out), [String(1 - out), "A", "B"],
      "ET = el zouz lazem; OU = wa7ed yekfi; XOR = lazem yekounou مختلفين; NON ye9leb el natija.",
      `Table de vérité de la porte ${g.name} : A=${a}, B=${b} → S=${out}.`);
  },
  (v) => { // hacheur
    const u = at([24, 48, 12, 220, 36, 60, 24, 110, 48, 12], v);
    const alpha = at([0.5, 0.25, 0.75, 0.4, 0.6, 0.8, 0.3, 0.5, 0.2, 0.9], v);
    const umoy = alpha * u;
    return numQ("technologie-elec", "Hacheur & asservissement", 2,
      `Hacheur série : tension d'entrée U = ${u} V, rapport cyclique α = ${fmt(alpha)}. La tension moyenne de sortie vaut :`,
      umoy, "V", [u - umoy, u, umoy / 2],
      "Kima ki t7ell w tsakker el robinet بسرعة: el moyenne 7asb wa9t el fat7a (α).",
      `U_moy = α·U = ${fmt(alpha)}×${u} = ${fmt(umoy)} V.`);
  },
];

TEMPLATES.push(
  // ── Mathématiques ────────────────────────────────────────────────
  (v) => { // limite rationnelle
    const a = at([3, 2, 5, 4, 1, 6, 2, 7, 3, 8], v);
    const b = at([1, 4, 2, 2, 5, 3, 1, 2, 6, 4], v);
    return numQ("maths", "Limites & continuité", 1,
      `lim (x→+∞) (${a}x² + ${v + 1})/(${b}x² − ${v + 2}) =`,
      a / b, "", [b / a, 0, a],
      "Ki el 3adad yekber barcha, el sghar ma عادش yet7asbou: el mouhem akber terme fou9 w louta.",
      `À l'infini on garde les termes de plus haut degré : ${a}x²/${b}x² = ${fmt(a / b)}.`);
  },
  (v) => { // dérivée polynôme
    const a = at([2, 3, 4, 5, 1, 2, 6, 3, 4, 7], v);
    const n = at([3, 2, 4, 3, 5, 2, 3, 4, 2, 3], v);
    const b = at([4, 5, 2, 7, 3, 6, 1, 8, 9, 2], v);
    const c = at([1, 2, 3, 0, 5, 4, 2, 1, 6, 3], v);
    const head = (coef: number, pow: number) =>
      pow === 0 ? `${coef}` : pow === 1 ? `${coef}x` : `${coef}x^${pow}`;
    return makeQ("maths", "Dérivabilité & étude de fonctions", 1,
      `La dérivée de f(x) = ${a}x^${n} − ${b}x + ${c} est :`,
      `${head(a * n, n - 1)} − ${b}`,
      [`${head(a, n - 1)} − ${b}`, `${head(a * n, n)} − ${b}x`, `${head(a * n, n - 1)} − ${b}x`],
      "El dérivée kima sor3et el karhba: koll terme yetderivا wa7dou, el exposant yen9os b wa7ed.",
      `(x^${n})' = ${n}x^${n - 1} donc f'(x) = ${a * n}x^${n - 1} − ${b} (la constante ${c} disparaît).`);
  },
  (v) => { // ln / exp inverses
    const k = at([2, 3, 5, 4, 7, 1, 6, 8, 9, 10], v);
    if (v % 2 === 0) {
      return numQ("maths", "Fonction logarithme ln", 1,
        `ln(e^${k}) =`, k, "", [k * 2, 1 / k, k + 1],
        "ln w e عكس b3adhhom, kima el mefte7 w el 9ofl: wa7ed y7ell elli el ekher ysakker.",
        `ln(e^x) = x, donc ln(e^${k}) = ${k}.`, 0);
    }
    return numQ("maths", "Fonction exponentielle", 1,
      `e^(ln ${k}) =`, k, "", [k * 2, 1 / k, k + 1],
      "e w ln yetلغيو b3adhhom: e^(ln k) = k lel k > 0.",
      `e^(ln x) = x pour x > 0, donc e^(ln ${k}) = ${k}.`, 0);
  },
  (v) => { // équation exponentielle
    const a = at([2, 3, 2, 4, 3, 2, 5, 3, 2, 4], v);
    const x = at([3, 2, 5, 1, 4, 6, 2, 3, 7, 2], v);
    const b = (a - 1) * x;
    return numQ("maths", "Fonction exponentielle", 2,
      `L'équation e^(${a}x) = e^(x + ${b}) a pour solution x =`,
      x, "", [b, -x, x + 1],
      "Ki el base nafsou (e), el exposants lazem yekounou kif kif.",
      `${a}x = x + ${b} donc ${a - 1}x = ${b}, soit x = ${x}.`, 0);
  },
  (v) => { // module complexe
    const pairs: [number, number][] = [[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [7, 24], [12, 16], [20, 21], [9, 40], [12, 5]];
    const [a, b] = at(pairs, v);
    const mod = Math.sqrt(a * a + b * b);
    return numQ("maths", "Nombres complexes", 2,
      `Le module de z = ${a} + ${b}i vaut :`,
      mod, "", [a + b, mod * mod, Math.abs(a - b)],
      `Kima el masafa el mosta9ima: Pythagore — temchi ${a} lقدام w ${b} lel jiha.`,
      `|z| = √(${a}² + ${b}²) = √${a * a + b * b} = ${mod}.`, 0);
  },
  (v) => { // z * conjugué
    const a = at([1, 2, 3, 4, 5, 2, 6, 3, 7, 4], v);
    const b = at([2, 3, 4, 3, 12, 5, 8, 4, 24, 6], v);
    return numQ("maths", "Nombres complexes", 2,
      `z = ${a} + ${b}i. Le produit z × z̄ (z fois son conjugué) vaut :`,
      a * a + b * b, "", [a * a - b * b, Math.sqrt(a * a + b * b), (a + b) * (a + b)],
      "El conjugué ye9leb signe el i: el produit ywali ra9m 7a9i9i, houwa |z|².",
      `z·z̄ = |z|² = ${a}² + ${b}² = ${a * a + b * b}.`, 0);
  },
  (v) => { // intégrale
    const a = at([1, 2, 3, 4, 5, 2, 6, 3, 4, 10], v);
    if (v % 2 === 0) {
      return numQ("maths", "Primitives & calcul intégral", 2,
        `∫₀^${a} 2x dx =`, a * a, "", [2 * a, (a * a) / 2, a * a + 1],
        "El intégrale hiya el مساحة ta7t el courbe; primitive mta3 2x hiya x².",
        `Primitive de 2x : x². [x²]₀^${a} = ${a}² = ${a * a}.`, 0);
    }
    return numQ("maths", "Primitives & calcul intégral", 2,
      `∫₀^${a} x dx =`, (a * a) / 2, "", [a * a, a / 2, a],
      `مثلث قاعدتو ${a} w irtife3ou ${a}: مساحتو = ${a}×${a}/2.`,
      `Primitive de x : x²/2. [x²/2]₀^${a} = ${a}²/2 = ${fmt((a * a) / 2)}.`);
  },
  (v) => { // probabilité urne
    const red = at([3, 4, 2, 5, 6, 3, 7, 4, 9, 5], v);
    const total = at([10, 8, 5, 10, 12, 6, 14, 16, 12, 20], v);
    const p = red / total;
    return numQ("maths", "Probabilités & statistiques", 1,
      `Une urne contient ${total} boules dont ${red} rouges. On tire une boule au hasard. P(rouge) =`,
      p, "", [1 - p, red / (total - red), p / 2],
      `El probabilité = el cas elli yنفعou 3la el koll: ${red} men ${total}.`,
      `P = ${red}/${total} = ${fmt(p)}.`);
  },
  (v) => { // dérivée ln(ax+b)
    const a = at([2, 3, 4, 5, 2, 6, 3, 7, 4, 8], v);
    const b = at([1, 2, 3, 1, 5, 4, 2, 3, 6, 1], v);
    return makeQ("maths", "Fonction logarithme ln", 2,
      `La dérivée de f(x) = ln(${a}x + ${b}) est :`,
      `${a}/(${a}x + ${b})`,
      [`1/(${a}x + ${b})`, `${a}·ln(${a}x + ${b})`, `1/${a}`],
      `Ma tensach el dérivée el dakheliya: (ln u)' = u'/u, w u' = ${a}.`,
      `f'(x) = (${a}x+${b})'/(${a}x+${b}) = ${a}/(${a}x + ${b}).`);
  },
  (v) => { // suite arithmétique
    const u0 = at([2, 5, 1, 3, 10, 4, 7, 0, 6, 8], v);
    const r = at([3, 2, 4, 5, 3, 6, 2, 7, 4, 3], v);
    const n = at([10, 8, 12, 6, 15, 9, 20, 11, 7, 14], v);
    const un = u0 + n * r;
    return numQ("maths", "Systèmes linéaires", 2,
      `Suite arithmétique de premier terme u0 = ${u0} et de raison r = ${r}. Le terme u${n} vaut :`,
      un, "", [u0 + (n + 1) * r, u0 * r * n, un - r],
      "Kima ki tzid nafs el مبلغ koll chhar: u_n = u0 + n×r.",
      `u${n} = ${u0} + ${n}×${r} = ${un}.`, 0);
  },
  (v) => { // discriminant
    const a = at([1, 1, 2, 1, 3, 1, 2, 1, 4, 1], v);
    const b = at([5, 4, 6, 7, 5, 3, 8, 9, 6, 2], v);
    const c = at([6, 3, 4, 10, 2, 2, 6, 20, 2, 1], v);
    const d = b * b - 4 * a * c;
    return numQ("maths", "Dérivabilité & étude de fonctions", 2,
      `Le discriminant Δ de ${a}x² + ${b}x + ${c} = 0 vaut :`,
      d, "", [b * b + 4 * a * c, d + 4 * a * c, b - 4 * a * c],
      "Δ = b² − 4ac: signe mta3ou ye9oullek 9addech men 7all 3and el équation.",
      `Δ = ${b}² − 4×${a}×${c} = ${b * b} − ${4 * a * c} = ${d}.`, 0);
  },
  (v) => { // géométrie espace: norme vecteur
    const triples: [number, number, number][] = [[1, 2, 2], [2, 3, 6], [3, 4, 0], [1, 4, 8], [2, 6, 3], [4, 4, 7], [6, 2, 3], [0, 5, 12], [8, 4, 1], [3, 6, 2]];
    const [a, b, c] = at(triples, v);
    const norm = Math.sqrt(a * a + b * b + c * c);
    return numQ("maths", "Géométrie dans l'espace", 2,
      `La norme du vecteur u(${a}, ${b}, ${c}) vaut :`,
      norm, "", [a + b + c, norm * norm, Math.abs(a - b - c)],
      "Pythagore fi 3 dimensions: el masafa el mosta9ima fi el espace.",
      `‖u‖ = √(${a}² + ${b}² + ${c}²) = √${a * a + b * b + c * c} = ${norm}.`, 0);
  },

  // ── Physique ─────────────────────────────────────────────────────
  (v) => { // τ RC
    const r = at([1000, 2000, 500, 10000, 4700, 2200, 100, 3300, 6800, 1500], v);
    const c = at([100, 47, 220, 10, 22, 100, 1000, 33, 15, 68], v);
    const tauMs = (r * c) / 1000;
    return numQ("physique", "Condensateur & dipôle RC", 1,
      `R = ${r} Ω, C = ${c} µF. La constante de temps τ = RC vaut :`,
      tauMs, "ms", [tauMs * 10, tauMs / 10, tauMs * 2],
      "Kima ki t3abbi 9ar3a b tuyau: R akber walla C akber = charge abta2.",
      `τ = ${r} × ${c}×10⁻⁶ = ${fmt(tauMs / 1000, 4)} s = ${fmt(tauMs, 1)} ms.`, 1);
  },
  (v) => { // τ RL
    const l = at([0.5, 1, 0.2, 2, 0.1, 0.8, 1.5, 0.4, 0.25, 3], v);
    const r = at([100, 200, 50, 400, 20, 80, 300, 100, 25, 600], v);
    const tauMs = (l / r) * 1000;
    return numQ("physique", "Bobine & dipôle RL", 2,
      `L = ${fmt(l)} H, R = ${r} Ω. La constante de temps τ = L/R vaut :`,
      tauMs, "ms", [tauMs * 10, tauMs / 2, (l * r) / 10],
      "El bobine ma t7ebbech el courant yetbaddel فجأة, kima el karhba el th9ila.",
      `τ = L/R = ${fmt(l)}/${r} = ${fmt(tauMs, 1)} ms.`, 1);
  },
  (v) => { // T0 LC
    const pairs: [number, number][] = [[0.1, 10], [0.4, 10], [0.1, 40], [1, 10], [0.25, 40], [0.9, 10], [0.1, 90], [1.6, 10], [0.4, 90], [2.5, 10]];
    const [l, c] = at(pairs, v);
    const t0 = 2 * Math.PI * Math.sqrt(l * c * 1e-6) * 1000;
    return numQ("physique", "Oscillations libres RLC", 2,
      `Circuit LC : L = ${fmt(l)} H, C = ${c} µF. La période propre T0 = 2π√(LC) vaut environ :`,
      t0, "ms", [t0 * 2, t0 / 2, t0 * 10],
      "El énergie temchi w terja3 bin el condensateur w el bobine, kima el balançoire.",
      `T0 = 2π√(${fmt(l)}×${c}×10⁻⁶) ≈ ${fmt(t0, 1)} ms.`, 1);
  },
  (v) => { // λ = v/N
    const vel = at([340, 1500, 300, 340, 20, 340, 1500, 10, 340, 500], v);
    const n = at([170, 500, 100, 680, 10, 85, 300, 5, 34, 250], v);
    const lam = vel / n;
    return numQ("physique", "Ondes mécaniques progressives", 1,
      `Une onde de célérité v = ${vel} m/s et de fréquence N = ${n} Hz a une longueur d'onde λ =`,
      lam, "m", [lam * 2, vel * n, lam / 2],
      "Kima el mawjet fi el ba7r: el masafa bin mawja w mawja hiya λ.",
      `λ = v/N = ${vel}/${n} = ${fmt(lam)} m.`);
  },
  (v) => { // pendule élastique
    const pairs: [number, number][] = [[0.2, 20], [0.5, 50], [0.1, 10], [0.4, 10], [0.9, 10], [0.25, 100], [1, 40], [0.16, 40], [0.8, 20], [0.36, 40]];
    const [m, k] = at(pairs, v);
    const t0 = 2 * Math.PI * Math.sqrt(m / k);
    return numQ("physique", "Pendule élastique", 2,
      `Pendule élastique : m = ${fmt(m)} kg, k = ${k} N/m. T0 = 2π√(m/k) vaut environ :`,
      t0, "s", [t0 * 2, t0 / 2, 2 * Math.PI * Math.sqrt(k / m)],
      "Akther wazn = abta2; ressort a9wa = asra3.",
      `T0 = 2π√(${fmt(m)}/${k}) ≈ ${fmt(t0)} s.`);
  },
  (v) => { // énergie condensateur
    const c = at([100, 47, 220, 1000, 10, 470, 68, 330, 22, 150], v);
    const u = at([10, 20, 5, 12, 100, 10, 20, 10, 50, 20], v);
    const eMj = 0.5 * c * 1e-6 * u * u * 1000;
    return numQ("physique", "Condensateur & dipôle RC", 3,
      `Condensateur C = ${c} µF chargé sous U = ${u} V. L'énergie emmagasinée E = ½CU² vaut :`,
      eMj, "mJ", [eMj * 2, eMj / 2, eMj * 10],
      "El condensateur ykhazen el énergie kima el batterie el sgira: ½CU².",
      `E = ½×${c}×10⁻⁶×${u}² = ${fmt(eMj, 3)} mJ.`, 3);
  },
  (v) => { // uC à t=τ
    const e = at([6, 10, 12, 5, 9, 24, 4.5, 15, 3, 20], v);
    if (v % 2 === 0) {
      return numQ("physique", "Condensateur & dipôle RC", 2,
        `Charge d'un condensateur sous E = ${fmt(e)} V. Après t = τ, uC vaut environ (63 % de E) :`,
        e * 0.63, "V", [e, e * 0.37, e / 2],
        "El charge tebda بسرعة w ba3d bchwaya: ba3d τ waslet le 63%.",
        `uC(τ) = E(1−e⁻¹) ≈ 0,63×${fmt(e)} ≈ ${fmt(e * 0.63)} V.`);
    }
    return numQ("physique", "Condensateur & dipôle RC", 2,
      `Décharge d'un condensateur initialement à ${fmt(e)} V. Après t = τ, uC vaut environ (37 % de la valeur initiale) :`,
      e * 0.37, "V", [0, e * 0.63, e / 2],
      "El décharge zeda bchwaya bchwaya: ba3d τ yeb9a 37% mel tension el awla.",
      `uC(τ) = E·e⁻¹ ≈ 0,37×${fmt(e)} ≈ ${fmt(e * 0.37)} V.`);
  },
  (v) => { // résonance I = U/R
    const u = at([10, 12, 6, 20, 5, 24, 9, 15, 8, 30], v);
    const r = at([50, 40, 30, 100, 25, 60, 45, 75, 20, 150], v);
    const i = (u / r) * 1000;
    return numQ("physique", "Oscillations forcées", 3,
      `Circuit RLC série à la résonance d'intensité : U = ${u} V, R = ${r} Ω. L'intensité efficace I vaut :`,
      i, "mA", [i / 2, i * 2, u * r],
      "Fi el résonance, L w C yetلغيو b3adhhom w yeb9a ken R: el courant yekoun max.",
      `À la résonance Z = R, donc I = U/R = ${u}/${r} = ${fmt(i, 0)} mA.`, 0);
  },
  (v) => { // gain filtre dB
    const ratio = at([0.1, 0.01, 1, 0.5, 10, 0.001, 2, 0.707, 100, 0.2], v);
    const g = 20 * Math.log10(ratio);
    return numQ("physique", "Filtres électriques", 3,
      `Un filtre donne Vs/Ve = ${fmt(ratio, 3)}. Son gain en décibels G = 20·log(Vs/Ve) vaut environ :`,
      g, "dB", [g * 2, -g, 10 * Math.log10(ratio)],
      "El dB y9is el nisba b tari9a log: ÷10 fi el tension = −20 dB.",
      `G = 20×log(${fmt(ratio, 3)}) ≈ ${fmt(g, 1)} dB.`, 1);
  },

  // ── Chimie ───────────────────────────────────────────────────────
  (v) => { // pH acide fort
    const k = at([1, 2, 3, 2, 4, 1, 3, 5, 2, 3], v);
    return numQ("chimie", "pH des solutions", 1,
      `Acide fort de concentration C = 10^-${k} mol/L. Son pH vaut :`,
      k, "", [14 - k, -k, 7],
      "El acide el 9wi yetفكك kollou: pH = −log C.",
      `pH = −log(10^-${k}) = ${k}.`, 0);
  },
  (v) => { // pH base forte
    const k = at([2, 1, 3, 2, 4, 1, 3, 2, 5, 3], v);
    return numQ("chimie", "pH des solutions", 2,
      `Base forte de concentration C = 10^-${k} mol/L. Son pH vaut :`,
      14 - k, "", [k, 7 + k, 14],
      "Base 9wiya: pH = 14 + log C, w log(10^-k) = −k.",
      `pH = 14 + log(10^-${k}) = 14 − ${k} = ${14 - k}.`, 0);
  },
  (v) => { // dosage
    const va = at([20, 25, 10, 20, 15, 25, 30, 10, 20, 25], v);
    const vb = at([10, 12.5, 20, 5, 15, 10, 15, 8, 16, 20], v);
    const cb = at([0.1, 0.2, 0.05, 0.1, 0.2, 0.1, 0.05, 0.25, 0.1, 0.05], v);
    const ca = (cb * vb) / va;
    return numQ("chimie", "Dosages acide-base", 2,
      `Dosage : VA = ${va} mL d'acide, à l'équivalence VB = ${fmt(vb)} mL de base CB = ${fmt(cb)} mol/L. CA vaut :`,
      ca, "mol/L", [ca * 2, cb, ca / 2],
      "Fi el équivalence, 3adad el acide = 3adad el base: CA·VA = CB·VB.",
      `CA = CB·VB/VA = ${fmt(cb)}×${fmt(vb)}/${va} = ${fmt(ca, 3)} mol/L.`, 3);
  },
  (v) => { // pile
    const pairs: [string, number, string, number][] = [
      ["Cu²⁺/Cu", 0.34, "Zn²⁺/Zn", -0.76],
      ["Ag⁺/Ag", 0.80, "Cu²⁺/Cu", 0.34],
      ["Cu²⁺/Cu", 0.34, "Fe²⁺/Fe", -0.44],
      ["Ag⁺/Ag", 0.80, "Zn²⁺/Zn", -0.76],
      ["Pb²⁺/Pb", -0.13, "Zn²⁺/Zn", -0.76],
      ["Cu²⁺/Cu", 0.34, "Pb²⁺/Pb", -0.13],
      ["Fe²⁺/Fe", -0.44, "Zn²⁺/Zn", -0.76],
      ["Ag⁺/Ag", 0.80, "Fe²⁺/Fe", -0.44],
      ["Ni²⁺/Ni", -0.25, "Zn²⁺/Zn", -0.76],
      ["Cu²⁺/Cu", 0.34, "Ni²⁺/Ni", -0.25],
    ];
    const [cat, eCat, an, eAn] = at(pairs, v);
    const e = eCat - eAn;
    return numQ("chimie", "Piles électrochimiques", 2,
      `Pile : E°(${cat}) = ${fmt(eCat)} V, E°(${an}) = ${fmt(eAn)} V. La f.é.m. de la pile vaut :`,
      e, "V", [eCat + eAn, Math.abs(eCat) - Math.abs(eAn), e * 2],
      "Kima el far9 fi el irtife3: E = el cathode − el anode.",
      `E = ${fmt(eCat)} − (${fmt(eAn)}) = ${fmt(e)} V.`);
  },
  (v) => { // dilution
    const c1 = at([1, 0.5, 2, 0.1, 1, 0.25, 4, 0.2, 1.5, 0.8], v);
    const v1 = at([10, 20, 5, 50, 25, 40, 2.5, 25, 10, 12.5], v);
    const c2 = at([0.1, 0.1, 0.2, 0.01, 0.05, 0.05, 0.1, 0.02, 0.15, 0.08], v);
    const v2 = (c1 * v1) / c2;
    return numQ("chimie", "Équilibre chimique", 2,
      `On dilue V1 = ${fmt(v1)} mL d'une solution C1 = ${fmt(c1)} mol/L jusqu'à C2 = ${fmt(c2)} mol/L. Le volume final V2 vaut :`,
      v2, "mL", [v2 / 2, v1 * 2, v2 * 2],
      "El dilution tzid el ma2, ama 3adad el matière yeb9a nafsou: C1V1 = C2V2.",
      `V2 = C1·V1/C2 = ${fmt(c1)}×${fmt(v1)}/${fmt(c2)} = ${fmt(v2, 0)} mL.`, 0);
  },
  (v) => { // pKa
    const k = at([4, 5, 3, 7, 9, 4.8, 3.2, 6, 8, 4.2], v);
    if (v % 2 === 0) {
      return makeQ("chimie", "Acides & bases (Ka, pKa)", 2,
        `Un couple acide/base a un pKa = ${fmt(k, 1)}. Sa constante d'acidité Ka vaut :`,
        `10^-${fmt(k, 1)}`,
        [`10^${fmt(k, 1)}`, fmt(k, 1), `10^-${fmt(14 - k, 1)}`],
        "pKa houwa el وجه el ekher mta3 Ka: Ka = 10^-pKa.",
        `Ka = 10^-pKa = 10^-${fmt(k, 1)}.`);
    }
    return numQ("chimie", "Acides & bases (Ka, pKa)", 2,
      `Un acide faible a Ka = 10^-${fmt(k, 1)}. Son pKa vaut :`,
      k, "", [14 - k, -k, k * 2],
      "pKa = −log Ka: koll ma pKa a9al, koll ma el acide a9wa.",
      `pKa = −log(10^-${fmt(k, 1)}) = ${fmt(k, 1)}.`, 1);
  },
  (v) => { // électrolyse n = It/F
    const i = at([0.965, 1.93, 0.4825, 2.895, 0.965, 4.825, 1.93, 0.965, 9.65, 1.93], v);
    const t = at([1000, 500, 2000, 1000, 2000, 1000, 1000, 3000, 500, 2000], v);
    const n = (i * t) / 96500;
    return numQ("chimie", "Électrolyse", 3,
      `Électrolyse : I = ${fmt(i, 3)} A pendant t = ${t} s (F = 96 500 C/mol). La quantité d'électrons échangée n = I·t/F vaut :`,
      n, "mol", [n * 2, n / 2, n * 10],
      "El charge Q = I·t, w koll mole électrons = 96500 coulombs (constante de Faraday).",
      `n = ${fmt(i, 3)}×${t}/96500 = ${fmt(n, 3)} mol.`, 3);
  },

  // ── Informatique ─────────────────────────────────────────────────
  (v) => { // trace
    const x0 = at([5, 3, 10, 2, 7, 4, 6, 9, 1, 8], v);
    const a = at([3, 4, 5, 6, 2, 7, 3, 1, 9, 2], v);
    const m = at([2, 3, 2, 4, 3, 2, 5, 2, 2, 3], v);
    const fin = (x0 + a) * m;
    return numQ("informatique", "Algorithmique & traces", 1,
      `x ← ${x0} ; x ← x + ${a} ; x ← x * ${m}. Valeur finale de x :`,
      fin, "", [x0 + a * m, fin + m, x0 * m + a],
      "Koll ligne tetنفذ wa7da wa7da bel tartib, kima 3addad el flous fi jibek.",
      `x=${x0} → x=${x0 + a} → x=${fin}.`, 0);
  },
  (v) => { // Mod
    const a = at([17, 23, 29, 35, 41, 100, 57, 64, 83, 50], v);
    const b = at([5, 6, 7, 8, 9, 7, 10, 9, 12, 6], v);
    return numQ("informatique", "Algorithmique & traces", 1,
      `${a} Mod ${b} vaut :`,
      a % b, "", [Math.floor(a / b), b - (a % b), (a % b) + 1],
      "Ki t9assem el 7alwa 3la s7abek: el Mod houwa elli yeb9a.",
      `${a} = ${b}×${Math.floor(a / b)} + ${a % b}, donc ${a} Mod ${b} = ${a % b}.`, 0);
  },
  (v) => { // Div
    const a = at([47, 58, 73, 91, 100, 64, 85, 39, 120, 77], v);
    const b = at([5, 6, 8, 9, 7, 9, 12, 4, 11, 10], v);
    return numQ("informatique", "Algorithmique & traces", 1,
      `${a} Div ${b} vaut :`,
      Math.floor(a / b), "", [a % b, Math.floor(a / b) + 1, Math.round(a / b)],
      `Div houwa 9addech marra el ${b} tedkhol fi el ${a} bla ma tfout.`,
      `${a} = ${b}×${Math.floor(a / b)} + ${a % b}, donc ${a} Div ${b} = ${Math.floor(a / b)}.`, 0);
  },
  (v) => { // boucle somme
    const n = at([4, 5, 10, 6, 8, 7, 12, 9, 15, 20], v);
    const s = (n * (n + 1)) / 2;
    return numQ("informatique", "Boucles (Pour / Tant que)", 2,
      `s ← 0 ; Pour i de 1 à ${n} Faire s ← s + i. Valeur finale de s :`,
      s, "", [n * n, s - n, s + n],
      `El boucle tzid koll marra el i el jdid: 1+2+...+${n}.`,
      `s = 1+2+…+${n} = ${n}×${n + 1}/2 = ${s}.`, 0);
  },
  (v) => { // tableau
    const base = at([4, 7, 2, 9, 5, 3, 8, 6, 11, 13], v);
    const t = [base, base + 5, base - 2, base + 3, base + 8];
    const idx = v % 5;
    return numQ("informatique", "Tableaux", 1,
      `T = [${t.join(", ")}] (indices 0 à 4). La valeur de T[${idx}] est :`,
      t[idx] ?? 0, "", [t[(idx + 1) % 5] ?? 1, t[(idx + 2) % 5] ?? 2, idx],
      "El indice yebda men 0: T[0] houwa el awel, mouch T[1]. Hذي el غلطة elli tet3awed barcha.",
      `T[${idx}] = ${t[idx]} (on compte à partir de 0).`, 0);
  },
  (v) => { // chaîne
    const words = ["bac", "technique", "tunisie", "academy", "prize", "science", "reussite", "travail", "avenir", "courage"];
    const w = at(words, v);
    if (v % 2 === 0) {
      return numQ("informatique", "Chaînes de caractères", 1,
        `ch ← "${w}". La longueur de ch (nombre de caractères) est :`,
        w.length, "", [w.length + 1, w.length - 1, w.length * 2],
        "N7asbou koll 7arf wa7ed wa7ed, bla ma nensaw hata wa7ed.",
        `"${w}" contient ${w.length} caractères.`, 0);
    }
    const pos = (v % w.length) + 1;
    const ch = w[pos - 1] ?? w[0] ?? "";
    const wrong = [...new Set(w.split(""))].filter((c) => c !== ch).slice(0, 3);
    return makeQ("informatique", "Chaînes de caractères", 2,
      `ch ← "${w}". Le caractère à la position ${pos} (en commençant à 1) est :`,
      `"${ch}"`, wrong.map((c) => `"${c}"`),
      "Fi el chaînes, el position tebda men 1 fi el algorithme mta3 el bac.",
      `ch[${pos}] = "${ch}" dans "${w}".`);
  },
  (v) => { // condition
    const n = at([7, 12, 9, 20, 15, 8, 33, 42, 5, 100], v);
    const pair = n % 2 === 0;
    return makeQ("informatique", "Structures conditionnelles", 1,
      `n ← ${n} ; Si (n Mod 2 = 0) alors écrire "pair" sinon écrire "impair". On écrit :`,
      pair ? `"pair"` : `"impair"`,
      [pair ? `"impair"` : `"pair"`, "Rien", "Erreur"],
      "n Mod 2 = 0 ma3naha n yet9assem 3la 2 bla be9i, ya3ni pair.",
      `${n} Mod 2 = ${n % 2}, donc on écrit "${pair ? "pair" : "impair"}".`);
  },
  (v) => { // fonction
    const a = at([2, 3, 4, 5, 2, 6, 3, 7, 4, 8], v);
    const b = at([1, 2, 3, 0, 5, 4, 2, 1, 6, 3], v);
    const x = at([3, 2, 5, 4, 1, 2, 6, 3, 2, 4], v);
    const y = a * x + b;
    return numQ("informatique", "Fonctions & procédures", 2,
      `Fonction f(x) retourne ${a}*x + ${b}. La valeur de f(${x}) est :`,
      y, "", [a * (x + b), y + a, a * x],
      `El fonction kima machine: tedkhol x, tekhrej ${a}x+${b}. Nعوضou x b ${x}.`,
      `f(${x}) = ${a}×${x} + ${b} = ${y}.`, 0);
  },
);

// ── Questions rédigées supplémentaires : langues & philosophie ──────
type Curated = [SubjectId, string, 1 | 2 | 3, string, string[], number, string, string];
const CURATED: Curated[] = [
  ["francais", "Connecteurs logiques", 1, "« Il pleut ; ______, le match est reporté. »", ["pourtant", "donc", "bien que", "en revanche"], 1, "El matar houwa el sabab, el report houwa el natija: donc.", "Conséquence : donc / par conséquent."],
  ["francais", "Connecteurs logiques", 2, "« ______ il soit riche, il reste modeste. »", ["Parce que", "Bien que", "Donc", "Puisque"], 1, "Ghani AMA متواضع: concession, w ba3dha subjonctif (soit).", "Bien que + subjonctif = concession."],
  ["francais", "Grammaire & conjugaison", 2, "« Si j'avais le temps, je ______ ce livre. »", ["lirai", "lirais", "lis", "lu"], 1, "Si + imparfait → conditionnel présent fi el jiha el okhra.", "Si + imparfait, conditionnel présent : je lirais."],
  ["francais", "Grammaire & conjugaison", 1, "Le participe passé du verbe « ouvrir » est :", ["ouvri", "ouvert", "ouvré", "ouvrant"], 1, "Ouvrir → ouvert, kima couvrir → couvert. Yet7afdhous kima houma.", "Ouvrir → ouvert (participe passé irrégulier)."],
  ["francais", "Vocabulaire & synonymes", 1, "Le contraire de « courageux » est :", ["brave", "lâche", "fort", "fier"], 1, "Courageux عكسها lâche (جبان).", "Antonyme de courageux : lâche / peureux."],
  ["francais", "Vocabulaire & synonymes", 2, "« Avoir le cœur sur la main » signifie :", ["Être malade", "Être très généreux", "Être amoureux", "Avoir peur"], 1, "9albou 3la yedou: ya3ti bla ma yفكر, karim barcha.", "Expression idiomatique : être très généreux."],
  ["francais", "Compréhension de texte", 2, "Dans un texte argumentatif, la thèse est :", ["Un exemple", "L'idée principale défendue par l'auteur", "La conclusion seulement", "Un connecteur"], 1, "El thèse hiya el fekra elli el kateb yدافع 3liha mel awel lel aخير.", "La thèse = opinion/idée défendue dans le texte."],
  ["francais", "Production écrite (essai)", 2, "Un paragraphe argumentatif contient idéalement :", ["Idée + argument + exemple", "Exemple seulement", "Trois conclusions", "Une question"], 0, "Kima el bina: fekra, ba3d dalil, ba3d مثال yأكد.", "Structure : idée directrice → argument → exemple."],
  ["francais", "Résumé & compte rendu", 2, "Résumer un texte, c'est :", ["Le recopier en plus petit", "Reformuler ses idées essentielles avec ses propres mots", "Donner son avis personnel", "Traduire le texte"], 1, "El résumé ma fihouch ra2yek: ken afkar el kateb, b kelmetek enti.", "Résumé = idées essentielles reformulées, sans avis personnel."],
  ["anglais", "Grammar (tenses)", 1, "Yesterday, we ______ to the museum.", ["go", "went", "goes", "gone"], 1, "Yesterday = el bare7, passé: went (go ma عندوش قاعدة).", "Past simple of go = went."],
  ["anglais", "Grammar (tenses)", 2, "She ______ her homework before dinner yesterday. (already finished)", ["has finished", "had finished", "finish", "finishes"], 1, "Zouz a7dath fi el passé: elli sba9 houwa past perfect (had finished).", "Past perfect : had + past participle, pour l'action antérieure."],
  ["anglais", "Passive & reported speech", 2, "He said: \"I am tired.\" → He said that he ______ tired.", ["is", "was", "am", "be"], 1, "Fi reported speech, el présent yerja3 passé: am → was.", "Reported speech : présent → passé (backshift)."],
  ["anglais", "Vocabulary", 1, "A person who writes books is a/an ______.", ["actor", "author", "editor only", "reader"], 1, "Author = kateb. Reader = 9ari.", "Author = écrivain/auteur."],
  ["anglais", "Vocabulary", 2, "The word « compulsory » means :", ["optional", "obligatory", "difficult", "free"], 1, "Compulsory = إجباري, عكس optional.", "Compulsory = obligatoire."],
  ["anglais", "Reading comprehension", 2, "In a reading text, the main idea is usually found in :", ["The last word", "The topic sentence of each paragraph", "The title only", "The examples"], 1, "Koll paragraphe 3andou phrase mouhemma te9oul el fekra el ra2isiya.", "Topic sentence = phrase qui porte l'idée principale du paragraphe."],
  ["anglais", "Writing (paragraph/essay)", 2, "Which linking word shows contrast?", ["Moreover", "However", "Therefore", "Firstly"], 1, "However = ama / belرغم: contrast.", "However = cependant (opposition)."],
  ["arabe", "اللغة: النحو والصرف", 1, "في جملة «كتبَ الطالبُ الدرسَ»، كلمة «الدرسَ» هي:", ["فاعل", "مفعول به منصوب", "مبتدأ", "حال"], 1, "نسألو: شنوّة كتب؟ الدرس. اللي يقع عليه الفعل هو المفعول به، منصوب بالفتحة.", "المفعول به منصوب دائمًا."],
  ["arabe", "اللغة: النحو والصرف", 2, "اسم الفاعل من الفعل «كتب» هو:", ["مكتوب", "كاتب", "كتاب", "مكتبة"], 1, "اسم الفاعل على وزن فاعل: كتب ← كاتب. مكتوب هو اسم المفعول.", "اسم الفاعل من الثلاثي على وزن «فاعل»."],
  ["arabe", "البلاغة", 1, "«الليل والنهار» في جملة واحدة هو أسلوب:", ["تشبيه", "طباق", "استعارة", "جناس"], 1, "زوز كلمات عكس بعضهم في نفس الجملة: طباق.", "الطباق: الجمع بين الشيء وضدّه."],
  ["arabe", "البلاغة", 2, "في قولنا «ابتسمَ القمرُ» الصورة هي:", ["تشبيه بليغ", "استعارة مكنية", "كناية", "طباق"], 1, "عطينا للقمر صفة الإنسان (الابتسام) وحذفنا المشبّه به: استعارة مكنية.", "استعارة مكنية: يُحذف المشبّه به ويُذكر شيء من لوازمه."],
  ["arabe", "فهم النصّ", 1, "الفكرة العامة للنصّ هي:", ["أول كلمة في النصّ", "الموضوع الرئيسي الذي يدور حوله النصّ", "رأي القارئ", "آخر جملة فقط"], 1, "الفكرة العامة هي قلب النصّ: على شنوّة يحكي من الأول للآخر.", "الفكرة العامة = الموضوع المحوري للنصّ."],
  ["arabe", "المقال الأدبي", 2, "الإشكالية في مقدّمة المقال هي:", ["الخاتمة", "السؤال المركزي الذي سيجيب عنه العرض", "مثال من النصّ", "عنوان المقال"], 1, "الإشكالية هي السؤال الكبير اللي العرض الكلّ يجاوب عليه.", "الإشكالية توجّه العرض كلّه."],
  ["arabe", "التلخيص", 2, "في التلخيص يجب أن:", ["نضيف رأينا الشخصي", "نحافظ على أفكار الكاتب دون إضافة", "ننقل الجمل حرفيًا", "نحذف الفكرة العامة"], 1, "التلخيص: أفكار الكاتب، بكلماتنا، بلا رأي شخصي.", "التلخيص أمين لأفكار النصّ الأصلي."],
  ["philosophie", "La liberté", 2, "Pour Spinoza, la liberté consiste à :", ["Faire tout ce qu'on veut", "Comprendre la nécessité qui nous détermine", "Refuser toute loi", "Suivre ses passions"], 1, "Spinoza ye9oul: el horriya mouch تعمل elli t7eb, ama tefhem 3lech تعمل elli تعملou.", "Spinoza : libre = agir selon la nécessité comprise."],
  ["philosophie", "La conscience & l'inconscient", 2, "Le « cogito » de Descartes (« je pense, donc je suis ») fonde :", ["La religion", "La certitude de l'existence du sujet pensant", "La science expérimentale", "La morale"], 1, "Descartes شك fi koll chay, ama ma najjamch yشك elli houwa yفكر: donc موجود.", "Cogito : première certitude, fondement de la connaissance."],
  ["philosophie", "L'État & la justice", 2, "Selon Rousseau, le contrat social repose sur :", ["La force du roi", "La volonté générale des citoyens", "La tradition", "La richesse"], 1, "Rousseau: el cha3b houwa elli ya3ti el شرعية lel dawla b el irada el 3amma.", "Contrat social : souveraineté du peuple, volonté générale."],
  ["philosophie", "Le travail & la technique", 2, "Pour Marx, le travail aliéné est un travail où l'ouvrier :", ["S'épanouit", "Est dépossédé du produit et du sens de son travail", "Devient patron", "Travaille moins"], 1, "El 3amel yصنع chay ma yملكوش w ma yشوفش ma3nah: hذي el aliénation.", "Aliénation : l'ouvrier séparé de son produit et de lui-même."],
  ["philosophie", "La vérité & la science", 2, "Une opinion se distingue d'une connaissance scientifique parce qu'elle est :", ["Toujours fausse", "Non démontrée / non vérifiée", "Ancienne", "Partagée par tous"], 1, "El ra2y ma عندوش dalil; el 3elm yطلب el إثبات w el تجربة.", "Opinion ≠ savoir : absence de preuve."],
  ["philosophie", "Méthode de la dissertation", 2, "Dans le développement, l'antithèse sert à :", ["Répéter la thèse", "Présenter le point de vue opposé pour le discuter", "Conclure", "Donner des exemples seulement"], 1, "El antithèse hiya el jiha el okhra: nسم3ouha bech el ni9ach yekoun kamel.", "Thèse → antithèse → synthèse : mouvement dialectique."],
  ["philosophie", "L'État & la justice", 3, "La justice distributive concerne :", ["La punition des crimes", "La répartition équitable des biens et des charges", "Les contrats privés", "La guerre"], 1, "Kifeh tet9assem el ثروة w el أعباء bel عدل bin el nas.", "Justice distributive (Aristote) : répartition selon le mérite/besoin."],
  ["technologie-meca", "Obtention des pièces", 1, "Le moulage permet d'obtenir une pièce en :", ["Enlevant de la matière avec un outil", "Coulant du métal liquide dans un moule", "Pliant une tôle", "Soudant deux pièces"], 1, "Kima ki tصب el 3jina fi moule el gateau: el métal el سائل ya5ou شكل el moule w yبرد.", "Moulage : métal en fusion versé dans un moule, formes complexes."],
  ["technologie-meca", "Obtention des pièces", 2, "L'usinage par tournage s'effectue sur :", ["Une fraiseuse", "Un tour, la pièce tourne", "Une perceuse", "Une presse"], 1, "Fi el tour, el pièce hiya elli tdour w el outil yنحي el matière: pièces cylindriques.", "Tournage : pièce en rotation, outil fixe en translation."],
  ["maths", "Fonctions réciproques", 2, "La fonction réciproque de f(x) = 2x + 3 est f⁻¹(x) =", ["(x − 3)/2", "(x + 3)/2", "2x − 3", "1/(2x + 3)"], 0, "El réciproque terja3 bel tari9 el عكسي: y = 2x+3 twalli x = (y−3)/2.", "On échange x et y : x = 2y+3 donc y = (x−3)/2."],
  ["maths", "Fonctions réciproques", 2, "Les courbes de f et de sa réciproque f⁻¹ sont symétriques par rapport à :", ["L'axe des abscisses", "La droite y = x", "L'origine", "L'axe des ordonnées"], 1, "Kima el مرآة محطوطة 3la el diagonale y = x: x w y yetbaddlou.", "Symétrie par rapport à la première bissectrice y = x."],
  ["chimie", "Loi d'action de masse", 2, "Pour l'équilibre aA + bB ⇌ cC + dD, la constante K s'écrit :", ["K = [A]^a[B]^b / [C]^c[D]^d", "K = [C]^c[D]^d / [A]^a[B]^b", "K = [C][D] / [A][B]", "K = a·b / c·d"], 1, "El produits fou9, el réactifs louta, w el coefficients ywelliw exposants.", "K = produits^coef / réactifs^coef, à l'équilibre."],
  ["chimie", "Loi d'action de masse", 3, "Si le quotient de réaction Q < K, le système évolue :", ["Dans le sens inverse", "Dans le sens direct (formation des produits)", "Il est déjà à l'équilibre", "Il s'arrête"], 1, "Q a9al men K ya3ni el produits na9sin: el réaction temchi lقدام bech tعوض.", "Q < K : évolution dans le sens direct jusqu'à Q = K."],
  ["informatique", "Fichiers & enregistrements", 2, "Un enregistrement (record) est :", ["Un seul nombre", "Un ensemble de champs de types différents regroupés", "Un tableau de caractères", "Une boucle"], 1, "Kima carte d'identité: esm (chaîne), 3omr (entier), adresse... kollhom fi blasa wa7da.", "Enregistrement = champs hétérogènes (nom, âge, note...)."],
  ["informatique", "Fichiers & enregistrements", 2, "Pour lire un fichier texte en algorithme, on commence par :", ["Fermer le fichier", "Ouvrir le fichier en mode lecture", "Écrire dedans", "Le supprimer"], 1, "Kima el kteb: lazem t7ellou 9bal ma ta9ra mennou, w tsakkrou ki tkammel.", "Ouvrir (lecture) → lire → fermer."],
];

export const EXTRA_QUESTIONS: Question[] = [
  ...TEMPLATES.flatMap((t) => Array.from({ length: 10 }, (_, v) => t(v))),
  ...CURATED.map(([subject, chapter, difficulty, q, choices, answer, example, explain], i) => ({
    id: `extra-${i + 1}`, subject, chapter, difficulty, q, choices, answer, example, explain,
  })),
];
