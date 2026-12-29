// Prize2Pride Academy — base de connaissances Bac Sciences Techniques,
// toutes matières. Pour CHAQUE chapitre du programme: définitions,
// formules, méthodes, types de questions typiques du bac, pièges, et
// mots-clés (français / derja / arabe / anglais) pour la recherche.
// Contenu original modélisé sur le programme officiel et le style des
// sujets passés — aucun livre ni sujet officiel copié. Prizer & Prizie
// récupèrent ces fiches (retrieveKnowledge) et enseignent à partir
// d'elles, exemple de la vie quotidienne d'abord, en derja tunisien.

import { SUBJECTS, type Question, type SubjectId } from "./data";
import { VALIDATED_QUESTIONS } from "./validatedBank";
import { COURSES } from "./courses";

export interface KnowledgeFiche {
  definitions: string[];
  formulas: string[];
  methods: string[];
  questionTypes: string[];
  traps: string[];
  keywords: string;
}

const split = (s: string): string[] => s.split(" ¦ ").map((x) => x.trim()).filter(Boolean);
function K(
  keywords: string, definitions: string, formulas: string,
  methods: string, questionTypes: string, traps: string,
): KnowledgeFiche {
  return {
    keywords,
    definitions: split(definitions),
    formulas: split(formulas),
    methods: split(methods),
    questionTypes: split(questionTypes),
    traps: split(traps),
  };
}

