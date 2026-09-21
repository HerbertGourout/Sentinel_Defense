#!/usr/bin/env python3
"""Reconstruit SENTINEL_DEFENSE_Synthese_Workflows.xlsx à partir du corpus.

Les compteurs proviennent de `mermaid2docx.js --dump` : c'est le parseur qui
produit les documents Word qui fournit aussi les chiffres, de sorte que la
synthèse ne peut pas diverger des documents. Aucun total n'est écrit en dur :
les lignes TOTAL sont des formules SUM.

    node mermaid2docx.js <clé>.mmd /tmp/out.docx <clé>.config.json --dump /tmp/dump/<clé>.json
    python3 build_synthese.py
"""
import json
import os
import re
import subprocess
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.properties import PageSetupProperties

HERE = Path(__file__).parent
DUMP = Path(os.environ.get("SENTINEL_DUMP", Path(__file__).resolve().parent.parent / "dump"))
RENDER = Path(os.environ.get("SENTINEL_RENDER", "/tmp/render"))
OUT = HERE / "SENTINEL_DEFENSE_Synthese_Workflows.xlsx"

INK, MUTED, ACCENT, HEAD_BG, BAND = "FF1F2937", "FF6B7280", "FFB45F06", "FF1F2937", "FFF5F7FA"
DEC = "FFA16207"

