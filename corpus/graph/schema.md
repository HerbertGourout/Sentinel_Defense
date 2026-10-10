# SENTINEL DEFENSE — Blueprint Graph Model V1

Le graphe est l'objet unique que l'application explore. Il est **dérivé mécaniquement** du corpus par `build_graph.js` (aucune saisie manuelle dans `graph.json`) ; pour changer le graphe, on change la source, jamais l'export.

```
sources  →  mermaid2docx --dump  →  dump/*.json  ┐
content.js · fiches_content.js · flows_design.js │ →  build_graph.js  →  graph.json  →  app/
agentique_content.js · analytique_content.js     │
decisions_content.js · projet_content.js         │
passages_content.js                              ┘
```

`graph.json` = `{ meta, nodes[], edges[] }`. Chaque nœud a `id`, `type`, `label` et des propriétés propres à son type ; chaque arête a `type`, `from`, `to` et des propriétés optionnelles. Les identifiants sont stables, lisibles et reprennent la numérotation du corpus (CS01–CS10, 25 workflows, `Cnn` pour les services).

`meta.notes` porte les **réserves du corpus** — ce qu'il faut lire en même temps qu'une valeur pour ne pas la sur-interpréter. La source unique est `corpus/reserves.js` ; les générateurs Word et cet export la lisent, de sorte que le document et l'écran disent la même phrase. Une clé est un **nom de propriété**, un **type de nœud**, un **type d'arête** ou une **clé de `meta`** :

| Clé | Portée | Ce qu'elle dit |
|---|---|---|
| `maturite` | propriété `Capability.maturite` | l'échelle des six niveaux est une proposition ; **le niveau atteint par l'institution n'est pas établi** |
| `Capability` | type | clé de lecture des trois natures, et ce que le cadrage initial n'a pas retenu en niveau 1 |
| `Indicator` | type | le corpus donne un **sens** (à réduire, à augmenter), jamais une cible chiffrée : les cibles relèvent de la doctrine |
| `DecisionSheet` | type | pourquoi quatre manques sont **instruits et non écrits** à la place de l'autorité compétente |
| `dossier` | propriété `Workstream.dossier`, `Gate.dossier` | le détail du dossier de projet : seuils, volumes et ordres de grandeur **à vérifier**, pas des engagements ; composition des instances et titulaires laissés à l'institution |
| `Programme` · `Workstream` · `Gate` | type | la Phase 0 est une **proposition** à valider par l'institution ; calendrier indicatif ; ce n'est pas la trajectoire (`RoadmapItem`) |
| `PASSES_TO` | type d'arête | un passage n'est retenu que si le texte d'une étape le nomme : l'absence de passage dit seulement que le texte ne nomme pas l'échange |
| `emptyTypes` | clé de `meta` | d'où se construisent les couches vides : textes officiels publiés, pas documents transmis à titre privé |

