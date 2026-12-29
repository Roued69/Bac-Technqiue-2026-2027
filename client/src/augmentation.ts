import type { Question, SubjectId } from './data';

/** Original practice, not copied papers and not a forecast of the next exam. */
export type SourceStyle = 'original' | 'past-exam-style' | 'predicted';
export interface FormulaMetadata {
  formula: string;
  solveFor: string;
  /** Only the data supplied to the pupil; the hidden answer is not a parameter. */
  given: Record<string, number>;
  expected: number;
  unit: string;
  decimals: number;
}
export interface EnhancedQuestion extends Question {
  teacherTrap?: string;
  estimatedTimeSec?: number;
  sourceStyle?: SourceStyle;
  correctionSteps?: string[];
  derja?: string;
  formulaMetadata?: FormulaMetadata;
}

type Values = Record<string, number>;
interface Variable { label: string; unit: string }
interface Template {
  key: string;
  subject: SubjectId;
  chapter: string;
  context: string;
  variables: Record<string, Variable>;
  parameters: (row: number, column: number) => Values;
  forward: (p: Values) => number;
  inverseVariable: string;
  inverse: (p: Values) => number;
  rule: string;
  trap: string;
  example: string;
  rows?: number;
  decimals?: number;
  integer?: boolean;
}
const variable = (label: string, unit = ''): Variable => ({ label, unit });
// Assertions are local to the formula definitions; missing parameters throw at generation time.
const v = (p: Values, key: string): number => {
  const value = p[key];
  if (value === undefined || !Number.isFinite(value)) throw new Error(`Missing/invalid ${key}`);
  return value;
};
export function stableHash(text: string): string {
  let a = 2166136261, b = 5381;
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 16777619);
    b = Math.imul(b, 33) ^ text.charCodeAt(i);
  }
  return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
}
export function formatQuantity(value: number, decimals = 4): string {
  return String(Number(value.toFixed(decimals))).replace('.', ',');
}
// Statement data are printed more accurately than the answer choices to avoid inverse-rounding errors.
function supplied(value: number): string {
  return String(Number(value.toPrecision(12))).replace('.', ',');
}