# clé, chaîne, document Word, objet du workflow
CORPUS = [
 ("orientation", "A · Cycle de vie de l’information", "Orientation_Plan_Recherche",
  "Ferme la phase d'orientation du cycle du renseignement, jusque-là absente du corpus. Un besoin exprimé par le commandement est enregistré, analysé, puis décomposé en questions de recherche élémentaires. L'étape 5 confronte ces questions au fonds existant pour isoler les lacunes réelles — on ne mobilise pas une unité pour collecter ce que la plateforme détient déjà. La décision 7 ouvre trois issues : plan de recherche, réponse immédiate depuis la mémoire nationale, ou demande non recevable avec reformulation possible (boucle vers l'étape 2). Suivent l'attribution aux capteurs, les ordres de recherche, le suivi de la collecte et la mesure de la couverture ; la décision 15 clôt ou relance. Ce workflow consomme les orientations produites par l'aide à la décision (étape 8) et par la détection précoce (étape 11), qui n'avaient jusqu'ici aucun consommateur, et alimente la collecte."),
 ("collecte", "A · Cycle de vie de l’information", "Collecte_Transmission",
  "De l'apparition d'une information sur le terrain à sa mise à disposition dans le circuit national. Le workflow couvre la production du compte rendu, le choix du canal de collecte, l'enregistrement et le contrôle local avant transmission. Le point de décision porte sur la connectivité : selon qu'elle est disponible ou non, l'information part immédiatement ou est conservée puis synchronisée. L'étape 5, contrôle local initial, est le seul verrou humain de la chaîne — c'est là que la qualité est vérifiée avant que l'information ne quitte l'unité productrice."),
 ("qualification", "A · Cycle de vie de l’information", "Qualification",
  "Vérifie qu'une information reçue est exploitable avant tout traitement. Contrôles amont d'abord (provenance, intégrité, type d'information), puis contrôles de qualification (complétude, doublons, urgence, classification initiale). La décision de l'étape 9 ouvre quatre circuits distincts — acceptation, correction demandée, mise en quarantaine, rejet motivé — ce qui en fait le workflow offrant le plus d'issues après une décision unique. En sortie, l'information qualifiée porte son statut, son motif et son circuit d'affectation, tous journalisés."),
 ("structuration", "A · Cycle de vie de l’information", "Structuration",
  "Transforme un contenu qualifié en objet métier exploitable : lecture ou transcription, extraction des faits, normalisation du vocabulaire défense et enrichissement géospatial. Deux décisions le structurent — la nature du contenu, qui ouvre six parcours (texte imprimé, manuscrit, audio, formulaire, photo, donnée déjà structurée), puis le niveau de confiance atteint. Avec huit parcours, c'est le workflow le plus ramifié du corpus. L'étape 11B, correction humaine assistée, absorbe les cas où la confiance est insuffisante."),
 ("validation", "A · Cycle de vie de l’information", "Validation",
  "Fait passer une information structurée au statut officiel. Trois décisions en cascade : expertise spécialisée requise, validation hiérarchique requise, puis statut final. Six étapes relèvent du contrôle, de l'expertise ou de la décision humaine — c'est le workflow où l'intervention humaine est la plus dense. Une boucle renvoie l'information à corriger (14B) vers la présentation au contrôleur (étape 2), sans perte de l'historique ni du motif."),
 ("memoire", "A · Cycle de vie de l’information", "Memoire_Nationale",
  "Fait entrer une information validée dans le patrimoine institutionnel : conservation de la source originale, modélisation métier, métadonnées, preuves, entités liées, mise en relation historique et versionnement. Flux entièrement linéaire, sans décision. Les étapes 9 et 10 — règles de conservation et habilitations — sont les deux verrous de gouvernance : elles conditionnent la durée de vie et l'accessibilité de tout ce qui est archivé."),
 ("recherche", "B · Exploitation et analyse", "Recherche_Situation",
  "Répond à un besoin opérationnel plutôt qu'à une requête par mots-clés : cadrage du besoin, périmètre autorisé, recherche fédérée, sélection des éléments pertinents, puis contextualisation historique et géographique, chronologie et mise en relation. Deux verrous de gouvernance encadrent la chaîne : l'étape 3 borne ce qui peut être consulté, l'étape 10 borne ce qui peut être affirmé en séparant faits confirmés, hypothèses et lacunes."),
 ("detection", "B · Exploitation et analyse", "Detection_Precoce",
  "Fait passer d'une posture réactive à une vigilance continue : périmètre de surveillance, situation de référence, collecte continue des signaux, analyses temporelle et géographique, détection d'anomalies, corrélation multi-source et construction d'hypothèses. Trois verrous de gouvernance jalonnent la chaîne : l'étape 4 filtre ce qui entre dans l'analyse, l'étape 10 fixe la criticité, l'étape 11 décide de la suite donnée. En sortie, une menace ou vulnérabilité qualifiée, documentée et réévaluable."),
 ("alertes", "B · Exploitation et analyse", "Gestion_Alertes",
  "Cycle de vie complet d'une alerte, du signal déclencheur à la clôture tracée. Le signal — seuil franchi, anomalie, récurrence ou signalement humain — est constitué en dossier, qualifié, puis évalué en gravité et en confiance avant confirmation humaine. La décision 7 ouvre trois issues : alerte confirmée, complément d'information requis qui reboucle sur la qualification (étape 3), ou clôture pour fausse alerte, enregistrée pour la mesure des faux positifs. L'étape 9 applique habilitation et besoin d'en connaître avant toute notification ; la décision 14 déclenche l'escalade hiérarchique en cas de dépassement de délai. Les étapes 6 et 16 sont humaines : aucune alerte n'est confirmée ni clôturée automatiquement."),
 ("geospatial", "B · Exploitation et analyse", "Analyse_Geospatiale",
  "Donne une lecture territoriale à un corpus d'informations localisées. Après cadrage géographique et temporel, les lieux sont normalisés — variantes de toponymes, systèmes de coordonnées — puis rattachés au découpage administratif et militaire. La décision 6 trie selon la qualité de la localisation : position précise, reprise en cas d'ambiguïté avec boucle vers la normalisation (étape 4), ou rattachement à une zone élargie avec incertitude signalée. Suivent les analyses de concentration, de proximité et de corridors, l'évolution entre périodes et la qualification des zones sensibles. L'étape 13 est humaine — aucune carte n'est diffusée sans validation d'analyste — et l'étape 15 filtre les couches selon l'habilitation et la zone de compétence du destinataire."),
 ("production", "C · Production et décision", "Production_Intelligence",
  "Du déclenchement du besoin au produit publié et archivé : sélection du produit dans le catalogue institutionnel, cadrage du périmètre, consolidation des informations autorisées, sélection des faits significatifs, construction de l'analyse, cartes et indicateurs, puis génération du projet de produit. Quatre étapes de gouvernance : le périmètre (3), la vérifiabilité (9), la responsabilité éditoriale (10) et les conditions de diffusion (11)."),
 ("brq", "C · Production et décision", "BRQ",
  "Variante détaillée de la production, appliquée au bulletin de renseignement quotidien et aux produits périodiques. Elle distingue explicitement le contrôle automatique de qualité (étape 9) de la relecture humaine (étape 10), et pousse la chaîne jusqu'à l'accusé de réception et l'historisation. Quatre verrous de gouvernance encadrent le cadrage, la vérifiabilité, la validation hiérarchique et la diffusion ; l'étape 10 reste le lieu du jugement métier de l'analyste."),
 ("decision", "C · Production et décision", "Aide_Decision",
  "De la situation opérationnelle à la décision exécutable : consolidation de la situation, évaluation multicritère, construction de scénarios et dossier d'aide à la décision. Les étapes 6, 7 et 8 — analyse par les responsables compétents, arbitrage du commandement, décision officielle — sont humaines : la plateforme prépare l'arbitrage, elle ne le rend pas. Trois étapes n'ont volontairement aucune capacité associée, ce qui se voit dans le document par une colonne de droite laissée vide."),
 ("execution", "C · Production et décision", "Execution_Decisions",
  "Décompose une décision validée en actions opérationnelles, les affecte, les transmet, en suit l'exécution puis en valide le résultat avant clôture et compte rendu. Deux décisions : la conformité et les délais, avec trois issues dont l'escalade hiérarchique, puis l'acceptation du résultat. Une boucle renvoie une reprise (16B) vers l'exécution (étape 9). L'étape 14, validation du résultat, est humaine — aucune clôture sur simple déclaration."),
 ("logistique", "C · Production et décision", "Gestion_Logistique",
  "Traite tout événement affectant les moyens : besoin exprimé, panne signalée, rupture constatée ou consommation anormale. Le moyen est identifié, confronté à l'état consolidé du parc national, puis évalué en disponibilité et en impact opérationnel avant priorisation. La décision 7 ouvre quatre réponses — affectation d'un moyen disponible, maintenance, approvisionnement ou substitution — qui convergent toutes vers l'arbitrage de l'étape 9, seule étape humaine : c'est là qu'un moyen peut être retiré à un autre emploi. Une seconde décision suit les délais et déclenche relance ou escalade, avec une boucle de relance vers le suivi (étape 11). L'analyse des récurrences reboucle sur l'état du parc (étape 3) pour ajuster seuils et dotations."),
 ("retex", "D · Apprentissage", "RETEX",
  "Ferme la boucle du cycle : collecte des résultats, comparaison aux objectifs, analyse des causes, identification des améliorations, puis mise à jour des référentiels, des règles d'analyse et des assistants IA. L'étape 6, validation institutionnelle, conditionne tout ce qui suit — aucune évolution du système n'échappe au contrôle humain. Une boucle d'amélioration continue relie la mémoire enrichie (11) à la mise à jour des référentiels (7)."),
 ("diffusion", "E · Socle transverse", "Diffusion_Controlee",
  "De l'information validée à la diffusion maîtrisée. Un triple contrôle de sécurité précède toute transmission : classification (2), habilitation (5) et besoin d'en connaître (6), avant une décision d'accès à deux issues. Un raccord permet à un refus (8B) de rejoindre la version autorisée (8A) après approbation exceptionnelle. Une seconde décision, en fin de chaîne, statue sur la restriction ou la révocation des droits déjà accordés."),
 ("acces", "E · Socle transverse", "Controle_Acces",
  "Chaîne de vérification appliquée à toute demande d'accès : identité de l'utilisateur, mission active, habilitations, besoin d'en connaître, classification puis restrictions et politiques, avant une décision d'accès explicable à deux issues. La journalisation est systématique — les refus sont tracés au même titre que les autorisations — et la surveillance continue permet la révocation automatique en cas d'anomalie ou d'expiration des droits."),
 ("incident", "E · Socle transverse", "Incident_Securite",
  "Traite toute atteinte à la sécurité de l'information : accès anormal, perte de terminal, fuite suspectée ou compromission. La décision 4 confirme l'incident, le renvoie en vérification technique (boucle vers l'étape 2) ou le classe sans suite. Une fois confirmé, l'ordre des étapes est délibéré : confinement (6) et révocation des accès (7) précèdent toute investigation — on arrête l'exposition avant de la comprendre. L'étape 8 est le consommateur opérationnel du journal d'audit : elle répond à la question « quelles informations ont été exposées, à qui et pendant combien de temps ». La décision 10 statue sur l'obligation de notification externe, et une boucle renvoie au plan de remédiation (16 → 13) lorsque le contrôle d'efficacité révèle des mesures insuffisantes. Quatre étapes de gouvernance, deux étapes de contrôle humain."),
 ("audit", "E · Socle transverse", "Audit_Tracabilite",
  "S'applique à toute action réalisée dans la plateforme, quelle que soit la chaîne métier concernée. Il enregistre l'acteur, l'objet, le contexte et la nature de l'action, historise les versions avant et après, vérifie la conformité aux politiques, puis consolide les traces en un journal d'audit interrogeable et restitue les preuves sous forme de chronologie complète. Flux linéaire, sans décision : c'est un socle, pas un processus métier."),
 ("offline", "E · Socle transverse", "Mode_Deconnecte",
  "Offline first : consultation et production locales, stockage chiffré et contrôle de cohérence sur place, sans dépendance au réseau. La décision porte sur la connectivité — synchronisation immédiate, ou travail autonome puis synchronisation différée au retour du réseau, avec gestion des conflits de version. Seul workflow du corpus où une étape (2) mobilise deux capacités distinctes et où une capacité (C07, synchronisation sécurisée) sert deux étapes du flux."),
 ("ia", "E · Socle transverse", "Assistance_IA",
  "Encadre l'assistance IA aux deux extrémités : l'étape 2 borne ce que l'IA peut voir, les étapes 7 à 9 bornent ce qui peut être retenu. Entre les deux, construction du contexte autorisé, génération assistée, contrôle qualité (citations, sources, contradictions, hallucinations) et explicabilité du résultat. Une boucle renvoie une correction ou une nouvelle demande (9B) vers l'assistance (étape 4). L'apprentissage se fait à partir des retours, sans que le système se modifie seul."),
]

