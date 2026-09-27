# AGENTS.md — SENTINEL DEFENSE Blueprint

Consignes pour tout assistant de codage (Codex, Copilot, Claude Code ou autre). Le fichier de référence complet est `CLAUDE.md` : lis-le en entier avant d'agir. Ce fichier en reprend l'essentiel.

## Principe

Une seule source (`corpus/`), tout le reste est dérivé : `corpus/dump/*.json`, `corpus/graph/graph.json` et `corpus/archi/analytique/analytique_data.json` sont des exports **à ne jamais éditer à la main**. L'application (`app/`) lit `graph.json` et n'y ajoute rien. Pour changer ce qui s'affiche, on change la source puis on relance `bash corpus/build.sh`.

## Invariants

- Capacités **CS01–CS10**, sous-capacités **CSxx.n**, **25 workflows** (clés : orientation, collecte, qualification, offline, structuration, validation, memoire, recherche, geospatial, detection, alertes, production, brq, decision, execution, logistique, diffusion, acces, audit, incident, ia, continuite, retex), services **Cnn** par workflow. Jamais C01–C10 pour les capacités, jamais W01–W17.
- Toute référence `<workflow> Cnn` doit exister dans `corpus/dump/<workflow>.json` — `build_graph.js` échoue sinon ; ne contourne pas la vérification.
- Aucun chiffre inventé, aucun score, aucune unité réelle, aucun nom, aucun système en service. Vide = « non renseigné dans le corpus ».
- Dans tout texte lu par le destinataire, « logigramme » et non « workflow » ; `workflow` reste l'identifiant technique (type, clés, `wf:`).
- Français institutionnel ; « aide à la décision », « suivi d'exécution », « services habilitants ». Libellés du corpus sans reformulation.
- Le modèle agentique est une option de réalisation ; la carte des capacités est invariante.
- La Phase 0 (`corpus/archi/projet_content.js`) est une proposition rattachée au cadre, pas la trajectoire : `RoadmapItem` reste vide, aucun montant n'entre dans le graphe, aucun pays ni lieu n'est nommé.
- Les types `OrganizationUnit`, `DataAsset`, `LogicalService`, `Technology`, `RoadmapItem` restent vides dans ce dépôt (couches construites au ministère).

## Commandes

```bash
cd corpus && npm install && bash build.sh        # dumps + analytique_data.json + graph.json
node corpus/graph/build_graph.js --check         # vérification seule
cd app && npm install && npm test                # tests de la couche de données (tsx, sans navigateur)
npm run typecheck && npm run dev                 # tsc strict puis Vite sur http://localhost:5173
```

## Où écrire quoi

| Besoin | Fichier |
|---|---|
| Nouvelle capacité / sous-capacité / dépendance / point d'architecture | `corpus/archi/content.js` |
| Nouveau workflow ou étape | `corpus/docx/<clé>.mmd` + `<clé>.config.json`, puis `build.sh dumps` |
| Fiche (énoncé, apports, garanties, maturité) | `corpus/archi/fiches_content.js` |
| Ordre de lecture et phases d'une capacité | `corpus/archi/flows/flows_design.js` |
| Chaîne analytique, tableaux de bord | `corpus/archi/analytique/analytique_content.js` |
| Équipes d'agents, couches de plateforme | `corpus/archi/agentique/agentique_content.js` |
| Nouveau type de nœud ou d'arête | `corpus/graph/schema.md` d'abord, puis `build_graph.js`, puis `app/src/graph/types.ts` |
| Point du registre relevant de la doctrine | `corpus/archi/decisions_content.js` (fiche de décision) — on instruit, on ne tranche pas à la place de l'autorité |
| Nouvelle vue | `app/src/graph/layout.ts` (fonction pure) + `app/test/graph.test.ts` + `App.tsx` |
| Option d'affichage (sens, tracé, thème) | `app/src/graph/viewOptions.ts` + `app/test/graph.test.ts` + `app/src/components/DiagramToolbar.tsx` |
| Ordre de révélation progressive | `app/src/graph/reveal.ts` + `app/test/ui.test.ts` (l'ordre suit les rangs du layout, pas l'interface) |
| Disposition, préférence conservée | `app/src/split.ts` ou `app/src/prefs.ts` + `app/test/ui.test.ts` + le composant concerné |
| Nouveau contrôle d'interface | une des trois familles de `app/src/components/CommandRail.tsx` — jamais une quatrième barre |

## Définition de « terminé »

`node corpus/graph/build_graph.js --check` passe ; `npm test` et `npm run typecheck` passent dans `app/` ; si `mermaid2docx.js` a changé, `bash corpus/build.sh check` confirme les documents Word de référence inchangés (écarts : 0) ; le journal `corpus/archi/sentinel-capability-revisions.md` a une entrée si le corpus a changé.
