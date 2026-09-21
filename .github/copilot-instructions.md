# Instructions Copilot — SENTINEL DEFENSE Blueprint

Lis `CLAUDE.md` (référence complète) et `AGENTS.md` (résumé). Points non négociables :

- `corpus/` est la seule source. `corpus/dump/*.json`, `corpus/graph/graph.json`, `corpus/archi/analytique/analytique_data.json` sont des exports : ne les modifie jamais à la main, relance `bash corpus/build.sh`.
- L'application `app/` lit `graph.json` et n'y ajoute aucune donnée métier. Pas de constantes métier dans les composants.
- Numérotation : capacités CS01–CS10, sous-capacités CSxx.n, 25 workflows par clé, services `<workflow> Cnn` qui doivent exister dans le dump correspondant.
- Aucun chiffre, score, unité réelle, nom ou système inventé. Vide = « non renseigné dans le corpus ».
- Français institutionnel, libellés du corpus sans reformulation ; « aide à la décision », « suivi d'exécution », « services habilitants ».
- TypeScript strict, pas de `any`, composants fonctionnels ; toute logique de placement dans `app/src/graph/layout.ts` (pure, testée dans `app/test/graph.test.ts`), le rendu dans `app/src/components/`.
- Avant de proposer une dépendance, vérifie qu'elle est nécessaire ; aucune bibliothèque de layout n'est utilisée (positions calculées).
- Terminé = `node corpus/graph/build_graph.js --check`, `npm test` et `npm run typecheck` (dans `app/`) passent.