# Série demandée dans workflow.docx → document(s) du corpus qui la couvrent
COUVERTURE = [
 (1,  "Collecte et transmission de l'information",        ["collecte"]),
 (2,  "Qualification et contrôle initial",                 ["qualification"]),
 (3,  "Numérisation et structuration documentaire",        ["structuration"]),
 (4,  "Validation humaine et officialisation",             ["validation"]),
 (5,  "Mémoire nationale de défense",                      ["memoire"]),
 (6,  "Comprendre une situation opérationnelle",           ["recherche"]),
 (7,  "Analyse et corrélation",                            ["detection"]),
 (8,  "Gestion des alertes",                               ["alertes"]),
 (9,  "Production des BRQ, synthèses et rapports",         ["production", "brq"]),
 (10, "Analyse géospatiale et situation territoriale",     ["geospatial"]),
 (11, "Gestion logistique",                                ["logistique"]),
 (12, "Aide à la décision du commandement",                ["decision"]),
 (13, "Diffusion classifiée et exécution",                 ["diffusion", "execution"]),
 (14, "Fonctionnement hors ligne",                         ["offline"]),
 (15, "Traçabilité, audit et responsabilité",              ["audit"]),
 (16, "Contrôle des résultats produits par l'IA",          ["ia"]),
 (17, "Retour d'expérience et amélioration continue",      ["retex"]),
]


