#!/usr/bin/env python3
"""Architecture analytique SENTINEL DEFENSE — la chaîne de mesure, vue de synthèse (SVG à mise en page maîtrisée).

Neuf maillons (les capacités lues comme une suite de mesures) et le maillon transverse, les six
indicateurs de bout en bout tendus au-dessus de la chaîne, les tableaux de situation (produits des
capacités), les sept familles de tableaux de bord, l'ensemble de démarrage et les garde-fous.
Les comptes d'indicateurs sont lus dans analytique_data.json (répartition mécanique des 129 indicateurs).
"""
import json
from pathlib import Path

HERE = Path(__file__).parent
DATA = json.loads((HERE / "analytique_data.json").read_text(encoding="utf-8"))

W, H = 2000, 1150
M = 36
FONT = "'Bell MT', Carlito, Calibri, 'Liberation Sans', Arial, sans-serif"
C = dict(ink="#0B1220", ink2="#1F2937", muted="#64748B", muted2="#94A3B8", line="#D8DEE6", white="#FFFFFF", bg="#F3F5F8",
         core_fill="#EEF2F5", core_stroke="#566573", core_badge="#566573",
         hab_fill="#D9EAD3", hab_stroke="#38761D", hab_badge="#2F6B23", hab_band="#F6FBF4",
         gov_fill="#F4DDD8", gov_stroke="#990000", gov_badge="#8C0000", gov_band="#FDF7F5",
         lrn_fill="#FBF0C4", lrn_stroke="#A16207", lrn_badge="#A16207", lrn_band="#FFFBEB",
         eff_fill="#DCE6F2", eff_stroke="#1F4E79", eff_badge="#1F4E79", eff_band="#F3F7FB",
         sen_fill="#FCE5CD", sen_stroke="#B45F06", accent="#B45F06")
PAL = {"core": (C["core_fill"], C["core_stroke"], C["core_badge"]), "habil": (C["hab_fill"], C["hab_stroke"], C["hab_badge"]),
       "gov": (C["gov_fill"], C["gov_stroke"], C["gov_badge"]), "learn": (C["lrn_fill"], C["lrn_stroke"], C["lrn_badge"]),
       "effect": (C["eff_fill"], C["eff_stroke"], C["eff_badge"])}

out = []
add = out.append
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
def text(x, y, s, size=13, weight="normal", fill=None, anchor="start", italic=False, spacing=0):
    st = f'font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill or C["ink"]}" text-anchor="{anchor}"'
    if italic: st += ' font-style="italic"'
    if spacing: st += f' letter-spacing="{spacing}"'
    add(f'<text x="{x}" y="{y}" {st}>{esc(s)}</text>')
