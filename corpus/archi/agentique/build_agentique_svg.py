#!/usr/bin/env python3
"""Modèle d'exploitation agentique SENTINEL DEFENSE — vue de synthèse ministérielle, rebasée sur CS01–CS10.

SVG à mise en page maîtrisée (même approche que capability_map_exec) : sept étapes de lecture, dix équipes
d'agents, autorité humaine, plateforme commune. Chaque élément porte l'identifiant CS ou la référence Cnn
du corpus qui le fonde ; ce qui n'existe pas dans le corpus renvoie à un point d'architecture.
"""
from pathlib import Path

W, H = 2000, 1250
M = 36
FONT = "Carlito, Calibri, 'Liberation Sans', Arial, sans-serif"

C = dict(ink="#0B1220", ink2="#1F2937", muted="#64748B", muted2="#94A3B8", line="#D8DEE6", white="#FFFFFF", bg="#F3F5F8",
         core_fill="#EEF2F5", core_stroke="#566573", core_badge="#566573",
         team_fill="#FCE5CD", team_stroke="#B45F06", team_badge="#B45F06",
         hab_fill="#D9EAD3", hab_stroke="#38761D", hab_badge="#2F6B23", hab_band="#F6FBF4",
         gov_fill="#F4DDD8", gov_stroke="#990000", gov_badge="#8C0000", gov_band="#FDF7F5",
         lrn_fill="#FBF0C4", lrn_stroke="#A16207", lrn_badge="#A16207", lrn_band="#FFFBEB",
         eff_fill="#DCE6F2", eff_stroke="#1F4E79", eff_badge="#1F4E79", eff_band="#F3F7FB",
         cmd_fill="#1F4E79", cmd_stroke="#17365D",
         accent="#B45F06")

out = []
add = out.append

def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def text(x, y, s, size=13, weight="normal", fill=None, anchor="start", italic=False, spacing=0):
    fill = fill or C["ink"]
    st = f'font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"'
    if italic: st += ' font-style="italic"'
    if spacing: st += f' letter-spacing="{spacing}"'
    add(f'<text x="{x}" y="{y}" {st}>{esc(s)}</text>')