/** Six or seven independent relations per quantitative subject; each has a genuine inverse. */
const TEMPLATES: Template[] = [
  {
    key: 'clearance', subject: 'technologie-meca', chapter: 'Cotation fonctionnelle',
    context: 'Ajustement cylindrique : le jeu diamétral est la différence alésage moins arbre.',
    variables: { bore: variable('Diamètre de l’alésage', 'mm'), shaft: variable('Diamètre de l’arbre', 'mm'), result: variable('Jeu diamétral', 'mm') },
    parameters: (i, j) => ({ bore: 20 + 5 * i, shaft: 20 + 5 * i - (j + 1) / 20 }),
    forward: p => v(p, 'bore') - v(p, 'shaft'), inverseVariable: 'shaft', inverse: p => v(p, 'bore') - v(p, 'result'),
    rule: 'J = D_alésage − d_arbre ; d_arbre = D_alésage − J.',
    trap: 'Le jeu diamétral n’est pas le jeu radial : ne pas diviser par deux. Un jeu positif exclut le serrage.',
    example: 'Kima tiroir fi meuble : espace sghir ykhalih yet7arrek, ama espace akber barcha ykhalih yethaz.',
  },
  {
    key: 'screw-travel', subject: 'technologie-meca', chapter: 'Liaisons & assemblages',
    context: 'Vis à un filet, sans glissement : un tour produit une translation égale au pas.',
    variables: { pitch: variable('Pas de la vis', 'mm/tour'), turns: variable('Nombre de tours'), result: variable('Translation', 'mm') },
    parameters: (i, j) => ({ pitch: 1 + i / 2, turns: 3 + j }),
    forward: p => v(p, 'pitch') * v(p, 'turns'), inverseVariable: 'turns', inverse: p => v(p, 'result') / v(p, 'pitch'),
    rule: 'L = p·n ; n = L/p (vis à un filet).',
    trap: 'Ne pas confondre rotation et translation : le pas est en mm par tour, pas un diamètre.',
    example: 'Kima vis el étau : koll tour y9arreb el mâchoire b pas wa7ed.',
  },
  {
    key: 'torsion-solid', subject: 'technologie-meca', chapter: 'Torsion',
    context: 'Arbre circulaire plein, domaine élastique : calculer à la fibre extérieure.',
    variables: { diameter: variable('Diamètre', 'mm'), torque: variable('Couple', 'N·m'), result: variable('Contrainte tangentielle maximale', 'MPa') },
    parameters: (i, j) => ({ diameter: 18 + 2 * i, torque: 10 + 5 * j }),
    forward: p => 16000 * v(p, 'torque') / (Math.PI * v(p, 'diameter') ** 3),
    inverseVariable: 'torque', inverse: p => v(p, 'result') * Math.PI * v(p, 'diameter') ** 3 / 16000,
    rule: 'Ip = πd⁴/32 ; τmax = (1000 C)(d/2)/Ip = 16000 C/(πd³).',
    trap: 'Convertir N·m en N·mm et utiliser le rayon d/2, pas d, dans τ = C·r/Ip.',
    example: 'Kima ki t3asser serviette : el barra tetlawwa akther mel centre.',
  },
  {
    key: 'beam-central', subject: 'technologie-meca', chapter: 'Flexion',
    context: 'Poutre sur deux appuis simples, charge ponctuelle au milieu, poids propre négligé.',
    variables: { force: variable('Charge centrale', 'N'), span: variable('Portée', 'm'), result: variable('Moment fléchissant maximal', 'N·m') },
    parameters: (i, j) => ({ force: 100 + 50 * i, span: 0.6 + j / 10 }),
    forward: p => v(p, 'force') * v(p, 'span') / 4, inverseVariable: 'force', inverse: p => 4 * v(p, 'result') / v(p, 'span'),
    rule: 'Par symétrie RA = RB = F/2 ; Mmax = (F/2)(L/2) = FL/4 ; F = 4Mmax/L.',
    trap: 'Une charge centrale n’est pas une charge uniformément répartie : ne pas utiliser qL²/8.',
    example: 'Kima planche bin zouz krasi : ki to93od fi el west, el courbure akber fi el west.',
  },
  {
    key: 'turning-speed', subject: 'technologie-meca', chapter: 'Obtention des pièces',
    context: 'Tournage : vitesse de coupe périphérique d’une pièce cylindrique, diamètre en mm.',
    variables: { diameter: variable('Diamètre usiné', 'mm'), rpm: variable('Vitesse de broche', 'tr/min'), result: variable('Vitesse de coupe', 'm/min') },
    parameters: (i, j) => ({ diameter: 20 + 5 * i, rpm: 200 + 50 * j }),
    forward: p => Math.PI * v(p, 'diameter') * v(p, 'rpm') / 1000,
    inverseVariable: 'rpm', inverse: p => 1000 * v(p, 'result') / (Math.PI * v(p, 'diameter')),
    rule: 'Vc = πDN/1000 ; N = 1000Vc/(πD), avec D en mm.',
    trap: 'Le facteur 1000 convertit mm en m ; la vitesse de coupe n’est pas la vitesse d’avance.',
    example: 'Kima roue vélo : tour wa7ed y9atta3 périmètre πD ; el tours fi minute y7addou el distance.',
  },
  {
    key: 'brake-energy', subject: 'technologie-meca', chapter: 'Embrayages & freins',
    context: 'Freinage jusqu’à l’arrêt, véhicule en translation, énergies de rotation négligées.',
    variables: { mass: variable('Masse', 'kg'), speed: variable('Vitesse initiale', 'm/s'), result: variable('Énergie à dissiper', 'kJ') },
    parameters: (i, j) => ({ mass: 650 + 100 * i, speed: 8 + j }),
    forward: p => v(p, 'mass') * v(p, 'speed') ** 2 / 2000,
    inverseVariable: 'speed', inverse: p => Math.sqrt(2000 * v(p, 'result') / v(p, 'mass')),
    rule: 'Ec = mv²/2 en J ; Ec(kJ) = mv²/2000 ; v = √(2000Ec/m).',
    trap: 'La vitesse est au carré : doubler v quadruple l’énergie. Ne pas traiter m/s comme km/h.',
    example: 'Kima karhba tفراني : el disques yeskhnou khater el énergie mta3 haraka twalli chaleur.',
  },
  {
    key: 'counter-divider', subject: 'technologie-elec', chapter: 'Compteurs',
    context: 'Compteur binaire idéal utilisé comme diviseur : sortie de la dernière bascule.',
    variables: { bits: variable('Nombre de bascules'), clock: variable('Fréquence d’horloge', 'Hz'), result: variable('Fréquence de sortie', 'Hz') },
    parameters: (i, j) => ({ bits: 2 + i, clock: (20 + 5 * j) * 2 ** (2 + i) }),
    forward: p => v(p, 'clock') / 2 ** v(p, 'bits'), inverseVariable: 'clock', inverse: p => v(p, 'result') * 2 ** v(p, 'bits'),
    rule: 'f_sortie = f_horloge/2ⁿ ; f_horloge = 2ⁿf_sortie.',
    trap: 'Le diviseur est 2ⁿ, pas n ni 2n ; la dernière valeur 2ⁿ−1 n’est pas le modulo.',
    example: 'Kima ki tet9assem el rythme : koll bascule ta3ti impulsion wa7da 3la zouz.',
  },
  {
    key: 'pic-timer', subject: 'technologie-elec', chapter: 'Microcontrôleur PIC',
    context: 'PIC à cycle d’instruction Fosc/4 ; TIMER0 8 bits, horloge interne, hors latence logicielle.',
    variables: { fosc: variable('Fréquence oscillateur', 'MHz'), prescaler: variable('Facteur de prédivision'), ticks: variable('Incréments avant débordement'), result: variable('Temporisation', 'µs') },
    parameters: (i, j) => ({ fosc: 4 + 2 * i, prescaler: 8, ticks: 36 + 16 * j }),
    forward: p => 4 * v(p, 'prescaler') * v(p, 'ticks') / v(p, 'fosc'),
    inverseVariable: 'ticks', inverse: p => v(p, 'result') * v(p, 'fosc') / (4 * v(p, 'prescaler')),
    rule: 'T(µs) = (256−préchargement)·prédiviseur·4/Fosc(MHz) ; ticks = T·Fosc/(4·prédiviseur).',
    trap: 'Le cycle vaut 4/Fosc, pas 1/Fosc ; le nombre d’incréments est 256−préchargement.',
    example: 'Kima sablier : préchargement y9asser el wa9t elli ba9i 9bal débordement.',
  },
  {
    key: 'ali-noninverting', subject: 'technologie-elec', chapter: 'Amplificateur linéaire intégré',
    context: 'ALI idéal non-inverseur, contre-réaction négative, alimenté en ±15 V et non saturé.',
    variables: { ratio: variable('Rapport R2/R1'), input: variable('Tension d’entrée', 'V'), result: variable('Tension de sortie', 'V') },
    parameters: (i, j) => ({ ratio: 1 + i / 2, input: 0.2 + j / 10 }),
    forward: p => (1 + v(p, 'ratio')) * v(p, 'input'), inverseVariable: 'ratio', inverse: p => v(p, 'result') / v(p, 'input') - 1,
    rule: 'Vs = (1 + R2/R1)Ve ; R2/R1 = Vs/Ve − 1.',
    trap: 'Ne pas utiliser le gain négatif −R2/R1 de l’inverseur ; vérifier |Vs| < 15 V.',
    example: 'Kima micro : signal sghir yetkabbér, ama ma ynajjemch yet3adda limite alimentation.',
  },
  {
    key: 'dc-motor', subject: 'technologie-elec', chapter: 'Moteur à courant continu',
    context: 'MCC en régime établi : résistance d’induit et force contre-électromotrice, chute aux balais négligée.',
    variables: { emf: variable('Force contre-électromotrice', 'V'), resistance: variable('Résistance d’induit', 'Ω'), current: variable('Courant d’induit', 'A'), result: variable('Tension d’alimentation', 'V') },
    parameters: (i, j) => ({ emf: 80 + 10 * i, resistance: 2, current: 3 + j }),
    forward: p => v(p, 'emf') + v(p, 'resistance') * v(p, 'current'), inverseVariable: 'current', inverse: p => (v(p, 'result') - v(p, 'emf')) / v(p, 'resistance'),
    rule: 'U = E + RI ; I = (U−E)/R.',
    trap: 'En fonctionnement moteur, E s’oppose à U : ne pas écrire U = E−RI.',
    example: 'Kima pompe contre pression : E t3akes alimentation, w el far9 y7add el courant.',
  },
  {
    key: 'chopper-duty', subject: 'technologie-elec', chapter: 'Hacheur & asservissement',
    context: 'Hacheur série idéal, courant de charge continu ; tension moyenne sur une période.',
    variables: { supply: variable('Tension source', 'V'), duty: variable('Rapport cyclique'), result: variable('Tension moyenne', 'V') },
    parameters: (i, j) => ({ supply: 100 + 20 * i, duty: 0.15 + j / 20 }),
    forward: p => v(p, 'supply') * v(p, 'duty'), inverseVariable: 'duty', inverse: p => v(p, 'result') / v(p, 'supply'),
    rule: 'Umoy = αU ; α = Umoy/U, avec 0 ≤ α ≤ 1.',
    trap: 'Utiliser la durée de conduction divisée par la période, pas la durée de blocage.',
    example: 'Kima robinet y7ell w ysakker : el débit moyen yet7addad b proportion wa9t el fat7a.',
  },
  {
    key: 'three-phase-power', subject: 'technologie-elec', chapter: 'Triphasé',
    context: 'Récepteur triphasé équilibré : U composée, I courant de ligne, puissance active totale.',
    variables: { voltage: variable('Tension composée', 'V'), current: variable('Courant de ligne', 'A'), powerFactor: variable('Facteur de puissance'), result: variable('Puissance active', 'W') },
    parameters: (i, j) => ({ voltage: 220 + 20 * i, current: 3 + j, powerFactor: 0.8 }),
    forward: p => Math.sqrt(3) * v(p, 'voltage') * v(p, 'current') * v(p, 'powerFactor'),
    inverseVariable: 'current', inverse: p => v(p, 'result') / (Math.sqrt(3) * v(p, 'voltage') * v(p, 'powerFactor')),
    rule: 'P = √3 UI cosφ ; I = P/(√3 U cosφ).',
    trap: 'La tension donnée est composée : ne pas ajouter un deuxième √3 ; P active ≠ puissance apparente.',
    example: 'Kima thaletha chemins ywasslou el énergie : el puissance totale tjamma3 contribution el phases.',
  },
  {
    key: 'affine-inverse', subject: 'maths', chapter: 'Fonctions réciproques',
    context: 'Fonction bijective sur ℝ : f(x)=a·x+b. Chercher une image ou l’antécédent unique.',
    variables: { slope: variable('Coefficient a'), intercept: variable('Constante b'), x: variable('Antécédent x'), result: variable('Image f(x)') },
    parameters: (i, j) => ({ slope: 2 + i, intercept: 3, x: 1 + j }),
    forward: p => v(p, 'slope') * v(p, 'x') + v(p, 'intercept'), inverseVariable: 'x', inverse: p => (v(p, 'result') - v(p, 'intercept')) / v(p, 'slope'),
    rule: 'y = ax+b ; f⁻¹(y) = (y−b)/a pour a ≠ 0.',
    trap: 'La réciproque f⁻¹ n’est pas 1/f ; soustraire b avant de diviser par a.',
    example: 'Kima prix taxi : forfait b w tarif a par kilomètre ; men prix terja3 lel distance.', integer: true,
  },
  {
    key: 'integral-linear', subject: 'maths', chapter: 'Primitives & calcul intégral',
    context: 'Intégrale exacte de f(x)=a·x sur [0,b], avec b positif.',
    variables: { slope: variable('Coefficient a'), bound: variable('Borne supérieure b'), result: variable('Intégrale ∫₀ᵇ ax dx') },
    parameters: (i, j) => ({ slope: 2 + i, bound: 1 + j / 2 }),
    forward: p => v(p, 'slope') * v(p, 'bound') ** 2 / 2,
    inverseVariable: 'bound', inverse: p => Math.sqrt(2 * v(p, 'result') / v(p, 'slope')),
    rule: 'Une primitive de ax est ax²/2 ; I = ab²/2 ; b = √(2I/a) car b > 0.',
    trap: 'Ne pas oublier le facteur 1/2 de la primitive ; choisir la racine positive pour une borne positive.',
    example: 'Kima débit ma yzid linéairement : volume total houwa surface triangle ta7t courbe.',
  },
  {
    key: 'log-product', subject: 'maths', chapter: 'Fonction logarithme ln',
    context: 'Calcul de ln(a·x), avec a>0 et x>0, logarithme népérien.',
    variables: { factor: variable('Facteur a'), x: variable('Nombre x'), result: variable('Valeur ln(a·x)') },
    parameters: (i, j) => ({ factor: 2 + i, x: 1 + j }),
    forward: p => Math.log(v(p, 'factor') * v(p, 'x')), inverseVariable: 'x', inverse: p => Math.exp(v(p, 'result')) / v(p, 'factor'),
    rule: 'ln(ax) = ln(a)+ln(x) ; ln(ax)=y ⇔ x=eʸ/a.',
    trap: 'ln(ax) n’est pas ln(a)·ln(x) ; ln désigne la base e, pas la base 10.',
    example: 'Kima échelle logarithmique : multiplication fi el quantité twalli addition fi el mesure.',
  },
  {
    key: 'exponential-growth', subject: 'maths', chapter: 'Fonction exponentielle',
    context: 'Modèle f(t)=A·e^(kt), A>0, k>0 et t≥0 ; t est mesuré en heures.',
    variables: { initial: variable('Valeur initiale A'), rate: variable('Coefficient k', 'h⁻¹'), time: variable('Durée t', 'h'), result: variable('Valeur f(t)') },
    parameters: (i, j) => ({ initial: 10 + 5 * i, rate: 0.1, time: 1 + j / 2 }),
    forward: p => v(p, 'initial') * Math.exp(v(p, 'rate') * v(p, 'time')),
    inverseVariable: 'time', inverse: p => Math.log(v(p, 'result') / v(p, 'initial')) / v(p, 'rate'),
    rule: 'y=Aeᵏᵗ ; t=ln(y/A)/k.',
    trap: 'Pour isoler t, prendre le logarithme du quotient y/A et diviser par k.',
    example: 'Kima épargne tetkabbér proportionnellement : el augmentation ta3mel 3la montant actuel.',
  },
  {
    key: 'conditional-probability', subject: 'maths', chapter: 'Probabilités & statistiques',
    context: 'Population finie équiprobable : B contient b personnes, dont a vérifient aussi A.',
    variables: { intersection: variable('Effectif de A∩B'), conditioning: variable('Effectif de B'), result: variable('Probabilité P(A|B)') },
    parameters: (i, j) => ({ intersection: 2 + i, conditioning: 20 + j }),
    forward: p => v(p, 'intersection') / v(p, 'conditioning'), inverseVariable: 'intersection', inverse: p => v(p, 'result') * v(p, 'conditioning'),
    rule: 'P(A|B)=P(A∩B)/P(B)=effectif(A∩B)/effectif(B), B non vide.',
    trap: 'Le dénominateur est l’effectif de B, pas celui de toute la population ; vérifier 0≤P≤1.',
    example: 'Kima t7seb proportion élèves ya9raw info parmi groupe B bark, mouch lycée kollou.',
  },
  {
    key: 'arithmetic-sequence', subject: 'maths', chapter: 'Suites numériques',
    context: 'Suite arithmétique indexée à partir de 0 : u_n=u_0+n·r.',
    variables: { initial: variable('Premier terme u₀'), difference: variable('Raison r'), index: variable('Indice n'), result: variable('Terme u_n') },
    parameters: (i, j) => ({ initial: 5 + i, difference: 2 + i, index: 3 + j }),
    forward: p => v(p, 'initial') + v(p, 'difference') * v(p, 'index'),
    inverseVariable: 'index', inverse: p => (v(p, 'result') - v(p, 'initial')) / v(p, 'difference'),
    rule: 'u_n=u₀+nr ; n=(u_n−u₀)/r, r≠0.',
    trap: 'Comme le premier terme est u₀, n additions sont nécessaires, pas n−1.',
    example: 'Kima tirelire : montant initial w même ajout koll semaine.', integer: true,
  },
  {
    key: 'rc-constant', subject: 'physique', chapter: 'Condensateur & dipôle RC', rows: 6,
    context: 'Dipôle RC idéal : résistance en kΩ et capacité en µF.',
    variables: { resistance: variable('Résistance', 'kΩ'), capacitance: variable('Capacité', 'µF'), result: variable('Constante de temps', 'ms') },
    parameters: (i, j) => ({ resistance: 1 + i, capacitance: 10 + 5 * j }),
    forward: p => v(p, 'resistance') * v(p, 'capacitance'), inverseVariable: 'capacitance', inverse: p => v(p, 'result') / v(p, 'resistance'),
    rule: 'τ=RC ; kΩ×µF donne ms ; C(µF)=τ(ms)/R(kΩ).',
    trap: 'Ne pas annoncer des secondes lorsque le produit kΩ×µF donne des millisecondes.',
    example: 'Kima téléphone yetcharge : résistance tna9es débit, capacité tkabbér stockage.',
  },
  {
    key: 'rl-constant', subject: 'physique', chapter: 'Bobine & dipôle RL', rows: 6,
    context: 'Dipôle RL, résistance totale (bobine comprise), inductance en mH.',
    variables: { inductance: variable('Inductance', 'mH'), resistance: variable('Résistance totale', 'Ω'), result: variable('Constante de temps', 'ms') },
    parameters: (i, j) => ({ inductance: 40 + 20 * i, resistance: 10 + 5 * j }),
    forward: p => v(p, 'inductance') / v(p, 'resistance'), inverseVariable: 'inductance', inverse: p => v(p, 'result') * v(p, 'resistance'),
    rule: 'τ=L/Rtot ; mH/Ω donne ms ; L=τRtot.',
    trap: 'RL utilise L/R, contrairement à RC qui utilise RC ; inclure la résistance de la bobine.',
    example: 'Kima inertie : el bobine t9awem changement courant, résistance tسرّع disparition.',
  },
  {
    key: 'lc-period', subject: 'physique', chapter: 'Oscillations libres RLC', rows: 6,
    context: 'Circuit LC idéal sans amortissement : L en mH et C en µF.',
    variables: { inductance: variable('Inductance', 'mH'), capacitance: variable('Capacité', 'µF'), result: variable('Période propre', 'ms') },
    parameters: (i, j) => ({ inductance: 20 + 10 * i, capacitance: 2 + j }),
    forward: p => 2 * Math.PI * Math.sqrt(v(p, 'inductance') * v(p, 'capacitance') / 1000),
    inverseVariable: 'capacitance', inverse: p => 1000 * (v(p, 'result') / (2 * Math.PI)) ** 2 / v(p, 'inductance'),
    rule: 'T₀=2π√(LC) en SI ; T₀(ms)=2π√(L(mH)C(µF)/1000).',
    trap: 'Ne pas confondre période et fréquence ; le produit est sous la racine carrée.',
    example: 'Kima balançoire : énergie tetbaddel bin stockage électrique w magnétique.',
  },
  {
    key: 'resonance-frequency', subject: 'physique', chapter: 'Oscillations forcées', rows: 6,
    context: 'RLC série idéal : fréquence de résonance d’intensité, L en mH et C en µF.',
    variables: { inductance: variable('Inductance', 'mH'), capacitance: variable('Capacité', 'µF'), result: variable('Fréquence de résonance', 'Hz') },
    parameters: (i, j) => ({ inductance: 30 + 10 * i, capacitance: 3 + j }),
    forward: p => 1 / (2 * Math.PI * Math.sqrt(v(p, 'inductance') * v(p, 'capacitance') * 1e-9)),
    inverseVariable: 'inductance', inverse: p => 1e9 / ((2 * Math.PI * v(p, 'result')) ** 2 * v(p, 'capacitance')),
    rule: 'ω₀²LC=1 ; f₀=1/(2π√LC) ; L=1/((2πf₀)²C), convertir en SI.',
    trap: 'f₀ en Hz n’est pas ω₀ en rad/s ; cette résonance concerne l’intensité en série.',
    example: 'Kima tدفّع balançoire au bon rythme : el réponse tekber ki rythme yetwafe9.',
  },
  {
    key: 'filter-decibels', subject: 'physique', chapter: 'Filtres électriques', rows: 6,
    context: 'Gain en tension d’un filtre : entrée et sortie sinusoïdales mesurées de la même manière.',
    variables: { input: variable('Amplitude d’entrée', 'V'), output: variable('Amplitude de sortie', 'V'), result: variable('Gain en décibels', 'dB') },
    parameters: (i, j) => ({ input: 2 + i, output: (2 + i) * (0.1 + j / 20) }),
    forward: p => 20 * Math.log10(v(p, 'output') / v(p, 'input')),
    inverseVariable: 'output', inverse: p => v(p, 'input') * 10 ** (v(p, 'result') / 20),
    rule: 'GdB=20log₁₀(Vs/Ve) ; Vs=Ve·10^(GdB/20).',
    trap: 'Pour un rapport de tensions, le coefficient est 20, pas 10 ; une atténuation donne G<0.',
    example: 'Kima volume son yetna9es : ratio sghir yet9as b gain négatif en dB.',
  },
  {
    key: 'spring-period', subject: 'physique', chapter: 'Pendule élastique', rows: 6,
    context: 'Oscillateur masse-ressort horizontal idéal, frottements négligés.',
    variables: { mass: variable('Masse', 'kg'), stiffness: variable('Raideur du ressort', 'N/m'), result: variable('Période propre', 's') },
    parameters: (i, j) => ({ mass: 0.2 + i / 10, stiffness: 20 + 5 * j }),
    forward: p => 2 * Math.PI * Math.sqrt(v(p, 'mass') / v(p, 'stiffness')),
    inverseVariable: 'stiffness', inverse: p => 4 * Math.PI ** 2 * v(p, 'mass') / v(p, 'result') ** 2,
    rule: 'T₀=2π√(m/k) ; k=4π²m/T₀².',
    trap: 'La période augmente avec la masse mais diminue avec la raideur ; kg, pas g.',
    example: 'Kima ressort porte : ressort a9wa yerja3 asra3, masse akber tet7arrek abta2.',
  },
  {
    key: 'wave-wavelength', subject: 'physique', chapter: 'Ondes mécaniques progressives', rows: 6,
    context: 'Onde progressive périodique dans un milieu non dispersif.',
    variables: { speed: variable('Célérité', 'm/s'), frequency: variable('Fréquence', 'Hz'), result: variable('Longueur d’onde', 'm') },
    parameters: (i, j) => ({ speed: 12 + 3 * i, frequency: 2 + j }),
    forward: p => v(p, 'speed') / v(p, 'frequency'), inverseVariable: 'frequency', inverse: p => v(p, 'speed') / v(p, 'result'),
    rule: 'λ=vT=v/f ; f=v/λ.',
    trap: 'La célérité du signal n’est pas la vitesse de vibration d’un point du milieu.',
    example: 'Kima vague fi b7ar : sommet yemchi, ama goutte ma temchich ma3ah nafs distance.',
  },
  {
    key: 'equilibrium-extent', subject: 'chimie', chapter: 'Équilibre chimique', rows: 6, decimals: 6,
    context: 'Réaction A ⇌ B de stœchiométrie 1:1, B initialement absent ; avancement à l’équilibre ξ.',
    variables: { initial: variable('Quantité initiale de A', 'mol'), fraction: variable('Taux d’avancement final ξ/n₀'), result: variable('Avancement final ξ', 'mol') },
    parameters: (i, j) => ({ initial: 0.02 + i / 100, fraction: 0.15 + j / 20 }),
    forward: p => v(p, 'initial') * v(p, 'fraction'), inverseVariable: 'fraction', inverse: p => v(p, 'result') / v(p, 'initial'),
    rule: 'ξmax=n₀ pour A⇌B ; τf=ξf/ξmax ; ξf=τf n₀.',
    trap: 'Un équilibre n’implique pas ξf=ξmax ; le taux est une fraction entre 0 et 1.',
    example: 'Kima quantité recette elli tبدّلت : taux ya3ti part transformée, mouch vitesse réaction.',
  },
  {
    key: 'mass-action', subject: 'chimie', chapter: "Loi d'action de masse", rows: 6,
    context: 'Équilibre idéal A(aq) ⇌ B(aq), coefficients 1:1 ; concentrations rapportées au même état standard.',
    variables: { reactant: variable('Concentration de A à l’équilibre', 'mol/L'), product: variable('Concentration de B à l’équilibre', 'mol/L'), result: variable('Constante K sans dimension') },
    parameters: (i, j) => ({ reactant: 0.01 + i / 100, product: 0.02 + j / 100 }),
    forward: p => v(p, 'product') / v(p, 'reactant'), inverseVariable: 'product', inverse: p => v(p, 'result') * v(p, 'reactant'),
    rule: 'K=aB/aA ≈ [B]eq/[A]eq pour solutions idéales et stœchiométrie 1:1 ; [B]eq=K[A]eq.',
    trap: 'Utiliser les concentrations à l’équilibre, pas les quantités initiales ; ne pas inverser produits/réactifs.',
    example: 'Kima balance : K ywaséf rapport final bin zouz côtés, mouch rapidité.',
  },
  {
    key: 'buffer-ph', subject: 'chimie', chapter: 'Acides & bases (Ka, pKa)', rows: 6,
    context: 'Solution tampon idéale HA/A⁻ à 25 °C : concentrations à l’équilibre, approximation des activités.',
    variables: { pka: variable('pKa'), ratio: variable('Rapport [A⁻]/[HA]'), result: variable('pH') },
    parameters: (i, j) => ({ pka: 3.5 + i / 5, ratio: 0.5 + j / 4 }),
    forward: p => v(p, 'pka') + Math.log10(v(p, 'ratio')), inverseVariable: 'ratio', inverse: p => 10 ** (v(p, 'result') - v(p, 'pka')),
    rule: 'Ka=[H₃O⁺][A⁻]/[HA] ; pH=pKa+log₁₀([A⁻]/[HA]) ; rapport=10^(pH−pKa).',
    trap: 'À pH=pKa, les deux formes ont la même concentration ; ne pas inverser le rapport.',
    example: 'Kima équilibre citron w base : proportions y7addou pH, mouch esm solution bark.',
  },
  {
    key: 'strong-acid-ph', subject: 'chimie', chapter: 'pH des solutions', rows: 6, decimals: 6,
    context: 'Acide fort monoprotique totalement dissocié, solution idéale à 25 °C ; autoprotolyse négligeable.',
    variables: { concentration: variable('Concentration apportée', 'mol/L'), dilution: variable('Facteur de dilution ≥1'), result: variable('pH après dilution') },
    parameters: (i, j) => ({ concentration: 0.006 + i / 500, dilution: 2 + j }),
    forward: p => -Math.log10(v(p, 'concentration') / v(p, 'dilution')),
    inverseVariable: 'concentration', inverse: p => v(p, 'dilution') * 10 ** (-v(p, 'result')),
    rule: 'Cfinal=Cinitial/F ; pH=−log₁₀(Cfinal) ; Cinitial=F·10^(−pH).',
    trap: 'Diluer un acide fort augmente le pH ; ne pas multiplier la concentration par F.',
    example: 'Kima citron fi ma akther : concentration tna9es w acidité tna9es.',
  },
  {
    key: 'acid-titration', subject: 'chimie', chapter: 'Dosages acide-base', rows: 6,
    context: 'Dosage d’un acide monoprotique par une base forte ; réaction totale 1:1, à l’équivalence.',
    variables: { acidConcentration: variable('Concentration acide', 'mol/L'), acidVolume: variable('Volume acide', 'mL'), baseConcentration: variable('Concentration base', 'mol/L'), result: variable('Volume équivalent de base', 'mL') },
    parameters: (i, j) => ({ acidConcentration: 0.02 + i / 100, acidVolume: 10 + 2 * j, baseConcentration: 0.1 }),
    forward: p => v(p, 'acidConcentration') * v(p, 'acidVolume') / v(p, 'baseConcentration'),
    inverseVariable: 'acidConcentration', inverse: p => v(p, 'baseConcentration') * v(p, 'result') / v(p, 'acidVolume'),
    rule: 'À l’équivalence CA VA=CB VB ; VB=CA VA/CB ; CA=CB VB/VA (volumes de même unité).',
    trap: 'L’équivalence n’est pas l’égalité des volumes ; cette relation suppose des coefficients 1:1.',
    example: 'Kima recette : quantité base lazem twafe9 quantité acide, mouch nafs volume forcément.',
  },
  {
    key: 'cell-emf', subject: 'chimie', chapter: 'Piles électrochimiques', rows: 6,
    context: 'Pile galvanique aux conditions standard ; potentiels de réduction donnés pour les deux électrodes.',
    variables: { cathode: variable('Potentiel standard de cathode', 'V'), anode: variable('Potentiel standard d’anode', 'V'), result: variable('Force électromotrice standard', 'V') },
    parameters: (i, j) => ({ cathode: 0.2 + i / 10, anode: -0.1 - j / 20 }),
    forward: p => v(p, 'cathode') - v(p, 'anode'), inverseVariable: 'anode', inverse: p => v(p, 'cathode') - v(p, 'result'),
    rule: 'E°pile=E°cathode−E°anode ; E°anode=E°cathode−E°pile ; réduction à la cathode.',
    trap: 'Les données sont des potentiels de réduction : ne pas additionner les deux potentiels.',
    example: 'Kima zouz niveaux ma : différence niveaux hiya elli tدفع transfert.',
  },
  {
    key: 'electrolysis-charge', subject: 'chimie', chapter: 'Électrolyse', rows: 6,
    context: 'Électrolyse à courant constant, rendement faradique 100 %, sans réaction parasite.',
    variables: { current: variable('Courant', 'A'), time: variable('Durée', 'min'), result: variable('Charge transférée', 'C') },
    parameters: (i, j) => ({ current: 0.5 + i / 2, time: 3 + 2 * j }),
    forward: p => 60 * v(p, 'current') * v(p, 'time'), inverseVariable: 'time', inverse: p => v(p, 'result') / (60 * v(p, 'current')),
    rule: 'Q=I·t avec t en secondes ; Q=60I·t(min) ; t(min)=Q/(60I).',
    trap: 'Convertir les minutes en secondes ; charge en C, pas quantité de matière en mol.',
    example: 'Kima débit robinet : courant par durée ya3ti quantité totale transférée.',
  },
  {
    key: 'division-remainder', subject: 'informatique', chapter: 'Algorithmique & traces', integer: true,
    context: 'Division euclidienne d’entiers positifs : n=d·q+r, avec 0≤r<d.',
    variables: { divisor: variable('Diviseur d'), quotient: variable('Quotient entier q'), remainder: variable('Reste r'), result: variable('Entier n') },
    parameters: (i, j) => ({ divisor: 4 + i, quotient: 3 + j, remainder: 2 }),
    forward: p => v(p, 'divisor') * v(p, 'quotient') + v(p, 'remainder'),
    inverseVariable: 'quotient', inverse: p => (v(p, 'result') - v(p, 'remainder')) / v(p, 'divisor'),
    rule: 'n=dq+r ; q=n Div d et r=n Mod d ; q=(n−r)/d.',
    trap: 'Div rend le quotient entier, Mod rend le reste ; vérifier r<d.',
    example: 'Kima t9assem bonbons fi sachets : q sachets kamlin w r bonbons ba9in.',
  },
  {
    key: 'loop-sum', subject: 'informatique', chapter: 'Boucles (Pour / Tant que)', integer: true,
    context: 'Pseudo-code : S←s ; Pour i de 1 à n inclus Faire S←S+i ; FinPour.',
    variables: { initial: variable('Valeur initiale s'), iterations: variable('Borne n'), result: variable('Valeur finale de S') },
    parameters: (i, j) => ({ initial: 3 + 2 * i, iterations: 3 + j }),
    forward: p => v(p, 'initial') + v(p, 'iterations') * (v(p, 'iterations') + 1) / 2,
    inverseVariable: 'initial', inverse: p => v(p, 'result') - v(p, 'iterations') * (v(p, 'iterations') + 1) / 2,
    rule: 'Sfinal=s+1+2+…+n=s+n(n+1)/2 ; s=Sfinal−n(n+1)/2.',
    trap: 'La borne n est incluse et S n’est pas réinitialisé dans la boucle.',
    example: 'Kima tirelire : ajout 1 puis 2 puis 3, w montant initial ma yetna77ach.',
  },
  {
    key: 'array-sum', subject: 'informatique', chapter: 'Tableaux', integer: true,
    context: 'Tableau T indexé de 0 à n−1 : chaque case T[i] vaut a+i ; somme de toutes les cases.',
    variables: { first: variable('Valeur a=T[0]'), length: variable('Taille n'), result: variable('Somme des éléments') },
    parameters: (i, j) => ({ first: 2 + i, length: 3 + j }),
    forward: p => v(p, 'length') * v(p, 'first') + v(p, 'length') * (v(p, 'length') - 1) / 2,
    inverseVariable: 'first', inverse: p => (v(p, 'result') - v(p, 'length') * (v(p, 'length') - 1) / 2) / v(p, 'length'),
    rule: 'ΣT[i]=na+0+1+…+(n−1)=na+n(n−1)/2 ; a=(ΣT−n(n−1)/2)/n.',
    trap: 'Un tableau de taille n indexé depuis 0 s’arrête à n−1 ; ne pas lire T[n].',
    example: 'Kima étagère b n cases : case loula numéro 0, a5er case numéro n−1.',
  },
  {
    key: 'string-length', subject: 'informatique', chapter: 'Chaînes de caractères', integer: true,
    context: 'Une chaîne contient k mots ASCII, chacun de longueur l, séparés par exactement un espace, sans espace au début ni à la fin.',
    variables: { words: variable('Nombre de mots k'), wordLength: variable('Longueur de chaque mot l'), result: variable('Longueur totale de la chaîne') },
    parameters: (i, j) => ({ words: 2 + i, wordLength: 3 + j }),
    forward: p => v(p, 'words') * v(p, 'wordLength') + v(p, 'words') - 1,
    inverseVariable: 'wordLength', inverse: p => (v(p, 'result') - v(p, 'words') + 1) / v(p, 'words'),
    rule: 'Longueur=k·l+(k−1) ; l=(longueur−k+1)/k.',
    trap: 'Il y a k−1 séparateurs entre k mots ; les espaces font partie de la chaîne.',
    example: 'Kima noms fi liste : bin zouz mots espace wa7ed, pas espace zeyed fi el a5er.',
  },
  {
    key: 'function-affine', subject: 'informatique', chapter: 'Fonctions & procédures', integer: true,
    context: 'Fonction pure F(x,a) : Retourner a*x+3 ; paramètres entiers, pas de modification globale.',
    variables: { multiplier: variable('Paramètre a'), argument: variable('Argument x'), result: variable('Valeur retournée par F') },
    parameters: (i, j) => ({ multiplier: 2 + i, argument: 3 + j }),
    forward: p => v(p, 'multiplier') * v(p, 'argument') + 3,
    inverseVariable: 'argument', inverse: p => (v(p, 'result') - 3) / v(p, 'multiplier'),
    rule: 'F(x,a)=a*x+3 ; x=(F−3)/a si a≠0.',
    trap: 'Retourner une valeur n’est pas l’afficher ni modifier automatiquement l’argument de l’appelant.',
    example: 'Kima calculatrice : ta3ti données, terja3 résultat, el données asliyya teb9a.',
  },
  {
    key: 'record-file-size', subject: 'informatique', chapter: 'Fichiers & enregistrements', integer: true,
    context: 'Fichier binaire à enregistrements fixes, en-tête de 16 octets ; aucun alignement ni compression.',
    variables: { records: variable('Nombre d’enregistrements'), recordSize: variable('Taille d’un enregistrement', 'octets'), result: variable('Taille totale du fichier', 'octets') },
    parameters: (i, j) => ({ records: 10 + 5 * i, recordSize: 20 + 4 * j }),
    forward: p => 16 + v(p, 'records') * v(p, 'recordSize'),
    inverseVariable: 'records', inverse: p => (v(p, 'result') - 16) / v(p, 'recordSize'),
    rule: 'Taille=16+n·taille_enregistrement ; n=(taille−16)/taille_enregistrement.',
    trap: 'Retirer l’en-tête avant de diviser ; le modèle ne comprend ni métadonnées système ni padding.',
    example: 'Kima cahier : couverture fixe w pages kif kif ; el total fih zouz contributions.',
  },
];

