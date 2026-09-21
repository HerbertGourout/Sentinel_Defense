# mermaid2docx — Générateur Word pour les workflows SENTINEL DEFENSE

Transforme un flowchart Mermaid « processus métier + capacités SENTINEL DEFENSE » en document Word A3 portrait, deux colonnes, lecture guidée par les flèches.

## Utilisation

```bash
node mermaid2docx.js mon_workflow.mmd mon_workflow.docx mon_workflow.config.json
```

Sans fichier de config, des valeurs par défaut sont utilisées ; on peut aussi surcharger une valeur en ligne de commande :

```bash
node mermaid2docx.js flux.mmd flux.docx --title "Workflow de diffusion" --version v2.1
```

### Exporter l'analyse du flux — `--dump`

```bash
node mermaid2docx.js flux.mmd flux.docx flux.config.json --dump flux.json
```

Écrit, en plus du document, un JSON décrivant le flux tel que le générateur l'a compris :
`nSteps`, `nSen`, `nDec`, `nBranches` (les compteurs affichés sur le document), `zones`,
`steps` (numéro, intitulé, nature), `decisions` (étape, question, issues), `governance`,
`human`, `loops`, `indicators` et `services` — ce dernier liste chaque service habilitant avec sa
référence `Cnn` **dans la numérotation exacte du document**, son intitulé, ses puces, sa valeur ajoutée
et les étapes auxquelles il est rattaché. C'est ce qui permet à l'architecture de capacités de citer
« Capacité C12 du document Orientation » sans risque d'écart.

Champs ajoutés pour le graphe (additifs, les documents n'ont pas changé) : `flow` (arêtes étape → étape
du flux principal, avec libellé), `branches` dans chaque décision (libellé et étape cible, en plus de
`issues`), `desc` dans chaque étape (le texte en petit sous l'intitulé) et `zonesAt` (les zones avec
l'étape d'ancrage et la palette ; `zones` garde les libellés seuls). C'est ce que lit
`../graph/build_graph.js` pour produire `graph.json`.

C'est ce que consomme `build_synthese.py` pour produire le classeur de synthèse : les chiffres
de la synthèse viennent du parseur qui produit les documents, ils ne peuvent donc pas diverger.
Ne jamais réécrire une grammaire Mermaid à côté — plusieurs fichiers du corpus chaînent
déclarations et flèches sur une même ligne (`A["1. …"] --> B["2. …"]`), d'autres mélangent
syntaxe classique et moderne.

## Ce que le script place où

| Élément | Emplacement | Se répète ? |
|---|---|---|
| Organisation, classification, « Proposé par HIDIYA » | **En-tête Word** (ligne 1) | Chaque page |
| Titre du document + version | **En-tête Word** (ligne 2) | Chaque page |
| Organisation courte · titre · version · HIDIYA + description · **Page X / Y** | **Pied de page Word** | Chaque page |
| « PROCESSUS MÉTIER » / « CAPACITÉS SENTINEL DEFENSE » | Ligne d'en-tête du tableau | Chaque page (répétition automatique) |
| Grand titre, sous-titre, statistiques, guide de lecture | Corps, page 1 | Une fois |
| Légende | Corps, fin du document | Une fois |

