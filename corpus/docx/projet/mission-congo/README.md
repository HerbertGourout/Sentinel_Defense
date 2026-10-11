# Dossier de mission — séjour de présentation de cinq jours

Documents du séjour de présentation de SENTINEL-DEFENSE au Ministère de la Défense nationale. Tous
dérivent du dossier de projet v3 (`../Plateforme d'intelligence de defense — v3 (27 sept. 2026).pptx`)
et de `corpus/archi/projet_content.js` : une correction s'y fait, puis on régénère.

| N° | Document | Pour qui | Quand |
|---|---|---|---|
| 00 | Programme du séjour | L'hôte (à envoyer avant le départ) | Avant |
| 01 | Note de synthèse (3 pages) | Cabinet du Ministre | J1 |
| 02 | Deck J1 — audience de cadrage (9 pages) | Cabinet | J1 |
| 03 | Deck J2 — présentation plénière (24 pages) | Ministère, état-major, directions | J2 |
| 04 | Deck J3 — atelier métier (27 pages) | Opérations, renseignement | J3 matin |
| 05 | Deck J3 — atelier technique (16 pages) | DSI, SIC, sécurité | J3 après-midi |
| 06 | Deck J4 — Phase 0 et budget (**restreint**) | Séance restreinte | J4 |
| 07 | Proposition financière (**restreint**) | Séance restreinte | J4 |
| 08 | Projet de lettre d'intention et TdR de la Phase 0 | Cabinet | J4–J5 |
| 09 | Informations demandées | Point focal | J5 |
| 10 | Deck J5 — restitution (6 pages) | Cabinet | J5 |
| 11 | Relevé de conclusions (modèle) | Cabinet, point focal | J5 |
| 12 | HIDIYA et CV | Tous | À la demande |
| 13 | Guide de mission (**usage interne**) | Soi-même | Tout le séjour |
| 14 | Écrans de démonstration (PDF de secours) | Soi-même | J2–J3 |

**Scénario d'incident (11 octobre 2026).** Les pages 67 et 68 du dossier v3 racontent une intrusion constatée sur le terrain, avant que le commandement soit informé, et montrent la voie réflexe du cadre d'architecture. Elles sont projetées au J2 (après la page 13) et au J3 matin (après la page 18). Le guide de mission et le PDF 14 reprennent la séquence « incident sur le terrain » de la démonstration (écrans A à E). Les pages sont produites par un script ponctuel sur le modèle de la page 8 : une correction se fait directement dans le dossier v3.

`pdf/` : les documents Word convertis, prêts à imprimer. Les valeurs entre crochets (`[date]`,
`[à préciser]`) sont à compléter : elles ne sont pas connues du dossier et ne sont pas inventées.

Règles : les montants ne figurent que dans 06, 07 et 10 ; « logigramme », jamais « workflow » ; le cadre
d'architecture est l'étape préalable, annoncée.

## Régénérer

```bash
node corpus/docx/projet/mission-congo/build_mission_docx.js            # 00, 01, 07–09, 11–13
python corpus/docx/projet/mission-congo/build_mission_decks.py         # 02–06, 10 (PowerPoint)
(cd app && npm run presentation)                                        # puis, dans un autre terminal :
node corpus/docx/projet/mission-congo/capture_demo.cjs "<corpus/node_modules/playwright>"
python corpus/docx/projet/mission-congo/build_mission_pdf.py           # 14 et pdf/ (Word)
```