function numericQuestion(template: Template, row: number, column: number, inverse: boolean): EnhancedQuestion {
  const parameters = template.parameters(row, column);
  const result = template.forward(parameters);
  const target = inverse ? template.inverseVariable : 'result';
  const given: Values = inverse ? { ...parameters, result } : { ...parameters };
  if (inverse) delete given[target];
  const expected = inverse ? template.inverse(given) : result;
  const descriptor = template.variables[target];
  if (!descriptor || !Number.isFinite(expected)) throw new Error(`Invalid template ${template.key}`);
  const decimals = template.decimals ?? 4;
  const unit = descriptor.unit;
  const show = (value: number) => formatQuantity(value, decimals) + (unit ? ` ${unit}` : '');
  const correct = show(expected);
  // Integer traces use real off-by-one / endpoint mistakes, not fractional pseudo-counts.
  // Numerical distractors model doubled/halved factors or a decimal-unit conversion error.
  const wrongValues = template.integer
    ? [expected + 1, expected - 1, expected + 2, expected - 2, expected * 2]
    : [expected * 2, expected / 2, expected * 10, expected / 10];
  const choices = [correct];
  for (const value of wrongValues) {
    const choice = show(value);
    if (Number.isFinite(value) && !choices.includes(choice)) choices.push(choice);
    if (choices.length === 4) break;
  }
  if (choices.length !== 4) throw new Error(`Insufficient meaningful distractors: ${template.key}`);
  const identity = `${template.subject}|${template.key}|${target}|${JSON.stringify(Object.entries(given).sort())}`;
  const hash = stableHash(identity);
  const rotation = parseInt(hash.split('-')[0] ?? '0', 36) % 4;
  const rotated = [...choices.slice(rotation), ...choices.slice(0, rotation)];
  const data = Object.entries(given).map(([key, value]) => {
    const description = template.variables[key];
    if (!description) throw new Error(`Unknown variable ${key}`);
    return `${description.label} = ${supplied(value)}${description.unit ? ` ${description.unit}` : ''}`;
  }).join(' ; ');
  const correctionSteps = [
    `Règle de calcul : ${template.rule}`,
    `Données utiles : ${data}. Isoler ${descriptor.label.toLowerCase()} avant de remplacer les valeurs.`,
    `Calcul : ${descriptor.label} ≈ ${correct}. Conserver les décimales intermédiaires.`,
    `Contrôle : vérifier l’unité et réinjecter le résultat dans la relation. Piège : ${template.trap}`,
  ];
  return {
    id: `aug-${template.subject}-${template.key}-${target}-${hash}`,
    subject: template.subject, chapter: template.chapter,
    difficulty: inverse ? 3 : row % 2 === 0 ? 1 : 2,
    q: `${template.context} ${data}. Calculer ${descriptor.label.toLowerCase()}${unit ? ` (${unit})` : ''}.`,
    choices: rotated, answer: rotated.indexOf(correct),
    example: template.example, explain: correctionSteps.join(' '), derja: template.example,
    teacherTrap: template.trap, estimatedTimeSec: inverse ? 150 : 90,
    sourceStyle: 'original', correctionSteps,
    formulaMetadata: { formula: template.key, solveFor: target, given, expected, unit, decimals },
  };
}

