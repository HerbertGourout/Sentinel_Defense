# Dossier de mission — séjour de présentation de cinq jours

Documents du séjour de présentation de SENTINEL-DEFENSE au Ministère de la Défense nationale. Tous
dérivent du dossier de projet v3 (`../Plateforme d'intelligence de defense — v3 (27 sept. 2026).pptx`)
et de `corpus/archi/projet_content.js` : une correction s'y fait, puis on régénère.

**Le dossier se remet, les présentations se projettent.** Le dossier v3 (68 pages) est le document de projet,
remis en PDF. Les présentations 02 à 06 et 10 sont faites pour l'écran : une idée par diapositive, peu de
texte, en grand, sur fond sombre. Chaque diapositive renvoie à la page du dossier qui la détaille ; les
capacités, les chapitres du BRQ, les composantes, les livrables et les jalons sont lus dans le graphe du
corpus. Elles remplacent, depuis le 11 octobre 2026, les découpages du dossier.

| N° | Document | Pour qui | Quand |
|---|---|---|---|
| 00 | Programme du séjour | L'hôte (à envoyer avant le départ) | Avant |
| 01 | Note de synthèse (3 pages) | Cabinet du Ministre | J1 |
| 02 | Présentation J1 : audience de cadrage (13 diapositives) | Cabinet | J1 |
| 03 | Présentation J2 : plénière (27 diapositives) | Ministère, état-major, directions | J2 |
| 04 | Présentation J3 : atelier métier (19 diapositives) | Opérations, renseignement | J3 matin |
| 05 | Présentation J3 : atelier technique (15 diapositives) | DSI, SIC, sécurité | J3 après-midi |
| 06 | Présentation J4 : Phase 0 et budget (19 diapositives, **restreint**) | Séance restreinte | J4 |
| 07 | Proposition financière (**restreint**) | Séance restreinte | J4 |
| 08 | Projet de lettre d'intention et TdR de la Phase 0 | Cabinet | J4–J5 |
| 09 | Informations demandées | Point focal | J5 |
| 10 | Présentation J5 : restitution (7 diapositives) | Cabinet | J5 |
| 11 | Relevé de conclusions (modèle) | Cabinet, point focal | J5 |
| 12 | HIDIYA et CV | Tous | À la demande |
| 13 | Guide de mission (**usage interne**) | Soi-même | Tout le séjour |
| 14 | Écrans d'illustration du scénario d'incident (projetés ou imprimés) | Soi-même | J2–J3 |
| 15 | Atlas des capacités et de leurs logigrammes (26 diapositives) | Référence, à projeter ou remettre à la demande | J3 et après |
| 16 | Proposition financière du séjour (**restreint**) : séminaire et frais de mission ; étape préalable rappelée | Cabinet, point focal | Avant le départ |

**L'atlas (15)** présente les dix capacités l'une après l'autre : la carte, les flux entre capacités dans
les deux sens avec les étapes qui les portent (chaîne de production ; orientation et socle ; retours),
puis pour chaque capacité sa fiche (ce qui entre, ce qu'elle doit garantir, l'effet souverain, les
sous-capacités et leurs logigrammes) et son parcours complet (un couloir par logigramme, ses chapitres,
les passages internes, les entrées et les sorties). Tout est lu dans le graphe ; aucun montant.

**Scénario d'incident (11 octobre 2026).** Les pages 67 et 68 du dossier v3 racontent une intrusion constatée sur le terrain, avant que le commandement soit informé, et montrent la voie réflexe du cadre d'architecture. Les présentations du J2 et du J3 matin en reprennent le récit en trois diapositives (le cas, la chronologie, la voie réflexe). Le guide de mission et le PDF 14 reprennent la séquence « incident sur le terrain » en écrans projetés (A à E). Les pages sont produites par un script ponctuel sur le modèle de la page 8 : une correction se fait directement dans le dossier v3.

`pdf/` : les documents Word convertis, prêts à imprimer. Les valeurs entre crochets (`[date]`,
`[à préciser]`) sont à compléter : elles ne sont pas connues du dossier et ne sont pas inventées.

Règles : les montants ne figurent que dans 06, 07, 10 et 16 ; « logigramme », jamais « workflow » ; le cadre
d'architecture est l'étape préalable, annoncée.

`presentations/` : `charte.js` (charte écran et outils de dessin), `briques.js` (une fonction par diapositive),
`build_presentations.js` (la composition des six présentations ; `plans()` donne leur plan aux discours
01 et 02, qui ne le recopient pas). L'image de la voie réflexe vient de l'explorateur (`medias/`). Les
montants n'apparaissent que dans 06 et 10.

Le cadre d'architecture déjà construit est montré dans chaque présentation : diapositive « Déjà construit »
(02, 03 ; dénombrements comptés dans le graphe), phrase d'ouverture des ateliers (04, 05), et tableau des six
livrables de l'étape préalable en séance restreinte (06), tiré de `etape_prealable.js`, que la proposition
financière 07 lit aussi. Le parcours complet d'une capacité, de ce qui entre à ce qui sort, est montré en trois diapositives de construction : CS05 en plénière (03), CS01 en atelier métier (04). Elles portent aussi : les six indicateurs de bout en bout et la composante qui en établit la ligne de base (02, 03), ce que le ministère garde à chaque jalon (02, 06, 10), les compétences nationales (02, 03), les questions attendues et leurs réponses (03, 06), le chemin de la décision au lancement (06). La diapositive « Vos orientations » (02, 03) cite mot pour mot des textes publics de la République du Congo (PND 2022-2026, loi n° 30-2019), listés avec leur source dans `presentations/textes_nationaux.js` ; le même fichier porte les articles des lois n° 26-2020 et 29-2019 qui encadrent les systèmes de défense, repris dans les notes de l'atelier technique. Les notes de l'orateur renvoient à la page du dossier si la question vient (premier séjour sans démonstration logicielle, 22 octobre 2026) ;
03, 04 et 05 finissent par une diapositive de réserve « Pour aller plus loin ». Chaque adresse citée est
vérifiée contre le graphe à la génération.

## Régénérer

```bash
node corpus/docx/projet/mission-congo/build_mission_docx.js            # 00, 01, 07–09, 11–13
node corpus/docx/projet/mission-congo/presentations/build_presentations.js   # 02–06, 10 (pptxgenjs)
(cd app && npm run presentation)                                        # puis, dans un autre terminal :
node corpus/docx/projet/mission-congo/capture_demo.cjs "<corpus/node_modules/playwright>"
python corpus/docx/projet/mission-congo/build_mission_pdf.py           # 14 et pdf/ (Word)
python corpus/docx/projet/mission-congo/presentations/export_pdf.py   # pdf/ des présentations (PowerPoint)
```

**Proposition financière du séjour (16).** Générée par `../chiffrage/build_sejour_docx.js` (dossier interne) à partir des tarifs sourcés du chiffrage (`tarifs_p0.py`, colonne centrale) et des modules du séminaire (`../seminaire/seminaire_content.js`). La semaine de présentation n'est pas facturée ; la semaine de cadrage est comprise dans l'étape préalable ; les modules de présentation du projet ne sont pas facturés comme formation.