export const KNOWLEDGE: Record<string, KnowledgeFiche> = {
  // ── Technologie — Génie mécanique ────────────────────────────────
  "technologie-meca|Analyse fonctionnelle (FAST)": K(
    "fast analyse fonctionnelle fonction principale technique solution besoin bête à cornes diagramme",
    "Fonction principale: le service que le produit rend à l'utilisateur ¦ Fonction technique: moyen interne pour réaliser la fonction principale ¦ Solution technologique: pièce ou procédé concret choisi",
    "FAST: gauche → droite = « Comment ? » ¦ Droite → gauche = « Pourquoi ? » ¦ Bête à cornes: à qui rend-il service ? sur quoi agit-il ? dans quel but ?",
    "Partir du besoin, descendre fonction par fonction en demandant « comment ? », puis vérifier en remontant avec « pourquoi ? » ¦ Ne jamais écrire une pièce là où on attend une fonction",
    "Compléter un FAST à trous ¦ Classer fonction / solution dans une liste ¦ Identifier la fonction principale d'un système du dossier technique",
    "Confondre fonction (« transmettre le mouvement ») et solution (« engrenage ») ¦ Lire le FAST dans le mauvais sens",
  ),
  "technologie-meca|Cotation fonctionnelle": K(
    "cotation fonctionnelle jeu serrage tolérance chaîne de cotes condition ja alésage arbre ajustement",
    "Condition fonctionnelle Ja: jeu (ou serrage) imposé entre deux pièces ¦ Cote fonctionnelle: dimension qui influence directement Ja ¦ Tolérance: écart admissible entre cote max et cote min",
    "Ja_max / Ja_min par la chaîne de cotes: cotes croissantes ajoutées, décroissantes retranchées ¦ IT = cote_max − cote_min ¦ Jeu = Ø_alésage − Ø_arbre (négatif = serrage)",
    "Tracer le vecteur Ja, suivre la chaîne pièce par pièce jusqu'à revenir, signer chaque cote (+ si elle augmente Ja) ¦ Calculer Ja_max avec les cotes au pire cas",
    "Chaîne de cotes d'un montage arbre/alésage ¦ Vérifier qu'un ajustement garantit le jeu demandé ¦ Calculer une cote tolérancée manquante",
    "Inverser le signe d'une cote décroissante ¦ Oublier que Ja_max utilise les valeurs extrêmes opposées",
  ),
  "technologie-meca|Liaisons & assemblages": K(
    "liaison pivot glissière encastrement hélicoïdale degré de liberté assemblage vis boulon roulement",
    "Liaison: contact entre deux pièces limitant leurs mouvements relatifs ¦ Degré de liberté: mouvement relatif encore possible (3 translations + 3 rotations max)",
    "Pivot = 1 rotation ¦ Glissière = 1 translation ¦ Hélicoïdale = rotation + translation liées (pas de vis) ¦ Encastrement = 0 degré ¦ Appui plan = 1 translation + 2 rotations supprimées",
    "Lire le dessin: repérer les surfaces de contact, puis lister les mouvements possibles un par un ¦ Nommer la liaison seulement après le comptage",
    "Identifier les liaisons sur un dessin d'ensemble ¦ Donner les degrés de liberté d'un mécanisme ¦ Choisir un assemblage démontable ou non",
    "Nommer la liaison d'après la pièce au lieu des mouvements réels ¦ Confondre pivot et pivot glissant",
  ),
  "technologie-meca|Transmission de puissance": K(
    "transmission puissance couple rendement courroie chaîne poulie rapport vitesse angulaire",
    "Transmission: chaîne qui transporte la puissance du moteur au récepteur ¦ Rendement η: part de puissance utile après les pertes (frottements, chaleur)",
    "P = C·ω avec ω = 2πN/60 ¦ η = P_sortie/P_entrée ≤ 1 ¦ Rapport r = N_sortie/N_entrée ¦ Courroie: r = D_menante/D_menée",
    "Convertir N (tr/min) en ω (rad/s) avant tout calcul de couple ¦ Appliquer le rendement à chaque étage, dans le bon sens (entrée → sortie)",
    "Calculer couple/puissance d'un moteur du dossier ¦ Chaîne de transmission complète avec rendements en cascade ¦ Choisir poulies pour une vitesse imposée",
    "Oublier la conversion tr/min → rad/s ¦ Diviser par η au lieu de multiplier quand on va de l'entrée vers la sortie",
  ),
  "technologie-meca|Engrenages & trains": K(
    "engrenage train pignon roue dentée module rapport engrenages réducteur multiplicateur",
    "Engrenage: deux roues dentées en contact transmettant le mouvement sans glissement ¦ Train: enchaînement de plusieurs engrenages sur des arbres successifs",
    "r = N2/N1 = Z1/Z2 (contact extérieur: sens inverse) ¦ Train: r = produit des Z menantes / produit des Z menées ¦ Module m = d/Z, entraxe a = m(Z1+Z2)/2",
    "Identifier menante/menée à chaque contact, multiplier les rapports étage par étage ¦ Compter les contacts extérieurs pour le sens final",
    "Vitesse de sortie d'un réducteur du dossier technique ¦ Nombre de dents manquant pour un rapport imposé ¦ Sens de rotation final",
    "La roue folle (intermédiaire) change le sens mais pas la valeur de r ¦ Inverser Z1/Z2",
  ),
  "technologie-meca|Embrayages & freins": K(
    "embrayage frein accouplement frottement disque couple transmissible freinage énergie cinétique",
    "Embrayage: accouple/désaccouple progressivement deux arbres par frottement ¦ Frein: dissipe l'énergie cinétique en chaleur pour ralentir ou arrêter",
    "Couple transmissible croît avec l'effort presseur et le coefficient de frottement ¦ Énergie à dissiper au freinage: Ec = ½·m·v²",
    "Distinguer les phases: débrayé, patinage (progressif), embrayé (transmission totale) ¦ Relier le couple demandé au couple transmissible",
    "Rôle et phases de l'embrayage d'un système étudié ¦ Énergie/couple de freinage ¦ Différence embrayage / boîte de vitesses",
    "Confondre embrayage (accoupler) et boîte de vitesses (changer de rapport) ¦ Oublier que le freinage transforme l'énergie, il ne la « supprime » pas",
  ),
  "technologie-meca|Traction & compression": K(
    "traction compression contrainte allongement déformation module young section résistance",
    "Traction: effort qui tire la pièce et l'allonge ¦ Contrainte σ: effort intérieur par unité de surface ¦ Limite élastique Re: au-delà, déformation permanente",
    "σ = F/S ¦ ΔL = F·L/(E·S) ¦ Condition de résistance: σ ≤ σ_adm = Re/s (s = coefficient de sécurité)",
    "Calculer σ, comparer à σ_adm, conclure « résiste / ne résiste pas » ¦ Unités: F en N, S en mm² → σ en MPa directement",
    "Vérifier la résistance d'une tige/biellette du dossier ¦ Dimensionner une section minimale ¦ Allongement d'un câble ou d'une barre",
    "Mélanger cm² et mm² ¦ Oublier le coefficient de sécurité dans σ_adm",
  ),
  "technologie-meca|Torsion": K(
    "torsion arbre couple contrainte tangentielle angle moment quadratique polaire",
    "Torsion: couple qui « tord » l'arbre autour de son axe ¦ Contrainte tangentielle τ: nulle au centre, maximale à la périphérie",
    "τ = C·r/Ip ¦ Ip (arbre plein) = π·d⁴/32 ¦ Angle de torsion θ = C·L/(G·Ip)",
    "Convertir C en N·mm si r et Ip sont en mm ¦ Vérifier τ_max ≤ τ_adm pour conclure",
    "Contrainte dans un arbre de transmission ¦ Diamètre minimal d'un arbre ¦ Angle de torsion admissible",
    "Prendre le diamètre au lieu du rayon dans τ = C·r/Ip ¦ Unités de C (N·m vs N·mm)",
  ),
  "technologie-meca|Flexion": K(
    "flexion poutre moment fléchissant fibre neutre contrainte diagramme réactions appuis",
    "Flexion: la poutre se courbe; fibres supérieures comprimées, inférieures tendues (ou inverse) ¦ Fibre neutre: ligne centrale sans contrainte",
    "σ = Mf·y/I, max à la fibre extrême ¦ Équilibre: somme des forces = 0, somme des moments = 0 pour les réactions",
    "1) Réactions aux appuis 2) Diagramme de l'effort tranchant 3) Diagramme de Mf 4) σ_max au point de |Mf| maximal",
    "Poutre sur deux appuis avec charge concentrée/répartie ¦ Vérification de résistance en flexion ¦ Lecture du moment maximal",
    "Utiliser la formule sans tracer Mf d'abord ¦ Confondre y (distance à la fibre neutre) et la hauteur totale",
  ),
  "technologie-meca|Obtention des pièces": K(
    "obtention pièces moulage usinage tournage fraisage perçage pliage emboutissage soudage procédé",
    "Moulage: métal liquide dans un moule (formes complexes, séries) ¦ Usinage: enlèvement de matière par outil (précision) ¦ Déformation: pliage/emboutissage de tôle",
    "Tournage = pièces de révolution ¦ Fraisage = surfaces planes/rainures ¦ Perçage = trous ¦ Choix selon forme + précision + quantité + matériau",
    "Justifier le procédé avec 2 critères minimum: géométrie de la pièce et taille de série ¦ Nommer la machine et l'outil",
    "Choisir et justifier un procédé pour une pièce du dossier ¦ Associer forme de pièce et procédé ¦ Gamme d'usinage simplifiée",
    "Choisir sans justification: le bac note la justification, pas seulement le nom du procédé",
  ),

  // ── Technologie — Génie électrique ───────────────────────────────
  "technologie-elec|Arithmétique binaire": K(
    "binaire hexadécimal décimal bit octet conversion complément arithmétique base 2",
    "Bit: 0 ou 1, l'unité d'information ¦ Octet: 8 bits, 256 valeurs (0 à 255) ¦ Poids d'un bit: puissance de 2 selon sa position",
    "Poids 128-64-32-16-8-4-2-1 (8 bits) ¦ Décimal → binaire: divisions successives par 2 ¦ Hexadécimal: groupes de 4 bits",
    "Lire les restes de bas en haut après les divisions par 2 ¦ Vérifier en re-sommant les poids des bits à 1",
    "Conversions décimal/binaire/hexadécimal ¦ Addition binaire avec retenue ¦ Valeur d'un octet lu sur des entrées PIC",
    "Lire les restes dans le mauvais sens ¦ Oublier la retenue finale en addition binaire",
  ),
  "technologie-elec|Logique combinatoire & UAL": K(
    "logique combinatoire porte et ou xor non nand nor table vérité karnaugh ual booléen",
    "Fonction logique: sortie déterminée uniquement par les entrées actuelles ¦ UAL: unité qui calcule additions et opérations logiques dans le microcontrôleur",
    "ET: 1 si toutes les entrées = 1 ¦ OU: 1 si au moins une = 1 ¦ XOR: 1 si entrées différentes ¦ NAND = NON(ET), NOR = NON(OU)",
    "Remplir la table de vérité ligne par ligne, puis simplifier (Karnaugh) avant de câbler ¦ Tester les cas extrêmes 000 et 111",
    "Table de vérité d'un logigramme ¦ Équation logique d'un automatisme simple ¦ Simplification d'une expression booléenne",
    "Confondre OU et XOR (cas 1,1) ¦ Oublier l'inversion finale d'un NAND/NOR",
  ),
  "technologie-elec|Compteurs": K(
    "compteur modulo bascule synchrone asynchrone horloge division fréquence comptage",
    "Compteur: circuit qui compte les impulsions d'horloge ¦ Modulo N: N états, de 0 à N−1, puis retour à 0 ¦ Bascule: mémoire d'1 bit",
    "n bascules → modulo 2^n maximum ¦ Fréquence de sortie de la dernière bascule = f_horloge / 2^n ¦ Synchrone: même horloge pour toutes les bascules",
    "Compter les états, pas la dernière valeur: modulo 16 finit à 15 ¦ Pour un modulo non puissance de 2, prévoir la remise à zéro",
    "Modulo et chronogramme d'un compteur ¦ Diviseur de fréquence ¦ Comptage de pièces dans un système automatisé",
    "Dire « modulo 16 compte jusqu'à 16 » (c'est 15) ¦ Confondre synchrone et asynchrone",
  ),
  "technologie-elec|GRAFCET & API": K(
    "grafcet api automate étape transition réceptivité action séquentiel synchronisé",
    "GRAFCET: description graphique d'un automatisme séquentiel ¦ Étape: état stable avec actions ¦ Transition: passage entre étapes, gardé par une réceptivité (condition)",
    "Franchissement = étape amont active ET réceptivité vraie (les deux en même temps) ¦ API: automate programmable industriel qui exécute le GRAFCET",
    "Lister capteurs (réceptivités) et actionneurs (actions) avant de dessiner ¦ Une seule étape active à la fois dans un GRAFCET linéaire simple",
    "Compléter/construire le GRAFCET d'un système (remplissage, tri, convoyeur) ¦ GRAFCET synchronisé point de vue API ¦ Identifier étapes et réceptivités",
    "Oublier une des deux conditions de franchissement ¦ Mettre une action dans une transition ou une condition dans une étape",
  ),
  "technologie-elec|Microcontrôleur PIC": K(
    "pic microcontrôleur 16f876a tris timer0 can convertisseur interruption programme registre",
    "Microcontrôleur: ordinateur complet sur une puce (CPU, mémoire, entrées/sorties) ¦ CAN: convertit une tension analogique en nombre binaire ¦ Interruption: réaction immédiate à un événement",
    "TRIS: 1 = entrée, 0 = sortie ¦ TIMER0: débordement après 256 × prescaler cycles ¦ Cycle instruction = 4/Fosc",
    "Configurer TRIS avant tout accès au port ¦ Calculer la temporisation: 256 × prescaler × 4/Fosc",
    "Programme PIC du dossier (lecture capteur, commande moteur) ¦ Temporisation TIMER0 ¦ Conversion CAN d'une température/tension",
    "Inverser TRIS (1 = entrée !) ¦ Oublier le facteur 4 du cycle instruction",
  ),
  "technologie-elec|Amplificateur linéaire intégré": K(
    "ali amplificateur linéaire intégré inverseur non inverseur comparateur saturation gain aop",
    "ALI (ampli op): amplifie la différence V+ − V− avec un gain énorme ¦ Régime linéaire: contre-réaction, sortie proportionnelle ¦ Saturation: sortie bloquée à ±Vsat",
    "ALI idéal linéaire: V+ = V− et i+ = i− = 0 ¦ Inverseur: gain = −R2/R1 ¦ Non-inverseur: gain = 1 + R2/R1 ¦ Comparateur (sans contre-réaction): ±Vsat",
    "Vérifier d'abord le régime: contre-réaction sur l'entrée − → linéaire, appliquer V+ = V− ¦ Calculer Vs puis vérifier |Vs| ≤ Vsat",
    "Gain et Vs d'un montage inverseur/non-inverseur ¦ Comparateur à seuil pour capteur ¦ Conditionnement d'un signal de capteur",
    "Oublier le signe − de l'inverseur ¦ Appliquer V+ = V− en saturation (comparateur)",
  ),
  "technologie-elec|Triphasé": K(
    "triphasé étoile triangle tension composée simple puissance cos phi réseau",
    "Tension simple V: entre phase et neutre (230 V au foyer) ¦ Tension composée U: entre deux phases (400 V) ¦ Facteur de puissance cos φ: part utile de la puissance",
    "U = V·√3 ¦ Étoile: I_ligne = I_phase ¦ Triangle: I_ligne = I_phase·√3 ¦ P = √3·U·I·cos φ",
    "Identifier le couplage (étoile/triangle) avant tout calcul ¦ Ne jamais oublier le √3 dans la puissance triphasée",
    "Puissance absorbée par un moteur triphasé ¦ Courants de ligne selon couplage ¦ Relèvement du facteur de puissance",
    "Confondre U et V ¦ Oublier cos φ ou le √3 dans P",
  ),
  "technologie-elec|Moteur asynchrone": K(
    "moteur asynchrone glissement synchronisme rotor stator couple rendement démarrage",
    "Champ tournant: champ magnétique du stator qui tourne et entraîne le rotor ¦ Glissement: retard du rotor par rapport au champ, indispensable au couple",
    "ns = 60·f/p (p = paires de pôles) ¦ g = (ns − n)/ns ¦ η = Pu/Pa ¦ Pu = C·Ω",
    "Compter les paires de pôles, pas les pôles ¦ n toujours légèrement inférieur à ns en moteur",
    "Vitesse/glissement d'un moteur du dossier ¦ Puissance utile, absorbée, rendement ¦ Choix étoile-triangle au démarrage",
    "Prendre p = nombre de pôles au lieu de paires ¦ Trouver n > ns en fonctionnement moteur (impossible)",
  ),
  "technologie-elec|Moteur à courant continu": K(
    "moteur courant continu mcc force contre électromotrice couple excitation vitesse",
    "Force contre-électromotrice E: tension générée par le moteur en tournant, opposée à U ¦ Excitation: champ magnétique (aimant ou bobine) qui crée le couple",
    "U = E + R·I ¦ E = K·Φ·Ω ¦ C = K·Φ·I ¦ Vitesse réglée par U ou par le flux Φ",
    "Au démarrage Ω = 0 donc E = 0: courant énorme, prévoir un rhéostat de démarrage ¦ Isoler E = U − R·I",
    "E, I, couple et vitesse d'un MCC ¦ Démarrage et variation de vitesse ¦ Rendement du moteur",
    "Oublier R·I dans U = E + R·I ¦ Croire que E existe à l'arrêt",
  ),
  "technologie-elec|Hacheur & asservissement": K(
    "hacheur rapport cyclique asservissement consigne retour boucle fermée régulation pwm",
    "Hacheur: interrupteur électronique qui découpe la tension pour régler sa valeur moyenne ¦ Asservissement: mesurer la sortie, comparer à la consigne, corriger l'erreur en boucle fermée",
    "Hacheur série: U_moy = α·U, α = rapport cyclique entre 0 et 1 ¦ Erreur = consigne − mesure",
    "α toujours entre 0 et 1: si le calcul dépasse, revoir ¦ Schéma-bloc: consigne → comparateur → correcteur → système → capteur (retour)",
    "Tension moyenne et vitesse d'un MCC commandé par hacheur ¦ Schéma d'asservissement de position/vitesse/température",
    "Confondre α et la période ¦ Oublier le capteur de retour dans la boucle",
  ),
};

