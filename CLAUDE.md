# SENTINEL DEFENSE — Blueprint : consignes pour l'assistant

Ce dépôt contient le **corpus d'architecture** d'une plateforme d'intelligence de défense (fiction institutionnelle, français) et l'**application** qui l'explore. Le corpus est la substance ; l'application n'est qu'un véhicule. Tout ce qui est affiché vient de `corpus/graph/graph.json`, lui-même dérivé mécaniquement des sources. Lis `corpus/graph/schema.md` avant de toucher au graphe ou à l'application.

## Règle n° 1 — une seule source, tout le reste est dérivé

```
corpus/docx/*.mmd + *.config.json  ──mermaid2docx --dump──▶  corpus/dump/*.json ─┐
corpus/archi/*content*.js, flows_design.js, corpus/reserves.js                   ├─▶ build_graph.js ─▶ graph.json ─▶ app/
corpus/archi/analytique/analytique_data.json (compute_analytique.js)             ┘
```

- Ne modifie **jamais** `corpus/dump/*.json`, `corpus/graph/graph.json` ni `corpus/archi/analytique/analytique_data.json` à la main : ce sont des exports. Modifie la source, puis `bash corpus/build.sh` (dumps + analytique + graph).
- Ne saisis aucune donnée métier dans `app/` : l'application lit le graphe, elle ne le complète pas. Une information qui manque à l'écran manque dans le corpus — c'est là qu'elle s'ajoute.
- N'invente aucun chiffre, aucun pourcentage, aucun score de probabilité, aucune unité réelle, aucun nom de personne, aucun système en service. Une valeur non renseignée reste vide (« non renseigné dans le corpus »), jamais estimée.
- Une référence à un service s'écrit `<clé de workflow> Cnn` (ex. `orientation C05`) et doit exister dans `corpus/dump/<clé>.json` ; `build_graph.js` échoue sinon. Ne contourne pas cette vérification.

## Numérotation et vocabulaire (invariants)

- Dix capacités **CS01–CS10** ; sous-capacités **CSxx.n** ; **25 workflows** identifiés par leur clé (`orientation, collecte, qualification, offline, structuration, validation, memoire, recherche, geospatial, detection, alertes, production, brq, decision, execution, logistique, diffusion, acces, audit, incident, ia, continuite, retex`) ; services **Cnn** propres à chaque workflow. Jamais `C01–C10` pour les capacités, jamais `W01–W17`.
- Français institutionnel, ton sobre. « aide à la décision », jamais « décision » seule pour CS07 ; « suivi d'exécution » ; « services habilitants » ; « points d'architecture ».
- Le modèle agentique (`AgentTeam`, `PlatformLayer`) est une **option de réalisation**, pas la carte des capacités. La carte est invariante.
- Les écarts connus restent visibles tels quels (ex. `point:11` transverse sans capacité) : on ne les « répare » pas en silence. Fermer un manque est possible — `CS09.6` l'a été par le workflow `continuite` — mais cela se fait explicitement : le point d'architecture passe de « Manque » à « Décision prise », les textes qui affirmaient le manque sont corrigés, et le journal reçoit une entrée.

## Ce que l'on peut faire ici, et ce qui reste au ministère

Ce dépôt est **générique et non classifié**. Les couches réelles — organisation (`OrganizationUnit`), patrimoine de données (`DataAsset`), architecture logique et technique (`LogicalService`, `Technology`), trajectoire (`RoadmapItem`) — sont déclarées vides dans le schéma et se construisent au ministère, dans un environnement qu'il contrôle, à partir des textes officiels publiés. Ne crée pas de fichier d'organigramme, ne charge pas de document transmis à titre privé, ne propose pas de « reconstituer » une organisation réelle.

## Commandes

```bash
cd corpus && npm install && bash build.sh          # dumps + analytique_data.json + graph.json
node corpus/graph/build_graph.js --check           # vérifie sans écrire
cd app && npm install && npm test && npm run dev   # tests de la couche de données, puis l'explorateur
npm run typecheck                                  # tsc strict (src + test + vite.config.ts)
npx tsx test/preview.ts                            # aperçus SVG des mises en page sans navigateur
```

`bash corpus/build.sh check` compare les documents Word régénérés aux références déposées dans `corpus/docx/ref/` (byte-identiques hors métadonnées) : toute modification de `mermaid2docx.js` doit passer ce contrôle. Un **écart** sur un document ayant une référence fait échouer le contrôle ; un document **sans référence** (nouveau, pas encore validé par l'institution — aujourd'hui `continuite`) est signalé sans faire échouer.

## Organisation du code de l'application

