# SENTINEL DEFENSE — Flux de capacité (un document par capacité souveraine)

Troisième livrable de la Capability Architecture, après la carte (Étape 1, v1.1) et les dix fiches
(Étape 2). Il répond à une demande précise : dans l'administration, les responsables comprennent
d'abord par le schéma. Chaque capacité CS01 à CS10 dispose donc d'un document A3 portrait, deux
colonnes, lu de haut en bas, **dans la même grammaire visuelle que les 22 workflows** — produit par
le même générateur `mermaid2docx.js`.

## Les dix documents (`archi/flows/`)

| Capacité | Fichier | Pages | Décisions de parcours |
|---|---|---|---|
| CS01 | `SENTINEL_DEFENSE_Capacite_CS01_Orienter_Acquerir_Proteger.docx` | 3 | 1 — information recevable à l'entrée ? |
| CS02 | `SENTINEL_DEFENSE_Capacite_CS02_Transformer_Connaissance_Officielle.docx` | 3 | 2 — confiance suffisante ? décision de l'autorité ? |
| CS03 | `SENTINEL_DEFENSE_Capacite_CS03_Memoire_Nationale_Defense.docx` | 2 | — |
| CS04 | `SENTINEL_DEFENSE_Capacite_CS04_Comprendre_Situation_Operationnelle.docx` | 2 | — |
| CS05 | `SENTINEL_DEFENSE_Capacite_CS05_Detecter_Menaces_Risques.docx` | 2 | 1 — alerte à déclencher ? |
| CS06 | `SENTINEL_DEFENSE_Capacite_CS06_Produire_Renseignement.docx` | 2 | — |
| CS07 | `SENTINEL_DEFENSE_Capacite_CS07_Soutenir_Decision_Commandement.docx` | 2 | — |
| CS08 | `SENTINEL_DEFENSE_Capacite_CS08_Coordonner_Suivre_Execution.docx` | 2 | 1 — exécution conforme et dans les délais ? |
| CS09 | `SENTINEL_DEFENSE_Capacite_CS09_Gouverner_Securiser_Partager.docx` | 2 | — |
| CS10 | `SENTINEL_DEFENSE_Capacite_CS10_Apprendre_Ameliorer.docx` | 2 | 1 — évolution validée par l'institution ? |

Ensemble : 61 sous-capacités, 77 segments de workflow, 328 rattachements de services habilitants
(le même total que `map_services.js` — la couverture de niveau 4 est complète), 6 décisions de parcours.

## Ce que montre un document

- **Colonne de gauche — la chaîne de la capacité.** Un nœud d'entrée (bleu : ce qui déclenche la
  capacité et ce qu'elle reçoit des autres, d'après `DEPS`), les sous-capacités de niveau 2 dans un
  ordre de lecture opérationnel, groupées en trois phases, colorées selon leur nature (gris : étape ;
  vert : contrôle ou autorité humaine ; rouge : gouvernance ou sécurité), d'éventuelles décisions de
  parcours (losange jaune, branches D1a, D1b…, boucles de retour), et un nœud d'effet souverain
  (bleu : les effets de niveau 1 et ce que la capacité fournit aux autres).
- **Colonne de droite — la mise en œuvre SENTINEL DEFENSE.** En face de chaque sous-capacité, une
  carte par segment de workflow qui la réalise : nom du workflow et étapes couvertes, jusqu'à six
  services habilitants cités par leur **référence Cnn telle qu'imprimée dans le document de workflow**
  (au-delà : « + N autres services — voir le workflow »), et les contrôles de ces étapes (contrôle
  humain, gouvernance, décisions, boucles) lus dans les exports `--dump`.
- **Bande de fin** : le cadre transverse (CS09 gouverne chaque sous-capacité, CS10 apprend de ses
  indicateurs). **Bloc « Indicateurs de pilotage »** : quatre à six indicateurs structurants choisis
  parmi ceux des workflows réalisateurs, jamais inventés. **Légende.**

## Ce qui est dessiné à la main et ce qui est mécanique

`flows_design.js` est la seule part rédigée : ordre de lecture, phases, couleurs, décisions de parcours,
boucles, textes des nœuds d'entrée et d'effet, choix des indicateurs. Règles tenues : une décision est un
aiguillage de parcours — la décision humaine de fond (valider, arbitrer, décider) reste une
sous-capacité verte, jamais un losange ; au plus une boucle globale par capacité, sinon le point de
convergence des décisions devient ambigu.

`build_capa_flows.js` assemble tout le reste depuis `content.js` (niveaux 1 et 2), `map_services.js`
(niveau 2 → niveau 4) et les dumps des 22 workflows, écrit `CSxx.mmd` + `CSxx.config.json`, puis appelle
`mermaid2docx.js`. Toute divergence avec les documents de workflow est donc impossible par construction ;
un indicateur ou une sous-capacité inconnus font échouer la génération.

```bash
cd docx && for k in *.mmd; do node mermaid2docx.js $k /tmp/x.docx ${k%.mmd}.config.json --dump /tmp/dump/${k%.mmd}.json; done
cd ../archi/flows && node build_capa_flows.js            # les dix
node build_capa_flows.js CS05 CS08                        # une sélection
```

## Ce qui a changé dans le générateur (sans effet sur les 22 workflows)

Le vocabulaire imprimé est devenu configurable (`stepWord`, `cardLabel`, `cardRefPrefix`, `linkVerb`,
`linkLine`, `valueLabel`, `stepNumPattern`, `statsLine`, `guide`, `mergeBandText`, `endBandText`), une
classe `effect` (bleu) a été ajoutée, l'interligne du titre peut être fixé en mode `auto` (un titre
replié sur deux lignes se superposait dans LibreOffice), et `keepBands: true` rend solidaires bande et
ligne suivante, flèche et nœud, étape et cartes de continuation, dernière ligne et bande de fin,
indicateurs et légende. Toutes les valeurs par défaut sont celles d'avant : les 22 documents de
workflow régénérés sont **identiques octet pour octet** (vérification `word/*.xml` sur les 22).
Détail dans le README du générateur, section « Une autre famille de documents ».

## Points d'attention

- CS09.6 (disponibilité, sauvegarde, reprise, hébergement souverain) apparaît sans carte : aucun
  workflow ne la porte — le manque reste visible sur le schéma, comme dans la carte et la fiche.
- CS09.7 et CS10.5 sont réalisées par des étapes isolées de plusieurs workflows : plusieurs petites
  cartes, c'est leur nature transverse.
- Les identifiants D1, D1a… sont propres à chaque document (décisions de parcours) ; ils ne font pas
  partie de la Capability Architecture.