Object.assign(KNOWLEDGE, {
  // ── Mathématiques ────────────────────────────────────────────────
  "maths|Limites & continuité": K(
    "limite continuité infini asymptotique forme indéterminée logarithme exponentielle limite usuelle",
    "Limite: valeur vers laquelle f(x) tend quand x approche un point ou l'infini ¦ Continuité en a: lim f = f(a), pas de « saut » sur la courbe ¦ Asymptote: droite que la courbe approche sans la toucher",
    "À l'infini, quotient de polynômes = rapport des termes dominants ¦ lim e^x/x = +∞ ¦ lim x·ln x (x→0+) = 0 ¦ lim ln x/x = 0",
    "Identifier la forme: si indéterminée (∞/∞, 0/0, ∞−∞), factoriser le terme dominant ou utiliser une limite usuelle ¦ Pour la continuité, calculer limite à gauche, à droite, et f(a)",
    "Limites aux bornes d'une étude de fonction ¦ Continuité en un point avec paramètre ¦ Asymptotes horizontales/verticales/obliques",
    "Répondre directement à une forme indéterminée ¦ Confondre limite en a et valeur f(a)",
  ),
  "maths|Dérivabilité & étude de fonctions": K(
    "dérivée dérivabilité variation tangente extremum signe fonction étude courbe",
    "Dérivée f'(a): pente de la tangente, vitesse de variation instantanée ¦ Extremum local: maximum ou minimum sur un intervalle",
    "f' > 0 → f croissante; f' < 0 → décroissante ¦ Tangente: y = f'(a)(x−a) + f(a) ¦ (u·v)' = u'v + uv'; (u/v)' = (u'v − uv')/v²",
    "Domaine → limites → dérivée → signe de f' → tableau de variation → courbe ¦ Chercher les valeurs qui annulent f' et les valeurs interdites",
    "Étude complète d'une fonction (le grand exercice du bac) ¦ Équation de tangente ¦ Nombre de solutions de f(x) = k",
    "Utiliser le signe de f au lieu du signe de f' pour les variations ¦ Oublier les valeurs interdites dans le tableau",
  ),
  "maths|Fonctions réciproques": K(
    "fonction réciproque bijection symétrie y=x inverse racine",
    "Bijection: chaque image a exactement un antécédent ¦ Réciproque f⁻¹: fonction qui « défait » f, f⁻¹(f(x)) = x",
    "Courbes de f et f⁻¹ symétriques par rapport à y = x ¦ (f⁻¹)'(y) = 1/f'(x) où y = f(x)",
    "Vérifier la bijectivité (continue + strictement monotone) avant d'écrire f⁻¹ ¦ Échanger x et y puis isoler y",
    "Montrer qu'une fonction est une bijection ¦ Expliciter f⁻¹ et sa dérivée ¦ Tracer les deux courbes",
    "Croire que f⁻¹(x) = 1/f(x): c'est faux, f⁻¹ est la réciproque, pas l'inverse",
  ),
  "maths|Primitives & calcul intégral": K(
    "primitive intégrale aire intégration parties changement variable borne",
    "Primitive F de f: F' = f ¦ Intégrale ∫ₐᵇ f: aire signée sous la courbe entre a et b",
    "∫ₐᵇ f(x)dx = F(b) − F(a) ¦ Parties: ∫u·v' = [u·v] − ∫u'·v ¦ Primitives usuelles: x^n → x^(n+1)/(n+1), 1/x → ln|x|, e^x → e^x",
    "Choisir u à dériver (log, polynôme) et v' à intégrer (exp, trigo) en parties ¦ Vérifier une primitive en la dérivant",
    "Calcul d'intégrale avec parties ou changement de variable ¦ Aire entre deux courbes ¦ Valeur moyenne d'une fonction",
    "Oublier le signe: aire sous l'axe = intégrale négative ¦ Erreur de borne: F(b) − F(a), pas l'inverse",
  ),
  "maths|Fonction logarithme ln": K(
    "logarithme ln domaine dérivée équation inéquation croissance",
    "ln: réciproque de l'exponentielle, définie sur ]0, +∞[ seulement ¦ ln x répond à: e à quelle puissance donne x ?",
    "ln(e^x) = x; e^(ln x) = x (x>0) ¦ (ln u)' = u'/u ¦ ln(ab) = ln a + ln b; ln(a/b) = ln a − ln b; ln(a^n) = n·ln a",
    "Toujours poser le domaine (argument > 0) avant de résoudre ¦ Regrouper les ln avant d'appliquer l'exponentielle",
    "Équations/inéquations avec ln ¦ Étude de fonction avec ln ¦ Limites avec ln (croissances comparées)",
    "ln(a+b) ne se décompose pas: seule ln(ab) le fait ¦ Oublier le domaine de définition",
  ),
  "maths|Fonction exponentielle": K(
    "exponentielle exp dérivée équation croissance e^x positif",
    "Exponentielle: fonction égale à sa propre dérivée, toujours strictement positive ¦ Croissance très rapide, plus vite que tout polynôme",
    "(e^u)' = u'·e^u ¦ e^(a+b) = e^a·e^b; e^(−a) = 1/e^a ¦ e^x > 0 toujours; lim e^x/x^n = +∞",
    "Poser X = e^x pour les équations du second degré en e^x, garder X > 0 ¦ Comparer les exposants quand les bases sont égales",
    "Équations/inéquations exponentielles ¦ Étude de fonction avec e^x ¦ Modèle de croissance/décroissance",
    "e^(a+b) ≠ e^a + e^b ¦ Garder une solution X = e^x négative (impossible)",
  ),
  "maths|Nombres complexes": K(
    "complexe module argument conjugué forme trigonométrique algébrique i plan",
    "Nombre complexe z = a + ib: point du plan (a, b) ¦ Module |z|: distance à l'origine ¦ Argument: angle avec l'axe réel",
    "|z| = √(a²+b²); z·z̄ = |z|² ¦ Forme trigonométrique: z = r(cos θ + i sin θ) = r·e^(iθ) ¦ i² = −1",
    "Passer en forme trigonométrique pour produits/puissances, algébrique pour sommes ¦ Vérifier cos θ = a/r et sin θ = b/r pour le bon quadrant",
    "Module/argument, forme exponentielle ¦ Équation du second degré à coefficients réels (solutions conjuguées) ¦ Interprétation géométrique (distances, angles)",
    "Argument dans le mauvais quadrant ¦ Oublier i² = −1 dans les produits",
  ),
  "maths|Géométrie dans l'espace": K(
    "espace plan droite vecteur normal produit scalaire vectoriel distance sphère",
    "Vecteur normal: perpendiculaire au plan, lu dans son équation ¦ Produit scalaire nul ⇔ vecteurs perpendiculaires",
    "Plan: ax+by+cz+d = 0, normal (a,b,c) ¦ u·v = xx'+yy'+zz' ¦ Distance point-plan: |ax0+by0+cz0+d|/√(a²+b²+c²)",
    "Pour l'intersection droite-plan, substituer la paramétrisation dans l'équation du plan ¦ Deux plans parallèles ⇔ normaux proportionnels",
    "Équation de plan/droite, positions relatives ¦ Distance d'un point à un plan ¦ Sphère: centre et rayon par forme canonique",
    "Confondre vecteur directeur (droite) et vecteur normal (plan)",
  ),
  "maths|Systèmes linéaires": K(
    "système linéaire gauss pivot déterminant solution matrice équations suite arithmétique géométrique",
    "Système linéaire: équations du premier degré à plusieurs inconnues ¦ Solution unique si le déterminant est non nul",
    "Gauss: éliminer les inconnues une par une (pivot) ¦ Suite arithmétique: u_n = u0 + n·r ¦ Suite géométrique: u_n = u0·q^n",
    "Échelonner le système, puis remonter en substituant ¦ Toujours vérifier la solution dans les équations d'origine",
    "Résolution par Gauss (2 ou 3 inconnues) ¦ Problème concret ramené à un système ¦ Suites et sommes de termes",
    "Ne pas vérifier: une erreur de signe se propage partout",
  ),
  "maths|Probabilités & statistiques": K(
    "probabilité conditionnelle indépendance arbre statistique moyenne variance série double",
    "Probabilité conditionnelle P(B|A): probabilité de B sachant que A est réalisé ¦ Indépendance: A ne change pas la probabilité de B",
    "P(A) = cas favorables / cas possibles ¦ P(A∩B) = P(A)·P(B|A) ¦ Indépendance: P(A∩B) = P(A)·P(B) ¦ Moyenne, variance, écart-type d'une série",
    "Dessiner l'arbre pondéré: multiplier le long des branches, additionner les chemins ¦ Lire « sachant que » pour repérer le conditionnement",
    "Urne/tirages avec ou sans remise ¦ Arbre et probabilités totales ¦ Statistiques à deux caractères, droite d'ajustement",
    "Confondre P(B|A) et P(A|B) ¦ Oublier de changer les effectifs après un tirage sans remise",
  ),

  // ── Physique ─────────────────────────────────────────────────────
  "physique|Condensateur & dipôle RC": K(
    "condensateur rc charge décharge constante temps tau capacité énergie",
    "Condensateur: stocke des charges, Q = C·uC ¦ Constante de temps τ: durée caractéristique de charge/décharge",
    "τ = R·C ¦ Charge: uC = E(1−e^(−t/τ)); décharge: uC = E·e^(−t/τ) ¦ À t = τ: 63 % en charge, 37 % en décharge; régime permanent après 5τ ¦ Énergie: ½·C·U²",
    "Identifier charge ou décharge, écrire uC(t), lire τ graphiquement (tangente à l'origine ou 63 %) ¦ Convertir C en farads avant le calcul",
    "Courbes uC(t), détermination de τ et de C ¦ Équation différentielle du dipôle RC ¦ Énergie emmagasinée",
    "En régime permanent continu, le condensateur bloque le courant (i = 0) ¦ Laisser C en µF dans τ = RC",
  ),
  "physique|Bobine & dipôle RL": K(
    "bobine rl inductance établissement courant constante temps énergie magnétique",
    "Bobine: s'oppose aux variations du courant, stocke l'énergie dans son champ magnétique ¦ Le courant dans une bobine ne peut pas sauter instantanément",
    "τ = L/R ¦ Établissement: i = (E/R)(1−e^(−t/τ)) ¦ Énergie magnétique: ½·L·i² ¦ uL = L·di/dt + r·i",
    "Lire τ sur la courbe i(t) (63 % de la valeur finale) ¦ En régime permanent, la bobine se comporte comme sa résistance r",
    "Courbes i(t), τ, valeur de L ¦ Équation différentielle RL ¦ Rupture du courant et étincelle",
    "τ = L/R, pas R/L ¦ Croire que i peut changer instantanément dans une bobine",
  ),
  "physique|Oscillations libres RLC": K(
    "oscillations libres rlc période propre amortissement pseudo périodique décrément",
    "Oscillations libres: échange d'énergie entre condensateur et bobine sans générateur ¦ Amortissement: la résistance dissipe l'énergie, l'amplitude diminue",
    "T0 = 2π√(LC); N0 = 1/T0 ¦ Sans R: oscillations entretenues, énergie totale constante ¦ Avec R: pseudo-période T ≈ T0 si amortissement faible",
    "Mesurer la pseudo-période entre deux maxima de même sens ¦ Convertir C en farads, L en henrys",
    "Période propre, fréquence, énergie du circuit ¦ Régimes apériodique/critique/pseudo-périodique selon R ¦ Détermination de L ou C par la courbe",
    "Oublier la conversion µF → F ¦ Confondre période et fréquence",
  ),
  "physique|Oscillations forcées": K(
    "oscillations forcées résonance impédance rlc série phase intensité",
    "Oscillations forcées: un générateur sinusoïdal impose sa fréquence ¦ Résonance d'intensité: courant maximal quand les effets L et C se compensent",
    "Résonance: L·ω0 = 1/(C·ω0), Z = R minimale, I maximale, φ = 0 ¦ Z = √(R² + (Lω − 1/(Cω))²) ¦ tan φ = (Lω − 1/(Cω))/R",
    "Chercher ω0 par L·C·ω0² = 1 ¦ À la résonance, uL et uC sont opposées et peuvent dépasser la tension du générateur",
    "Courbe I(f), fréquence de résonance, bande passante ¦ Impédance et déphasage selon la fréquence ¦ Surtension aux bornes de L et C",
    "Croire Z = 0 à la résonance: Z = R ¦ Confondre résonance d'intensité et de tension",
  ),
  "physique|Filtres électriques": K(
    "filtre passe-bas passe-haut passe-bande gain décibel fréquence coupure bande passante",
    "Filtre: laisse passer certaines fréquences, atténue les autres ¦ Fréquence de coupure: limite de la bande passante à −3 dB",
    "Gain G = 20·log(Vs/Ve) en dB ¦ Coupure: G = G_max − 3 dB, soit Vs/Ve = 0,707 du max ¦ Passe-bas RC: fc = 1/(2πRC)",
    "Tracer G en fonction de log f, lire fc à −3 dB ¦ Identifier le type de filtre par les limites basse/haute fréquence",
    "Étude d'un filtre RC/RL/RLC, gain et coupure ¦ Choix d'un filtre pour un signal donné",
    "−3 dB ≠ moitié du gain en tension: c'est 0,707 (moitié en puissance)",
  ),
  "physique|Pendule élastique": K(
    "pendule élastique ressort raideur période énergie mécanique oscillation",
    "Pendule élastique: masse accrochée à un ressort, oscillations autour de l'équilibre ¦ Raideur k: force nécessaire pour allonger le ressort d'1 m",
    "T0 = 2π√(m/k) ¦ Énergie mécanique Ec + Ep constante sans frottement ¦ Ep élastique = ½·k·x²",
    "m en kg, k en N/m pour T en secondes ¦ Aux extrêmes Ec = 0; au passage à l'équilibre, vitesse maximale",
    "Période, détermination de k ou m ¦ Étude énergétique des oscillations ¦ Équation différentielle du mouvement",
    "Confondre amplitude et élongation à un instant donné",
  ),
  "physique|Ondes mécaniques progressives": K(
    "onde mécanique progressive longueur onde célérité fréquence retard phase",
    "Onde progressive: propagation d'une perturbation qui transporte de l'énergie sans transporter de matière ¦ Longueur d'onde λ: distance entre deux points voisins en phase",
    "λ = v/N = v·T ¦ Retard temporel τ = d/v ¦ Deux points en phase si d = k·λ; en opposition si d = (k+½)λ",
    "Lire λ sur une photographie de l'onde, T sur un enregistrement temporel ¦ Ne pas confondre vitesse de l'onde et vitesse d'un point du milieu",
    "Célérité, λ, fréquence à partir de courbes ¦ Retard et phase entre deux points ¦ Onde le long d'une corde/à la surface de l'eau",
    "Confondre la courbe y(x) (photo, donne λ) et y(t) (donne T)",
  ),

  // ── Chimie ───────────────────────────────────────────────────────
  "chimie|Équilibre chimique": K(
    "équilibre chimique dynamique déplacement le chatelier dilution avancement",
    "Équilibre dynamique: réactions directe et inverse à vitesses égales, concentrations constantes ¦ Le système réagit pour compenser toute perturbation (Le Chatelier)",
    "Dilution: C1·V1 = C2·V2 ¦ Taux d'avancement final τ = xf/xmax < 1 pour une réaction limitée",
    "Tableau d'avancement: état initial, en cours (x), équilibre (xf) ¦ Ajouter un réactif déplace vers les produits; un catalyseur ne déplace rien",
    "Tableau d'avancement et taux final ¦ Effet d'une perturbation sur l'équilibre ¦ Dilution et concentrations à l'équilibre",
    "Croire que la réaction s'arrête à l'équilibre: elle continue dans les deux sens",
  ),
  "chimie|Loi d'action de masse": K(
    "loi action masse constante équilibre quotient réactionnel k q sens évolution",
    "Constante d'équilibre K: rapport produits/réactifs à l'équilibre, ne dépend que de la température ¦ Quotient réactionnel Q: même rapport à un instant quelconque",
    "K = [produits]^coef / [réactifs]^coef ¦ Q < K: sens direct; Q > K: sens inverse; Q = K: équilibre ¦ K grand: produits favorisés",
    "Calculer Q avec les concentrations du moment, comparer à K pour prédire le sens ¦ Les solides et l'eau pure n'apparaissent pas dans K",
    "Sens d'évolution d'un système ¦ Calcul de K à partir des concentrations d'équilibre ¦ Composition finale",
    "Mettre les coefficients en facteurs au lieu d'exposants ¦ Inclure un solide dans l'expression de K",
  ),
  "chimie|Acides & bases (Ka, pKa)": K(
    "acide base ka pka couple conjugué force diagramme prédominance",
    "Couple acide/base AH/A−: l'acide cède un proton H+ pour donner sa base conjuguée ¦ Ka: constante d'acidité; plus Ka est grand, plus l'acide est fort",
    "pKa = −log Ka ¦ pH = pKa + log([A−]/[AH]) ¦ À pH = pKa: [AH] = [A−]; pH < pKa: AH prédomine; pH > pKa: A− prédomine",
    "Comparer pH et pKa pour la prédominance ¦ pKa petit = acide fort, pKa grand = acide faible",
    "Diagramme de prédominance, espèces majoritaires ¦ Réaction entre deux couples (sens par les pKa) ¦ pH d'un mélange acide/base conjugués",
    "Inverser Ka et pKa: Ka grand ⇔ pKa petit ⇔ acide fort",
  ),
  "chimie|pH des solutions": K(
    "ph acide fort base forte dilution concentration hydronium échelle",
    "pH: mesure de l'acidité, échelle 0 à 14 à 25 °C ¦ Acide fort: totalement dissocié dans l'eau; base forte idem",
    "pH = −log[H3O+] ¦ Acide fort: pH = −log C ¦ Base forte: pH = 14 + log C ¦ Dilution ×10: pH se rapproche de 7 d'une unité",
    "Identifier fort/faible avant de choisir la formule ¦ Une dilution ne fait jamais traverser pH = 7",
    "pH d'acide/base fort, effet d'une dilution ¦ Concentration à partir du pH ¦ Classer des solutions par acidité",
    "Appliquer pH = −log C à un acide faible ¦ Trouver un pH > 7 pour un acide dilué",
  ),
  "chimie|Dosages acide-base": K(
    "dosage équivalence indicateur coloré burette concentration titrage ph-métrique",
    "Dosage: déterminer une concentration inconnue par réaction totale avec une solution connue ¦ Équivalence: réactifs en proportions stœchiométriques, changement de couleur de l'indicateur",
    "À l'équivalence: CA·VA = CB·VB (pour une réaction 1:1) ¦ Choisir l'indicateur dont la zone de virage contient le pH à l'équivalence",
    "Repérer le volume équivalent sur la courbe pH = f(V) (saut de pH, méthode des tangentes) ¦ Adapter la relation aux coefficients de l'équation",
    "Dosage colorimétrique et pH-métrique ¦ Concentration inconnue, choix d'indicateur ¦ Courbe de dosage et point d'équivalence",
    "Croire que le pH à l'équivalence vaut toujours 7: il dépend de la force de l'acide et de la base",
  ),
  "chimie|Piles électrochimiques": K(
    "pile daniell anode cathode oxydation réduction potentiel standard fem pont salin",
    "Pile: convertit l'énergie chimique en électrique par une réaction d'oxydoréduction spontanée ¦ Anode: oxydation, pôle −; cathode: réduction, pôle +",
    "E = E°(cathode) − E°(anode) ¦ Le métal au potentiel le plus petit est l'anode (il s'oxyde) ¦ Électrons: anode → cathode dans le circuit extérieur",
    "Comparer les E° pour identifier anode/cathode avant d'écrire les demi-équations ¦ Le pont salin assure la neutralité électrique",
    "Schéma et f.é.m. d'une pile (Daniell ou autre) ¦ Demi-équations et équation globale ¦ Sens du courant et des électrons",
    "Dans une pile l'anode est le pôle − (inverse de l'électrolyse)",
  ),
  "chimie|Électrolyse": K(
    "électrolyse faraday quantité électricité anode cathode forcée dépôt métallique",
    "Électrolyse: réaction forcée par un générateur, inverse du fonctionnement en pile ¦ Cathode: réduction; anode: oxydation",
    "Q = I·t ¦ n(e−) = Q/F avec F = 96 500 C/mol ¦ Masse déposée: m = n(métal)·M",
    "Calculer n(e−) d'abord, puis diviser par le nombre d'électrons de la demi-équation ¦ t en secondes dans Q = I·t",
    "Masse de métal déposé, durée ou intensité nécessaire ¦ Demi-équations aux électrodes ¦ Applications: raffinage, galvanoplastie",
    "Oublier de diviser par le nombre d'électrons (ex: Cu²⁺ + 2e− → Cu)",
  ),
});

