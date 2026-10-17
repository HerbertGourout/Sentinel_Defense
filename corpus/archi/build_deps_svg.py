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


# --- dépendances déclarées, à tracer toutes ----------------------------------------------------------
def _ids(s):
    return ["*"] if s.strip() == "toutes" else [x.strip() for x in s.split("·")]


def _court(q):
    """Libellé d'un lien : le texte de la dépendance sans ses renvois d'étapes entre parenthèses."""
    import re
    return re.sub(r"\s*\([^)]*étape[^)]*\)", "", q).strip()


DECLARE = {}
for d in DEPS:
    for a in _ids(d["de"]):
        for b in _ids(d["vers"]):
            DECLARE[(a, b)] = d
DESSINE = set()


def dep(a, b):
    """Note la dépendance comme tracée et rend son libellé ; échoue si elle n'est pas déclarée."""
    if (a, b) not in DECLARE:
        raise SystemExit(f"dépendance non déclarée dans content.js : {a} → {b}")
    DESSINE.add((a, b))
    return _court(DECLARE[(a, b)]["quoi"])


# --- géométrie ---------------------------------------------------------------------------------------
H = 850
FX, FY, FW = M, 78, W - 2 * M
BX, BW = FX + 26, FW - 52
SY, SH = FY + 70, 54                      # socle CS03
ROW_Y = SY + SH + 140                     # chaîne cœur de mission
RIGHT_LANE = 64                           # couloir à droite : retour de CS10 vers CS03
COLS = [["CS01"], ["CS02"], ["CS04", "CS05"], ["CS06"], ["CS07"], ["CS08"]]
BOXW, BOXH, STACKH = 244, 124, 62
RB = ROW_Y + 2 * STACKH + 8               # bas de la rangée
LANE_A, LANE_B, LANE_D = RB + 40, RB + 86, RB + 160
LY, LH = RB + 214, 54                     # CS10
FH = LY + LH + 22 - FY

# --- cadre ---------------------------------------------------------------------------------------
add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add(f'<rect width="{W}" height="{H}" fill="{C["white"]}"/>')
add('<defs>')
for name, color in (("arr", C["core_stroke"]), ("arrh", C["hab_stroke"]), ("arrl", C["lrn_stroke"]),
                    ("arrv", C["lnk_stroke"]), ("arrg", C["gov_stroke"])):
    add(f'<marker id="{name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path d="M0,0 L10,5 L0,10 z" fill="{color}"/></marker>')
add('</defs>')

text(M, 36, "SENTINEL DEFENSE : dépendances entre capacités souveraines", size=21, weight="bold", spacing=0.4)
add(f'<line x1="{M}" y1="54" x2="{W - M}" y2="54" stroke="{C["line"]}" stroke-width="1"/>')

rect(FX, FY, FW, FH, C["gov_band"], C["gov_stroke"], sw=1.6, r=10, dash="7 5")
badge(FX + 16, FY + 14, "CS09", C["gov_badge"])
text(FX + 84, FY + 30, L1["CS09"]["nom"], size=14.5, weight="bold", fill=C["gov_badge"])
text(FX + 84, FY + 48, _court(DECLARE[("CS09", "*")]["quoi"]),
     size=12, fill=C["muted"])
dep("CS09", "*")

rect(BX, SY, BW, SH, C["hab_band"], C["hab_stroke"], sw=1.6, r=8)
badge(BX + 14, SY + 16, "CS03", C["hab_badge"])
text(BX + 82, SY + 24, L1["CS03"]["nom"], size=14, weight="bold", fill=C["hab_badge"])
text(BX + 82, SY + 42, "socle : " + _court(DECLARE[("CS03", "CS01")]["quoi"]).lower(), size=12, fill=C["muted"])

ROWW = BW - RIGHT_LANE
gap = (ROWW - len(COLS) * BOXW) / (len(COLS) - 1)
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

rect(BX, LY, BW, LH, C["lrn_band"], C["lrn_stroke"], sw=1.6, r=8)
badge(BX + 14, LY + 16, "CS10", C["lrn_badge"])
text(BX + 82, LY + 24, L1["CS10"]["nom"], size=14, weight="bold", fill=C["lrn_badge"])
text(BX + 82, LY + 42, "reçoit les résultats, les écarts, les indicateurs, les corrections humaines et les incidents de toutes les capacités",
     size=12, fill=C["muted"])


def lbl(x, y, s, fill=C["muted"], size=10, width=20, anchor="middle", lines=6):
    rows = wrap(s, width)
    if len(rows) > lines:
        raise SystemExit(f"libellé trop long pour sa place : {s}")
    for j, line in enumerate(rows):
        text(x, y + j * 12, line, size=size, fill=fill, anchor=anchor)