def pages(doc):
    pdf = RENDER / f"SENTINEL_DEFENSE_Workflow_{doc}.pdf"
    if not pdf.exists():
        return ""
    out = subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout
    m = re.search(r"^Pages:\s*(\d+)", out, re.M)
    return int(m.group(1)) if m else ""


DATA = {}
for key, chain, doc, objet in CORPUS:
    d = json.loads((DUMP / f"{key}.json").read_text(encoding="utf-8"))
    d.update(key=key, chain=chain, doc=doc, objet=objet, pages=pages(doc))
    DATA[key] = d


def setup(ws, widths, freeze, nrows, ncols):
    ws.freeze_panes = freeze
    ws.auto_filter.ref = f"A1:{get_column_letter(ncols)}{nrows}"
    ws.page_setup.orientation = "landscape"
    ws.page_setup.paperSize = 8            # A3
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    ws.print_title_rows = "1:1"
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w


def head(ws, labels):
    ws.row_dimensions[1].height = 30
    for i, lab in enumerate(labels, start=1):
        c = ws.cell(row=1, column=i, value=lab)
        c.font = Font(name="Arial", sz=9, b=True, color="FFFFFFFF")
        c.fill = PatternFill("solid", fgColor=HEAD_BG)
        c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)


def body(ws, r, values, height=None, wrap=True):
    if height:
        ws.row_dimensions[r].height = height
    for i, v in enumerate(values, start=1):
        c = ws.cell(row=r, column=i, value=v)
        c.font = Font(name="Arial", sz=9, color=INK)
        c.alignment = Alignment(vertical="top", wrap_text=wrap)
        if r % 2 == 0:
            c.fill = PatternFill("solid", fgColor=BAND)