Object.assign(KNOWLEDGE, {
  // ── Informatique ─────────────────────────────────────────────────
  "informatique|Algorithmique & traces": K(
    "algorithme trace affectation div mod variable type déclaration objet",
    "Algorithme: suite finie d'instructions qui résout un problème ¦ Affectation x ← expr: calculer la droite, ranger dans x ¦ Trace: tableau des valeurs des variables ligne par ligne",
    "Div = quotient entier, Mod = reste: a = b·(a Div b) + (a Mod b) ¦ Types: entier, réel, booléen, caractère, chaîne",
    "Exécuter ligne par ligne sans sauter, en notant chaque variable ¦ Pour échanger deux variables, passer par une variable temporaire",
    "Trace d'un algorithme donné, rôle d'une séquence ¦ Déclaration des objets (types) ¦ Valeurs finales de variables",
    "x ← x + 1 n'est pas une équation: on lit l'ancien x, on écrit le nouveau",
  ),
  "informatique|Structures conditionnelles": K(
    "condition si alors sinon selon cas test booléen branchement",
    "Structure conditionnelle: exécuter un bloc seulement si une condition booléenne est vraie ¦ Selon: choix multiple selon la valeur d'une variable",
    "Si (condition) alors … sinon … FinSi ¦ Tests fréquents: n Mod 2 = 0 (pair), comparaisons, appartenance à un intervalle",
    "Tester les cas limites: valeur égale au seuil, zéro, négatif ¦ Imbriquer les Si du plus général au plus précis",
    "Compléter un algorithme de classification/décision ¦ Résultat affiché pour des entrées données ¦ Validation de saisie",
    "Condition qui donne un nombre au lieu d'un booléen ¦ Oublier le cas d'égalité dans les seuils",
  ),
  "informatique|Boucles (Pour / Tant que)": K(
    "boucle pour tant que répéter compteur itération somme produit factorielle",
    "Boucle: répéter un bloc d'instructions ¦ Pour: nombre de tours connu d'avance ¦ Tant que: répéter tant que la condition reste vraie",
    "Somme 1+…+n = n(n+1)/2 ¦ Répéter…Jusqu'à exécute au moins un tour ¦ Compteur, accumulateur (somme/produit) initialisés avant la boucle",
    "Initialiser l'accumulateur (0 pour somme, 1 pour produit) AVANT la boucle ¦ Vérifier que la condition finira fausse (pas de boucle infinie)",
    "Trace de boucle, rôle d'une séquence (somme, comptage, max) ¦ Écrire un module de traitement répétitif ¦ Saisie contrôlée par Répéter",
    "Initialiser l'accumulateur dans la boucle (il se remet à zéro) ¦ Borne de boucle décalée d'un tour",
  ),
  "informatique|Tableaux": K(
    "tableau indice recherche tri maximum occurrences remplissage parcours",
    "Tableau: collection de cases de même type repérées par un indice ¦ Parcours: visiter chaque case avec une boucle Pour",
    "Indices souvent de 1 à n en algorithmique tunisienne (déclarés) ¦ Recherche du max: initialiser avec T[1], comparer ensuite ¦ Comptage d'occurrences avec compteur",
    "Déclarer la taille et le type, remplir, puis traiter en modules séparés ¦ Pour un tri, comparer/échanger avec variable temporaire",
    "Remplissage, affichage, recherche, occurrences, tri d'un tableau ¦ Problème de synthèse avec tableaux parallèles ¦ Tableau de comptage par valeur",
    "Indice hors bornes (T[0] ou T[n+1] selon la déclaration) ¦ Initialiser le max à 0 si les valeurs peuvent être négatives",
  ),
  "informatique|Chaînes de caractères": K(
    "chaîne caractère longueur sous-chaîne concaténation inversion mot",
    "Chaîne: suite de caractères; ch[i] = caractère en position i (positions dès 1) ¦ Concaténation: coller deux chaînes avec +",
    "Long(ch): nombre de caractères ¦ Sous-chaîne(ch, pos, nb) ¦ Inversion: ajouter chaque caractère à gauche du résultat",
    "Parcourir de 1 à Long(ch) ¦ Construire le résultat caractère par caractère dans une chaîne vide au départ",
    "Inverser, compter des lettres/mots, valider un code (longueur, chiffres) ¦ Extraire des parties d'un identifiant ou d'une date",
    "Positions des chaînes dès 1, contrairement à certains langages ¦ Confondre caractère et chaîne d'un caractère",
  ),
  "informatique|Fonctions & procédures": K(
    "fonction procédure module paramètre passage variable valeur retour appel sous-programme",
    "Fonction: module qui retourne une valeur ¦ Procédure: module qui exécute des actions, peut modifier des paramètres passés par variable (@) ¦ Paramètres formels (déclaration) vs effectifs (appel)",
    "Appel de fonction affecté à une variable du même type ¦ @x: passage par variable (modifiable); sans @: par valeur (copie)",
    "Analyser: entrées, sorties, rôle du module avant d'écrire ¦ Vérifier chaque appel: nombre, ordre et types des paramètres",
    "Valide/invalide pour des appels de sous-programmes ¦ Rôle d'une fonction donnée, trace ¦ Écrire un module réutilisé dans le problème",
    "Appeler une procédure comme une fonction (ou l'inverse) ¦ Oublier le @ quand le module doit modifier la variable",
  ),
  "informatique|Fichiers & enregistrements": K(
    "fichier enregistrement champ ouvrir fermer lire écrire fin fichier données",
    "Enregistrement: regroupement de champs de types différents (nom, âge, note) ¦ Fichier: suite d'enregistrements conservée sur disque",
    "Ouvrir → lire/écrire en boucle jusqu'à la fin de fichier → fermer ¦ Accès séquentiel: traiter les enregistrements dans l'ordre",
    "Toujours fermer le fichier après usage ¦ Lire un enregistrement, traiter, passer au suivant tant que non fin de fichier",
    "Gestion d'un fichier de clients/élèves/cartes dans le problème de synthèse ¦ Recherche, ajout, statistiques sur fichier",
    "Oublier de fermer le fichier: données perdues ¦ Lire après la fin du fichier",
  ),

  // ── Français ─────────────────────────────────────────────────────
  "francais|Compréhension de texte": K(
    "compréhension texte idée principale thèse argument reformuler justifier citation",
    "Thèse: opinion défendue par l'auteur ¦ Argument: raison qui soutient la thèse; exemple: illustration concrète",
    "Étude de texte au bac: compréhension (idées, reformulation) + langue, puis essai ¦ Répondre en reformulant, justifier par une courte citation",
    "Lire les questions avant la seconde lecture ¦ Repérer connecteurs et champs lexicaux pour la structure",
    "Questions de compréhension sur un texte littéraire/argumentatif ¦ Expliquer une phrase du texte ¦ Dégager la thèse et les arguments",
    "Répondre de mémoire sans revenir au texte ¦ Copier de longues phrases au lieu de reformuler",
  ),
  "francais|Vocabulaire & synonymes": K(
    "vocabulaire synonyme antonyme famille mots préfixe suffixe sens figuré",
    "Synonyme: mot de sens proche dans le contexte ¦ Champ lexical: ensemble de mots autour d'un même thème",
    "Préfixes: in-/dé- (contraire), re- (répétition), pré- (avant) ¦ Sens propre (réel) vs sens figuré (image)",
    "Déduire le sens d'après le contexte avant le dictionnaire mental ¦ Apprendre les mots avec leur construction (dépendre de, fier de)",
    "Synonymes/antonymes en contexte ¦ Expliquer un mot ou une expression du texte ¦ Famille de mots",
    "Choisir un synonyme hors contexte: le sens change selon la phrase",
  ),
  "francais|Grammaire & conjugaison": K(
    "grammaire conjugaison passé composé subjonctif conditionnel accord participe homophone",
    "Passé composé: auxiliaire être/avoir + participe passé ¦ Subjonctif après bien que, pour que, il faut que ¦ Conditionnel dans si + imparfait",
    "Si + présent → futur; si + imparfait → conditionnel ¦ Accord du participe avec être: elle est allée ¦ Homophones: a/à, est/et, son/sont, ou/où",
    "Repérer les marqueurs de temps (hier, demain, depuis) ¦ Relire chaque verbe: sujet, temps, accord",
    "Conjugaison dans des phrases à compléter ¦ Transformation de phrases (voix, discours) ¦ Justifier un mode ou un temps",
    "Oublier l'accord du participe passé avec être ¦ Si + conditionnel (jamais après si de condition)",
  ),
  "francais|Connecteurs logiques": K(
    "connecteur logique donc pourtant cependant en revanche conséquence opposition concession",
    "Connecteur: mot qui marque la relation logique entre idées (cause, conséquence, opposition, addition, concession)",
    "Cause: parce que, car, en effet (explication) ¦ Conséquence: donc, par conséquent, ainsi ¦ Opposition: mais, pourtant, cependant, en revanche ¦ Addition: de plus, en outre, d'abord/ensuite/enfin",
    "Identifier la relation avant de choisir le connecteur ¦ Varier les connecteurs dans l'essai, un par paragraphe au moins",
    "Compléter un texte avec les connecteurs ¦ Relier des phrases selon la relation demandée",
    "« En effet » explique/justifie, il ne donne pas une conséquence",
  ),
  "francais|Production écrite (essai)": K(
    "essai production écrite problématique thèse antithèse argument exemple conclusion rédaction",
    "Essai: texte argumenté qui répond à une problématique en confrontant des points de vue ¦ Problématique: question-tension qui organise tout le devoir",
    "Introduction: accroche + problématique + annonce du plan ¦ Développement: thèse, antithèse, synthèse; chaque idée = argument + exemple + transition ¦ Conclusion: bilan + ouverture",
    "Analyser le sujet mot à mot, lister idées pour/contre avant d'écrire ¦ Un paragraphe = une idée, illustrée par un exemple précis",
    "Essai sur un thème de société, culture, technologie, éducation ¦ Donner un avis nuancé et argumenté (10 points au bac)",
    "Réciter des idées générales sans exemples ¦ Oublier la problématique et répondre à côté du sujet",
  ),
  "francais|Résumé & compte rendu": K(
    "résumé compte rendu reformuler idées essentielles objectif texte",
    "Résumé: idées essentielles du texte, reformulées, dans l'ordre, sans avis personnel ¦ Compte rendu: présenter le texte (auteur, thème) puis le résumer objectivement",
    "Longueur visée: environ le quart du texte ¦ Garder l'énonciation du texte, supprimer exemples et répétitions",
    "Souligner les idées, les numéroter, puis réécrire avec ses mots ¦ Vérifier qu'aucune idée nouvelle n'est ajoutée",
    "Résumer un texte argumentatif ¦ Compte rendu objectif d'un article",
    "Copier des phrases du texte: la reformulation est notée ¦ Donner son opinion dans un résumé",
  ),

  // ── Anglais ──────────────────────────────────────────────────────
  "anglais|Reading comprehension": K(
    "reading comprehension main idea true false justify vocabulary context text",
    "Skimming: lire vite pour l'idée générale ¦ Scanning: chercher une information précise ¦ Topic sentence: phrase qui annonce l'idée du paragraphe",
    "True/false toujours justifié par le texte ¦ Mots de liaison: however (contraste), therefore (résultat), moreover (addition)",
    "Lire les questions d'abord, puis chercher les réponses dans le texte ¦ Déduire le vocabulaire du contexte",
    "Questions de compréhension, vrai/faux justifié, vocabulaire en contexte ¦ Référence des pronoms, idée principale",
    "Répondre d'après ses connaissances au lieu du texte",
  ),
  "anglais|Vocabulary": K(
    "vocabulary word family opposite collocation synonym meaning english words",
    "Word family: succeed / success / successful / successfully ¦ Collocation: mots qui vont ensemble (make a decision, take part in)",
    "Suffixes: -tion (nom), -ful/-less (adjectif), -ly (adverbe) ¦ Prépositions fixes: depend on, interested in, good at",
    "Apprendre chaque mot dans une phrase ¦ Réviser par thèmes: éducation, technologie, environnement, santé",
    "Synonymes/opposés, compléter des phrases ¦ Dérivation de mots (forme correcte selon la phrase)",
    "Traduire mot à mot depuis le français: vérifier la collocation",
  ),
  "anglais|Grammar (tenses)": K(
    "grammar tense present perfect past simple conditional since for will english",
    "Present perfect: have/has + participe passé, lien passé-présent (since/for) ¦ Past simple: action terminée datée (yesterday, in 2020)",
    "First conditional: If + present simple, will + verbe ¦ Since + point de départ; for + durée ¦ Comparatifs: bigger than, the biggest; good→better→best",
    "Chercher les marqueurs de temps dans la phrase ¦ Vérifier la forme du verbe après have/has (participe passé)",
    "Compléter avec le temps correct ¦ Transformer des phrases (conditionnel, question, négation)",
    "Since/for confondus ¦ Present perfect avec un marqueur de passé daté (yesterday)",
  ),
  "anglais|Passive & reported speech": K(
    "passive voice reported speech indirect transform be past participle said asked",
    "Passive: be + participe passé, l'objet devient sujet ¦ Reported speech: rapporter des paroles, les temps reculent d'un cran",
    "Présent → passé, will → would, today → that day, tomorrow → the next day ¦ Questions rapportées: ordre affirmatif (where I lived)",
    "Identifier le temps d'origine avant de transformer ¦ Changer pronoms et marqueurs de temps ensemble",
    "Transformer actif → passif ¦ Discours direct → indirect (affirmations et questions)",
    "Oublier de changer les pronoms et les marqueurs de temps en reported speech",
  ),
  "anglais|Writing (paragraph/essay)": K(
    "writing essay paragraph opinion advantages disadvantages conclusion linkers",
    "Essay: introduction, arguments illustrés, conclusion ¦ Topic sentence: première phrase qui annonce l'idée du paragraphe",
    "Linkers: firstly, moreover, however, on the other hand, in conclusion ¦ Opinion: In my opinion, I believe that…",
    "Plan de 3 idées avec un exemple chacune avant d'écrire ¦ Relire: temps des verbes, accords, ponctuation",
    "Paragraphe d'opinion, avantages/inconvénients, lettre, récit court ¦ Sujets: technologie, éducation, environnement, jeunesse",
    "Écrire sans plan: idées répétées et hors sujet",
  ),

  // ── العربية ──────────────────────────────────────────────────────
  "arabe|فهم النصّ": K(
    "فهم النص فكرة عامة أفكار جزئية شرح مفردات استنتاج مقصد الكاتب",
    "الفكرة العامة: المعنى الجامع للنصّ ¦ الفكرة الجزئية: معنى كلّ فقرة أو مقطع ¦ مقصد الكاتب: الهدف الذي يريد إيصاله",
    "شرح المفردات يكون في سياقها داخل النصّ ¦ كلّ إجابة تُبرَّر بشاهد قصير من النصّ",
    "قراءة أولى للفكرة العامة، ثمّ قراءة ثانية للتفاصيل التي تطلبها الأسئلة ¦ تتبّع الروابط والضمائر لفهم تسلسل الأفكار",
    "أسئلة فهم حول نصّ أدبي أو فكري ¦ شرح عبارات واستنتاج موقف الكاتب ¦ تحديد نوع النصّ وأسلوبه",
    "الإجابة من الرأي الشخصي دون الرجوع إلى النصّ",
  ),
  "arabe|اللغة: النحو والصرف": K(
    "نحو صرف إعراب فاعل مفعول مضاف اسم فاعل اسم مفعول جمع تكسير",
    "الفاعل مرفوع، المفعول به منصوب، المضاف إليه مجرور ¦ اسم الفاعل على وزن فاعل، واسم المفعول على وزن مفعول (من الثلاثي)",
    "إنّ تنصب الاسم وترفع الخبر، وكان ترفع الاسم وتنصب الخبر ¦ لم تجزم المضارع، ولن تنصبه ¦ الحال والنعت والمفعول المطلق منصوبات",
    "اسأل: من فعل؟ (فاعل) ماذا وقع عليه الفعل؟ (مفعول) كيف؟ (حال) ¦ حدّد نوع الكلمة قبل إعرابها: اسم، فعل، حرف",
    "إعراب كلمات مسطّرة في النصّ ¦ استخراج مشتقّات وصيغ صرفية ¦ تحويل جمل (مبني للمجهول، نفي، استفهام)",
    "الخلط بين الحال والنعت: الحال نكرة وصاحبها معرفة، والنعت يتبع منعوته",
  ),
  "arabe|البلاغة": K(
    "بلاغة تشبيه استعارة كناية طباق جناس سجع صورة بيانية",
    "التشبيه: مشاركة بين طرفين في صفة بأداة ¦ الاستعارة: تشبيه حُذف أحد طرفيه ¦ الكناية: معنى لازم يُفهم من اللفظ دون تصريح",
    "التشبيه البليغ: حُذفت الأداة ووجه الشبه ¦ الطباق: جمع بين ضدّين؛ الجناس: تشابه لفظي مع اختلاف المعنى؛ السجع: توافق أواخر الجمل",
    "حدّد الطرفين أولاً: إن حضرا معاً فهو تشبيه، إن حُذف أحدهما فاستعارة ¦ اشرح أثر الصورة في المعنى، لا اسمها فقط",
    "استخراج الصور البيانية والمحسّنات وشرحها ¦ بيان وظيفة الصورة في تقوية المعنى",
    "الخلط بين التشبيه البليغ والاستعارة: في الاستعارة يُحذف أحد الطرفين",
  ),
  "arabe|المقال الأدبي": K(
    "مقال أدبي إشكالية أطروحة نقيض تركيب حجج شواهد منهجية",
    "المقال الأدبي: نصّ منظّم يعالج إشكالية بحجج وشواهد ¦ الإشكالية: سؤال-توتر يوجّه المقال كاملاً",
    "مقدّمة: تمهيد + إشكالية + منهج ¦ عرض: أطروحة ثمّ نقيض ثمّ تركيب، كلّ فكرة بحجّة وشاهد وتحليل ¦ خاتمة: تلخيص وفتح آفاق",
    "حلّل الموضوع كلمة كلمة واجمع الأفكار المؤيّدة والمعارضة قبل الكتابة ¦ الشاهد وحده لا يكفي: لا بدّ من تحليله وربطه بالفكرة",
    "مقال حول قضية أدبية أو فكرية أو اجتماعية ¦ مناقشة قول أو أطروحة مع التعليل",
    "سرد الشواهد دون تحليل، أو الخروج عن إشكالية الموضوع",
  ),
  "arabe|التلخيص": K(
    "تلخيص أفكار أساسية إعادة صياغة أسلوب خاص دون رأي",
    "التلخيص: أفكار الكاتب الأساسية بترتيبها وبصياغة جديدة، دون رأي شخصي ¦ الحجم المستهدف: نحو ربع النصّ الأصلي",
    "حذف الأمثلة والتكرار والتفاصيل الثانوية ¦ الحفاظ على تسلسل أفكار الكاتب وروابطها",
    "سطّر الأفكار الأساسية ورقّمها، ثمّ أعد كتابتها بكلماتك ¦ تحقّق أنك لم تضف فكرة من عندك",
    "تلخيص نصّ فكري أو أدبي ¦ إعادة صياغة فقرة بأسلوب خاصّ",
    "نسخ جمل من النصّ حرفياً: إعادة الصياغة هي المطلوبة والمُقيَّمة",
  ),

  // ── Philosophie ──────────────────────────────────────────────────
  "philosophie|La conscience & l'inconscient": K(
    "conscience inconscient descartes cogito freud refoulement sujet",
    "Conscience: connaissance immédiate de soi et du monde ¦ Inconscient (Freud): désirs refoulés qui influencent actes, rêves et lapsus",
    "Descartes: « je pense, donc je suis » — le cogito fonde la certitude du sujet ¦ Freud: l'inconscient se révèle par rêves, lapsus, actes manqués",
    "Opposer la transparence cartésienne à l'opacité freudienne ¦ Chaque thèse: argument + exemple + transition",
    "Dissertation: la conscience suffit-elle à nous connaître ? ¦ Expliquer un texte de Descartes ou Freud",
    "Réduire l'inconscient au simple oubli: ce sont des désirs refoulés actifs",
  ),
  "philosophie|Le travail & la technique": K(
    "travail technique marx aliénation heidegger libération domination machine",
    "Travail: activité qui transforme la nature et l'homme lui-même ¦ Aliénation (Marx): l'ouvrier étranger à son produit et à lui-même ¦ Technique: ensemble des moyens qui prolongent l'action humaine",
    "Ambivalence de la technique: libération (moins de peine) ou domination (l'homme au service de la machine)",
    "Dialectique: thèse (le travail humanise) / antithèse (il aliène) / synthèse (selon les conditions) ¦ Exemples concrets: artisan, ouvrier, automatisation",
    "Le travail libère-t-il ou asservit-il ? ¦ La technique rend-elle l'homme plus libre ?",
    "Juger la technique d'un seul côté: la dissertation exige les deux faces",
  ),
  "philosophie|La liberté": K(
    "liberté sartre spinoza déterminisme libre arbitre responsabilité choix",
    "Libre arbitre: pouvoir de choisir sans contrainte ¦ Déterminisme: tout événement a une cause nécessaire ¦ Responsabilité: assumer les conséquences de ses choix",
    "Sartre: « condamné à être libre », l'homme est ce qu'il se fait ¦ Spinoza: la liberté est la nécessité comprise, non l'absence de causes",
    "Distinguer liberté et licence (faire n'importe quoi) ¦ Confronter Sartre et le déterminisme avec des exemples de choix réels",
    "Peut-on être libre en obéissant ? ¦ Sommes-nous responsables de ce que nous sommes ?",
    "Confondre liberté et absence totale de règles",
  ),
  "philosophie|La vérité & la science": K(
    "vérité science popper falsifiable bachelard obstacle opinion connaissance",
    "Opinion: croyance sans preuve ¦ Connaissance scientifique: savoir testé et révisable ¦ Obstacle épistémologique (Bachelard): idée reçue qui bloque la connaissance",
    "Popper: une théorie est scientifique si elle est falsifiable (réfutable par l'expérience) ¦ La science progresse par ruptures, pas par accumulation simple",
    "Opposer vérité absolue et vérité scientifique provisoire ¦ Exemples: géocentrisme, théories réfutées puis remplacées",
    "La science dit-elle toute la vérité ? ¦ Faut-il douter de tout pour connaître ?",
    "Croire qu'une théorie non réfutable est plus scientifique: c'est l'inverse chez Popper",
  ),
  "philosophie|L'État & la justice": K(
    "état justice rousseau contrat social montesquieu séparation pouvoirs droit",
    "Contrat social (Rousseau): les citoyens fondent le pouvoir légitime par la volonté générale ¦ État de droit: le pouvoir lui-même soumis à la loi",
    "Montesquieu: séparation des pouvoirs (législatif, exécutif, judiciaire) contre l'abus ¦ Justice distributive (à chacun selon son mérite/besoin) vs commutative (égalité des échanges)",
    "Distinguer légal et juste: une loi peut exister sans être juste ¦ Dialectique: l'État protège / l'État opprime / conditions de légitimité",
    "L'État est-il l'ennemi de la liberté ? ¦ Obéir à la loi, est-ce renoncer à sa liberté ?",
    "Confondre État et gouvernement du moment",
  ),
  "philosophie|Méthode de la dissertation": K(
    "dissertation problématique thèse antithèse synthèse méthode plan argument",
    "Problématique: tension entre deux réponses possibles au sujet ¦ Thèse/antithèse/synthèse: mouvement dialectique de la réflexion",
    "Introduction: accroche, analyse du sujet, problématique, annonce du plan ¦ Chaque idée = argument + exemple + transition ¦ Conclusion: réponse nuancée + ouverture",
    "Analyser chaque mot du sujet avant le plan ¦ Ne jamais réciter le cours: répondre à la question posée",
    "Dissertation complète sur un sujet du programme ¦ Expliquer et discuter un texte philosophique",
    "Donner son opinion sans arguments, ou juxtaposer oui/non sans synthèse",
  ),
});