def X(cs, f):
    return pos[cs][0] + pos[cs][2] * f


def top(cs):
    return pos[cs][1]


def bot(cs):
    return pos[cs][1] + pos[cs][3]


def mid(cs):
    return pos[cs][1] + pos[cs][3] / 2


GREY, GREEN, OCRE, VIOLET = C["core_stroke"], C["hab_stroke"], C["lrn_stroke"], C["lnk_stroke"]
UP = SY + SH                               # bas du socle

# --- 1. chaîne des produits -------------------------------------------------------------------------
for a, b in (("CS01", "CS02"), ("CS06", "CS07"), ("CS07", "CS08")):
    xa, xb = pos[a][0] + BOXW, pos[b][0]
    arrow(f"M {xa + 4} {mid(a)} L {xb - 8} {mid(b)}", GREY, width=2.2)
    lbl((xa + xb) / 2, mid(a) - 42, dep(a, b), width=19)
xa, xb = pos["CS04"][0] + BOXW, pos["CS06"][0]
arrow(f"M {xa + 4} {mid('CS04')} L {xb - 8} {mid('CS04')}", GREY, width=2.2)
lbl((xa + xb) / 2, mid("CS04") + 14, dep("CS04", "CS06") + " (vers CS06 et CS07)", width=19); dep("CS04", "CS07")
arrow(f"M {xa + 4} {mid('CS05')} L {xb - 8} {mid('CS05')}", GREY, width=2.2)
lbl((xa + xb) / 2, mid("CS05") + 14, dep("CS05", "CS06") + " (vers CS06 et CS07)", width=19); dep("CS05", "CS07")

# --- 2. au-dessus de la chaîne : le socle et ce qui y remonte ---------------------------------------
for cs, f in (("CS01", 0.12), ("CS04", 0.5), ("CS06", 0.3)):
    arrow(f"M {X(cs, f)} {UP + 4} L {X(cs, f)} {top(cs) - 8}", GREEN, dash="6 4", width=1.8, marker="arrh")
    dep("CS03", cs)
x5 = pos["CS05"][0]
arrow(f"M {x5 - 26} {UP + 4} L {x5 - 26} {mid('CS05')} L {x5 - 8} {mid('CS05')}", GREEN, dash="6 4", width=1.8, marker="arrh")
dep("CS03", "CS05")
text(X("CS04", 0.5) + 8, UP + 22, "socle", size=11, fill=GREEN, italic=True)

# CS02 → CS03 : la connaissance officialisée entre en mémoire
xc = X("CS02", 0.86)
arrow(f"M {xc} {top('CS02') - 4} L {xc} {UP + 8}", GREY, width=2.0)
lbl(xc + 10, UP + 26, dep("CS02", "CS03"), width=15, anchor="start")

# CS02 → CS01 : seule une information validée revient au besoin
xa, xb = X("CS02", 0.14), X("CS01", 0.86)
peak = top("CS01") - 70
arrow(f"M {xa} {top('CS02') - 4} C {xa} {peak}, {xb} {peak}, {xb} {top('CS01') - 8}", OCRE, dash="3 4", width=2.6, marker="arrl")
lbl((xa + xb) / 2, peak - 42, dep("CS02", "CS01"), fill=OCRE, size=10.5, width=40, lines=4)

# CS07 → CS04 : demande du commandement
xa, xb, yh = X("CS07", 0.16), X("CS04", 0.84), top("CS04") - 30
arrow(f"M {xa} {top('CS07') - 4} L {xa} {yh} L {xb} {yh} L {xb} {top('CS04') - 8}", VIOLET, dash="3 4", width=1.8, marker="arrv")
lbl((X("CS06", 0.3) + xa) / 2 + 6, yh - 40, dep("CS07", "CS04"), fill=VIOLET, width=40, lines=3)

# CS08 → CS03 : situation mise à jour
xc = X("CS08", 0.75)
arrow(f"M {xc} {top('CS08') - 4} L {xc} {UP + 8}", OCRE, dash="3 4", width=1.8, marker="arrl")
lbl(xc - 10, UP + 26, dep("CS08", "CS03"), fill=OCRE, width=22, anchor="end")

# CS10 → CS03 : par le couloir de droite
xr = BX + BW - RIGHT_LANE / 2
arrow(f"M {xr} {LY - 4} L {xr} {UP + 8}", OCRE, dash="3 4", width=1.8, marker="arrl")
ty = (UP + LY) / 2
add(f'<text x="{xr - 8}" y="{ty}" font-family="{FONT}" font-size="10.5" fill="{OCRE}" text-anchor="middle" '
    f'transform="rotate(-90 {xr - 8} {ty})">{esc(dep("CS10", "CS03"))}</text>')