wb = Workbook()

# ---------------------------------------------------------------- Lecture
ws = wb.active
ws.title = "Lecture du classeur"
ws.column_dimensions["A"].width = 28
ws.column_dimensions["B"].width = 105
ws.page_setup.orientation = "landscape"
ws.page_setup.paperSize = 8
ws.page_setup.fitToWidth = 1
ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)

LECTURE = [
 ("SENTINEL DEFENSE — Synthèse des workflows", None, "title"),
 (None, None, None),
 ("Proposé par", "HIDIYA", "kv"),
 (None, "Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle", "sub"),
 ("Classification", "DIFFUSION RESTREINTE", "kv"),
 ("Version", "v1.3", "kv"),
 (None, None, None),
 ("Onglet « Synthèse »", "Un workflow par ligne, dans l'ordre de la chaîne opérationnelle et non par ordre alphabétique. La colonne Objet décrit ce que fait le workflow, ses points de contrôle et sa particularité. Les compteurs sont extraits automatiquement des sources Mermaid, pas saisis à la main.", "kv"),
 ("Onglet « Couverture demandée »", "Met en regard les 17 workflows demandés dans le document de cadrage et les documents produits. Un workflow demandé peut être couvert par deux documents lorsque le corpus le scinde ; un document peut n'être rattaché à aucune demande lorsqu'il a été ajouté au-delà du cadrage.", "kv"),
 ("Onglet « Indicateurs »", "Les indicateurs de pilotage de tous les workflows, filtrables par famille (Délai, Qualité, Charge, Décision, Sécurité, Disponibilité) et par workflow. Chaque indicateur nomme l'étape ou la décision où il se mesure. LA COLONNE « CIBLE » EST À REMPLIR : les cibles relèvent de la doctrine de l'institution, elles ne sont pas fournies. C'est la seule colonne du classeur destinée à être saisie.", "kv"),
 ("Onglet « Points de décision »", "Tous les points de décision du corpus, avec leurs issues. Permet de repérer les workflows à parcours multiples et les endroits où un choix engage la suite du traitement.", "kv"),
 ("Onglet « Zones de lecture »", "Le découpage en zones de chaque document Word, tel qu'il apparaît sur les bandeaux.", "kv"),
 ("Onglet « Toutes les étapes »", "Les étapes de tous les workflows, avec leur nature. Filtrer sur « Gouvernance / sécurité » donne la liste complète des verrous du dispositif ; sur « Contrôle humain », celle des points de responsabilité humaine.", "kv"),
 (None, None, None),
 ("Nature des étapes", None, "kv"),
 ("   Étape métier", "Étape ordinaire du processus.", "kv"),
 ("   Gouvernance / sécurité", "Étape qui conditionne ce qui entre, ce qui sort ou qui peut y accéder.", "kv"),
 ("   Contrôle humain", "Étape où une personne décide, valide ou corrige. La plateforme prépare, elle ne tranche pas.", "kv"),
 ("   Décision", "Point de bifurcation : un seul parcours est suivi ensuite.", "kv"),
 (None, None, None),
 ("Références de capacité", "Dans les documents Word, chaque capacité porte une référence Capacité C01, C02… attribuée dans l'ordre de lecture du document. Une même capacité peut servir plusieurs étapes : elle garde alors sa référence.", "kv"),
 ("Source", f"Extrait automatiquement des {len(CORPUS)} fichiers Mermaid et de leurs fichiers de configuration, via le générateur mermaid2docx (option --dump). Les documents Word correspondants sont nommés en dernière colonne de l'onglet Synthèse.", "kv"),
]
for r, (a, b, kind) in enumerate(LECTURE, start=1):
    if a is not None:
        c = ws.cell(row=r, column=1, value=a)
        c.font = (Font(name="Arial", sz=15, b=True, color=ACCENT) if kind == "title"
                  else Font(name="Arial", sz=9, b=True, color=INK))
        c.alignment = Alignment(vertical="top")
    if b is not None:
        c = ws.cell(row=r, column=2, value=b)
        c.font = (Font(name="Arial", sz=11, b=True, color=INK) if kind == "kv" and r == 3
                  else Font(name="Arial", sz=9, italic=(kind == "sub"),
                            color=MUTED if kind == "sub" else INK))
        c.alignment = Alignment(vertical="top", wrap_text=True)