def rect(x, y, w, h, fill, stroke, sw=1.5, r=6, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" ry="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')
def badge(x, y, label, fill, size=12):
    w = 14 + len(label) * 7.4
    add(f'<rect x="{x}" y="{y}" width="{w}" height="21" rx="4" ry="4" fill="{fill}"/>')
    text(x + w / 2, y + 15, label, size=size, weight="bold", fill=C["white"], anchor="middle", spacing=0.5)
    return w
def band(y, h, title, fill, stroke, title_color, note=None):
    rect(M, y, W - 2 * M, h, fill, stroke, sw=1.5, r=10)
    text(M + 18, y + 25, title, size=14, weight="bold", fill=title_color, spacing=0.8)
    if note: text(W - M - 16, y + 25, note, size=12, fill=C["muted"], anchor="end", italic=True)

add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add(f'<rect width="{W}" height="{H}" fill="{C["white"]}"/>')
text(M, 34, "SENTINEL DEFENSE  ·  ARCHITECTURE ANALYTIQUE  ·  LA CHAÎNE DE MESURE", size=13, weight="bold", fill=C["accent"], spacing=1.6)
text(W - M, 34, "Ce qui est arrivé → ce que nous savons → ce qui change → ce qui semble anormal → ce que cela signifie → quelles options → quelle décision → quel effet réel", size=12.5, fill=C["muted"], anchor="end", italic=True)
add(f'<line x1="{M}" y1="46" x2="{W - M}" y2="46" stroke="{C["line"]}" stroke-width="1"/>')

# ---- A. chaîne de mesure + indicateurs de bout en bout -----------------------------
MAILLONS = [
    ("M1", "Ce qui est arrivé", "Source et collecte", "CS01", "orientation · collecte · offline"),
    ("M2", "Ce que nous savons", "Qualité", "CS01.5 · CS02.4", "qualification"),
    ("M3", "Ce que nous retenons", "Structuration et mémoire", "CS02 · CS03", "structuration · validation · memoire"),
    ("M4", "Ce qui change", "Situation", "CS04", "recherche · geospatial"),
    ("M5", "Ce qui semble anormal", "Détection et alertes", "CS05", "detection · alertes"),
    ("M6", "Ce que cela signifie", "Intelligence", "CS06", "production · brq"),
    ("M7", "Quelles options, quelle décision", "Aide à la décision", "CS07", "decision"),
    ("M8", "Ce qui est fait", "Exécution et moyens", "CS08", "execution · logistique"),
    ("M9", "Quel effet réel", "Retour d'expérience", "CS10", "retex"),
]
ay, ah = 62, 372
band(ay, ah, "A · LA CHAÎNE DE MESURE — les capacités lues comme une suite de mesures ; au-dessus, les six indicateurs de bout en bout que les logigrammes ne peuvent pas donner",
     C["white"], C["core_stroke"], C["core_stroke"], note="comptes : indicateurs de pilotage des 25 logigrammes, répartis mécaniquement par maillon")
n = len(MAILLONS); gap = 14; x0 = M + 16; x1 = W - M - 16
bw = (x1 - x0 - gap * (n - 1)) / n
by = ay + 208; bh = 112
cx = {}
for i, (mid, q, nom, cs, wfs) in enumerate(MAILLONS):
    x = x0 + i * (bw + gap); cx[mid] = (x, x + bw)
    rect(x, by, bw, bh, C["core_fill"], C["core_stroke"], sw=1.8, r=8)
    text(x + bw / 2, by + 18, q, size=11, fill=C["muted"], anchor="middle", italic=True)
    text(x + bw / 2, by + 40, nom, size=13.5, weight="bold", fill=C["ink"], anchor="middle")
    bwid = 14 + len(cs) * 7.4
    badge(x + bw / 2 - bwid / 2, by + 50, cs, C["eff_badge"])
    text(x + bw / 2, by + 88, wfs, size=10.5, fill=C["muted"], anchor="middle", italic=True)
    text(x + bw / 2, by + 104, f'{DATA["parMaillon"].get(mid, 0)} indicateurs de pilotage', size=10.5, weight="bold", fill=C["core_badge"], anchor="middle")
    if i < n - 1:
        ax = x + bw + gap / 2
        add(f'<path d="M {ax - 4} {by + bh / 2 - 7} L {ax + 3} {by + bh / 2} L {ax - 4} {by + bh / 2 + 7}" fill="none" stroke="{C["muted2"]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')
# maillon transverse
ty = by + bh + 12
rect(x0, ty, x1 - x0, 30, C["gov_fill"], C["gov_stroke"], sw=1.5, r=6)
text(x0 + 14, ty + 20, "Sous quelle confiance — gouvernance et sécurité, transverse à toute la chaîne", size=12.5, weight="bold", fill=C["gov_badge"])
badge(x0 + 560, ty + 5, "CS09", C["gov_badge"])
text(x1 - 14, ty + 20, f'acces · diffusion · audit · incident · ia · continuite  —  {DATA["parMaillon"].get("MT", 0)} indicateurs de pilotage', size=11, fill=C["gov_badge"], anchor="end", italic=True)

# indicateurs de bout en bout : accolades au-dessus des maillons
E2E = [  # (niveau, de, à, libellé, couleur)
    (0, "M1", "M8", "2 · Temps plateforme contre temps d'attente humaine — à interpréter, pas à réduire aveuglément", C["hab_stroke"]),
    (1, "M1", "M7", "1 · Délai événement → décision, décomposé par maillon", C["eff_stroke"]),
    (2, "M1", "M5", "5 · Sources silencieuses — l'absence de signal est un signal", C["eff_stroke"]),
    (2, "M5", "M9", "3 · Prévision contre réalité — règle les règles de détection sur des faits", C["lrn_stroke"]),
    (3, "M1", "M3", "6 · Taux de ressaisie manuelle", C["eff_stroke"]),
    (3, "M7", "M9", "4 · Effet attendu contre effet observé d'une décision", C["lrn_stroke"]),
]
base = by - 14
for lvl, a, b, lab, col in E2E:
    yy = base - lvl * 40 - 8
    xa = cx[a][0] + 6 + (6 if a == "M5" and lvl == 2 else 0)
    xb = cx[b][1] - 6 - (6 if b == "M5" and lvl == 2 else 0)
    add(f'<path d="M {xa} {yy + 10} L {xa} {yy} L {xb} {yy} L {xb} {yy + 10}" fill="none" stroke="{col}" stroke-width="2"/>')
    text((xa + xb) / 2, yy - 5, lab, size=11.5, weight="bold", fill=col, anchor="middle")
text(x0, ay + 44, "Indicateurs de bout en bout — décision d'architecture, portés par CS10.5 ; aucune cible avant une ligne de base mesurée", size=11.5, fill=C["muted"], italic=True)

# ---- B. tableaux de situation --------------------------------------------------------
sy, sh = 450, 108
band(sy, sh, "B · TABLEAUX DE SITUATION — le monde tel que la plateforme le montre : des produits des capacités, pas des indicateurs",
     C["eff_band"], C["eff_stroke"], C["eff_badge"], note="on ne pilote pas la plateforme avec une carte ; on ne comprend pas une situation avec un taux de rejet")
SIT = [("Carte de situation et vues par habilitation", "geospatial C10, C16, C17, C19"), ("Chronologies et antécédents", "recherche C06, C08"),
       ("Anomalies, corrélations, hypothèses", "detection C07–C09"), ("Alertes ouvertes et supervision", "alertes C15"),
       ("Exécution en cours et situation à jour", "execution C11, C21"), ("Parc et disponibilité des moyens", "logistique C03, C21"),
       ("Options comparées et dossier de décision", "decision C02–C04")]
n = len(SIT); gap = 12; cw = (x1 - x0 - gap * (n - 1)) / n
for i, (t, ref) in enumerate(SIT):
    x = x0 + i * (cw + gap)
    rect(x, sy + 40, cw, 54, C["eff_fill"], C["eff_stroke"], sw=1.2, r=6)
    text(x + cw / 2, sy + 62, t, size=12.5, weight="bold", fill=C["ink"], anchor="middle")
    text(x + cw / 2, sy + 82, ref, size=11, fill=C["muted"], anchor="middle")

# ---- C. sept familles ----------------------------------------------------------------
fy, fh = 574, 232
band(fy, fh, "C · SEPT FAMILLES DE TABLEAUX DE BORD, PAR RÔLE — les mêmes données, des vues adaptées ; jamais des chiffres différents selon la direction",
     C["bg"], C["core_stroke"], C["core_stroke"], note="comptes : indicateurs de pilotage existants, répartis mécaniquement par famille")
FAM = [
    ("F1", "Situation opérationnelle", "Commandement, cellules, permanence", "M1 · M4 · M5", "core", "manque : sources silencieuses (5)"),
    ("F2", "Analyse et menaces", "Analystes, experts, veille", "M4 · M5 · M6", "core", "manque : prévision contre réalité (3)"),
    ("F3", "Mission et exécution", "Commandement, responsables de mission, logistique", "M7 · M8", "core", "manque : effet attendu / observé (4), délai événement → décision (1)"),
    ("F4", "Données et connaissance", "Gestionnaires de données, opérateurs", "M1 · M2 · M3", "habil", "manque : taux de ressaisie (6) ; notation des sources — point 21"),
    ("F5", "Sécurité et audit", "Autorité de sécurité, auditeurs", "transverse — CS09", "gov", "manque : prévention des fuites — point 19"),
    ("F6", "Exploitation des agents et des modèles", "Équipe IA et plateforme, responsable IA", "plateforme", "learn", "manque : cycle de vie, coûts — points 16, 20"),
    ("F7", "Valeur ministérielle", "Ministère, direction", "toute la chaîne — effets", "effect", "règle : ligne de base avant tout chiffre — point 22"),
]
n = len(FAM); gap = 12; cw = (x1 - x0 - gap * (n - 1)) / n
for i, (fid, nom, roles, mail, pal, manque) in enumerate(FAM):
    fill, stroke, bdg = PAL[pal]
    x = x0 + i * (cw + gap); yy = fy + 40
    rect(x, yy, cw, 176, fill, stroke, sw=1.8, r=8)
    bwid = badge(x + 12, yy + 12, fid, bdg)
    text(x + 12 + bwid + 8, yy + 27, f'{DATA["parFamille"].get(fid, 0)} indicateurs', size=11, weight="bold", fill=bdg)
    # nom sur deux lignes si long
    words = nom.split(" ")
    if len(nom) > 22:
        cut = len(words) // 2 + (len(words) % 2)
        text(x + cw / 2, yy + 58, " ".join(words[:cut]), size=13, weight="bold", fill=C["ink"], anchor="middle")
        text(x + cw / 2, yy + 76, " ".join(words[cut:]), size=13, weight="bold", fill=C["ink"], anchor="middle")
    else:
        text(x + cw / 2, yy + 66, nom, size=13, weight="bold", fill=C["ink"], anchor="middle")
    add(f'<line x1="{x + 14}" y1="{yy + 86}" x2="{x + cw - 14}" y2="{yy + 86}" stroke="{stroke}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>')
    # rôles sur deux lignes
    rw = roles.split(", ")
    if len(roles) > 30 and len(rw) > 1:
        text(x + cw / 2, yy + 104, ", ".join(rw[:len(rw) // 2 + len(rw) % 2]) + ",", size=11, fill=C["ink2"], anchor="middle")
        text(x + cw / 2, yy + 119, ", ".join(rw[len(rw) // 2 + len(rw) % 2:]), size=11, fill=C["ink2"], anchor="middle")
    else:
        text(x + cw / 2, yy + 104, roles, size=11, fill=C["ink2"], anchor="middle")
    text(x + cw / 2, yy + 140, mail, size=11, weight="bold", fill=C["muted"], anchor="middle")
    # manque sur deux lignes si long
    if len(manque) > 34:
        mw = manque.split(" "); cut = len(mw) // 2
        text(x + cw / 2, yy + 158, " ".join(mw[:cut]), size=10, fill=C["gov_badge"], anchor="middle", italic=True)
        text(x + cw / 2, yy + 171, " ".join(mw[cut:]), size=10, fill=C["gov_badge"], anchor="middle", italic=True)
    else:
        text(x + cw / 2, yy + 164, manque, size=10, fill=C["gov_badge"], anchor="middle", italic=True)

# ---- D. ensemble de démarrage -----------------------------------------------------------
dy, dh = 822, 104
band(dy, dh, "D · ENSEMBLE DE DÉMARRAGE — six tableaux, chacun rattaché à une décision et à un rôle ; le tableau de valeur ministérielle vient après les lignes de base",
     C["hab_band"], C["hab_stroke"], C["hab_badge"])
DEM = [("Situation opérationnelle", "où porter l'attention et les moyens", "F1"), ("Alertes et menaces en cours", "confirmer, écarter, escalader, clôturer", "F2"),
       ("Exécution des décisions", "relancer, corriger, réaffecter", "F3"), ("Qualité des données entrantes", "retourner, former, régler un contrôle", "F4"),
       ("Attente humaine", "renforcer, déléguer, ajuster un seuil", "transverse"), ("Sécurité et accès", "révoquer, confiner, enquêter", "F5")]
n = len(DEM); gap = 12; cw = (x1 - x0 - gap * (n - 1)) / n
for i, (t, dec, fam) in enumerate(DEM):
    x = x0 + i * (cw + gap)
    rect(x, dy + 38, cw, 54, C["hab_fill"], C["hab_stroke"], sw=1.2, r=6)
    text(x + cw / 2, dy + 58, t, size=12.5, weight="bold", fill=C["ink"], anchor="middle")
    text(x + cw / 2, dy + 78, f"décision : {dec}  ·  {fam}", size=10.5, fill=C["ink2"], anchor="middle", italic=True)

# ---- E. garde-fous -----------------------------------------------------------------------
gy, gh = 942, 104
band(gy, gh, "E · GARDE-FOUS", C["gov_band"], C["gov_stroke"], C["gov_badge"])
GF = [("1 · Aucun chiffre de valeur sans ligne de base mesurée", "point 22 — décision prise"),
      ("2 · Une criticité explicable, pas une probabilité non calibrée", "detection C09–C10 · alertes C04–C05"),
      ("3 · Notation des sources et des unités gouvernée, jamais un classement affiché", "point 21 — CS09.1, CS10.3"),
      ("4 · Corrélation n'est pas causalité — l'interface le rappelle", "detection C08 · recherche C09")]
n = len(GF); gap = 12; cw = (x1 - x0 - gap * (n - 1)) / n
for i, (t, ref) in enumerate(GF):
    x = x0 + i * (cw + gap)
    rect(x, gy + 38, cw, 54, C["gov_fill"], C["gov_stroke"], sw=1.2, r=6)
    text(x + cw / 2, gy + 58, t, size=12.5, weight="bold", fill=C["ink"], anchor="middle")
    text(x + cw / 2, gy + 78, ref, size=10.5, fill=C["muted"], anchor="middle")

# ---- légende / pied --------------------------------------------------------------------------
ly = 1116
lx = M
for lab, fill, stroke in [("Maillon de la chaîne (capacité)", C["core_fill"], C["core_stroke"]), ("Produit de situation", C["eff_fill"], C["eff_stroke"]),
                          ("Gouvernance et sécurité", C["gov_fill"], C["gov_stroke"]), ("Démarrage / autorité humaine", C["hab_fill"], C["hab_stroke"]),
                          ("Plateforme et apprentissage", C["lrn_fill"], C["lrn_stroke"])]:
    rect(lx, ly - 12, 30, 17, fill, stroke, sw=1.2, r=3)
    text(lx + 38, ly + 1, lab, size=12, fill=C["ink2"]); lx += 38 + len(lab) * 6.6 + 30
text(W - M, ly + 1, f'{DATA["total"]} indicateurs de pilotage (25 logigrammes) + 6 indicateurs de bout en bout  ·  Proposé par HIDIYA  ·  DIFFUSION RESTREINTE', size=11.5, fill=C["muted"], anchor="end")
add("</svg>")
(HERE / "analytique_chaine.svg").write_text("\n".join(out), encoding="utf-8")
print("analytique_chaine.svg écrit")
