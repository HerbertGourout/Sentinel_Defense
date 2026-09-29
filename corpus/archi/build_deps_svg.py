#!/usr/bin/env python3
"""Vue des dépendances entre capacités — SVG à mise en page maîtrisée.

    python3 build_deps_svg.py        # écrit dependencies.svg

La source Mermaid (dependencies.mmd) reste la version structurelle exportable ; ce SVG est le visuel
exécutif du document d'Étape 1, dans la palette du corpus, avec des positions calculées — donc sans
chevauchement possible et reproductible d'une machine à l'autre.

Contrairement à build_map_svg.py, ce script ne recopie aucun libellé : les capacités (L1) et les
dépendances (DEPS) sont lues dans content.js, la seule source. Ajouter une dépendance dans content.js
suffit à la faire apparaître ici.
"""
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).parent

# --- lecture de la source unique -------------------------------------------------------------
_js = "const c=require('./content.js');console.log(JSON.stringify({L1:c.L1,DEPS:c.DEPS}))"
# encoding explicite : sans lui, Windows décode la sortie de node en cp1252 et les accents sont perdus
DATA = json.loads(subprocess.run(["node", "-e", _js], cwd=HERE, capture_output=True,
                                 text=True, encoding="utf-8", check=True).stdout)
L1 = {c["id"]: c for c in DATA["L1"]}
DEPS = DATA["DEPS"]

W, H = 2200, 760
M = 40
FONT = "'Bell MT', Carlito, Calibri, 'Liberation Sans', Arial, sans-serif"

C = dict(ink="#0B1220", ink2="#1F2937", muted="#64748B", muted2="#94A3B8", line="#D8DEE6", white="#FFFFFF",
         core_fill="#EEF2F5", core_stroke="#566573", core_badge="#566573",
         hab_fill="#D9EAD3", hab_stroke="#38761D", hab_badge="#2F6B23", hab_band="#F6FBF4",
         gov_fill="#F4DDD8", gov_stroke="#990000", gov_badge="#8C0000", gov_band="#FDF7F5",
         lrn_fill="#FBF0C4", lrn_stroke="#A16207", lrn_badge="#A16207", lrn_band="#FEFBEF",
         lnk_stroke="#674EA7", accent="#B45F06")

out = []
add = out.append


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text(x, y, s, size=14, weight="normal", fill=C["ink"], anchor="start", italic=False, spacing=0):
    st = f'font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"'
    if italic:
        st += ' font-style="italic"'
    if spacing:
        st += f' letter-spacing="{spacing}"'
    add(f'<text x="{x}" y="{y}" {st}>{esc(s)}</text>')