# ---------------------------------------------------------------- Synthèse
ws = wb.create_sheet("Synthèse")
head(ws, ["N°", "Chaîne", "Workflow", "Objet du workflow", "Étapes", "Capacités", "Décisions",
          "Parcours", "Étapes de gouvernance", "Étapes humaines", "Boucles et raccords",
          "Zones", "Pages", "Fichier Word"])
r = 2
for n, (key, chain, doc, _objet) in enumerate(CORPUS, start=1):
    d = DATA[key]
    body(ws, r, [
        n, chain, d["title"], d["objet"], d["nSteps"], d["nSen"], d["nDec"], d["nBranches"],
        "  ·  ".join(d["governance"]) or "—",
        "  ·  ".join(d["human"]) or "—",
        "  ·  ".join(f"{l['label']} ({l['from']} → {l['to']})" for l in d["loops"]) or "—",
        len(d["zones"]), d["pages"], f"SENTINEL_DEFENSE_Workflow_{doc}.docx",
    ], height=78)
    r += 1
last = r - 1
tot = ws.cell(row=r, column=3, value=f"TOTAL — {len(CORPUS)} workflows")
tot.font = Font(name="Arial", sz=9, b=True, color=INK)
for col in ("E", "F", "G", "H", "L", "M"):
    c = ws[f"{col}{r}"]
    c.value = f"=SUM({col}2:{col}{last})"
    c.font = Font(name="Arial", sz=9, b=True, color=INK)
    c.alignment = Alignment(vertical="top")
setup(ws, [5, 24, 40, 95, 8, 10, 10, 9, 20, 18, 30, 6, 7, 48], "D2", last, 14)

# ------------------------------------------------------ Couverture demandée
ws = wb.create_sheet("Couverture demandée")
head(ws, ["N° demandé", "Workflow demandé (document de cadrage)", "Couvert par",
          "Document(s) produit(s)", "Statut"])
r = 2
for num, label, keys in COUVERTURE:
    body(ws, r, [
        num, label,
        "  +  ".join(DATA[k]["title"] for k in keys),
        "  +  ".join(f"SENTINEL_DEFENSE_Workflow_{DATA[k]['doc']}.docx" for k in keys),
        "Couvert" if len(keys) == 1 else f"Couvert — scindé en {len(keys)} documents",
    ], height=30)
    r += 1
covered = {k for _, _, ks in COUVERTURE for k in ks}
for key, chain, doc, _o in CORPUS:
    if key in covered:
        continue
    body(ws, r, ["—", "Hors cadrage initial", DATA[key]["title"],
                 f"SENTINEL_DEFENSE_Workflow_{doc}.docx", "Ajouté au-delà de la demande"], height=30)
    r += 1
setup(ws, [11, 46, 44, 48, 30], "A2", r - 1, 5)