Object.assign(KNOWLEDGE, {
  "maths|Suites numériques": K(
    "suite numérique récurrente arithmétique géométrique convergence limite monotonie récurrence",
    "Suite: liste ordonnée de nombres u0, u1, u2… ¦ Suite récurrente: chaque terme dépend du précédent, u_(n+1) = f(u_n) ¦ Limite: valeur vers laquelle les termes se rapprochent",
    "Arithmétique: u_n = u0 + n·r ¦ Géométrique: u_n = u0·q^n, converge vers 0 si |q| < 1 ¦ Astuce du bac: v_n = u_n − L géométrique, puis u_n = v_n + L",
    "Monotonie: étudier le signe de u_(n+1) − u_n ou comparer à 1 pour les termes positifs ¦ Convergence: suite croissante majorée (ou décroissante minorée) converge ¦ Récurrence pour encadrer u_n",
    "Suite récurrente avec suite auxiliaire géométrique (très fréquent 2024-2025) ¦ Monotonie et convergence vers un point fixe ¦ Somme de termes d'une suite géométrique",
    "Oublier de revenir de v_n à u_n pour la limite ¦ Conclure la convergence sans majorant/minorant prouvé",
  ),
});

// ── Comptages honnêtes de la base de connaissances ───────────────────
export const ALL_QUESTIONS_KB: Question[] = VALIDATED_QUESTIONS;
export const KNOWLEDGE_FICHE_COUNT = Object.keys(KNOWLEDGE).length;
export const KNOWLEDGE_ITEM_COUNT = Object.values(KNOWLEDGE).reduce(
  (n, f) => n + f.definitions.length + f.formulas.length + f.methods.length
    + f.questionTypes.length + f.traps.length, 0);

