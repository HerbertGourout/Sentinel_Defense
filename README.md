# SENTINEL DEFENSE — Blueprint

Corpus d'architecture d'une plateforme d'intelligence de défense (fiction institutionnelle, en français) et explorateur web de ce corpus. Le dépôt sert de **kit de démarrage** pour développer l'application dans VS Code avec un assistant de codage (Claude Code, Codex, Copilot) : les consignes qu'ils doivent suivre sont dans `CLAUDE.md`, `AGENTS.md` et `.github/copilot-instructions.md`.

```
sentinel-blueprint/
├── corpus/                 la source — rien n'est saisi ailleurs
│   ├── docx/               25 workflows Mermaid (+ config) et le générateur mermaid2docx.js
│   ├── dump/               25 exports JSON du générateur (--dump)            [dérivé]
│   ├── archi/              architecture de capacités : content.js, fiches, flux, agentique, analytique, charte
│   ├── graph/              Blueprint Graph Model V1 : schema.md, build_graph.js, graph.json [dérivé]
│   ├── build.sh            dumps → analytique → graph → (docs)
│   └── package.json        docx (documents Word), playwright (images, optionnel)
├── app/                    explorateur Vite + React + TypeScript + React Flow
│   ├── src/graph/          couche de données pure : types, index, requêtes, mises en page
│   ├── src/components/     rendu React Flow, nœuds, inspecteur, barre de commandes
│   ├── public/fonts/       Inter (SIL OFL), auto-hébergée — aucune requête externe
│   └── test/               tests sans navigateur (tsx) et aperçus SVG des mises en page
├── CLAUDE.md · AGENTS.md · .github/copilot-instructions.md
└── README.md
```

## Démarrage dans VS Code

Prérequis : Node.js 20 ou plus récent, npm. Python 3 n'est nécessaire que pour les images et le tableau de synthèse (optionnel).

```bash
# 1. le corpus : dumps + graphe (quelques secondes)
cd corpus
npm install
bash build.sh            # écrit corpus/dump/*.json, analytique_data.json et corpus/graph/graph.json

# 2. l'application
cd ../app
npm install
npm test                 # 192 contrôles (données + affichage), sans navigateur
npm run dev              # http://localhost:5173
```

Extensions VS Code utiles : *ESLint* / *Prettier* si vous en avez l'habitude, *Mermaid Preview* pour lire les `.mmd`, et l'assistant de votre choix — il lira automatiquement `CLAUDE.md` (Claude Code), `AGENTS.md` (Codex) ou `.github/copilot-instructions.md` (Copilot).

## Ce que fait l'explorateur (V1)