interface CuratedItem {
  subject: SubjectId; chapter: string; q: string; correct: string; wrong: [string, string, string];
  rule: string; trap: string; example: string;
}
// Deliberately small: these are authored interpretation/grammar/method exercises, never 1,000 numbered copies.
const CURATED: CuratedItem[] = [
  { subject: 'francais', chapter: 'Compréhension de texte', q: 'Texte original : « Malgré la pluie, Salma a maintenu la collecte de livres. Les voisins ont alors rejoint son initiative. » Quel fait montre la solidarité ?', correct: 'Les voisins rejoignent la collecte de livres.', wrong: ['La pluie devient plus forte.', 'Salma abandonne la collecte.', 'Les livres sont vendus au marché.'], rule: 'Justifier une interprétation par un indice explicite du texte, sans inventer un événement.', trap: 'Ne pas confondre un obstacle (pluie) avec un acte de solidarité.', example: 'Kima collecte fi el 7ouma : ki voisins y3awnou, hédhi solidarité.' },
  { subject: 'francais', chapter: 'Connecteurs logiques', q: 'Compléter : « Le téléphone facilite les échanges ; ___, son usage excessif peut isoler. »', correct: 'cependant', wrong: ['donc', 'parce que', 'en effet'], rule: 'Cependant introduit une opposition ou une restriction ; donc marque une conséquence.', trap: 'La seconde proposition nuance la première, elle n’en est pas la conséquence.', example: 'Kima écran : y9arreb el b3id ama parfois yb3ad elli 9rib.' },
  { subject: 'francais', chapter: 'Grammaire & conjugaison', q: 'Choisir l’accord : « Les lettres que les élèves ont ___ sont sur la table. »', correct: 'écrites', wrong: ['écrit', 'écrits', 'écrite'], rule: 'Avec avoir, le participe passé s’accorde avec le COD placé avant : que reprend les lettres, féminin pluriel.', trap: 'Le sujet élèves ne commande pas cet accord ; identifier le COD avant de choisir.', example: 'Kima tri courrier : nرجعou lel lettres, mouch lel personnes elli ktebou.' },
  { subject: 'francais', chapter: 'Vocabulaire & synonymes', q: 'Dans « Une solution durable limite le gaspillage », quel mot remplace durable sans changer l’idée ?', correct: 'pérenne', wrong: ['provisoire', 'fragile', 'coûteuse'], rule: 'Un synonyme doit conserver le sens dans le contexte : durable signifie qui dure.', trap: 'Coûteuse peut qualifier une solution mais ne signifie pas durable.', example: 'Kima sac réutilisable : y9عد مدة, mouch usage wa7ed.' },
  { subject: 'francais', chapter: 'Production écrite (essai)', q: 'Sujet : « La technique rend-elle toujours la vie meilleure ? » Quelle problématique traite réellement la question ?', correct: 'À quelles conditions le progrès technique améliore-t-il la vie sans créer de nouvelles dépendances ?', wrong: ['Quelles marques de téléphone sont les moins chères ?', 'Comment installer une application ?', 'Pourquoi faut-il supprimer toute invention ?'], rule: 'Une problématique transforme le sujet en tension discutable et conserve ses notions centrales.', trap: 'Éviter une question de catalogue ou une réponse absolue posée d’avance.', example: 'Kima outil fi atelier : y3awn ama lazem formation w sécurité.' },
  { subject: 'francais', chapter: 'Résumé & compte rendu', q: 'Texte original : « Le club répare les vélos usagés afin de réduire les déchets et d’aider les élèves à se déplacer. » Quel résumé reste fidèle ?', correct: 'Le club répare des vélos pour réduire les déchets et faciliter les déplacements des élèves.', wrong: ['Le club vend des voitures pour financer le lycée.', 'Le club interdit les déplacements à vélo.', 'Le club répare seulement les vélos neufs.'], rule: 'Résumer conserve les idées principales, sans ajout, jugement ou inversion du sens.', trap: 'Ne pas remplacer réparation par vente ni usagés par neufs.', example: 'Kima tفسّر خبر l sa7bek : ta3ti essentiel bla détails inventés.' },
  { subject: 'anglais', chapter: 'Reading comprehension', q: 'Original text: “Nour borrowed a reusable bottle because she wanted to avoid buying plastic ones.” Why did Nour borrow it?', correct: 'To reduce her use of plastic bottles.', wrong: ['To collect expensive bottles.', 'To sell water at school.', 'To stop drinking water.'], rule: 'Because introduces the reason; paraphrase the stated purpose without adding an unstated motive.', trap: 'Borrowed does not mean bought or sold.', example: 'Kima gourde fi lycée : nesta3mlouha barcha marrat, déchets a9al.' },
  { subject: 'anglais', chapter: 'Vocabulary', q: 'In “The workshop provides affordable repairs”, affordable means:', correct: 'not too expensive', wrong: ['impossible to obtain', 'dangerous to use', 'available only abroad'], rule: 'Affordable describes a price people can reasonably pay.', trap: 'Do not confuse affordable with available: price and access are different ideas.', example: 'Kima réparation vélo b prix ma39oul, mouch forcément gratuite.' },
  { subject: 'anglais', chapter: 'Grammar (tenses)', q: 'Choose: “By the time the bus arrived, we ___ our tickets.”', correct: 'had bought', wrong: ['have buy', 'will buying', 'are bought'], rule: 'Past perfect (had + past participle) marks an action completed before another past action.', trap: 'The bus arrival is past; buying was earlier, not a future action.', example: 'Kima ticket techrih 9bal bus : zouz événements fi passé, wa7ed 9bal la5er.' },
  { subject: 'anglais', chapter: 'Passive & reported speech', q: 'Transform without changing the tense: “The students repaired the bicycle.”', correct: 'The bicycle was repaired by the students.', wrong: ['The bicycle is repair by the students.', 'The students were repaired by the bicycle.', 'The bicycle has repairing the students.'], rule: 'Past simple passive: was/were + past participle; the original object becomes the subject.', trap: 'Keep the past tense and do not reverse who performed the repair.', example: 'Kima vélo tصلّح : focus 3la vélo, ama élèves houma elli 3amlou action.' },
  { subject: 'anglais', chapter: 'Passive & reported speech', q: 'Yesterday Lina said, “I am tired.” Report it today in a past narrative.', correct: 'Lina said that she was tired.', wrong: ['Lina said that I were tired.', 'Lina told that she is tiring.', 'Lina said that she will tired.'], rule: 'In a past reporting context, am normally backshifts to was and I refers to Lina, so it becomes she.', trap: 'Do not keep I if the narrator is not Lina; “told” needs an object.', example: 'Kima ta7ki chnowa 9alet sa7btek el bera7 : tbaddel pronom w repère temporel.' },
  { subject: 'anglais', chapter: 'Writing (paragraph/essay)', q: 'Which sentence best supports “School clubs develop cooperation”?', correct: 'Members divide tasks and solve problems together during a shared project.', wrong: ['Cooperation is a word with eleven letters.', 'Every club has the same wall colour.', 'Some pupils buy new shoes in winter.'], rule: 'A supporting sentence must explain or illustrate the topic sentence directly.', trap: 'An accurate but unrelated fact is not a supporting argument.', example: 'Kima projet fi groupe : koll wa7ed 3andou rôle w يتعاونou.' },
  { subject: 'arabe', chapter: 'فهم النصّ', q: 'نص أصلي: «فتح التلاميذ مكتبة صغيرة في الحيّ، ثمّ دعوا الأطفال إلى استعارة الكتب مجانًا». ما الهدف الذي يدلّ عليه النصّ؟', correct: 'تشجيع القراءة وإتاحة الكتب للأطفال.', wrong: ['منع الأطفال من دخول المكتبة.', 'بيع الكتب بأثمان مرتفعة.', 'استبدال الدراسة بالتجارة.'], rule: 'تُستنتج الفكرة من قرائن النصّ: الاستعارة المجانية والدعوة إلى المكتبة تدلّان على نشر القراءة.', trap: 'لا تُضف هدفًا تجاريًا لم يذكره النصّ.', example: 'كي نحلّو مكتبة في الحومة ونخلّيو الصغار يستعيرو، نشجّعوهم يقراو.' },
  { subject: 'arabe', chapter: 'اللغة: النحو والصرف', q: 'في جملة «إنّ العلمَ نورٌ»، ما إعراب «العلمَ»؟', correct: 'اسم إنّ منصوب وعلامة نصبه الفتحة.', wrong: ['فاعل مرفوع بالضمة.', 'خبر إنّ مرفوع بالضمة.', 'مضاف إليه مجرور بالكسرة.'], rule: 'إنّ وأخواتها تنصب الاسم وترفع الخبر؛ العلم اسمها ونور خبرها.', trap: 'وجود اسم في أول الجملة لا يجعله مبتدأً مرفوعًا بعد دخول إنّ.', example: 'كي تدخل إنّ، تبدّل حركة الاسم، أمّا الخبر يبقى مرفوع.' },
  { subject: 'arabe', chapter: 'اللغة: النحو والصرف', q: 'في «لن يهملَ الطالبُ واجبَه»، ما أثر «لن» في الفعل المضارع؟', correct: 'تنصبه وتفيد نفيه في المستقبل.', wrong: ['تجزمه وتفيد الأمر.', 'ترفعه وتفيد الماضي.', 'تجرّه وتفيد الملكية.'], rule: 'لن حرف نفي ونصب واستقبال؛ يهملَ مضارع منصوب بالفتحة.', trap: 'لن ليست لم: لم تجزم وتنفي وقوع الفعل في الماضي.', example: 'كي نقولو «لن نهمل»، نحكيو على قدّام ونصبو الفعل.' },
  { subject: 'arabe', chapter: 'البلاغة', q: 'في العبارة الأصلية «العلم كالمصباح في الهداية»، أين أداة التشبيه؟', correct: 'الكاف في «كالمصباح».', wrong: ['العلم.', 'المصباح.', 'الهداية.'], rule: 'العلم مشبّه، المصباح مشبّه به، الكاف أداة التشبيه، والهداية وجه الشبه.', trap: 'لا تخلط بين الأداة ووجه الشبه؛ وجود الأداة يجعل التشبيه صريحًا.', example: 'كي نشبّهو العلم بالضوّ، الكاف هي اللي تربط الزوز.' },
  { subject: 'arabe', chapter: 'المقال الأدبي', q: 'أيّ فقرة تطوّر حجة «تساعد القراءة على فهم الآخر» بدل تكرارها فقط؟', correct: 'تعرض الرواية تجارب شخصيات مختلفة، فيتعلّم القارئ النظر إلى الحدث من أكثر من زاوية.', wrong: ['القراءة تساعد على فهم الآخر لأنّها تساعد على فهمه.', 'عدد صفحات الكتب يختلف من كتاب إلى آخر.', 'يجب شراء كلّ كتاب جديد دون قراءته.'], rule: 'تطوير الحجة يحتاج تفسيرًا وآليةً أو مثالًا مرتبطًا بالفكرة، لا تكرارها.', trap: 'الجملة الدائرية ليست برهانًا، والمعلومة غير المرتبطة لا تخدم الحجة.', example: 'كي نفسّرو علاش فكرة صحيحة، نزيدو سبب ومثال، موش نعاودو نفس الكلام.' },
  { subject: 'arabe', chapter: 'التلخيص', q: 'نص أصلي: «استعملت المدرسة الطاقة الشمسية لتقليل استهلاك الكهرباء، ونظّمت حملة لتعريف التلاميذ بحماية البيئة». ما التلخيص الأمين؟', correct: 'اعتمدت المدرسة الطاقة الشمسية ونشرت الوعي البيئي بين التلاميذ.', wrong: ['أغلقت المدرسة كلّ الأقسام بسبب الكهرباء.', 'رفض التلاميذ استعمال الطاقة الشمسية.', 'استعملت المدرسة الفحم لزيادة التلوّث.'], rule: 'التلخيص يحفظ الأفكار الأساسية ويختصر التفاصيل دون تحريف أو تعليق شخصي.', trap: 'لا تقلب هدف تقليل الاستهلاك إلى زيادة التلوّث.', example: 'كي نلخّصو خبر، نخليو الفكرة الأصلية وما نزيدوش أحداث.' },
  { subject: 'philosophie', chapter: 'La conscience & l’inconscient', q: 'Un élève sait qu’il parle mais ne remarque pas son tic verbal avant un enregistrement. Quelle conclusion est la plus prudente ?', correct: 'La conscience immédiate ne saisit pas nécessairement tous les aspects de notre conduite.', wrong: ['Toute conduite est totalement inconsciente.', 'Un enregistrement supprime la conscience.', 'La conscience garantit une connaissance exhaustive de soi.'], rule: 'Distinguer conscience d’agir et connaissance complète de soi ; un exemple limite une thèse sans prouver son contraire absolu.', trap: 'Le tic ne démontre pas à lui seul une théorie clinique de l’inconscient.', example: 'Kima تسمع enregistrement mta3 souték : تلاحظ détail ma kontch fi belek.' },
  { subject: 'philosophie', chapter: 'Le travail & la technique', q: 'Une machine réduit l’effort mais exige une formation. Quel jugement évite le déterminisme technique ?', correct: 'Ses effets dépendent aussi de l’organisation du travail et de l’usage humain.', wrong: ['La machine libère automatiquement tous les travailleurs.', 'La machine asservit nécessairement toute personne.', 'La formation rend la machine inutile.'], rule: 'Analyser les médiations sociales et humaines ; un outil ouvre des possibilités sans imposer un effet unique.', trap: 'Éviter les conclusions “toujours” et “nécessairement” sans argument.', example: 'Kima outil fi atelier : y3awn ken formation w sécurité mawjouda.' },
  { subject: 'philosophie', chapter: 'La liberté', q: 'Choisir de réviser malgré l’envie de jouer illustre surtout quelle distinction ?', correct: 'La maîtrise réfléchie de soi ne se réduit pas à suivre chaque désir immédiat.', wrong: ['Toute contrainte personnelle détruit la liberté.', 'La liberté signifie absence de toute décision.', 'Réviser prouve que les désirs n’existent pas.'], rule: 'Distinguer spontanéité du désir et autonomie de la volonté ; choisir peut impliquer hiérarchiser ses fins.', trap: 'Une décision réfléchie n’est pas la preuve de l’absence totale de contraintes.', example: 'Kima t7addad priorité : tekhtar wa9t 9raya w wa9t repos, mouch désir la7dha bark.' },
  { subject: 'philosophie', chapter: 'La vérité & la science', q: 'Une hypothèse prévoit un résultat que l’expérience pourrait contredire. Quel trait scientifique cela illustre-t-il ?', correct: 'La possibilité de mise à l’épreuve et de réfutation.', wrong: ['L’impossibilité de toute critique.', 'La vérité garantie par la popularité.', 'L’absence de toute observation.'], rule: 'Une hypothèse empirique doit rencontrer des observations susceptibles de la mettre en défaut ; testable ne signifie pas déjà vraie.', trap: 'La réfutabilité ne signifie pas qu’une théorie a été réfutée.', example: 'Kima hypothèse fi labo : ta3mel test ynajjem yوافقha walla يكذّب prediction.' },
  { subject: 'philosophie', chapter: 'L’État & la justice', q: 'Une loi autorise une pratique discriminatoire. Quelle distinction permet de la critiquer ?', correct: 'Une norme peut être légale sans être juste.', wrong: ['Tout ce qui est légal est nécessairement moral.', 'La justice dépend seulement de la force.', 'Une loi ne peut jamais être discutée.'], rule: 'Distinguer validité juridique d’une norme et justification éthique de son contenu.', trap: 'Critiquer une loi ne revient pas à refuser toute règle commune.', example: 'Kima règle fi club : موجودة ama tnajjem tkoun injuste w تتصلّح بالحوار.' },
  { subject: 'philosophie', chapter: 'Méthode de la dissertation', q: 'Sujet : « Peut-on être libre sans les autres ? » Quelle démarche problématise au lieu d’énumérer ?', correct: 'Examiner si autrui limite mes choix tout en rendant possibles reconnaissance et coopération.', wrong: ['Lister les noms de tous ses amis.', 'Affirmer seulement “oui” sans argument.', 'Réciter un cours sans mentionner autrui.'], rule: 'Construire une tension liée aux concepts du sujet, puis argumenter et discuter chaque réponse.', trap: 'Un plan oui/non mécanique sans analyse des termes n’est pas une problématique.', example: 'Kima groupe projet : les autres yفرضou contraintes ama يخلّيو حاجات ممكنة ما نعملهاش وحدي.' },
];
function curatedQuestion(item: CuratedItem): EnhancedQuestion {
  // Existing chapter spelling uses straight apostrophes.
  const chapter = item.chapter.replace(/’/g, "'");
  const hash = stableHash(`${item.subject}|${chapter}|${item.q}`);
  const choices = [item.correct, ...item.wrong];
  const rotation = parseInt(hash.split('-')[0] ?? '0', 36) % 4;
  const rotated = [...choices.slice(rotation), ...choices.slice(0, rotation)];
  const correctionSteps = [item.rule, `Réponse : ${item.correct}`, `Piège : ${item.trap}`];
  return { id: `aug-${item.subject}-curated-${hash}`, subject: item.subject, chapter, difficulty: 2,
    q: item.q, choices: rotated, answer: rotated.indexOf(item.correct), example: item.example,
    explain: correctionSteps.join(' '), teacherTrap: item.trap, derja: item.example,
    sourceStyle: 'original', estimatedTimeSec: 90, correctionSteps };
}

export const AUGMENTATION_TEMPLATES = TEMPLATES.map(({ key, subject, chapter, rows, inverseVariable }) => ({
  key, subject, chapter, parameterPairs: (rows ?? 7) * 12, modes: ['result', inverseVariable],
}));
export function buildAugmentedQuestions(): EnhancedQuestion[] {
  const out: EnhancedQuestion[] = [];
  for (const template of TEMPLATES) {
    for (let row = 0; row < (template.rows ?? 7); row++) {
      for (let column = 0; column < 12; column++) {
        out.push(numericQuestion(template, row, column, false), numericQuestion(template, row, column, true));
      }
    }
  }
  return [...out, ...CURATED.map(curatedQuestion)];
}
export const AUGMENTED_QUESTIONS: EnhancedQuestion[] = buildAugmentedQuestions();