# ----------------------------------------------------------------- Indicateurs
ws = wb.create_sheet("Indicateurs")
head(ws, ["Workflow", "Chaîne", "Famille", "Indicateur", "Mesuré à", "Sens", "Cible"])
r = 2
FAM = {"Délai": "FF1155CC", "Qualité": "FF2F6B23", "Charge": "FF674EA7",
       "Décision": "FFA16207", "Sécurité": "FF8C0000", "Disponibilité": "FF0B7285"}
for key, chain, doc, _o in CORPUS:
    d = DATA[key]
    for ind in d.get("indicators", []):
        body(ws, r, [d["title"], chain, ind["famille"], ind["label"],
                     ind["at"], ind["sens"], None], height=15.75)
        ws.cell(row=r, column=3).font = Font(name="Arial", sz=9, b=True,
                                             color=FAM.get(ind["famille"], INK))
        # Cible : seule cellule du classeur destinée à la saisie — fond jaune.
        cible = ws.cell(row=r, column=7)
        cible.fill = PatternFill("solid", fgColor="FFFFF2CC")
        cible.font = Font(name="Arial", sz=9, color="FF0000FF")
        cible.alignment = Alignment(horizontal="center", vertical="top")
        r += 1
ws.cell(row=r + 1, column=4,
        value="Colonne « Cible » à remplir par l'institution (fond jaune, saisie en bleu). "
              "Les cibles relèvent de la doctrine, pas de l'outil.").font = \
    Font(name="Arial", sz=9, italic=True, color=MUTED)
setup(ws, [40, 24, 14, 46, 26, 13, 12], "D2", r - 1, 7)

# --------------------------------------------------------- Points de décision
ws = wb.create_sheet("Points de décision")
head(ws, ["Workflow", "Étape", "Question posée", "Issues", "Nb issues"])
r = 2
for key, *_ in CORPUS:
    d = DATA[key]
    for dec in d["decisions"]:
        body(ws, r, [d["title"], dec["step"], dec["question"],
                     "  ·  ".join(dec["issues"]), len(dec["issues"])], height=30)
        ws.cell(row=r, column=2).font = Font(name="Arial", sz=9, b=True, color=DEC)
        r += 1
setup(ws, [42, 9, 44, 52, 10], "A2", r - 1, 5)

# ------------------------------------------------------------ Zones de lecture
ws = wb.create_sheet("Zones de lecture")
head(ws, ["Workflow", "N° zone", "Intitulé de la zone"])
r = 2
for key, *_ in CORPUS:
    d = DATA[key]
    for i, z in enumerate(d["zones"], start=1):
        body(ws, r, [d["title"], i, z], height=18)
        r += 1
setup(ws, [42, 9, 70], "A2", r - 1, 3)

# ----------------------------------------------------------- Toutes les étapes
ws = wb.create_sheet("Toutes les étapes")
head(ws, ["Workflow", "N°", "Intitulé de l'étape", "Nature"])
r = 2
for key, *_ in CORPUS:
    d = DATA[key]
    for s in d["steps"]:
        body(ws, r, [d["title"], s["num"], s["title"], s["nature"]], height=15.75)
        r += 1
setup(ws, [42, 7, 60, 16], "A2", r - 1, 4)

wb.save(OUT)

n = len(CORPUS)
print(f"{OUT.name} — {n} workflows")
print(f"  étapes {sum(DATA[k]['nSteps'] for k,*_ in CORPUS)} · "
      f"capacités {sum(DATA[k]['nSen'] for k,*_ in CORPUS)} · "
      f"décisions {sum(DATA[k]['nDec'] for k,*_ in CORPUS)} · "
      f"parcours {sum(DATA[k]['nBranches'] for k,*_ in CORPUS)} · "
      f"pages {sum(DATA[k]['pages'] for k,*_ in CORPUS)}")
print(f"  gouvernance {sum(len(DATA[k]['governance']) for k,*_ in CORPUS)} étapes · "
      f"humain {sum(len(DATA[k]['human']) for k,*_ in CORPUS)} étapes · "
      f"boucles {sum(len(DATA[k]['loops']) for k,*_ in CORPUS)}")