| Vue | Contenu | Interaction |
|---|---|---|
| **Accueil** | la question à laquelle le corpus répond, les quatre niveaux avec leurs comptes, le **constat** du dossier de projet (six difficultés, sans rattachement), les quatre niveaux, la **grille des dix capacités** — chacune avec ce qu'elle porte (sous-capacités, workflows, services, points ouverts) —, cinq portes d'entrée et l'état du registre | tout y est **compté dans le graphe au rendu** : aucun nombre n'est écrit dans l'écran. Les comptes se recomposent — les workflows des capacités font les 25 du corpus, leurs services les 388 — et les sélecteurs « Capacité » et « Workflow » portent la même empreinte |
| **Carte des capacités** | dix capacités CS01–CS10 (chaîne cœur de mission, bande habilitante CS03, bandes transverses CS09/CS10) et les flux entre capacités | clic → panneau de détail ; « Ouvrir le focus » |
| **Focus capacité** | l'arbre de lecture — capacité → sous-capacités (ordre des documents de flux) → workflows → services habilitants de la sous-capacité sélectionnée —, **encadré par ce que le document de capacité énonce** : un nœud d'**entrée** au-dessus, un nœud d'**effet souverain** au-dessous, qui porte les effets attendus | clic sur une sous-capacité → ses services ; clic sur un workflow → son flux. La mise en page ne dépend pas de la sélection : cliquer ne déplace rien |
| **Flux d'un workflow** | étapes dans l'ordre du source, décisions (◆ et leurs issues, comme les documents Word) et branches côte à côte, boucles en pointillé, phases en marge. Chaque étape porte au pied, sous un filet tireté orange, **le service habilitant qui l'enrichit et sa valeur ajoutée** — la colonne SENTINEL DEFENSE du document | clic sur une étape → ses services habilitants, sa sous-capacité, ses points d'architecture ; **« Isoler le chemin »** atténue tout ce qui n'est ni en amont ni en aval ; au **survol**, l'étape, ce qui y entre et ce qui en sort restent nets, le reste s'atténue |
| **Parcours d'une capacité** | la capacité du début à la fin : **un couloir par logigramme** (ordre de lecture des sous-capacités), les étapes qui relèvent de la capacité, et les **passages** d'un logigramme à l'autre (« la sortie de la collecte à l'étape 12 devient l'entrée de la qualification »). En haut, ce qui **entre** depuis d'autres capacités, à quelle étape ; en bas, ce qui **sort**, vers quelle capacité et quel logigramme. Restent visibles sans être comblés : les flux déclarés **sans passage établi** (carte en tireté) et les passages **hors des flux déclarés** (rouge) | un passage n'existe que si le **texte d'une étape le nomme** (`corpus/archi/passages_content.js`, citation vérifiée mot pour mot à l'export) ; clic sur une étape → ses passages, chacun avec la citation qui le justifie |
| **Garanties transverses** | la matrice des sept garanties du cadrage confrontées aux dix capacités — 70 cellules, autant que d'arêtes `GUARANTEES` : portée en propre, assurée ailleurs, ou à confirmer (50, 12 et 8) | l'état de chaque cellule est **lu dans le texte du corpus**, jamais décidé par l'écran ; le texte intégral est dans l'inspecteur, sur l'arête « Garanties assurées » de la capacité |
| **Registre des points d'architecture** | les 23 points groupés par nature (arbitrage, hypothèse, décision prise, manque, à confirmer), chacun avec **ce qu'il concerne** dans le graphe et le signalement d'une fiche de décision quand il en a une | clic sur un point → son texte intégral et ses objets concernés, navigables. Les nombres sont des dénombrements d'arêtes `CONCERNS` : l'écran dit l'**étendue** d'un point, jamais sa gravité — le corpus ne porte aucune criticité |
| **Phase 0** | la proposition de préfiguration et d'expérimentation lue comme un **calendrier, jalon par jalon** : un bloc par jalon — les mois de sa fenêtre, les composantes qui s'y engagent, le **jalon** au mois qui le libère (calculé, jamais écrit) et les **livrables** qu'il exige. La vue **s'ouvre sur le premier jalon seul**, cadré en taille lisible ; chaque pas (⏭, → en présentation, ou un clic dans le rail) ajoute le suivant. « Tout » puis « Ajuster » donnent la vue d'ensemble. Chaque barre annonce sa **portée** sur le cadre : points d'architecture instruits, workflows éprouvés, indicateurs dont elle établit la ligne de base | clic sur une composante → objectif, activités, livrables et ses liens vers le registre, les workflows et les indicateurs, navigables ; un point s'y lit sur place. Les jalons sont les chapitres du rail et de la présentation. **Aucun montant** : le budget relève de la proposition, pas du graphe ; `RoadmapItem` reste vide |
| **Panneau de détail** | texte du corpus du nœud sélectionné, puis sa **fiche** — ce que le graphe relie à l'objet, lu section par section : pour une étape, sa place dans le workflow, les services habilitants qui l'enrichissent (contenu et valeur ajoutée), les issues de sa décision, la sous-capacité réalisée, les indicateurs mesurés à son niveau ; pour une composante de la Phase 0, le **détail du dossier de projet** (méthode du diagnostic, validation technique, seuils à démontrer, sécurité, support, décisions de fin de phase) et ce qu'elle instruit dans le cadre —, et tous ses liens typés (schema.md), navigables, chacun avec le texte qui le résume. Une propriété qui porte une **réserve** du corpus l'affiche avec elle : les six niveaux de maturité sont suivis de la mention que l'échelle est une proposition et que **le niveau atteint par l'institution n'est pas établi** | recherche plein texte dans la barre (identifiant, libellé, `brq C05`…). Quand rien n'est sélectionné, le panneau annonce les gestes de la vue courante — survol, isolement du chemin, liens typés |
| **Barre de commandes** | une seule barre, en trois familles — **Parcourir** (accueil, carte, garanties, registre, Phase 0, capacité, workflow), **Affichage** (disposition, sens de lecture, tracé des liens, thème, zoom, export, présentation), **Lecture** | export **SVG** et **PNG** dans un menu replié ; le zoom agit sur le canevas |
| **Lecture progressive** | révélation du schéma dans l'ordre du corpus : lecture, pause, pas à pas, retour, vitesse (0,3x à 5x), compteur et barre de progression | décochez « Tout » pour dérouler ; « Auto » lance la lecture à l'ouverture d'une vue |
| **Entrée en scène** | à l'ouverture d'une vue, le schéma se compose dans l'ordre du corpus en une passe rapide, puis se fige complet | automatique ; interrompue par la moindre commande, ignorée sous `prefers-reduced-motion` ou au-delà de 90 étapes |
| **Rail narratif** | les phases du workflow — ou les jalons de la Phase 0 — lues comme des chapitres, sous le schéma ; le chapitre courant suit la sélection ou la révélation | clic sur un chapitre → sa première étape |
| **Partage de l'espace** | poignée déplaçable entre le schéma et le panneau (souris, tactile, clavier), plein écran sur l'un ou l'autre, retour au 50/50 | préférences conservées dans le navigateur ; disposition empilée sous 900 px |
| **Mode présentation** | le schéma occupe l'écran, seules restent les commandes de transport et le compteur. Dans un flux, la scène **suit la lecture chapitre par chapitre** : le texte passe de 6 à 20 px projetés, au lieu d'ajuster un flux de vingt étapes d'un seul bloc | Échap pour sortir, Espace pour lire ou mettre en pause, **← et →** pour avancer d'une étape en parlant (ou Page précédente / Page suivante, ce qu'émet une télécommande de présentation). **C** carte, **G** garanties, **R** registre, **P** Phase 0, **1**–**0** capacité : on change de vue sans quitter le plein écran. En déroulant un flux, une **légende** nomme en grand le chapitre et l'étape qui vient d'apparaître — deux textes du corpus. Prendre la main décoche « Tout » : la case suit ce qui est réellement affiché |

L'explorateur s'ouvre dans la **charte claire** — celle des documents Word remis à l'institution —, typographie Inter auto-hébergée. Le thème est posé avant le premier rendu : la page ne clignote pas au rafraîchissement. Les **huit teintes métier des nœuds restent celles des documents Word** — gris cœur de mission, vert habilitante, rouge gouvernance, ocre apprentissage, orange service, bleu contrôle humain : un lecteur qui passe du document à l'écran retrouve la même sémantique. Seul l'habillage — surfaces, profondeur, verre, lueurs, mouvement — a été modernisé. La transposition sombre reste à un clic, et `prefers-reduced-motion` est respecté.

Rien n'est stocké côté application : toute donnée affichée vient de `corpus/graph/graph.json` (1 262 nœuds, 4 330 liens au 10 octobre 2026).

## Une adresse par vue

Chaque vue, et chaque objet désigné dans une vue, a une adresse : elle s'écrit dans la barre du
navigateur, se colle dans un document du dossier, et rouvre exactement ce qu'on regardait.

| Vue | Adresse |
|---|---|
| Accueil | `#/` |
| Carte des capacités | `#/carte` |
| Garanties transverses | `#/garanties` |
| Registre des points d'architecture | `#/registre` |
| Comparaison de deux capacités (imprimable en PDF) | `#/comparer/CS01/CS02` |
| Phase 0 | `#/phase0` |
| Focus d'une capacité | `#/capacite/CS01` |
| Focus, sous-capacité dépliée | `#/capacite/CS01/CS01.3` |
| Parcours d'une capacité | `#/parcours/CS01` |
| Flux d'un workflow | `#/flux/orientation` |
| Objet désigné dans la vue | suffixe `?n=` — `#/flux/structuration?n=step:structuration:11A` |

Les identifiants du corpus s'écrivent tels quels, sans encodage : une adresse reste lisible dans un
document. Trois conséquences à l'usage :

- **Précédent et Suivant** du navigateur rejouent le parcours de lecture — y compris en plein écran,
  où `Alt+←` revient à la vue précédente sans sortir de la présentation. Un clic sur le fond de la
  scène, qui ne fait que désigner « rien », n'empile pas d'entrée : l'historique reste celui du
  raisonnement, pas celui des clics.
- **Tout ce qui navigue est un vrai lien** : cartes de l'accueil, barre de commandes, résultats de
  recherche, liens typés de l'inspecteur. Donc Ctrl+clic (⌘+clic) ouvre un onglet, le clic du milieu
  aussi, le menu contextuel propose « copier l'adresse du lien », et la touche Tab les atteint tous —
  la liste des relations, principal moyen de parcourir le corpus, est parcourable au clavier seul. Le
  bouton **« Copier le lien »** de l'inspecteur reprend l'adresse courante en un geste.
- **Une adresse qui ne désigne rien retombe sur l'accueil**, jamais sur un écran blanc : capacité
  inconnue, workflow absent du corpus, sous-capacité rattachée ailleurs. L'adresse est normalisée à
  l'ouverture, sans empiler d'entrée.

Deux filets tendus sous l'ensemble :

- **une exception de rendu n'efface plus l'écran.** Elle est cantonnée à la zone qui l'a levée : la
  barre de commandes et l'en-tête survivent, donc on change de vue et on reprend — et changer de vue
  efface l'erreur de lui-même. Un message sobre, le détail technique replié pour un signalement, et
  deux issues : revenir à l'accueil, ou recharger. En séance, c'est la différence entre une reprise
  en deux secondes et une page vide ;
- **un lien d'évitement** en tête de page, premier arrêt de la touche Tab : il porte le focus
  directement sur le panneau de détail. React Flow rend chaque nœud focalisable, de sorte que
  cinquante-trois arrêts séparaient la barre de l'inspecteur — 77 tabulations mesurées, ramenées à 2.

Le fragment (`#/…`) plutôt que des chemins réels est un choix de déploiement : le serveur ne voit
jamais le fragment, donc `app/dist` reste servable **par n'importe quel serveur statique**, sans règle
de réécriture à demander à l'hébergeur. L'adresse porte *ce que l'on regarde* ; les préférences
d'affichage — thème, disposition, sens de lecture — restent dans le navigateur et ne voyagent pas dans
le lien, pour qu'un lien collé s'ouvre de la même façon chez son destinataire.

## Présenter avec l'explorateur

Le jour de la soutenance, servir le dossier **construit** plutôt que le serveur de développement : il
démarre immédiatement, ne recompile rien pendant la séance, et ne met en jeu aucun outil de
développement.

```bash
npm run presentation      # depuis la racine : construit, puis sert http://127.0.0.1:4173
```

Le `package.json` de la racine ne porte aucune dépendance : il relaie les commandes vers `app/` et
`corpus/`, pour qu'elles fonctionnent d'où que l'on soit dans le dépôt. `npm run dev`, `npm test`,
`npm run build` et `npm run corpus` s'y appellent de la même façon.

Le port est fixe et strict : si la commande répond **« Port 4173 is already in use »**, c'est qu'un
serveur d'une session précédente tourne encore. Sous Windows :

```powershell
Get-NetTCPConnection -LocalPort 4173 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

`app/dist` fait environ 2 Mo — trois fichiers et les deux polices. Il **ne fait aucune requête vers
l'extérieur** : ni police, ni bibliothèque, ni télémétrie. C'est vérifié en recette, et c'est la raison
pour laquelle Inter est déposée dans le dépôt. L'écoute est limitée à la boucle locale (`127.0.0.1`) :
rien n'est exposé sur le réseau de la salle.

Le pilotage au clavier, une fois en plein écran :

| Touche | Effet |
|---|---|
| `⛶ Présentation`, puis `Échap` | entrer, puis sortir du plein écran |
| `←` `→` (ou Page précédente / suivante) | reculer, avancer d'une étape ; dans un flux, la vue suit le chapitre |
| `Espace` | lancer ou arrêter le déroulé automatique |
| `C` `G` `R` `P` | carte · garanties · registre · Phase 0, sans quitter le plein écran |
| `1` … `9` `0` | capacité CS01 à CS10 |
| `Alt+←` `Alt+→` | vue précédente, vue suivante — l'historique du navigateur, sans sortir du plein écran |

Une télécommande de présentation émet Page précédente / Page suivante : elle pilote donc le déroulé
sans aucune configuration.

Deux points à régler avant d'entrer en salle :

- **le thème** — la charte claire est le défaut, c'est celle des documents Word ; sur un projecteur peu
  lumineux, la transposition sombre passe parfois mieux. Le choix est conservé dans le navigateur, donc
  à refaire si vous présentez depuis une autre machine ou un autre profil ;
- **la définition** — les mesures de lisibilité ont été faites en 1920 × 1080. Plus bas, vérifier un
  flux long (`orientation`, 22 étapes) : c'est le cas le plus exigeant.

## Régénérer les documents Word

```bash
cd corpus
bash build.sh dumps      # 25 workflows Word dans corpus/docx/out/ + dumps
bash build.sh docs       # les 16 documents d'architecture : note d'accompagnement, Étape 1, fiches (Étape 2), 10 flux par capacité, fiches de décision, agentique, analytique
bash build.sh images     # seulement les schémas (SVG + PNG) et les trois documents qui les embarquent
bash build.sh check      # compare les workflows régénérés aux références de corpus/docx/ref/ (un document sans référence est signalé, pas en échec)
```

`bash build.sh docs` produit **l'intégralité du dossier** : 25 workflows + 16 documents d'architecture, soit 41 documents Word. Les trois documents à schéma (Étape 1, modèle agentique, architecture analytique) demandent `python3` et, une seule fois, `npx playwright install chromium` — les schémas sont produits en SVG à positions calculées (`corpus/archi/build_map_svg.py`, `build_deps_svg.py`, `agentique/build_agentique_svg.py`, `analytique/build_analytique_svg.py`) puis rasterisés. Aucun visuel n'est un fichier déposé à la main : tout se régénère.

## Périmètre et réserves

Le dépôt est générique et non classifié. Les couches réelles — organisation, patrimoine de données, architecture logique et technique, trajectoire — sont prévues dans le schéma du graphe (types vides) et se construisent au ministère, dans un environnement qu'il contrôle, à partir des textes officiels publiés. Aucune donnée réelle, aucun organigramme, aucun nom ne doit entrer dans ce dépôt.

## Journal

Les décisions et révisions du corpus sont consignées dans `corpus/archi/sentinel-capability-revisions.md`.
