// Prize2Pride Academy — cours écrits par chapitre (tous les chapitres du
// programme 4ème Sciences Techniques). Chaque cours : exemple de la vie
// quotidienne en derja d'abord, puis la règle officielle de l'examen,
// puis le piège qui revient le jour du bac.
export interface Course { ex: string; rule: string; trap: string }

export const COURSES: Record<string, Course> = {
  // ── Technologie — Génie mécanique ────────────────────────────────
  "technologie-meca|Analyse fonctionnelle (FAST)": {
    ex: "Bech temchi lel souk: kifeh? Terkeb taxi. Taxi kifeh yemchi? B moteur. Koll «kifeh» tenzel bik lel fonction elli ba3dha.",
    rule: "FAST : de gauche à droite on répond à « Comment ? », de droite à gauche à « Pourquoi ? ». Fonction principale → fonctions techniques → solutions technologiques.",
    trap: "Ma tخلطش bin fonction w solution: «transmettre le mouvement» fonction, «engrenage» solution.",
  },
  "technologie-meca|Cotation fonctionnelle": {
    ex: "Sabbat ma9es 40, ama 39,8 walla 40,2 yمشيو: el tolérance hiya el marge elli el pièce temchi fiha w teb9a s7i7a.",
    rule: "Condition fonctionnelle Ja = jeu (ou serrage) imposé. Ja_max/Ja_min par la chaîne de cotes : les cotes croissantes s'ajoutent, les décroissantes se retranchent.",
    trap: "El signe: cote elli tzid el jeu ≠ cote elli tna9sou. Arsem el chaîne 9bal ma t7seb.",
  },
  "technologie-meca|Liaisons & assemblages": {
    ex: "Mafsel el bab ydour 3la axe wa7ed (pivot); el tiroir yemchi w yerja3 (glissière); el vis mربوطة ma tet7arrekch (encastrement).",
    rule: "Pivot = 1 rotation. Glissière = 1 translation. Hélicoïdale = rotation + translation liées. Encastrement = 0 degré de liberté.",
    trap: "A7seb el degrés de liberté mel رسم, mouch mel esm: chouf chnowa yet7arrek belفعل.",
  },
  "technologie-meca|Transmission de puissance": {
    ex: "El moteur yدور, el roues lazem ydourou: binethom courroie, chaîne walla engrenages yen9lou el haraka w el 9ouwa.",
    rule: "P = C·ω, ω = 2πN/60. Rendement η = P_sortie/P_entrée ≤ 1. Rapport de transmission r = N_sortie/N_entrée.",
    trap: "Ma tنساش t7awwel N (tr/min) le ω (rad/s) 9bal ma testa3mel P = C·ω.",
  },
  "technologie-meca|Engrenages & trains": {
    ex: "Vélo: plateau sghir ydour barcha, roue kbira tdour bchwaya ama b 9ouwa akber. El dents houma elli y7addou el nisba.",
    rule: "r = N2/N1 = Z1/Z2 (contact extérieur : sens inverse). Train : r = produit des Z menantes / produit des Z menées.",
    trap: "El roue el وسطى (pignon fou) tbaddel el sens, ama ma tbaddelch el 9ima mta3 r.",
  },
  "technologie-meca|Embrayages & freins": {
    ex: "Embrayage el karhba: tedghat, el moteur yetfasel; tsayyeb bchwaya, yetwaslou bla sadma. El frein yحوّل el haraka le سخونية.",
    rule: "Embrayage : accoupler/désaccoupler progressivement, transmettre le couple par frottement. Frein : dissiper l'énergie cinétique.",
    trap: "Embrayage ≠ boîte de vitesses: el awel yوصل w yفصل, el thenya tbaddel el rapport.",
  },
  "technologie-meca|Traction & compression": {
    ex: "7abl yched wazn: koll ma houwa arfa3, koll ma el daght el dakheli akber, w yetmedded akther.",
    rule: "σ = F/S. ΔL = F·L/(E·S). Condition de résistance : σ ≤ σ_adm (avec coefficient de sécurité).",
    trap: "El unités: F bel N, S bel mm² → σ bel MPa direct. Ma tخلطش cm² w mm².",
  },
  "technologie-meca|Torsion": {
    ex: "Ki telwi mنشفة mبلولة: el barra yetlawwa akther mel dakhel, w el centre presque ma yet7arrekch.",
    rule: "τ = C·r/Ip, maximale à la périphérie. Angle de torsion θ = C·L/(G·Ip).",
    trap: "C lazem yet7awwel le N·mm ken r w Ip bel mm.",
  },
  "technologie-meca|Flexion": {
    ex: "Ki tثني règle: el fou9 yetmedded, el louta yetdaghat, w el west (fibre neutre) yeb9a kima houwa.",
    rule: "σ = Mf·y/I, nulle sur la fibre neutre, maximale aux fibres extrêmes. Mf se lit sur le diagramme des moments.",
    trap: "A7seb el réactions w arsem Mf 9bal ma testa3mel el formule.",
  },
  "technologie-meca|Obtention des pièces": {
    ex: "Gateau fi moule (moulage), khachba tetنحت bel outil (usinage), war9a tetثنى (pliage): koll tari9a 3andha blasteha.",
    rule: "Moulage : formes complexes, grandes séries. Usinage (tournage, fraisage, perçage) : précision. Déformation : pliage, emboutissage. Assemblage : soudage.",
    trap: "Ekhtar el procédé 7asb el شكل, el دقة, w el كمية — el sou2el yطلب el justification.",
  },

  // ── Technologie — Génie électrique ───────────────────────────────
  "technologie-elec|Arithmétique binaire": {
    ex: "El ordinateur yفهم ken zouz 7alet: daw cha3el (1) walla طافي (0). Koll ra9m yetكتب b 0 w 1.",
    rule: "Poids 8-4-2-1 (4 bits). Décimal → binaire : divisions successives par 2. Hexadécimal : groupes de 4 bits.",
    trap: "A9ra el be9i mel louta lel fou9 ki t7awwel men décimal le binaire.",
  },
  "technologie-elec|Logique combinatoire & UAL": {
    ex: "Bech tekhrej mel dar: mefte7 W flous (ET). Wa7ed menhom yekfi lel café: thé OU café (OU).",
    rule: "ET : 1 si toutes les entrées = 1. OU : 1 si au moins une = 1. XOR : 1 si entrées différentes. NON inverse. UAL = unité arithmétique et logique.",
    trap: "NAND = ET ba3dou NON: el natija ma9louba koll marra.",
  },
  "technologie-elec|Compteurs": {
    ex: "3addad el kilomètres yerja3 lel sifr ba3d 999: compteur modulo yerja3 ba3d a5er 9ima.",
    rule: "Modulo N : N états (0 à N−1). n bascules → modulo 2^n. Compteur synchrone : même horloge pour toutes les bascules.",
    trap: "Modulo 16 yekammel 3la 15, mouch 16.",
  },
  "technologie-elec|GRAFCET & API": {
    ex: "Machine à laver: t3abbi, tغسل, tشطف, tعصر — khotwat مرتبة, koll khotwa تستنى شرط bech tet3adda lel ba3dha.",
    rule: "Étape (active/inactive) + transition + réceptivité. Franchissement : étape amont active ET réceptivité vraie. API = automate programmable industriel.",
    trap: "Zouz conditions ma3 b3adhhom, mouch wa7da: étape active + réceptivité.",
  },
  "technologie-elec|Microcontrôleur PIC": {
    ex: "PIC kima mokh sghir fi el machine: ya9ra el capteurs, yفكر bel programme, w yأمر el moteurs w el daw.",
    rule: "Entrées/sorties configurées par TRIS. TIMER : temporisations. CAN : tension analogique → nombre binaire. Interruptions : réagir فورًا le événement.",
    trap: "TRIS = 1 entrée, 0 sortie. El عكس mta3 elli yetwa9a3ou barcha.",
  },
  "technologie-elec|Amplificateur linéaire intégré": {
    ex: "ALI kima mكبر el sot: sot sghir yedkhol, sot kbir yekhrej, w el résistances y7addou 9addech yekber.",
    rule: "ALI idéal linéaire : V+ = V−, i+ = i− = 0. Inverseur : gain = −R2/R1. Non-inverseur : gain = 1 + R2/R1. Comparateur : saturation ±Vsat.",
    trap: "El signe − fi el inverseur mouhem barcha fi el examen.",
  },
  "technologie-elec|Triphasé": {
    ex: "El dar yejiha 230 V, ama el 7ouma kollha tetغذى b triphasé 400 V: thaletha phases yetعاونou 3la na9l el 9ouwa.",
    rule: "U = V·√3. Étoile : I_ligne = I_phase. Triangle : I_ligne = I_phase·√3. P = √3·U·I·cos φ.",
    trap: "Ma tensach el √3 fi el puissance, w farre9 bin U (composée) w V (simple).",
  },
  "technologie-elec|Moteur asynchrone": {
    ex: "El champ magnétique ydour w yejbed el rotor wrah kima مغناطيس, ama el rotor dima yet2akher chwaya — w hedha houwa elli yخليه ydour.",
    rule: "ns = 60f/p. Glissement g = (ns − n)/ns. Couple utile, rendement η = Pu/Pa.",
    trap: "p houwa 3adad el paires de pôles, mouch el pôles kollhom.",
  },
  "technologie-elec|Moteur à courant continu": {
    ex: "Moteur el jouet: batterie, courant, ydour. Ki ydour asra3, ykhal9 tension عكسية (E) tna9es el courant.",
    rule: "U = E + R·I. E = K·Φ·Ω. C = K·Φ·I. Vitesse réglée par U ou par le flux Φ.",
    trap: "Au démarrage Ω = 0 donc E = 0 w el courant yekoun kbir barcha: lazem rhéostat de démarrage.",
  },
  "technologie-elec|Hacheur & asservissement": {
    ex: "Ki t7ell w tsakker el robinet بسرعة, el ma2 el moyenne yet7addad b wa9t el fat7a. El hacheur ya3mel nafsou lel tension.",
    rule: "Hacheur série : U_moy = α·U, α = rapport cyclique (0 à 1). Asservissement : mesurer la sortie, comparer à la consigne, corriger l'erreur.",
    trap: "α bin 0 w 1 dima; ken l9itou akber, rak ghlot fi el hesab.",
  },

  // ── Mathématiques ────────────────────────────────────────────────
  "maths|Limites & continuité": {
    ex: "Ki temchi le b3id barcha, el tafasil el sghar ma عادش yetchefou: el limite te9oullek win temchi el fonction fi el aخير.",
    rule: "À l'infini, quotient de polynômes : rapport des termes de plus haut degré. Continuité en a : lim f = f(a). Limites usuelles : e^x/x → +∞, x·ln x → 0.",
    trap: "Forme indéterminée ∞/∞ walla 0/0: lazem tبسط 9bal ma tjaweb.",
  },
  "maths|Dérivabilité & étude de fonctions": {
    ex: "El dérivée kima compteur el sor3a: ma ye9oulch win waslet el karhba, ye9oul b9addech tet7arrek tawwa w fi ay jiha.",
    rule: "f' > 0 : f croissante ; f' < 0 : décroissante ; f' = 0 : extremum possible. Tangente : y = f'(a)(x−a) + f(a).",
    trap: "El signe mta3 f' houwa elli y7addad el variation, mouch signe mta3 f.",
  },
  "maths|Fonctions réciproques": {
    ex: "Temchi mel dar lel souk, w terja3 bel nafs el tari9 bel عكس: el réciproque terja3 bik lel blasa elli bdit menha.",
    rule: "f⁻¹ échange x et y. Courbes symétriques par rapport à y = x. (f⁻¹)'(y) = 1/f'(x).",
    trap: "f⁻¹(x) mouch hiya 1/f(x). Hذي غلطة tet3awed fi koll examen.",
  },
  "maths|Primitives & calcul intégral": {
    ex: "El intégrale hiya el مساحة ta7t el courbe, kima ki t7seb مساحة ardha شكلها mouch mosta9im.",
    rule: "∫ₐᵇ f(x)dx = F(b) − F(a), F primitive de f. Intégration par parties : ∫u·v' = [u·v] − ∫u'·v.",
    trap: "El signe: مساحة ta7t el axe tet7seb négative fi el intégrale.",
  },
  "maths|Fonction logarithme ln": {
    ex: "ln yjawbek 3la sou2el: e le ay 9ouwa ta3tini el ra9m hedha? Houwa el عكس mta3 el exponentielle.",
    rule: "ln(e^x) = x ; e^(ln x) = x (x>0). (ln u)' = u'/u. ln(ab) = ln a + ln b. Définie sur ]0, +∞[.",
    trap: "ln(a+b) ma tetفككش: ken ln(ab) hiya elli tetفكك.",
  },
  "maths|Fonction exponentielle": {
    ex: "El exponentielle tekber بسرعة kbira, kima el flous bel فايدة المركبة walla انتشار el أخبار.",
    rule: "(e^u)' = u'·e^u. e^(a+b) = e^a·e^b. e^x > 0 toujours. lim e^x/x = +∞.",
    trap: "e^(a·b) mouch (e^a)^b? Belعكس: (e^a)^b = e^(ab) s7i7a, ama e^(a+b) ≠ e^a + e^b.",
  },
  "maths|Nombres complexes": {
    ex: "Ra9m complexe kima نقطة fi kharita: temchi a lقدام w b lel jiha, w el module houwa el masafa el mosta9ima.",
    rule: "z = a+ib, |z| = √(a²+b²), z·z̄ = |z|². Forme trigonométrique : z = r(cos θ + i sin θ).",
    trap: "i² = −1: koll marra tchouf i², baddelha b −1 direct.",
  },
  "maths|Géométrie dans l'espace": {
    ex: "El espace kima el ghorfa: 3 directions — toul, 3ordh, irtife3. El plan kima el 7it, el droite kima el 5ayt.",
    rule: "Plan : ax+by+cz+d = 0, vecteur normal (a,b,c). Produit scalaire nul ⇔ perpendiculaires. Distance point-plan : formule du cours.",
    trap: "Zouz plans parallèles ken el vecteurs normaux mta3hom متناسبين.",
  },
  "maths|Systèmes linéaires": {
    ex: "Zouz معادلات, zouz مجاهيل: kima zouz شروط lazem yet7a9ou ma3 b3adhhom fi nafs el wa9t.",
    rule: "Méthode de Gauss (pivot) ou substitution. Déterminant ≠ 0 : solution unique. Suite arithmétique : u_n = u0 + nr.",
    trap: "Thabbet el 7all bel تعويض fi el معادلات el أصلية 9bal ma tkammel.",
  },
  "maths|Probabilités & statistiques": {
    ex: "Ki terمي dé, ma تعرفش chnowa bech yeji, ama تعرف el احتمالات: 3 men 6 pair, ya3ni el noss.",
    rule: "P(A) = cas favorables / cas possibles. P(A∩B) = P(A)·P(B|A). Indépendance : P(A∩B) = P(A)P(B).",
    trap: "P(B|A) mouch hiya P(A|B). A9ra el sou2el bchwaya: «sachant que» tbaddel el koll.",
  },

  // ── Physique ─────────────────────────────────────────────────────
  "physique|Condensateur & dipôle RC": {
    ex: "Charge el téléphone: fi el awel بسرعة, ba3d bchwaya bchwaya ki t9arreb tet3abba. El condensateur nafs el chay.",
    rule: "τ = RC. Charge : uC = E(1−e^(−t/τ)). Décharge : uC = E·e^(−t/τ). À t=τ : 63 % (charge) / 37 % (décharge). E = ½CU².",
    trap: "El condensateur yمنع el courant el ثابت: fi régime permanent, i = 0.",
  },
  "physique|Bobine & dipôle RL": {
    ex: "El bobine kima karhba th9ila: ma t9oumch w ma to9efch fi la7dha, el courant yetbaddel bchwaya bchwaya.",
    rule: "τ = L/R. Établissement : i = (E/R)(1−e^(−t/τ)). Énergie magnétique : ½Li².",
    trap: "τ = L/R (mouch R/L). Thabbet el unités: L bel henry, R bel ohm, τ bel seconde.",
  },
  "physique|Oscillations libres RLC": {
    ex: "El énergie temchi w terja3 bin el condensateur w el bobine, kima el balançoire bin el fou9 w el louta.",
    rule: "T0 = 2π√(LC), N0 = 1/T0. Sans résistance : oscillations libres non amorties. Avec R : amortissement.",
    trap: "C bel farad (mouch µF) fi el formule: 7awwel 9bal ma t7seb.",
  },
  "physique|Oscillations forcées": {
    ex: "Ki tedfa3 el balançoire fi el wa9t el mouneseb belضبط, b 9ouwa sgira el haraka tekber barcha: hذي el résonance.",
    rule: "Résonance d'intensité : Lω0 = 1/(Cω0), Z = R minimale, I maximale, φ = 0.",
    trap: "Fi el résonance, uL w uC yetلغيو b3adhhom ama koll wa7da تنجم tkoun kbira barcha.",
  },
  "physique|Filtres électriques": {
    ex: "El bass mta3 el enceinte ykhalي el aswat el th9ila tet3adda w y7abbes el 7adda: filtre passe-bas.",
    rule: "Gain G = 20·log(Vs/Ve) dB. Fréquence de coupure : G = G_max − 3 dB. Passe-bas / passe-haut / passe-bande.",
    trap: "−3 dB ma3naha Vs/Ve na9set le 0,707 mel max, mouch lel noss.",
  },
  "physique|Pendule élastique": {
    ex: "Wazn m3alla9 fi ressort: tsaybou, yet7arrek fou9 w louta. Akther wazn = abta2, ressort a9wa = asra3.",
    rule: "T0 = 2π√(m/k). Énergie mécanique conservée sans frottement : Ec + Ep = constante.",
    trap: "m bel kg w k bel N/m bech T0 tekhrej bel seconde.",
  },
  "physique|Ondes mécaniques progressives": {
    ex: "Mawjet el ba7r: el ma2 ma yemchich ma3 el mawja, el طاقة hiya elli temchi. El masafa bin mawja w mawja hiya λ.",
    rule: "λ = v/N = v·T. Retard temporel τ = d/v. Deux points en phase si d = kλ.",
    trap: "Farre9 bin sor3et el mawja (v) w sor3et نقطة men el وسط.",
  },

  // ── Chimie ───────────────────────────────────────────────────────
  "chimie|Équilibre chimique": {
    ex: "Souk mزدحم: nas tedkhol w nas tokhrej بنفس el 3adad — el souk yeb9a m3abbi nafsou, ama el haraka ma to9efch.",
    rule: "Équilibre dynamique : v_directe = v_inverse, concentrations constantes. Dilution : C1V1 = C2V2.",
    trap: "Équilibre ma ya3nich el réaction w9fet, ya3ni el zouz sens yemchiw بنفس el sor3a.",
  },
  "chimie|Loi d'action de masse": {
    ex: "Kima el mizén: el produits fi jiha w el réactifs fi jiha okhra, w K ye9oullek win yemchi el توازن.",
    rule: "K = [produits]^coef/[réactifs]^coef à l'équilibre. Q < K : sens direct. Q > K : sens inverse. Q = K : équilibre.",
    trap: "El coefficients ywelliw exposants, w el solides w el ma2 el نقي ma yedkhlouch fi K.",
  },
  "chimie|Acides & bases (Ka, pKa)": {
    ex: "Acide 9wi ya3ti el proton mta3ou b souhoula, kima wa7ed karim; el dha3if yخليه 3andou.",
    rule: "pKa = −log Ka. pKa petit ⇔ acide fort. pH = pKa + log([base]/[acide]). À pH = pKa : [acide] = [base].",
    trap: "Ka akber = acide a9wa, ama pKa a9al = acide a9wa. Ma tقلبهمش.",
  },
  "chimie|pH des solutions": {
    ex: "Citron acide (pH sghir), ma2 neutre (7), saboun base (pH kbir). El échelle men 0 le 14.",
    rule: "pH = −log[H3O+]. Acide fort : pH = −log C. Base forte : pH = 14 + log C. Dilution ×10 : pH yet9arreb lel 7 b wa7ed.",
    trap: "Dilution mta3 acide ma تنجمش tfout 7 w twalli base: tet9arreb lel 7 w to9ef.",
  },
  "chimie|Dosages acide-base": {
    ex: "Tzid el base 9atra 9atra leين el indicateur ybaddel lounou: ghadi el acide w el base twازنou belضبط.",
    rule: "À l'équivalence : CA·VA = CB·VB (moles égales). Choisir l'indicateur dont la zone de virage contient le pH à l'équivalence.",
    trap: "El équivalence mouch dima pH = 7: tetbaddel 7asb 9ouwet el acide w el base.",
  },
  "chimie|Piles électrochimiques": {
    ex: "Zouz métaux fi ma2 mel7i ya3mlou courant: el électrons yemchiw men el anode lel cathode 3la el 5ayt el barra.",
    rule: "E = E°(cathode) − E°(anode). Anode : oxydation. Cathode : réduction. Les électrons vont de l'anode vers la cathode (circuit extérieur).",
    trap: "Fi el pile, el anode hiya el pôle − (el عكس mta3 el électrolyse).",
  },
  "chimie|Électrolyse": {
    ex: "Bel courant, nفرضو réaction ma temchich wa7edha: nستخرجو métal walla nطلّيو قطعة b طبقة ذهب.",
    rule: "Q = I·t, n(e−) = Q/F, F = 96 500 C/mol. Cathode : réduction. Anode : oxydation.",
    trap: "A7seb n(e−) 9bal, ba3d a9sem 3la 3adad el électrons fi el demi-équation.",
  },
};