- `app/src/graph/` — couche de données **pure** (aucun React) : `types.ts` (types du schéma), `index.ts` (index), `queries.ts` (requêtes qui suivent les arêtes), `layout.ts` (positions déterministes), `viewOptions.ts` (sens de lecture, tracé, thème ; `ranksOf()` lit les rangs d'une mise en page, `orient()` la réoriente), `svg.ts` (rendu SVG, partagé par l'export et les aperçus), `reveal.ts` (découpe d'un schéma en étapes de révélation). Toute nouvelle vue commence par une fonction de layout ici, testée dans `app/test/graph.test.ts`.
- `app/src/split.ts`, `app/src/prefs.ts` — **purs** également (partage de l'espace, préférences d'affichage et leur validation) ; testés dans `app/test/ui.test.ts`. `app/src/usePlayback.ts` est la seule pièce qui lit une horloge : elle porte la révélation progressive **et** l'entrée en scène à l'ouverture d'une vue (passe rapide, interrompue par toute commande, ignorée sous `prefers-reduced-motion` ou au-delà de 90 étapes).
- `app/src/graph/phases.ts`, `app/src/graph/paths.ts` — **purs** : les phases lues comme des chapitres (rail narratif, et `chapterBounds` qui donne l'emprise d'un chapitre — c'est elle qui rend un flux lisible en salle, cadré chapitre par chapitre plutôt qu'ajusté d'un bloc) ; l'amont et l'aval d'une étape (`isolatePath`, « isoler le chemin » au clic, parcours des arêtes `FLOWS_TO`, boucles reprises seulement si leurs deux extrémités sont dans le chemin) ; le voisinage à un pas (`stepNeighbourhood`, éclairage au survol). Les deux coexistent pour une raison mesurée : sur un flux linéaire, l'amont plus l'aval d'une étape est le flux entier, donc le chemin n'atténue rien — n'unifie pas les deux. Testés dans `app/test/ui.test.ts`.
- `capabilityCounts` / `workflowCounts` (queries.ts) — l'empreinte structurelle d'un objet, affichée sur la grille de l'accueil et dans les sélecteurs. **Des dénombrements d'arêtes, jamais des notes.** Ce qui les rend défendables, c'est qu'ils se recomposent : la somme des workflows propres des capacités fait les 25 du corpus, celle de leurs services les 388 — un test le vérifie. Un workflow appelé par une sous-capacité d'une autre capacité est compté **à part** (`external`), sinon il serait compté deux fois.
- **Réserves** : `corpus/reserves.js` est la source unique de ce que le corpus dit de lui-même — ce qu'il faut lire en même temps qu'une valeur pour ne pas la sur-interpréter. Les générateurs Word **et** `build_graph.js` la lisent ; le graphe la publie dans `meta.notes`, indexée par nom de propriété (`maturite`), par type de nœud (`Capability`, `Indicator`, `DecisionSheet`) ou par clé de `meta` (`emptyTypes`). Le panneau affiche la réserve d'une propriété sous sa valeur, et celle d'un type après les propriétés. Une réserve ne se rédige **jamais** dans l'application : si tu affiches une valeur qui en appelle une, mets-la d'abord dans `reserves.js` — et vérifie que le document Word reste identique (`bash build.sh check`, 0 écart attendu).
- `pointsConcerning` filtre le type d'origine, et ce n'est pas décoratif : `CONCERNS` part **aussi** des fiches de décision (52 arêtes sur 149). Sans le filtre, une fiche est rendue parmi les points d'architecture et comptée comme un point ouvert, puisqu'elle ne porte pas de nature. `sheetsConcerning` donne l'autre origine.
- **Fidélité aux documents.** L'écran n'invente pas de représentation : `focusLayout` reprend le schéma du document Word de capacité (`corpus/archi/flows/build_capa_flows.js`) — entrée, chaîne des sous-capacités dans l'ordre de lecture, effet souverain, segments de workflow énumérant les services —, et `workflowLayout` reprend celui des documents de workflow. Avant d'inventer une disposition, regarde ce que le document fait : c'est lui la référence, l'écran le sert. Les écarts assumés sont commentés à l'endroit du code qui les prend (ainsi les décisions de parcours d'une capacité, présentes dans `flows_design.js` mais absentes du graphe : on ne les dessine pas plutôt que de les réinventer).
- `registryLayout` (layout.ts) — le registre des points d'architecture, groupé par nature. Il affiche **l'étendue** d'un point (dénombrement de ses arêtes `CONCERNS`, via `concernCounts`), jamais sa gravité : le corpus ne porte ni criticité, ni score de confiance, ni indice d'impact, et l'écran n'en fabrique pas. `CONCERNS` a deux origines — les points et les fiches de décision — et le registre ne compte que celles du point, sinon un point instruit paraîtrait plus étendu du seul fait d'avoir une fiche.
- Un libellé calculé une seule fois sert à l'écran **et** à l'export SVG : `issuesLabel` (issues d'une décision) et `concernLabel` (étendue d'un point). Ne les duplique pas dans un composant. De même, une palette voyage dans la couche pure sous forme de **nom** (`data.palette`) et n'est résolue en couleur qu'au rendu, par `paletteByName` (theme.ts) — écran, mini-carte et export disent alors la même chose.
- Une décision affiche le glyphe **◆** et ses issues (« Oui → 11A · Non → 11B », au-delà de quatre sorties le nombre de parcours) : c'est ce que fait la cellule de décision des documents Word. Le libellé est calculé une seule fois (`issuesLabel` dans `layout.ts`) et sert à l'écran **et** à l'export SVG — ne le duplique pas.
- `app/src/components/` — cinq bandes : `AppHeader.tsx` (identité, volumétrie, recherche), `CommandRail.tsx` (**barre unique** en trois familles : Parcourir · Affichage · Lecture), `FlowCanvas.tsx` (la scène — rendu React Flow d'un layout, sans aucune commande), `PhaseRail.tsx` (chapitres), `DetailPanel.tsx` (propriétés + liens typés). Plus `nodes.tsx`, `SplitPane.tsx`, `PlaybackBar.tsx` (groupe Lecture, réutilisé en présentation), `ExportMenu.tsx`, `PresentationBar.tsx`.
- Le fournisseur `ReactFlowProvider` est posé par `App` : c'est ce qui permet à la barre de commandes d'agir sur le zoom du canevas. N'ajoute pas de seconde barre de commandes — tout contrôle nouveau rejoint une des trois familles.
- `app/src/App.tsx` — état de navigation (`home` / `map` / `registre` / `focus` / `workflow`), sélection, options d'affichage et préférences. L'application ouvre sur `home`.
- `app/src/components/HomeScreen.tsx` — l'accueil. **Aucun nombre n'y est écrit** : les quatre niveaux, la répartition des capacités par nature, le registre des points et la volumétrie sont comptés dans le graphe au rendu. Si tu y ajoutes un chiffre, compte-le ; ne le recopie pas.
- Les préférences (`prefs.ts`) ne portent **aucune donnée du corpus** : uniquement la façon de regarder. L'ordre de la révélation vient des rangs de la mise en page, donc du corpus — jamais d'un ordre écrit dans l'interface.
- `app/src/theme.ts` — `PALETTES.charte` identique à `corpus/archi/charte.js` (mêmes couleurs que les documents Word) ; `PALETTES.sombre` en est la transposition **à teinte constante**. Les composants lisent `C`, qui résout des variables CSS ; les rendus hors navigateur lisent `PALETTES[mode]`. **Ne modifie jamais les huit teintes métier** (`core`, `habil`, `gov`, `learn`, `sentinel`, `link`, `decision`, `human`) : elles sont la référence des documents. En revanche les jetons d'habillage — `raised`, `sunken`, `glass`, `hairline`, `glow`, `shadow1..3`, `ring` — sont propres à l'écran et peuvent évoluer. La **charte claire est le défaut** et c'est elle que porte `:root` ; `data-theme="sombre"` bascule sur la transposition sombre. Ce n'est pas un choix d'habillage : le premier rendu, avant toute lecture des préférences, prend ce que porte `:root` — l'y mettre supprime le clignotement au rafraîchissement, et un test le vérifie. `main.tsx` pose l'attribut **avant** le premier rendu, jamais dans un effet.
- Typographie : **Inter auto-hébergée** dans `app/public/fonts/` (SIL OFL, licence incluse) — aucune requête externe, compatible environnement contrôlé. L'export SVG et les documents Word restent en Calibri/Carlito : ne mélange pas les deux.

Conventions : TypeScript strict, pas de `any`, composants fonctionnels, aucun état global hors `App`, aucune dépendance ajoutée sans raison écrite dans la PR. Les libellés sont ceux du corpus, sans reformulation.

## Quand tu proposes une évolution

1. Dis d'abord si elle touche le **corpus** (source), le **graphe** (export) ou l'**application** (vue).
2. Pour le corpus : indique le fichier source et le document Word impacté ; le journal `corpus/archi/sentinel-capability-revisions.md` reçoit une entrée datée.
   Un point du registre qui relève de la **doctrine de l'institution** (mention « à instruire avec l'autorité de sécurité ») ne se ferme pas en écrivant un workflow à sa place : il s'instruit dans `corpus/archi/decisions_content.js` — question, ce que le corpus couvre, ce qu'il ne couvre pas, qui est compétent, options et conséquences. Une fiche n'instruit qu'un point **encore ouvert** ; `build_graph.js` le vérifie.
3. Pour le graphe : propose l'évolution de `schema.md` avant le code ; les types existants ne changent pas de sens, on ajoute.
4. Pour l'application : une vue = un layout pur + un test + un rendu. Pas de logique métier dans les composants.