Toutes les infos invariables sont dans le vrai en-tête / pied de page : modifiables une seule fois dans Word (double-clic sur l'en-tête), appliquées partout.

## Fichier de configuration (JSON)

```json
{
  "title": "Workflow de structuration de l'information",
  "subtitle": "Lecture, extraction, normalisation… (facultatif)",
  "version": "v1.0",
  "classification": "DIFFUSION RESTREINTE",
  "org": "SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA",
  "orgShort": "SENTINEL DEFENSE",
  "proposedBy": "HIDIYA",
  "proposedByDesc": "Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle",
  "leftColumnTitle": "PROCESSUS MÉTIER",
  "rightColumnTitle": "CAPACITÉS SENTINEL DEFENSE",
  "legendNote": "Texte sous la légende",
  "showEndBand": true,
  "zones": [
    { "at": "A", "label": "Zone 1 · Réception et identification — étapes 1 à 3", "palette": "business" },
    { "at": "I", "label": "Zone 4 · Contrôle et confiance — étapes 8 à 11",      "palette": "decision" },
    { "at": "N", "label": "Zone 5 · Structuration — étapes 12 à 14",             "palette": "human" }
  ]
}
```

`zones` est facultatif : une bande de zone est insérée **avant** le nœud indiqué par `at`. Palettes disponibles : `business` (gris), `decision` (jaune), `human` (vert), `governance` (rouge sourd).

### Indicateurs de pilotage — `indicators`

```json
"indicators": [
  { "label": "Délai signal → confirmation", "at": "Étape 1 → étape 8A", "sens": "down", "famille": "Délai" },
  { "label": "Taux de faux positifs",       "at": "Étape 8C · décision 7", "sens": "down", "famille": "Qualité" }
]
```

Facultatif. Si la clé est absente, **rien n'est rendu** — le document est identique à ce qu'il
serait sans elle. Sinon, un tableau compact « Indicateurs de pilotage » est inséré **entre le
flux et la légende**. Le flux lui-même n'est jamais modifié : c'est la colonne `at` qui rattache
l'indicateur à l'étape ou à la décision où il se mesure.

| Clé | Rôle |
|---|---|
| `label` | Intitulé de l'indicateur |
| `at` | Où il se mesure — `"Étape 5"`, `"Étape 1 → étape 12"`, `"Étape 8C · décision 7"` |
| `sens` | `"down"` (▼ à réduire) ou `"up"` (▲ à augmenter) |
| `famille` | Regroupement pour la synthèse : Délai · Qualité · Charge · Décision · Sécurité · Disponibilité |

La colonne **Cible** est volontairement laissée vide dans le document : une cible relève de la
doctrine de l'institution, pas du générateur. `indicatorsNote` permet de remplacer la note
placée sous le tableau.

**Compter 4 à 6 indicateurs par workflow.** Au-delà, le bloc dépasse le tiers de page et finit par
pousser la légende sur une page supplémentaire. Le bloc est insécable : s'il ne tient pas dans
l'espace restant, il bascule entier sur la page suivante — vérifier la pagination après ajout
(`pdfinfo`) plutôt que de découvrir l'écart à l'impression.

## Une autre famille de documents avec le même générateur — le vocabulaire est dans la config

Le générateur ne connaît que des « étapes », des « cartes » et des « bandes ». Les mots qu'il imprime
sont des clés de configuration, toutes facultatives, dont les valeurs par défaut sont celles des
workflows — **un fichier de config de workflow existant produit un document strictement identique**.
Les dix documents « Capacité CSxx » (`archi/flows/`) sont produits par ce même script avec :

```json
{
  "stepWord": "Sous-capacité", "decisionWord": "Décision",
  "cardLabel": "Workflow", "cardRefPrefix": "W", "linkVerb": "Réalise", "linkLine": false,
  "valueLabel": "Contrôles",
  "stepNumPattern": "^(CS\\d\\d\\.\\d|D\\d[a-z]?)\\.?\\s+(.*)$",
  "statsLine": "7 sous-capacités · 4 workflows réalisateurs · 8 segments · 59 services habilitants · 1 décision de parcours",
  "guide": { "read": "se lit de haut en bas, sous-capacité après sous-capacité", "link": "…", "decision": "…", "num": "…", "numSample": "CS01.1" },
  "mergeBandText": "Le flux se poursuit à ",
  "endBandText": "Cadre transverse — …",
  "titleLine": 240, "titleLineRule": "auto",
  "keepBands": true
}
```

| Clé | Rôle | Défaut |
|---|---|---|
| `stepWord`, `decisionWord` | mot des renvois (« Étape 5 · … », « Décision 7 · … ») | `Étape`, `Décision` |
| `cardLabel`, `cardRefPrefix` | pastille de la carte et préfixe de sa référence (« Capacité C01 ») | `Capacité`, `C` |
| `linkVerb`, `linkLine` | ligne de renvoi de la carte (« Enrichit → Étape N ») ; `linkLine: false` la supprime quand la carte est toujours en face de son unique étape | `Enrichit`, `true` |
| `valueLabel` | marqueur lu dans le Mermaid **et** libellé imprimé du bloc de valeur de la carte | `Valeur ajoutée` |
| `stepNumPattern` | expression régulière (groupe 1 = numéro, groupe 2 = titre) qui extrait le numéro d'étape | `^(\d+[A-Za-z]?)\.?\s+(.*)$` |
| `statsLabels`, `statsLine` | mots de la ligne de statistiques, ou ligne imposée | `étapes · capacités · décision · parcours` |
| `guide` | les quatre textes du guide de lecture (`read`, `link`, `decision`, `num`) et l'échantillon de numéro `numSample` | textes des workflows |
| `mergeBandText`, `endBandText` | bande de convergence (suivie de « N · Titre ») et bande de fin | `Tous les parcours rejoignent l'étape `, `Fin du flux — <dernier nœud>` |
| `titleLine`, `titleLineRule` | interligne du grand titre — voir ci-dessous | `300`, *(absent)* |
| `keepBands` | voir « Blocs solidaires » | `false` |

**Interligne et logiciels.** Sans `w:lineRule`, Word lit la valeur `line` comme un multiple (auto) et
LibreOffice comme une hauteur exacte en twips. Pour les corps de texte (9,5 pt, `line` 240–280) les
deux lectures coïncident à un point près ; pour un **titre de 26 pt replié sur deux lignes**, LibreOffice
superpose les lignes. Un titre long demande donc `titleLine: 240, titleLineRule: "auto"`, lu de la même
façon par les deux logiciels. Les PDF de contrôle sont produits par LibreOffice : une pagination vérifiée
ici peut différer légèrement dans Word.

**Blocs solidaires — `keepBands`.** Par défaut chaque bande (zone, décision, convergence), chaque
flèche `↓` et chaque carte de continuation est une ligne de tableau indépendante : elle peut rester
seule en bas de page. Avec `keepBands: true`, le générateur emboîte dans une ligne extérieure
`cantSplit` : la bande et la ligne qui la suit, la flèche et le nœud qui la suit, l'étape et ses
cartes de continuation, la dernière ligne du flux et la bande de fin, et enfin le bloc indicateurs +
légende. Rien ne reste orphelin ; en contrepartie une page peut se terminer plus tôt. Un paragraphe
vide sépare toujours deux tableaux consécutifs — sans lui, Word et LibreOffice les fusionnent.

## Classes de nœuds reconnues

| Classe Mermaid | Rendu | Classe de légende |
|---|---|---|
| `business` | gris — étape du processus métier | `legendBusiness` |
| `human` | vert — contrôle, expertise ou décision humaine | `legendHuman` |
| `decision` | jaune, losange ◆ — point de décision | `legendDecision` |
| `governance` · `security` | rouge sourd — règle de gouvernance ou de sécurité | `legendGovernance` |
| `sentinel` | orange — capacité SENTINEL DEFENSE (colonne de droite) | `legendSentinel` |
| *(lien pointillé)* | flèche `– – – ►` | `legendLink` |
| `effect` | bleu — entrée d'une capacité ou effet souverain produit (documents de flux de capacité) | `legendEffect` |

Les fonds saturés (`governance`, `security`) reçoivent automatiquement une couleur de description plus foncée pour rester lisibles.

**Légende auto-complétée** : si un type est employé dans le flux mais absent du `subgraph LEGEND`, son témoin est ajouté en fin de légende avec un libellé standard. Aucun témoin déjà présent n'est modifié. Un témoin dépourvu de classe voit son type déduit de son libellé (« lien », « gouvernance », « décision », « humaine »…).

## Mermaid attendu

Le script lit **les deux syntaxes Mermaid**, classique et moderne, et peut les mélanger dans un même fichier.

### Syntaxe classique

- Étape métier : `A["1. Titre<br/><small>description</small>"]` — la description est facultative (`D1["3A. Texte imprimé"]`).
- Décision : `C{"3. Nature du contenu"}`.
- Capacité : `SB["SENTINEL DEFENSE<br/><b>Titre</b><br/><br/>• puce<br/>• puce<br/><br/><b>Valeur ajoutée</b><br/>texte"]`.
- Flux métier : `A --> B`, `K -->|Oui| L`, `C --> D1` (plusieurs sorties = décision).
- Enrichissement : `B -.-> SB`. Une étape peut pointer vers **plusieurs** capacités (`B -.-> SB` puis `B -.-> SC`) et une capacité peut être rattachée à **plusieurs** étapes (`G -.-> SH` et `J -.-> SH`).
- Classes : `class A,B business;` `class M human;` `class C,K decision;` `class SB,… sentinel;`

### Syntaxe moderne

- Étape métier : `A@{ label: "1. Titre<br>description" }:::business` — sans `<small>`, la **première ligne est le titre**, les suivantes la description.
- Décision : `G@{ label: "7. Question ?" }:::decision`, éventuellement suivi de `G@{ shape: diam}` sur sa propre ligne. Un libellé de décision replié sur plusieurs `<br>` reste **entièrement dans le titre** (aucune ligne n'est déclassée en description).
- Classe en suffixe : `A:::business` (sur la déclaration ou sur une ligne seule).
- Libellé d'arête **avant** la flèche : `G -- Non --> H`, `Q -. Nouvelle soumission .-> B`, `A == Oui ==> B`.
- `flowchart RL` / `LR` / `TB` : le sens Mermaid n'a pas d'incidence, le document est toujours lu de haut en bas.

### Libellés sur plusieurs lignes

Un libellé peut s'étendre sur plusieurs lignes physiques, sans balise `<br/>` — les retours à la ligne
et les lignes vides sont convertis automatiquement :

```
SB["SENTINEL DEFENSE

Chaîne de responsabilité

• auteur
• valideur

Valeur ajoutée

Chaque action possède
un responsable identifié"]
```

Le titre en gras (`<b>…</b>`) et le marqueur `Valeur ajoutée` restent facultatifs : la première ligne
utile devient le titre, les lignes commençant par `•` deviennent les puces, et tout ce qui suit
« Valeur ajoutée » devient la valeur ajoutée.

### Commun aux deux syntaxes

- Légende : `subgraph LEGEND … end` avec les classes `legendBusiness`, `legendSentinel`, `legendHuman`, `legendDecision`, `legendLink`.
- **Boucle de retour ou raccord** : un lien pointillé vers un nœud **métier** (et non vers une capacité) — `Q -. Nouvelle soumission .-> B`, `I -. Après approbation .-> H` — est rendu dans la cellule de l'étape sous la forme `↩ Nouvelle soumission → Étape 2 · …` sur fond violet. Un lien pointillé vers un nœud `sentinel` reste un enrichissement.
- Ces raccords **comptent comme des chemins** dans le calcul du point de convergence : une branche qui ne se termine pas d'elle-même mais rejoint une autre branche par un pointillé est correctement rattachée.

## Comment les décisions sont rendues

- La cellule de décision (jaune, ◆) liste ses sorties : `Oui → 11A · Non → 11B`. Au-delà de 4 sorties, elle indique « N parcours possibles — voir ci-dessous ».
- Une bande jaune « Un seul parcours est suivi, selon … » sépare la décision des branches.
- Si toutes les branches sont de simples étiquettes (pas de description, pas de capacité), elles sont posées **en grille** (3 par ligne) avec un badge de couleur distinct.
- Sinon, chaque branche est une ligne complète avec sa pastille de couleur (Oui / Non / …) et sa capacité SENTINEL.
- Le point de convergence est détecté automatiquement et signalé par une bande grise « Tous les parcours rejoignent l'étape … ». La détection est **tolérante aux branches terminales** : si une branche se termine sans rejoindre les autres (par exemple parce qu'elle boucle en arrière), la convergence est calculée sur les branches restantes et la suite du flux est bien émise.
- Les branches imbriquées (décision dans une branche) sont gérées récursivement.

## Mise en page

- Page A3 portrait ; marges laissant la place à l'en-tête (1,35″) et au pied (0,85″).
- **Typographie** : interlettrage limité à 4–22 twips (≈ 0,03–0,12 em) sur les intitulés ; les bandeaux et les pastilles de branche sont en casse normale, jamais en capitales étirées.
- Aucune ligne du tableau n'est coupée sur deux pages (`cantSplit`) ; les pages se remplissent naturellement.
- **Bloc de légende insécable** : témoins et note tiennent dans une seule ligne de tableau, de sorte que la note ne peut jamais rester orpheline sur une page de fin. Un `keepNext` posé sur les cellules ne suffit pas — LibreOffice ne lie pas un tableau au paragraphe qui le suit, ni deux lignes d'un même tableau.
- Colonnes : 30 % métier · 6,5 % connecteur `– – – ►` · 63,5 % capacité.
- Police Calibri (titres 12 pt, descriptions et puces 9,5 pt).

## Vérification

```bash
python scripts/office/validate.py sortie.docx          # schéma OOXML
soffice --headless --convert-to pdf sortie.docx && pdftoppm -jpeg -r 90 sortie.pdf page
```

## Références des capacités

Chaque capacité porte une référence **Capacité C01, C02…** attribuée dans l'ordre de lecture du document.
Les identifiants Mermaid (`SB`, `SC`, `SE`…) ne sont jamais affichés : ils n'ont aucun sens pour le lecteur.

Le renvoi fonctionne dans les deux sens : la carte de capacité indique `Enrichit → Étape N · Titre`,
et la note placée sous la légende explique la convention de numérotation. Pour l'adapter, renseigner
`legendNote` dans le fichier de configuration.

## Capacités multiples et partagées

- **Plusieurs capacités pour une étape** : les cartes sont empilées à droite de l'étape. La première porte
  le connecteur `– – – ►`, les suivantes un connecteur de continuation `+ – – ►` en gris.
- **Une capacité pour plusieurs étapes** : la carte est répétée à chaque étape concernée, avec la **même
  référence** (`Capacité C07`), et sa ligne de renvoi les cite toutes :
  `Enrichit → Étape 7A · Synchronisation immédiate   et   Étape 9 · Synchronisation différée`.