Object.assign(COURSES, {
  // ── Informatique ─────────────────────────────────────────────────
  "informatique|Algorithmique & traces": {
    ex: "Recette el makla: khotwa ba3d khotwa bel tartib. El algorithme nafsou: koll ligne tetنفذ w el valeurs yetbaddlou.",
    rule: "Affectation x ← expr. Div = quotient entier, Mod = reste. Trace : suivre chaque variable ligne par ligne dans un tableau.",
    trap: "x ← x + 1 ma hiyach معادلة: a9ra el limin 9bal, ba3d 7ot el natija fi x.",
  },
  "informatique|Structures conditionnelles": {
    ex: "Ken el matar tصب, neb9aw fi el dar; sinon nemchiw lel souk. El ordinateur ya3mel nafs el ekhtiyar bel Si.",
    rule: "Si (condition) alors … sinon … FinSi. Selon … cas pour les choix multiples. Condition : comparaison ou test Mod.",
    trap: "El condition lazem tkoun vraie walla fausse, mouch ra9m.",
  },
  "informatique|Boucles (Pour / Tant que)": {
    ex: "Tغسل el صحون wa7ed wa7ed leين yekmlou: boucle. Ken تعرف el 3adad mel awel: Pour. Ken le: Tant que.",
    rule: "Pour : nombre de tours connu. Tant que : répéter tant que la condition est vraie. Répéter…Jusqu'à : au moins un tour.",
    trap: "Boucle bla fin: thabbet elli el condition bech twalli fausse fi wa9t ma.",
  },
  "informatique|Tableaux": {
    ex: "Saf mta3 casiers مرقمة: koll casier 3andou ra9m (indice) w valeur dakhlou. El awel indice houwa 0.",
    rule: "T[indice], indices de 0 à n−1 (souvent). Parcours par boucle Pour. Recherche du max/min : initialiser avec T[0].",
    trap: "T[n] ma موجودش ken el tableau fih n éléments: a5er indice n−1.",
  },
  "informatique|Chaînes de caractères": {
    ex: "Esmek سلسلة حروف: koll 7arf 3andou blasa. تنجم tعكسها, tقارنها, walla tejma3ha ma3 okhra.",
    rule: "Longueur(ch), ch[i] (position dès 1 en algorithmique), concaténation +. Inversion : construire en ajoutant chaque caractère à gauche.",
    trap: "El position tebda men 1 fi el chaînes, ama men 0 fi el tableaux.",
  },
  "informatique|Fonctions & procédures": {
    ex: "Machine el 9ahwa: tedkhol ma2 w 9ahwa, tekhrej tasse. El fonction ta5ou paramètres w terja3 b natija.",
    rule: "Fonction : retourne une valeur. Procédure : exécute des actions. Paramètres formels ≠ paramètres effectifs.",
    trap: "El fonction lazem terja3 b valeur wa7da b «Retourner».",
  },
  "informatique|Fichiers & enregistrements": {
    ex: "Dossier el تلامذة fi el إدارة: koll ورقة fiha esm, 3omr, notes — enregistrement. El koll ma3 b3adhhom fichier.",
    rule: "Enregistrement : champs de types différents. Fichier : ouvrir → lire/écrire → fermer. Fin de fichier testée par EOF.",
    trap: "Ma tensach tsakker el fichier ba3d ma tkammel, walla el données تنجم تضيع.",
  },

  // ── Français ─────────────────────────────────────────────────────
  "francais|Compréhension de texte": {
    ex: "A9ra el texte marra lel fekra el 3amma, ba3d marra thenya lel tafasil elli el as2ila tطلبهم.",
    rule: "Repérer thèse, arguments, exemples. Répondre en reformulant, citer brièvement pour justifier. Vocabulaire en contexte.",
    trap: "Ma tjawebch mel ra2yek: el jawab موجود fi el texte, lazem tel9ah w tبررو.",
  },
  "francais|Vocabulaire & synonymes": {
    ex: "Koll nhar kelma jdida: synonyme, contraire, w jomla testa3melha fiha. Hakka el vocabulaire yثبت.",
    rule: "Synonymes selon le contexte. Familles de mots, préfixes (in-, dé-, re-) et suffixes. Sens propre / sens figuré.",
    trap: "El synonyme yetbaddel 7asb el سياق: a9ra el jomla kollha 9bal ma tekhtar.",
  },
  "francais|Grammaire & conjugaison": {
    ex: "El wa9t fi el jomla yتبع el علامات: hier → passé, demain → futur, si + imparfait → conditionnel.",
    rule: "Passé composé (être/avoir + participe). Si + présent → futur ; si + imparfait → conditionnel. Bien que + subjonctif.",
    trap: "Accord du participe passé avec être : elle est allée, elles sont parties.",
  },
  "francais|Connecteurs logiques": {
    ex: "El connecteurs houma el إشارات fi el tari9 mta3 el kalem: donc = natija, pourtant = عكس, d'abord = el awel.",
    rule: "Cause : parce que, car. Conséquence : donc, par conséquent. Opposition : mais, pourtant, en revanche. Addition : de plus, en outre.",
    trap: "«En effet» tأكد w tفسر, mouch ta3ti natija.",
  },
  "francais|Production écrite (essai)": {
    ex: "Kima ki tستقبل ضيف: ter7ab bih (accroche), te9oul 3la chnowa tahkiw (problématique), ba3d el plan.",
    rule: "Introduction : accroche, problématique, plan. Développement : idée + argument + exemple par paragraphe. Conclusion : bilan + ouverture.",
    trap: "Koll paragraphe fekra wa7da, w koll fekra b مثال. Bla أمثلة, el essai yeb9a كلام عام.",
  },
  "francais|Résumé & compte rendu": {
    ex: "Sa7bek ma حضرش el film: t7كيلو el mouhem b kelmetek, bla ma tzid ra2yek walla tعاود el حوار kollou.",
    rule: "Résumé : idées essentielles reformulées, ordre du texte, sans avis personnel, environ 1/4 du texte. Compte rendu : présenter puis résumer.",
    trap: "Ma tنقلش جمل mel texte حرفيًا: reformuler b kelmetek enti.",
  },

  // ── Anglais ──────────────────────────────────────────────────────
  "anglais|Reading comprehension": {
    ex: "A9ra el as2ila 9bal el texte: bech تعرف 3la chnowa tلوج w enti ta9ra.",
    rule: "Skimming for main idea, scanning for details. True/false : justify from the text. Vocabulary in context.",
    trap: "El jawab yetبرر b kelmet mel texte, mouch b ra2yek.",
  },
  "anglais|Vocabulary": {
    ex: "Koll nhar 5 kelmet jdod b jomla koll wa7da: fi chhar 150 kelma, w hedha far9 kbir fi el bac.",
    rule: "Word families (succeed/success/successful), opposites, collocations (make a decision, take part in).",
    trap: "A7fedh el kelma ma3 el حرف elli yemchi ma3ha: depend on, interested in.",
  },
  "anglais|Grammar (tenses)": {
    ex: "Since/for → present perfect. Yesterday → past simple. If + présent → will. El علامات fi el jomla yدلّوك.",
    rule: "Present perfect : have/has + past participle. Past perfect : had + p.p. First conditional : If + present, will + verb.",
    trap: "«Since 2020» point de départ, «for 3 years» durée. Ma tخلطهمش.",
  },
  "anglais|Passive & reported speech": {
    ex: "El madrasa ma بناتش rou7ha, تبنات: passive. W ki tعاود kalem wa7ed, el wa9t yerja3 le wra: reported speech.",
    rule: "Passive : be + past participle (was built). Reported : présent → passé, will → would, today → that day.",
    trap: "Ma tensach tbaddel el pronouns w el wa9t fi reported speech.",
  },
  "anglais|Writing (paragraph/essay)": {
    ex: "Paragraph kima bina sgira: topic sentence hiya el أساس, ba3d arguments w أمثلة, w conclusion tsakker.",
    rule: "Topic sentence → supporting ideas + examples → concluding sentence. Linkers : firstly, moreover, however, in conclusion.",
    trap: "Koll jomla lazem terتبط bel fekra el ra2isiya mta3 el paragraphe.",
  },

  // ── العربية ──────────────────────────────────────────────────────
  "arabe|فهم النصّ": {
    ex: "نقراو النصّ مرّة للفكرة العامة، ومرّة ثانية للتفاصيل اللي الأسئلة تطلبها، وكلّ جواب نبرّروه من النصّ.",
    rule: "الفكرة العامة، الأفكار الجزئية، شرح المفردات في سياقها، استنتاج مقصد الكاتب وأسلوبه.",
    trap: "ما تجاوبش من رايك: الجواب موجود في النصّ، لوّج عليه وبرّرو بشاهد قصير.",
  },
  "arabe|اللغة: النحو والصرف": {
    ex: "نسألو: شكون عمل الفعل؟ الفاعل مرفوع. شنوّة وقع عليه الفعل؟ المفعول به منصوب. هكّا الإعراب يسهال.",
    rule: "الفاعل مرفوع، المفعول به منصوب، المضاف إليه مجرور. اسم الفاعل على وزن فاعل، اسم المفعول على وزن مفعول.",
    trap: "انتبه للضمائر المتصلة: هي في محلّ رفع أو نصب أو جرّ حسب موقعها.",
  },
  "arabe|البلاغة": {
    ex: "«العلم نور» تشبيه بليغ، «ابتسم القمر» استعارة، «الليل والنهار» طباق: كلّ صورة عندها علامة تعرفها بيها.",
    rule: "التشبيه بأنواعه، الاستعارة المكنية والتصريحية، الكناية، الطباق والمقابلة، الجناس والسجع.",
    trap: "فرّق بين التشبيه البليغ والاستعارة: في الاستعارة يُحذف أحد الطرفين.",
  },
  "arabe|المقال الأدبي": {
    ex: "المقال كيما الحكاية المنظّمة: مقدّمة فيها إشكالية، عرض بحجج وشواهد، وخاتمة تخلّص وتفتح على فكرة جديدة.",
    rule: "مقدّمة (تمهيد + إشكالية + منهج) ← عرض (أقسام مترابطة، حجّة + شاهد + تحليل) ← خاتمة.",
    trap: "كلّ فكرة بحجّة وشاهد: الشاهد وحده بلا تحليل ما يكفيش.",
  },
  "arabe|التلخيص": {
    ex: "صاحبك ما حضرش الدرس: تحكيلو المهمّ بكلماتك، بلا ما تزيد رايك ولا تعاود الكلام حرفيًا.",
    rule: "أفكار الكاتب الأساسية، بترتيبها، بصياغة جديدة، دون رأي شخصي، في حدود ربع النصّ تقريبًا.",
    trap: "ما تنقلش جمل من النصّ كما هي: أعد الصياغة بكلماتك أنت.",
  },

  // ── Philosophie ──────────────────────────────────────────────────
  "philosophie|La conscience & l'inconscient": {
    ex: "Descartes شك fi koll chay ama ma najjamch yشك elli houwa yفكر. Freud zed: fama juz2 مخبي fina yحرّكنا bla ma nحسّو.",
    rule: "Descartes : cogito, conscience de soi. Freud : inconscient, refoulement, lapsus et rêves comme voies d'accès.",
    trap: "El inconscient mouch houwa el نسيان el عادي: houwa رغبات مكبوتة نشيطة.",
  },
  "philosophie|Le travail & la technique": {
    ex: "El téléphone yخدمنا, ama ki ma نجموش نعيشو بلاش bih, wala houwa elli yتحكم fina: el technique تنجم تولي سيد.",
    rule: "Travail : transformation de la nature et de soi (Marx : aliénation). Technique : ambivalence, libération ou domination.",
    trap: "Ma tحكمش 3la el technique b jiha wa7da: el dissertation tطلب el zouz wajhin.",
  },
  "philosophie|La liberté": {
    ex: "Sartre: ma 3andekch tari9 مرسوم, enti tekhtar w tet7ammel. Spinoza: el horriya tefhem 3lech تعمل elli تعملou.",
    rule: "Sartre : condamné à être libre, responsabilité. Spinoza : liberté = nécessité comprise. Déterminisme vs libre arbitre.",
    trap: "Liberté mouch hiya تعمل elli t7eb bla حدود: farre9 bin el horriya w el فوضى.",
  },
  "philosophie|La vérité & la science": {
    ex: "El ra2y ma عندوش dalil, el 3elm yطلب el تجربة. Popper: el نظرية el علمية lazem تنجم تتكذّب ken ghalta.",
    rule: "Opinion vs connaissance. Popper : falsifiabilité. Bachelard : obstacle épistémologique, rupture.",
    trap: "Théorie ma تنجمش تتكذّب أبدًا mouch علمية 3and Popper, hata ken تبان مقنعة.",
  },
  "philosophie|L'État & la justice": {
    ex: "Rousseau: el cha3b houwa elli ya3ti el شرعية lel dawla. El عدل: kifeh tet9assem el حقوق w el أعباء bin el nas.",
    rule: "Contrat social (Rousseau) : volonté générale. Justice distributive vs commutative (Aristote). État de droit.",
    trap: "Farre9 bin el قانون w el عدل: قانون موجود ma ya3nich عادل belضرورة.",
  },
  "philosophie|Méthode de la dissertation": {
    ex: "9bal ma tjaweb, افهم el sou2el w el mochkla elli wrah, kima el mécanicien yشوف el panne 9bal ma yصلّح.",
    rule: "Problématiser → thèse → antithèse → synthèse. Chaque idée : argument + exemple + transition. Conclusion : réponse nuancée.",
    trap: "Ma tعاودش el cours: el dissertation تجاوب 3la sou2el, mouch tسرد معلومات.",
  },
});

Object.assign(COURSES, {
  "maths|Suites numériques": {
    ex: "Flous yetzedou koll chhar b nafs el 9ima (arithmétique) walla yetضربou fi nafs el nisba (géométrique): el suite hiya el liste mta3 el valeurs koll marra.",
    rule: "Arithmétique: u_n = u0 + n·r. Géométrique: u_n = u0·q^n. Suite récurrente: on pose souvent v_n = u_n − L pour obtenir une suite géométrique, puis on revient à u_n et sa limite.",
    trap: "Ma tنساش terja3 men v_n le u_n fi el aخير, w el limite mta3 u_n hiya L ken |q| < 1.",
  },
});