def rect(x, y, w, h, fill, stroke, sw=1.5, r=6, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" ry="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

def badge(x, y, label, fill, w=None, size=12):
    w = w or (14 + len(label) * 7.4)
    add(f'<rect x="{x}" y="{y}" width="{w}" height="21" rx="4" ry="4" fill="{fill}"/>')
    text(x + w / 2, y + 15, label, size=size, weight="bold", fill=C["white"], anchor="middle", spacing=0.5)
    return w

def step_band(y, h, num, title, fill, stroke, title_color, note=None):
    rect(M, y, W - 2 * M, h, fill, stroke, sw=1.5, r=10)
    add(f'<circle cx="{M + 26}" cy="{y + 22}" r="15" fill="{stroke}"/>')
    text(M + 26, y + 27, str(num), size=15, weight="bold", fill=C["white"], anchor="middle")
    text(M + 50, y + 27, title, size=15, weight="bold", fill=title_color)
    if note:
        text(W - M - 16, y + 27, note, size=12, fill=C["muted"], anchor="end", italic=True)

def chips(y, items, fill, stroke, x0=None, x1=None, h=54):
    """items : [(titre, référence)] répartis sur une ligne."""
    x0 = M + 16 if x0 is None else x0
    x1 = W - M - 16 if x1 is None else x1
    n = len(items); gap = 12
    cw = (x1 - x0 - gap * (n - 1)) / n
    for i, (t, ref) in enumerate(items):
        x = x0 + i * (cw + gap)
        rect(x, y, cw, h, fill, stroke, sw=1.2, r=6)
        text(x + cw / 2, y + 22, t, size=13, weight="bold", fill=C["ink"], anchor="middle")
        text(x + cw / 2, y + 41, ref, size=11.5, fill=C["muted"], anchor="middle")

def arrow_down(x, y1, y2):
    add(f'<line x1="{x}" y1="{y1}" x2="{x}" y2="{y2 - 8}" stroke="{C["muted2"]}" stroke-width="2"/>')
    add(f'<path d="M {x - 6} {y2 - 9} L {x} {y2} L {x + 6} {y2 - 9} Z" fill="{C["muted2"]}"/>')

add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add(f'<rect width="{W}" height="{H}" fill="{C["white"]}"/>')

# ---- en-tête ----------------------------------------------------------------
text(M, 34, "SENTINEL DEFENSE  ·  MODÈLE D'EXPLOITATION AGENTIQUE  ·  VUE DE SYNTHÈSE MINISTÉRIELLE", size=13, weight="bold", fill=C["accent"], spacing=1.6)
text(W - M, 34, "Comment la plateforme s'organise pour réaliser les dix capacités souveraines — sous autorité humaine", size=13, fill=C["muted"], anchor="end", italic=True)
add(f'<line x1="{M}" y1="46" x2="{W - M}" y2="46" stroke="{C["line"]}" stroke-width="1"/>')

# ---- 1. intention -------------------------------------------------------------
y = 62
step_band(y, 104, 1, "L'autorité humaine exprime une intention — ce n'est pas un message à un assistant, c'est l'entrée d'une capacité",
          C["eff_band"], C["eff_stroke"], C["eff_badge"], note="chaque intention est le nœud d'entrée d'un flux de capacité")
chips(y + 42, [("Besoin de renseignement", "CS01.1 · orientation"), ("Question de situation", "CS04.1 · recherche, geospatial"),
               ("Production à déclencher", "CS06.1 · production, BRQ"), ("Alerte à vérifier", "CS05.5 · alertes"),
               ("Décision à préparer", "CS07.1 · decision"), ("Action à suivre", "CS08.1 · execution"),
               ("Retour d'expérience", "CS10.1 · retex")], C["eff_fill"], C["eff_stroke"])
arrow_down(W / 2, y + 104, y + 124)

# ---- 2. mission gouvernée --------------------------------------------------------
y = 186
step_band(y, 104, 2, "L'intention devient une mission gouvernée — un contrat de mission, proportionné au risque, avant toute mobilisation",
          C["gov_band"], C["gov_stroke"], C["gov_badge"], note="aucune équipe d'agents n'est mobilisée avant ce contrôle")
chips(y + 42, [("Qui demande", "CS09.1 · acces C01–C02"), ("Pour quelle finalité, quel périmètre", "CS04.1, CS06.1 · diffusion C03"),
               ("Avec quelles informations", "CS09.1 · acces C03–C04, C07"), ("Sous quelle classification", "CS09.2 · acces C05, diffusion C02"),
               ("Dans quels délais", "indicateurs de pilotage des logigrammes"), ("Sous quelles validations", "points de contrôle humain — étape 6")],
      C["gov_fill"], C["gov_stroke"])
arrow_down(W / 2, y + 104, y + 124)

# ---- 3. orchestration ------------------------------------------------------------
y = 310
rect(M, y, W - 2 * M, 62, C["cmd_fill"], C["cmd_stroke"], sw=1.5, r=10)
add(f'<circle cx="{M + 26}" cy="{y + 31}" r="15" fill="{C["white"]}"/>')
text(M + 26, y + 36, "3", size=15, weight="bold", fill=C["cmd_fill"], anchor="middle")
text(M + 50, y + 27, "Le commandement de mission et l'orchestration composent l'état-major numérique adapté à la mission et à son niveau de risque", size=15, weight="bold", fill=C["white"])
text(M + 50, y + 48, "Interprète l'intention (orientation C01–C04) · sélectionne les capacités requises · mobilise les équipes responsables et contributrices (orientation C11, execution C02–C04) · applique politiques et validations · supervise de bout en bout (execution C09–C11)",
     size=12, fill="#DCE6F2")
text(W - M - 16, y + 27, "mécanisme transverse sans porteur dans le corpus — point d'architecture 17", size=12, fill="#FBF0C4", anchor="end", italic=True)
arrow_down(W / 2, y + 62, y + 82)

# ---- 4. équipes -----------------------------------------------------------------
y = 392
bh = 262
step_band(y, bh, 4, "Les équipes d'agents mobilisées — une équipe responsable par capacité souveraine, rebasée sur CS01–CS10 et les 22 logigrammes",
          C["core_band"] if "core_band" in C else C["bg"], C["core_stroke"], C["core_stroke"],
          note="* équipe corrigée par rapport au modèle initial (17 logigrammes) — voir tableau 3")
TEAMS = [
    ("T1", "CS01", "Acquisition, orientation*", "et documents", ["Capturer, contrôler, transmettre ;", "conduire la recherche jusqu'au", "besoin satisfait"], "collecte · offline · qualification · orientation", "team"),
    ("T2", "CS02", "Ingénierie de la", "connaissance", ["Lire, extraire, normaliser,", "qualifier la confiance ; assister", "la validation humaine"], "structuration · validation", "team"),
    ("T3", "CS03", "Mémoire nationale", "et curation", ["Conserver, relier, historiser,", "gouverner la durée de vie,", "rendre exploitable"], "memoire", "team"),
    ("T4", "CS04", "Compréhension", "de situation", ["Rechercher, contextualiser dans", "le temps et sur le territoire,", "qualifier faits et lacunes"], "recherche · geospatial", "team"),
    ("T5", "CS05", "Détection, veille", "et alertes*", ["Surveiller, détecter, formuler", "des hypothèses ; constituer et", "suivre les alertes"], "detection · alertes", "team"),
    ("T6", "CS06", "Production du", "renseignement", ["Consolider, analyser, rédiger un", "projet sourcé, contrôler", "cohérence et sources"], "production · brq", "team"),
    ("T7", "CS07", "Aide à la décision", "— jamais la décision", ["Consolider la situation, évaluer,", "comparer des scénarios,", "préparer le dossier"], "decision", "team"),
    ("T8", "CS08", "Suivi d'exécution", "et soutien logistique*", ["Décomposer, doter en moyens,", "suivre, détecter les écarts,", "escalader, rendre compte"], "execution · logistique", "team"),
    ("T9", "CS09", "Sécurité, confiance", "et gouvernance*", ["Identités, droits, classification,", "diffusion contrôlée, audit,", "usage de l'IA, incidents"], "acces · diffusion · audit · incident · ia", "gov"),
    ("T10", "CS10", "Apprentissage", "continu", ["Collecter les résultats, analyser,", "faire valider, faire évoluer,", "diffuser les enseignements"], "retex", "lrn"),
]
GROUPS = [("INFORMATION ET CONNAISSANCE", 0, 3), ("COMPRÉHENSION ET INTELLIGENCE", 3, 6), ("COMMANDEMENT ET EXÉCUTION", 6, 8), ("CONFIANCE ET APPRENTISSAGE", 8, 10)]
n = len(TEAMS); gap = 12; x0 = M + 16; x1 = W - M - 16
tw = (x1 - x0 - gap * (n - 1)) / n
ty = y + 66; th = 178
for label, a, b in GROUPS:
    gx = x0 + a * (tw + gap); gw = (b - a) * tw + (b - a - 1) * gap
    text(gx + gw / 2, y + 54, label, size=11.5, weight="bold", fill=C["muted"], anchor="middle", spacing=1.2)
    add(f'<line x1="{gx}" y1="{y + 59}" x2="{gx + gw}" y2="{y + 59}" stroke="{C["muted2"]}" stroke-width="1"/>')
PAL = {"team": (C["team_fill"], C["team_stroke"], C["team_badge"]), "gov": (C["gov_fill"], C["gov_stroke"], C["gov_badge"]), "lrn": (C["lrn_fill"], C["lrn_stroke"], C["lrn_badge"])}
for i, (tid, cs, n1, n2, mandat, wfs, pal) in enumerate(TEAMS):
    x = x0 + i * (tw + gap)
    fill, stroke, bdg = PAL[pal]
    rect(x, ty, tw, th, fill, stroke, sw=2, r=8)
    bw = badge(x + 12, ty + 12, tid, bdg)
    badge(x + 12 + bw + 6, ty + 12, cs, C["eff_badge"])
    text(x + tw / 2, ty + 58, n1, size=13.5, weight="bold", fill=C["ink"], anchor="middle")
    text(x + tw / 2, ty + 76, n2, size=13.5, weight="bold", fill=C["ink"], anchor="middle")
    add(f'<line x1="{x + 14}" y1="{ty + 88}" x2="{x + tw - 14}" y2="{ty + 88}" stroke="{stroke}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>')
    for k, ln in enumerate(mandat):
        text(x + tw / 2, ty + 106 + k * 16, ln, size=11.5, fill=C["ink2"], anchor="middle")
    text(x + tw / 2, ty + 164, wfs, size=10.5, fill=C["muted"], anchor="middle", italic=True)
    if i < n - 1 and i not in (2, 5, 7):
        cx = x + tw + gap / 2
        add(f'<path d="M {cx - 4} {ty + th / 2 - 7} L {cx + 3} {ty + th / 2} L {cx - 4} {ty + th / 2 + 7}" fill="none" stroke="{C["muted2"]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')
arrow_down(W / 2, y + bh, y + bh + 20)

# ---- 5. fusion avec preuves ----------------------------------------------------------
y = 674
step_band(y, 104, 5, "Les contributions sont fusionnées avec leurs preuves — une réponse non prouvée ne devient pas un produit officiel",
          C["bg"], C["core_stroke"], C["core_stroke"], note="contrôles déjà portés par les services habilitants")
chips(y + 42, [("Provenance", "memoire C02, C05 · qualification C01"), ("Citations et sources", "production C09 · brq C09"),
               ("Fraîcheur", "detection C04 · recherche C05"), ("Classification", "diffusion C02 · qualification C07"),
               ("Contradictions", "recherche C09 · structuration C07"), ("Niveau de confiance", "structuration C08 · alertes C05"),
               ("Données manquantes", "recherche C10 · orientation C05"), ("Conformité au mandat", "acces C06 · ia C01, C04")],
      C["core_fill"], C["core_stroke"])
arrow_down(W / 2, y + 104, y + 124)

# ---- 6. autorité humaine ---------------------------------------------------------
y = 798
step_band(y, 118, 6, "L'humain conserve l'autorité — les étapes vertes des dix flux de capacité",
          C["hab_band"], C["hab_stroke"], C["hab_badge"], note="la plateforme prépare, propose et exécute ce qui est autorisé ; elle ne décide pas")
HUM = [("Personnel de terrain", "confirme les observations et l'exécution réelle", "CS01.6 · collecte ét. 5 — CS08.4 · execution ét. 10"),
       ("Analystes et experts", "valident faits, hypothèses, sources et analyses", "CS02.5 · CS04.6 · CS05.5 — validation ét. 8A–12, alertes ét. 6"),
       ("Chefs de cellule", "approuvent les produits et les plans", "CS06.6 · CS08.5 — production ét. 10, execution ét. 14"),
       ("Commandement", "arbitre, décide et autorise l'action", "CS07.5 · decision ét. 6–8 — CS08.1"),
       ("Autorités de sécurité et de gouvernance", "valident politiques, exceptions et évolutions", "CS09 · diffusion ét. 8B, incident ét. 14, 17 — CS10.3 · retex ét. 6"),
       ("Responsable IA", "suspend ou retire un agent", "rôle nouveau — point d'architecture 18")]
n = len(HUM); gap = 12; cw = (x1 - x0 - gap * (n - 1)) / n
for i, (who, what, ref) in enumerate(HUM):
    x = x0 + i * (cw + gap)
    dashed = i == n - 1
    rect(x, y + 42, cw, 64, C["hab_fill"] if not dashed else C["white"], C["hab_stroke"], sw=1.2, r=6, dash="5 4" if dashed else None)
    text(x + cw / 2, y + 62, who, size=13, weight="bold", fill=C["ink"], anchor="middle")
    text(x + cw / 2, y + 79, what, size=11.5, fill=C["ink2"], anchor="middle")
    text(x + cw / 2, y + 96, ref, size=10.5, fill=C["muted"], anchor="middle")
arrow_down(W / 2, y + 118, y + 138)

# ---- 7. apprentissage -----------------------------------------------------------
y = 936
step_band(y, 96, 7, "Chaque mission enrichit l'institution — sans jamais modifier seule les agents en production",
          C["lrn_band"], C["lrn_stroke"], C["lrn_badge"], note="CS10 · retex C01–C10 — toute évolution passe par la validation institutionnelle (CS10.3)")
CH = [("Résultats, écarts, incidents", "CS10.1, CS10.5 · retex C01–C02"), ("Analyse des causes", "CS10.2 · retex C03"),
      ("Proposition d'évolution", "CS10.2 · retex C04"), ("Validation institutionnelle", "CS10.3 · retex C05 — humaine"),
      ("Test et versionnement", "retex C06–C08 · ia C07"), ("Homologation et déploiement progressif", "point d'architecture 16"),
      ("Mesure", "indicateurs de pilotage · retex C02"), ("Retour arrière possible", "point d'architecture 16")]
n = len(CH); gap = 26; cw = (x1 - x0 - gap * (n - 1)) / n
for i, (t, ref) in enumerate(CH):
    x = x0 + i * (cw + gap)
    dashed = "point d'architecture" in ref
    rect(x, y + 40, cw, 46, C["lrn_fill"] if not dashed else C["white"], C["lrn_stroke"], sw=1.2, r=6, dash="5 4" if dashed else None)
    text(x + cw / 2, y + 58, t, size=12, weight="bold", fill=C["ink"], anchor="middle")
    text(x + cw / 2, y + 76, ref, size=10.5, fill=C["muted"], anchor="middle")
    if i < n - 1:
        cx = x + cw + gap / 2
        add(f'<path d="M {cx - 5} {y + 56} L {cx + 4} {y + 63} L {cx - 5} {y + 70}" fill="none" stroke="{C["lrn_stroke"]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')

# ---- plateforme commune ------------------------------------------------------------
y = 1052
rect(M, y, W - 2 * M, 132, C["white"], C["core_stroke"], sw=1.5, r=10, dash="7 5")
text(M + 20, y + 26, "PLATEFORME COMMUNE SOUVERAINE", size=13, weight="bold", fill=C["core_stroke"], spacing=1.4)
text(M + 300, y + 26, "— les équipes n'ont ni bases, ni modèles, ni connecteurs propres : elles utilisent des services partagés, remplaçables sans toucher aux capacités ni aux logigrammes", size=12, fill=C["muted"], italic=True)
PLT = [("Connaissance et recherche", "recherche C03–C05 · memoire C11 · structuration C01–C03"),
       ("Mémoire", "CS03 · memoire C01–C12 · situations actives : alertes C15, execution C21"),
       ("Modèles souverains", "ia C01–C07 · structuration C03 (lecture, vision, audio)"),
       ("Outils et connecteurs", "collecte C01–C02 · logistique C02 · homologation : point 16"),
       ("Communication entre agents", "sans équivalent dans le corpus · architecture logique"),
       ("Logigrammes durables et tâches humaines", "execution C11–C15 · alertes C16–C19 · validation C01–C15"),
       ("Politiques et identités", "acces C01–C10 · diffusion C01–C19 · secrets : CS09.7"),
       ("Observabilité et évaluation", "audit C01–C09 · retex C02, C07–C08 · 129 indicateurs")]
n = len(PLT); gap = 12; cw = (x1 - x0 - gap * (n - 1)) / n
for i, (t, ref) in enumerate(PLT):
    x = x0 + i * (cw + gap)
    dashed = "sans équivalent" in ref
    rect(x, y + 42, cw, 74, C["core_fill"] if not dashed else C["white"], C["core_stroke"], sw=1.2, r=6, dash="5 4" if dashed else None)
    text(x + cw / 2, y + 64, t, size=12.5, weight="bold", fill=C["ink"], anchor="middle")
    # référence sur deux lignes si nécessaire
    parts = ref.split(" · ")
    if len(ref) > 46 and len(parts) > 1:
        mid = len(parts) // 2 + (len(parts) % 2)
        text(x + cw / 2, y + 84, " · ".join(parts[:mid]), size=10.5, fill=C["muted"], anchor="middle")
        text(x + cw / 2, y + 100, " · ".join(parts[mid:]), size=10.5, fill=C["muted"], anchor="middle")
    else:
        text(x + cw / 2, y + 88, ref, size=10.5, fill=C["muted"], anchor="middle")

# ---- légende / pied -----------------------------------------------------------------
ly = 1222
lx = M
for lab, fill, stroke, dash in [("Entrée d'une capacité", C["eff_fill"], C["eff_stroke"], None), ("Équipe d'agents", C["team_fill"], C["team_stroke"], None),
                                ("Gouvernance et sécurité", C["gov_fill"], C["gov_stroke"], None), ("Autorité humaine", C["hab_fill"], C["hab_stroke"], None),
                                ("Apprentissage", C["lrn_fill"], C["lrn_stroke"], None), ("Service partagé", C["core_fill"], C["core_stroke"], None),
                                ("Sans porteur dans le corpus — point d'architecture", C["white"], C["core_stroke"], "5 4")]:
    rect(lx, ly - 12, 30, 17, fill, stroke, sw=1.2, r=3, dash=dash)
    text(lx + 38, ly + 1, lab, size=12, fill=C["ink2"])
    lx += 38 + len(lab) * 6.6 + 30
text(W - M, ly + 1, "Rebasé sur la Capability Map v1.2 et les 25 logigrammes  ·  Proposé par HIDIYA  ·  DIFFUSION RESTREINTE", size=11.5, fill=C["muted"], anchor="end")

add("</svg>")
Path(__file__).with_name("agentique_synthese.svg").write_text("\n".join(out), encoding="utf-8")
print("agentique_synthese.svg écrit")