`meta.emptyLayers` accompagne `emptyTypes` : les quatre couches que le ministère seul peut construire (section 6 de la note d'accompagnement), chacune avec les types du graphe qu'elle remplira.

Une réserve s'ajoute dans `reserves.js` lorsqu'elle existe déjà dans le corpus, **jamais rédigée dans l'application** : l'écran ne peut pas nuancer ce que la source n'a pas nuancé.

## Nœuds

| Type | Identifiant | Source | Propriétés principales | Nombre |
|---|---|---|---|---|
| `Capability` | `CS01` … `CS10` | content.js `L1`, fiches_content.js, flows_design.js | `label`, `kind` (Cœur de mission / Habilitante / Transverse), `objectif`, `beneficiaires`, `effets[]`, `enonce`, `apport[]`, `conditions[]`, `hypothese`, `maturite[6]`, `ordreLecture[]`, `phases[]`, `entree`, `effet` | 10 |
| `SubCapability` | `CS01.1` … | content.js `L2` | `label`, `desc`, `wf` (plage d'étapes lisible), `capability` | 61 |
| `Workflow` | `wf:<clé>` | dump + content.js `MATRIX` | `key`, `label`, `title`, `subtitle`, `capability`, `acteurs`, `produits`, `donnees`, `controles`, `nSteps`, `nServices`, `nDecisions`, `maillon`, `famille` | 23 |
| `Phase` | `zone:<clé>:<n>` | dump `zonesAt` | `label`, `at` (étape d'ancrage), `palette`, `order` | 98 |
| `Step` | `step:<clé>:<num>` | dump `steps` + content.js `L2`, `MATRIX` | `num`, `label`, `desc`, `nature`, `order`, `zone`, `decision`, `governance`, `human`, `capability` (**calculée** : capacité de la sous-capacité dont la plage comprend l'étape si elle est unique, sinon capacité principale du logigramme) | 367 |
| `Service` | `svc:<clé>:Cnn` | dump `services` | `ref`, `label`, `bullets[]`, `valeur`, `steps[]` | 343 |
| `Indicator` | `ind:<clé>:<n>` | dump `indicators` + analytique_data.json | `label`, `at`, `famille` (nature), `sens`, `familleTB`, `maillon` | 117 |
| `Guarantee` | `gar:<clé>` | fiches_content.js `GARANTIES` | `label` | 7 |
| `Maillon` | `maillon:M1` … `maillon:MT` | analytique_content.js | `label`, `question`, `cs`, `order`, `indicateurs` | 10 |
| `DashboardFamily` | `fam:F1` … `fam:F7` | analytique_content.js | `label`, `roles`, `produits`, `manques`, `indicateurs`, `parNature` | 7 |
| `Dashboard` | `dash:1` … `dash:23` | analytique_content.js | `label`, `famille`, `maillon`, `corpus`, `statut` (produit / indicateurs / partiel / à créer / plateforme), `note` | 23 |
| `E2EIndicator` | `e2e:1` … `e2e:6` | analytique_content.js | `label`, `def`, `de`, `a`, `donnees`, `famille`, `sens`, `pourquoi` | 6 |
| `AgentTeam` | `team:MC`, `team:T1` … `team:T10` | agentique_content.js | `label`, `orig`, `cs`, `perimetre`, `agents`, `ecart` | 11 |
| `PlatformLayer` | `layer:1` … `layer:11` | agentique_content.js | `label`, `contenu`, `corpus`, `manque`, `niveau` | 11 |
| `ArchitecturePoint` | `point:1` … `point:22` | content.js `POINTS` | `label`, `kind`, `detail`, `origine` (capacites / agentique / analytique) | 22 |
| `DecisionSheet` | `fd:1` … | decisions_content.js | `label`, `question`, `couvert`, `nonCouvert`, `competent`, `options[]` (`titre`, `consequences`), `eclairage`, `effets`, `point`, `order` | 4 |
| `Programme` | `ph0:programme` | projet_content.js `PROGRAMME` | `label`, `sousTitre`, `duree` (mois), `raison`, `raisons[]` (`titre`, `texte`), `resultats[]` (`titre`, `couvre`, `livrables[]` : identifiants de livrables), `sortie` | 1 |
| `Workstream` | `ph0:c1` … `ph0:c9` | projet_content.js `COMPOSANTES` | `label`, `objectif`, `activites`, `livrables` (texte du dossier), `debut`, `fin` (mois 1–12), `order`, `dossier[]` (`titre`, `intro`, `items[]` : `titre`, `texte`, `liste[]`) | 9 |
| `Deliverable` | `ph0:d1` … `ph0:d14` | projet_content.js `LIVRABLES` | `label`, `contenu`, `order` | 14 |
| `Gate` | `ph0:g0` … `ph0:g4` | projet_content.js `JALONS` | `label`, `condition`, `mois` (**calculé** : fin de la dernière composante qui produit ce que le jalon exige), `order`, `dossier[]` (jalon final : conditions Go / No-Go) | 5 |

`meta.constat` porte le **constat** du dossier de projet (`projet_content.js` `CONSTAT`) : un titre, une introduction, six difficultés (`titre`, `texte`) et une conclusion. Il n'a pas de nœud : il ne se rattache à rien, il ouvre le propos.

**La Phase 0 n'est pas la trajectoire.** `RoadmapItem` reste vide : la trajectoire (quelles sous-capacités sont livrées, dans quel ordre, à quelle échéance) se construit au ministère. La Phase 0 est une proposition de préfiguration et d'expérimentation : ses composantes disent **quels points d'architecture elles instruisent** et **quels workflows elles éprouvent**, pas quelles capacités elles livrent. Le budget et les prix du dossier de projet **ne sont pas dans le graphe** : ils relèvent de la proposition commerciale, non de l'architecture.

Types **déclarés mais vides** dans ce dépôt (`meta.emptyTypes`) : `OrganizationUnit`, `DataAsset`, `LogicalService`, `Technology`, `RoadmapItem`. Ils sont réservés aux couches qui seront construites et conservées au ministère (organisation réelle, patrimoine de données, architecture logique et technique, trajectoire). La règle : **aucune unité réelle, aucun nom de personne, aucun système en service n'est renseigné dans ce dépôt**.

## Arêtes

| Type | De → vers | Sens | Propriétés |
|---|---|---|---|
| `HAS_SUBCAPABILITY` | Capability → SubCapability | décomposition niveau 1 → 2 | `order` |
| `DEPENDS_ON` | Capability → Capability | flux entre capacités (`DEPS`) | `quoi`, `nature` (produit / socle / retour / orientation / transverse), `all`, `passages` (**calculé** : nombre d'arêtes `PASSES_TO` qui vont de l'une à l'autre ; 0 = aucun passage établi dans le texte des logigrammes) |
| `GUARANTEES` | Capability → Guarantee | garantie transverse assurée | `text` |
| `REALIZED_BY` | Capability → Workflow | rattachement principal (`MATRIX.cs`) | `primary` |
| `REALIZED_BY` | SubCapability → Workflow | plage d'étapes qui réalise la sous-capacité | `spec`, `steps[]` |
| `CONTRIBUTES_TO` | Workflow → Capability | contributions secondaires (`MATRIX.contrib`) | |
| `HAS_PHASE` | Workflow → Phase | zones de lecture | `order` |
| `HAS_STEP` | Workflow → Step | étapes dans l'ordre du source | `order` |
| `FLOWS_TO` | Step → Step | flux principal ; `decision: true` pour une branche de décision | `label`, `decision` |
| `LOOPS_TO` | Step → Step | boucle de retour (raccord pointillé) | `label` |
| `PASSES_TO` | Step → Step | passage d'un logigramme à un autre (`passages_content.js`) : `suite` (la sortie devient l'entrée) ou `appui` (l'étape d'arrivée puise dans ce que l'étape de départ met à disposition) | `nature`, `cite` (citation du texte qui le justifie), `cote` (`de` / `vers` : étape qui porte la citation), `de`, `vers` (capacités des deux étapes), `hors` (vrai : passage entre deux capacités qu'aucun flux déclaré ne relie dans ce sens, hors gouvernance transverse), `order` |
| `HAS_SERVICE` | Workflow → Service | services habilitants du workflow | |
| `SUPPORTS` | Service → Step | étape(s) enrichie(s) par le service | |
| `REALIZES` | Step → SubCapability | étape comprise dans la plage d'une sous-capacité | |
| `ENABLES` | Service → SubCapability | service rattaché à la sous-capacité par ses étapes (`map_services.build`) | |
| `MEASURES` | Indicator → Workflow | indicateur mesuré sur le workflow | `at` |
| `IN_FAMILY` | Workflow / Indicator / Dashboard → DashboardFamily | famille de tableaux de bord | |
| `ON_MAILLON` | Workflow / Indicator / Dashboard → Maillon | position sur la chaîne analytique | |
| `MAILLON_OF` | Maillon → Capability / SubCapability | capacité couverte par le maillon | `detail` |
| `BUILT_ON` | DashboardFamily → Maillon | maillons dont la famille se nourrit | |
| `SPANS` | E2EIndicator → Maillon | maillon de départ (`role: de`) et d'arrivée (`role: à`) | `role` |
| `GROUNDED_ON` | DashboardFamily / Dashboard / E2EIndicator / AgentTeam / PlatformLayer → Service | référence `<workflow> Cnn` citée dans le texte, résolue contre les dumps | |
| `RESPONSIBLE_FOR` | AgentTeam → Capability | équipe responsable de la capacité | |
| `CONCERNS` | ArchitecturePoint / DecisionSheet → Capability / Workflow / Service | rattachement d'un point ou d'une fiche (même règle que les fiches de capacité) | |
| `INSTRUCTS` | DecisionSheet → ArchitecturePoint | fiche qui instruit un point resté ouvert, sans le trancher | |
| `HAS_WORKSTREAM` | Programme → Workstream | composantes de la Phase 0 | `order` |
| `HAS_GATE` | Programme → Gate | jalons de libération | `order` |
| `PRODUCES` | Workstream → Deliverable | composante qui produit (ou contribue à) une famille de livrables | |
| `REQUIRES` | Gate → Deliverable / Workstream | ce que le jalon exige pour être franchi (`g0` : la composante de lancement) | |
| `ADDRESSES` | Workstream → ArchitecturePoint | point d'architecture que la composante instruit ou met à l'épreuve | |
| `EXERCISES` | Workstream → Workflow / SubCapability | workflow ou sous-capacité éprouvé sur données et contraintes réelles | |
| `BASELINES` | Workstream → E2EIndicator | indicateur de bout en bout dont la composante établit la ligne de base (`point:22`) | |

## Invariants vérifiés par `build_graph.js`

- toute arête relie deux nœuds existants ;
- toute référence textuelle `<workflow> Cnn` (équipes, couches, familles, tableaux de bord, indicateurs de bout en bout, points) existe dans le dump correspondant — sinon l'export échoue ;
- chaque service est rattaché à au moins une étape et à au moins une sous-capacité ;
- chaque indicateur d'un dump est présent dans `analytique_data.json` — sinon l'export échoue plutôt que de produire un rattachement vide (`bash build.sh analytique` régénère cet export) ;
- toute fiche de décision instruit un point d'architecture qui existe et qui est **encore ouvert** (`kind` ≠ « Décision prise ») : une fiche qui instruirait un point tranché fait échouer l'export ;
- Phase 0 : toute référence d'une composante (point, workflow, sous-capacité, indicateur de bout en bout, livrable) existe ; les mois sont entiers, compris entre 1 et la durée, début ≤ fin ; chaque livrable est produit par au moins une composante et exigé par exactement un jalon ; le détail du dossier est bien formé et rattaché à une composante ou un jalon qui existe ; **aucun montant ni nom de lieu** n'apparaît dans les nœuds de la Phase 0 ni dans le constat ; **chaque point d'architecture encore ouvert est traité par au moins une composante** — un point ouvert que la Phase 0 laisserait de côté fait échouer l'export ;
- tout passage (`PASSES_TO`) relie deux étapes existantes de deux logigrammes différents, et sa citation figure mot pour mot dans le texte de l'une des deux — sinon l'export échoue. Un passage hors des flux déclarés n'est pas une erreur : il est publié avec `hors: true`, et le point d'architecture « Passages entre logigrammes » doit exister pour en rendre compte (l'export vérifie que ce qu'il affirme reste vrai : ces passages touchent tous CS03) ;
- les écarts connus du corpus restent visibles tels quels : `point:11` transverse sans capacité, les étapes d'entrée `collecte 1` et `structuration 1` hors plage de sous-capacité. `CS09.6`, longtemps seule sous-capacité sans workflow, est désormais réalisée par `continuite` : **aucune sous-capacité n'est plus sans workflow**.

## Conventions

- Numérotation : `CS01`–`CS10`, sous-capacités `CSxx.n`, 25 workflows identifiés par leur clé (`orientation`, `collecte`, …, `continuite`), services `Cnn` propres à chaque workflow (`svc:orientation:C01` ≠ `svc:collecte:C01`).
- Vocabulaire : français institutionnel ; « aide à la décision », jamais « décision » ; « suivi d'exécution ».
- Les textes des nœuds sont ceux du corpus, sans reformulation ; les propriétés vides (`''`, `[]`) signifient « non renseigné dans le corpus », jamais « sans objet ».
- Le fichier est regénéré par `bash corpus/build.sh graph` ; `node build_graph.js --check` vérifie sans écrire. `bash corpus/build.sh` enchaîne dumps → analytique → graph, dans cet ordre.

## Évolutions prévues (V2, hors dépôt public)

`OrganizationUnit -[RESPONSIBLE_FOR|CONTRIBUTES_TO]-> SubCapability / Workflow`, `DataAsset -[PRODUCED_BY|CONSUMED_BY]-> Step`, `LogicalService -[IMPLEMENTS]-> Service`, `Technology -[HOSTS]-> LogicalService`, `RoadmapItem -[DELIVERS]-> SubCapability`. Ces couches se construisent au ministère, sur le gabarit du graphe, à partir des textes officiels publiés — jamais à partir de documents transmis à titre privé.