# --- 3. sous la chaîne : orientation et retours vers CS01 --------------------------------------------
# couloir A : CS01 → CS05, le danger immédiat
xa, xb = X("CS01", 0.88), X("CS05", 0.12)
arrow(f"M {xa} {bot('CS01') + 4} L {xa} {LANE_A} L {xb} {LANE_A} L {xb} {bot('CS05') + 8}", GREY, width=2.0)
lbl(X("CS02", 0.62), LANE_A - 6 - 24, dep("CS01", "CS05"), width=40, lines=3, anchor="start")

# couloir B : CS01 ⇄ CS06, la question qui appelle une analyse et le produit d'analyse en retour
xa, xb = X("CS01", 0.62), X("CS06", 0.2)
add(f'<path d="M {xa} {bot("CS01") + 8} L {xa} {LANE_B} L {xb} {LANE_B} L {xb} {bot("CS06") + 8}" fill="none" '
    f'stroke="{VIOLET}" stroke-width="2.0" stroke-dasharray="3 4" marker-start="url(#arrv)" marker-end="url(#arrv)"/>')
lbl(X("CS02", 0.62), LANE_B + 16, dep("CS01", "CS06") + " ; en retour : " + dep("CS06", "CS01").lower(),
    fill=VIOLET, width=44, lines=5, anchor="start")

# couloir D : CS07 et CS05 → CS01, le besoin à couvrir
xa, x5d, x7d = X("CS01", 0.3), X("CS05", 0.88), X("CS07", 0.5)
arrow(f"M {x7d} {bot('CS07') + 4} L {x7d} {LANE_D} L {xa} {LANE_D} L {xa} {bot('CS01') + 8}", VIOLET, dash="3 4", width=1.8, marker="arrv")
add(f'<path d="M {x5d} {bot("CS05") + 4} L {x5d} {LANE_D}" fill="none" stroke="{VIOLET}" stroke-width="1.8" stroke-dasharray="3 4"/>')
dep("CS05", "CS01")
lbl(X("CS06", 0.62), LANE_D + 16, dep("CS07", "CS01"), fill=VIOLET, width=60, lines=2, anchor="start")

# vers CS10 et retour de CS10
xc = X("CS08", 0.75)
arrow(f"M {xc} {bot('CS08') + 4} L {xc} {LY - 8}", OCRE, dash="3 4", width=1.8, marker="arrl")
lbl(xc - 10, LY - 50, dep("CS08", "CS10"), fill=OCRE, width=34, lines=3, anchor="end")
for cs in DECLARE:
    if cs[1] == "CS10":
        DESSINE.add(cs)
for cs, f in (("CS02", 0.4), ("CS05", 0.4)):
    arrow(f"M {X(cs, f)} {LY - 4} L {X(cs, f)} {bot(cs) + 8}", OCRE, dash="3 4", width=1.8, marker="arrl")
    dep("CS10", cs)
dep("CS10", "CS09")
lbl(X("CS05", 0.4) + 10, LY - 14, dep("CS10", "CS02") + " (vers CS02, CS05 et le cadre CS09)", fill=OCRE, width=200, lines=1, anchor="start")

# --- contrôle : toutes les dépendances déclarées sont tracées ----------------------------------------
manque = sorted(set(DECLARE) - DESSINE)
if manque:
    raise SystemExit("dépendances déclarées non tracées : " + ", ".join(f"{a} → {b}" for a, b in manque))

# --- légende -------------------------------------------------------------------------------------
ly = H - 26
add(f'<line x1="{M}" y1="{ly - 22}" x2="{W - M}" y2="{ly - 22}" stroke="{C["line"]}" stroke-width="1"/>')
legend = [(GREY, None, "produit consommé en aval"),
          (GREEN, "6 4", "socle : la mémoire alimente"),
          (OCRE, "3 4", "boucle de retour"),
          (VIOLET, "3 4", "orientation"),
          (C["gov_stroke"], "7 5", "gouvernance transverse (CS09)")]
lx = M
for color, dash, label in legend:
    d = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<line x1="{lx}" y1="{ly - 4}" x2="{lx + 34}" y2="{ly - 4}" stroke="{color}" stroke-width="2.2"{d}/>')
    text(lx + 42, ly, label, size=12, fill=C["muted"])
    lx += 42 + len(label) * 6.6 + 34
text(W - M, ly, f"{len(DEPS)} dépendances déclarées dans content.js, toutes tracées  ·  Proposé par HIDIYA  ·  DIFFUSION RESTREINTE",
     size=12, fill=C["muted"], anchor="end")

add("</svg>")
Path(__file__).with_name("dependencies.svg").write_text("\n".join(out), encoding="utf-8")
print(f"dependencies.svg écrit : {len(DESSINE)} liens tracés")