// ── Recherche / récupération pour Prizer & Prizie et la bibliothèque ──
export interface KnowledgeHit {
  subject: SubjectId;
  subjectLabel: string;
  chapter: string;
  score: number;
  fiche: KnowledgeFiche;
  course?: { ex: string; rule: string; trap: string };
  examples: Question[];
}

const STOP = new Set([
  "les", "des", "une", "est", "pour", "dans", "avec", "qui", "que", "sur",
  "the", "and", "for", "with", "what", "how", "teach", "explain", "explique",
  "علمني", "اشرح", "شنوة", "كيفاش", "درس", "تمرين", "سؤال",
]);

export function normalizeText(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
}
export function tokenize(s: string): string[] {
  return normalizeText(s).split(/[^a-z0-9؀-ۿ]+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

export function retrieveKnowledge(
  query: string,
  weakChapters: { subject: string; chapter: string }[] = [],
  limit = 4,
): KnowledgeHit[] {
  const toks = tokenize(query);
  const weakKeys = new Set(weakChapters.map((w) => `${w.subject}|${w.chapter}`));
  const hits: KnowledgeHit[] = [];
  for (const subject of SUBJECTS) {
    for (const chapter of subject.chapters) {
      const key = `${subject.id}|${chapter}`;
      const fiche = KNOWLEDGE[key];
      if (!fiche) continue;
      const course = COURSES[key];
      const hayChapter = normalizeText(`${subject.label} ${subject.short} ${chapter} ${fiche.keywords}`);
      const hayBody = normalizeText([
        ...fiche.definitions, ...fiche.formulas, ...fiche.methods,
        ...fiche.questionTypes, ...fiche.traps,
        course?.ex ?? "", course?.rule ?? "", course?.trap ?? "",
        ...subject.fiche,
      ].join(" "));
      let score = 0;
      for (const w of toks) {
        if (normalizeText(chapter).includes(w)) score += 24 + Math.min(6, w.length);
        else if (hayChapter.includes(w)) score += 6 + Math.min(6, w.length);
        else if (hayBody.includes(w)) score += 2;
      }
      if (normalizeText(query).includes(normalizeText(chapter))) score += 100;
      if (weakKeys.has(key)) score += toks.length ? 3 : 10;
      if (score <= 0) continue;
      const pool = ALL_QUESTIONS_KB.filter(
        (q) => q.subject === subject.id && q.chapter === chapter);
      const matched = pool.filter((q) =>
        toks.some((w) => normalizeText(q.q).includes(w)));
      const examples = [...matched, ...pool.filter((q) => !matched.includes(q))].slice(0, 2);
      hits.push({
        subject: subject.id, subjectLabel: subject.label, chapter,
        score, fiche, course, examples,
      });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Fiches récupérées, formatées pour le prompt de Prizer & Prizie. */
export function formatKnowledgeForTeachers(hits: KnowledgeHit[]): string[] {
  return hits.map((h) => {
    const parts = [
      `[${h.subjectLabel} / ${h.chapter}]`,
      h.course ? `Exemple de la vie (derja): ${h.course.ex}` : "",
      `Définitions: ${h.fiche.definitions.join(" ; ")}`,
      `Formules: ${h.fiche.formulas.join(" ; ")}`,
      `Méthodes: ${h.fiche.methods.join(" ; ")}`,
      `Types de questions au bac: ${h.fiche.questionTypes.join(" ; ")}`,
      `Pièges des professeurs: ${h.fiche.traps.join(" ; ")}`,
      ...h.examples.map((q) =>
        `Exercice de la banque: ${q.q} — Réponse: ${q.choices[q.answer]} — ${q.explain}`),
    ].filter(Boolean);
    return parts.join("\n").slice(0, 1400);
  });
}