def rect(x, y, w, h, fill, stroke, sw=1.5, r=6, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" ry="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')


def badge(x, y, label, fill, w=58):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="22" rx="4" ry="4" fill="{fill}"/>')
    text(x + w / 2, y + 16, label, size=13, weight="bold", fill=C["white"], anchor="middle", spacing=0.6)


def arrow(d, stroke, dash=None, width=2.0, marker="arr"):
    da = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{width}"{da} marker-end="url(#{marker})"/>')


def wrap(s, width):
    words, lines, cur = s.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > width and cur:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    if cur:
        lines.append(cur)
    return lines


# --- cadre ------------------------------------------------------------------------------------
add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add(f'<rect width="{W}" height="{H}" fill="{C["white"]}"/>')
add('<defs>')
for name, color in (("arr", C["core_stroke"]), ("arrh", C["hab_stroke"]), ("arrl", C["lrn_stroke"]),
                    ("arrv", C["lnk_stroke"]), ("arrg", C["gov_stroke"])):
    add(f'<marker id="{name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path d="M0,0 L10,5 L0,10 z" fill="{color}"/></marker>')
add('</defs>')

text(M, 36, "SENTINEL DEFENSE — dépendances entre capacités souveraines", size=21, weight="bold", spacing=0.4)
add(f'<line x1="{M}" y1="54" x2="{W - M}" y2="54" stroke="{C["line"]}" stroke-width="1"/>')

# --- cadre transverse CS09 ---------------------------------------------------------------------
FX, FY, FW, FH = M, 78, W - 2 * M, 574
rect(FX, FY, FW, FH, C["gov_band"], C["gov_stroke"], sw=1.6, r=10, dash="7 5")
badge(FX + 16, FY + 14, "CS09", C["gov_badge"])
text(FX + 84, FY + 30, L1["CS09"]["nom"], size=14.5, weight="bold", fill=C["gov_badge"])
text(FX + 84, FY + 48, "s'applique à chaque étape des neuf autres capacités : habilitations, classification, traçabilité, contrôle de l'IA",
     size=12, fill=C["muted"])

# --- socle CS03 ----------------------------------------------------------------------------------
BX, BW = FX + 26, FW - 52
SY, SH = FY + 70, 54
rect(BX, SY, BW, SH, C["hab_band"], C["hab_stroke"], sw=1.6, r=8)
badge(BX + 14, SY + 16, "CS03", C["hab_badge"])
text(BX + 82, SY + 24, L1["CS03"]["nom"], size=14, weight="bold", fill=C["hab_badge"])
text(BX + 82, SY + 42, "socle : fonds interrogeable, situation de référence, informations consolidables", size=12, fill=C["muted"])

# --- chaîne cœur de mission -----------------------------------------------------------------------
COLS = [["CS01"], ["CS02"], ["CS04", "CS05"], ["CS06"], ["CS07"], ["CS08"]]
# boîtes volontairement étroites : l'espace gagné sert aux libellés des dépendances, qui doivent tenir
# dans l'intervalle entre deux colonnes sans recouvrir les boîtes
BOXW, BOXH, STACKH = 244, 124, 62
ROW_Y = SY + SH + 96
gap = (BW - len(COLS) * BOXW) / (len(COLS) - 1)
pos = {}
for i, col in enumerate(COLS):
    x = BX + i * (BOXW + gap)
    if len(col) == 1:
        cs = col[0]
        rect(x, ROW_Y, BOXW, BOXH, C["core_fill"], C["core_stroke"], sw=1.6)
        badge(x + 12, ROW_Y + 12, cs, C["core_badge"])
        for j, line in enumerate(wrap(L1[cs]["nom"], 34)[:3]):
            text(x + 12, ROW_Y + 56 + j * 17, line, size=13, weight="bold")
        pos[cs] = (x, ROW_Y, BOXW, BOXH)
    else:
        for k, cs in enumerate(col):
            y = ROW_Y + k * (STACKH + 8)
            rect(x, y, BOXW, STACKH, C["core_fill"], C["core_stroke"], sw=1.6)
            badge(x + 12, y + 9, cs, C["core_badge"])
            for j, line in enumerate(wrap(L1[cs]["nom"], 32)[:2]):
                text(x + 82, y + 22 + j * 15, line, size=12, weight="bold")
            pos[cs] = (x, y, BOXW, STACKH)

# --- apprentissage CS10 ----------------------------------------------------------------------------
LY, LH = FY + FH - 74, 54
rect(BX, LY, BW, LH, C["lrn_band"], C["lrn_stroke"], sw=1.6, r=8)
badge(BX + 14, LY + 16, "CS10", C["lrn_badge"])
text(BX + 82, LY + 24, L1["CS10"]["nom"], size=14, weight="bold", fill=C["lrn_badge"])
text(BX + 82, LY + 42, "reçoit les résultats, les écarts, les indicateurs, les corrections humaines et les incidents de toutes les capacités",
     size=12, fill=C["muted"])

# --- dépendances ------------------------------------------------------------------------------------
QUOI = {(d["de"], d["vers"]): d["quoi"] for d in DEPS}


def edge_label(x, y, s, fill=C["muted"], size=10, width=20):
    for j, line in enumerate(wrap(s, width)[:3]):
        text(x, y + j * 12, line, size=size, fill=fill, anchor="middle")


# chaîne « produit » : d'une colonne à la suivante
CHAIN = [("CS01", "CS02"), ("CS02", "CS04"), ("CS04", "CS06"), ("CS06", "CS07"), ("CS07", "CS08")]
LABELS = {
    ("CS01", "CS02"): "Information qualifiée, identifiée et tracée",
    ("CS02", "CS04"): "Connaissance structurée et officialisée",
    ("CS04", "CS06"): "Situation comprise, faits qualifiés, alertes confirmées",
    ("CS06", "CS07"): "Produits d'intelligence sourcés et validés",
    ("CS07", "CS08"): "Décision validée, justifiée et diffusée",
}
mid_y = ROW_Y + BOXH / 2
for a, b in CHAIN:
    xa = pos[a][0] + pos[a][2]
    xb = pos[b][0]
    arrow(f"M {xa + 4} {mid_y} L {xb - 8} {mid_y}", C["core_stroke"], width=2.2)
    edge_label((xa + xb) / 2, mid_y - 26, LABELS[(a, b)])

# CS05 rejoint la chaîne au même rang que CS04
x5, y5, w5, h5 = pos["CS05"]
arrow(f"M {x5 + w5 + 4} {y5 + h5 / 2} L {pos['CS06'][0] - 8} {y5 + h5 / 2}", C["core_stroke"], width=2.0)

# socle CS03 → CS04 et CS06 : descente verticale ; CS05 est sous CS04, on contourne par la gauche
for cs in ("CS04", "CS06"):
    x, y, w, h = pos[cs]
    cx = x + w / 2
    arrow(f"M {cx} {SY + SH + 4} L {cx} {y - 8}", C["hab_stroke"], dash="6 4", width=1.8, marker="arrh")
x5b, y5b, w5b, h5b = pos["CS05"]
arrow(f"M {x5b - 26} {SY + SH + 4} L {x5b - 26} {y5b + h5b / 2} L {x5b - 8} {y5b + h5b / 2}",
      C["hab_stroke"], dash="6 4", width=1.8, marker="arrh")
text(pos["CS04"][0] + BOXW / 2 + 16, SY + SH + 26, "socle", size=11, fill=C["hab_stroke"], anchor="start", italic=True)

# retour CS08 → CS03 (boucle de retour, ocre, par la droite)
x8, y8, w8, h8 = pos["CS08"]
arrow(f"M {x8 + w8 / 2} {y8 - 8} C {x8 + w8 / 2} {SY + SH + 40}, {BX + BW - 40} {SY + SH + 40}, {BX + BW - 40} {SY + SH + 6}",
      C["lrn_stroke"], dash="3 4", width=1.8, marker="arrl")
edge_label(x8 + w8 / 2 - 40, SY + SH + 58, "Situation mise à jour, comptes rendus d'exécution", C["lrn_stroke"])

# orientation CS07 / CS05 → CS01 (violet, par le bas de la chaîne)
x1, y1, w1, h1 = pos["CS01"]
x7, y7, w7, h7 = pos["CS07"]
back_y = ROW_Y + BOXH + 58
arrow(f"M {x7 + w7 / 2} {y7 + h7 + 6} C {x7 + w7 / 2} {back_y}, {x1 + w1 / 2} {back_y}, {x1 + w1 / 2} {y1 + h1 + 8}",
      C["lnk_stroke"], dash="3 4", width=1.8, marker="arrv")
edge_label((x1 + x7) / 2 + BOXW / 2, back_y + 16, "Orientation : besoin de renseignement à couvrir", C["lnk_stroke"], width=26)

# retours vers CS10 et boucle de CS10 vers l'amont
xr = x8 + w8 / 2 + 60
arrow(f"M {xr} {ROW_Y + BOXH + 6} L {xr} {LY - 8}", C["lrn_stroke"], dash="3 4", width=1.8, marker="arrl")
text(xr - 10, LY - 20, "résultats, écarts, indicateurs", size=11, fill=C["lrn_stroke"], anchor="end")
xl = x1 + w1 / 2 - 60
arrow(f"M {xl} {LY - 8} L {xl} {ROW_Y + BOXH + 6}", C["lrn_stroke"], dash="3 4", width=1.8, marker="arrl")
text(xl + 10, LY - 20, "référentiels, règles, modèles mis à jour", size=11, fill=C["lrn_stroke"])

# --- légende -------------------------------------------------------------------------------------
ly = H - 32
add(f'<line x1="{M}" y1="{ly - 22}" x2="{W - M}" y2="{ly - 22}" stroke="{C["line"]}" stroke-width="1"/>')
legend = [("Trait plein", C["core_stroke"], None, "produit consommé en aval"),
          ("Pointillé long", C["hab_stroke"], "6 4", "socle : la mémoire alimente"),
          ("Pointillé court", C["lrn_stroke"], "3 4", "boucle de retour"),
          ("Pointillé court", C["lnk_stroke"], "3 4", "orientation"),
          ("Cadre", C["gov_stroke"], "7 5", "gouvernance transverse (CS09)")]
lx = M
for _, color, dash, label in legend:
    d = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<line x1="{lx}" y1="{ly - 4}" x2="{lx + 34}" y2="{ly - 4}" stroke="{color}" stroke-width="2.2"{d}/>')
    text(lx + 42, ly, label, size=12, fill=C["muted"])
    lx += 42 + len(label) * 6.6 + 34
text(W - M, ly, f"{len(DEPS)} dépendances déclarées dans content.js  ·  Proposé par HIDIYA  ·  DIFFUSION RESTREINTE",
     size=12, fill=C["muted"], anchor="end")

add("</svg>")
Path(__file__).with_name("dependencies.svg").write_text("\n".join(out), encoding="utf-8")
print("dependencies.svg écrit")
