#!/usr/bin/env python3
"""Capability Map SENTINEL DEFENSE — niveau 1, SVG à mise en page maîtrisée.

La source Mermaid (capability_map.mmd) reste la version structurelle exportable ;
ce SVG est le visuel exécutif : bandes pleine largeur pour les couches habilitante
et transverses, palette du corpus, aucun chevauchement possible puisque chaque
position est calculée.
"""
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).parent
# le retour CS02 vers CS01 et le nombre de logigrammes sont lus dans content.js, la source unique
_js = "const c=require('./content.js');console.log(JSON.stringify({DEPS:c.DEPS,N:c.COMPTES.logigrammes}))"
DATA = json.loads(subprocess.run(["node", "-e", _js], cwd=HERE, capture_output=True,
                                 text=True, encoding="utf-8", check=True).stdout)
RETOUR = next(d for d in DATA["DEPS"] if d["de"] == "CS02" and d["vers"] == "CS01")
RETOUR_TXT = re.sub(r"\s*\([^)]*\)", "", RETOUR["quoi"].split(" : ", 1)[-1]).strip()

W, H = 1800, 1020
M = 40
FONT = "'Bell MT', Carlito, Calibri, 'Liberation Sans', Arial, sans-serif"

C = dict(ink="#0B1220", ink2="#1F2937", muted="#64748B", muted2="#94A3B8", line="#D8DEE6", white="#FFFFFF",
         core_fill="#EEF2F5", core_stroke="#566573", core_badge="#566573", core_band="#F8FAFC",
         hab_fill="#D9EAD3", hab_stroke="#38761D", hab_badge="#2F6B23", hab_band="#F6FBF4",
         gov_fill="#F4DDD8", gov_stroke="#990000", gov_badge="#8C0000", gov_band="#FDF7F5",
         lrn_fill="#FBF0C4", lrn_stroke="#A16207", lrn_badge="#A16207",
         accent="#B45F06")

CORE = [
    ("CS01", ["Orienter la recherche,", "acquérir et protéger", "l'information opérationnelle"],
             ["Aucune information perdue,", "du besoin jusqu'à la source"]),
    ("CS02", ["Transformer l'information", "brute en connaissance", "structurée et officielle"],
             ["Fin de la ressaisie,", "autorité humaine préservée"]),
    ("CS04", ["Comprendre", "la situation", "opérationnelle"],
             ["De plusieurs heures", "à quelques secondes"]),
    ("CS05", ["Détecter les menaces,", "les risques et", "les vulnérabilités"],
             ["De la réaction", "à l'anticipation"]),
    ("CS06", ["Produire le renseignement", "et l'intelligence", "opérationnelle"],
             ["Consolidation nationale", "en quelques heures"]),
    ("CS07", ["Préparer et soutenir", "la décision", "de commandement"],
             ["Décider vite et documenté ;", "l'autorité reste humaine"]),
    ("CS08", ["Coordonner et suivre", "l'exécution", "opérationnelle"],
             ["Chaque action a un responsable,", "un délai et une preuve"]),
]

out = []
add = out.append

def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def text(x, y, s, size=14, weight="normal", fill=C["ink"], anchor="start", italic=False, spacing=0):
    st = f'font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"'
    if italic: st += ' font-style="italic"'
    if spacing: st += f' letter-spacing="{spacing}"'
    add(f'<text x="{x}" y="{y}" {st}>{esc(s)}</text>')

def rect(x, y, w, h, fill, stroke, sw=1.5, r=6, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" ry="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

def badge(x, y, label, fill):
    w = 58
    add(f'<rect x="{x}" y="{y}" width="{w}" height="24" rx="4" ry="4" fill="{fill}"/>')
    text(x + w / 2, y + 17, label, size=14, weight="bold", fill=C["white"], anchor="middle", spacing=0.6)

def band(x, y, w, h, title, fill, stroke, title_color):
    rect(x, y, w, h, fill, stroke, sw=1.5, r=10)
    # onglet de titre
    tw = 12 + len(title) * 8.3
    add(f'<rect x="{x + 18}" y="{y - 13}" width="{tw}" height="26" rx="13" ry="13" fill="{C["white"]}" stroke="{stroke}" stroke-width="1.5"/>')
    text(x + 18 + tw / 2, y + 5, title, size=13, weight="bold", fill=title_color, anchor="middle", spacing=1.2)

add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add(f'<rect width="{W}" height="{H}" fill="{C["white"]}"/>')
add(f'<defs><marker id="retour" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
    f'<path d="M0,0 L10,5 L0,10 z" fill="{C["lrn_stroke"]}"/></marker></defs>')

# ---- en-tête ----------------------------------------------------------
text(M, 42, "SENTINEL DEFENSE  ·  CAPABILITY MAP  ·  NIVEAU 1", size=13, weight="bold", fill=C["accent"], spacing=1.8)
text(W - M, 42, "Quelles capacités souveraines l'État acquiert-il ?", size=14, fill=C["muted"], anchor="end", italic=True)
add(f'<line x1="{M}" y1="54" x2="{W - M}" y2="54" stroke="{C["line"]}" stroke-width="1"/>')

# ---- bande cœur de mission --------------------------------------------
by, bh = 92, 358
band(M, by, W - 2 * M, bh, "CAPACITÉS DE CŒUR DE MISSION  ·  du besoin exprimé à l'action exécutée",
     C["core_band"], C["core_stroke"], C["core_stroke"])
n = len(CORE); gap = 26; inner = W - 2 * M - 2 * 28
bw = (inner - gap * (n - 1)) / n; bhh = 250; bx0 = M + 28; byy = by + 40
for i, (cid, name, effet) in enumerate(CORE):
    x = bx0 + i * (bw + gap)
    rect(x, byy, bw, bhh, C["core_fill"], C["core_stroke"], sw=2, r=8)
    badge(x + 16, byy + 16, cid, C["core_badge"])
    for k, ln in enumerate(name):
        text(x + bw / 2, byy + 84 + k * 24, ln, size=16.5, weight="bold", fill=C["ink"], anchor="middle")
    add(f'<line x1="{x + 22}" y1="{byy + 168}" x2="{x + bw - 22}" y2="{byy + 168}" stroke="{C["core_stroke"]}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>')
    for k, ln in enumerate(effet):
        text(x + bw / 2, byy + 194 + k * 20, ln, size=13, fill=C["muted"], anchor="middle", italic=True)
    if i < n - 1:
        cx = x + bw + gap / 2
        add(f'<path d="M {cx - 5} {byy + bhh / 2 - 9} L {cx + 4} {byy + bhh / 2} L {cx - 5} {byy + bhh / 2 + 9}" fill="none" stroke="{C["muted2"]}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>')

# ---- boucle de retour CS02 vers CS01 : l'information validée revient au besoin ----------
x1 = bx0; x2 = bx0 + bw + gap
xa, xb, yb = x2 + bw * 0.3, x1 + bw * 0.7, byy + bhh
add(f'<path d="M {xa} {yb + 4} C {xa} {yb + 46}, {xb} {yb + 46}, {xb} {yb + 10}" fill="none" stroke="{C["lrn_stroke"]}" '
    f'stroke-width="2.6" stroke-dasharray="4 4" marker-end="url(#retour)"/>')
text(xa + 14, yb + 28, "Boucle de retour", size=13, weight="bold", fill=C["lrn_stroke"])
text(xa + 14, yb + 46, RETOUR_TXT[0].upper() + RETOUR_TXT[1:] + " : elle revient évaluer la couverture du besoin.", size=13, fill=C["lrn_stroke"], italic=True)

# ---- bande habilitante --------------------------------------------------
hy, hh = 488, 118
band(M, hy, W - 2 * M, hh, "CAPACITÉ HABILITANTE  ·  connaissance et continuité",
     C["hab_band"], C["hab_stroke"], C["hab_badge"])
rect(M + 28, hy + 30, W - 2 * M - 56, 62, C["hab_fill"], C["hab_stroke"], sw=2, r=8)
badge(M + 46, hy + 49, "CS03", C["hab_badge"])
text(M + 122, hy + 56, "Construire et préserver la mémoire nationale de défense", size=18, weight="bold")
text(M + 122, hy + 78, "Un patrimoine informationnel durable, relié, versionné et gouverné : indépendant des individus et des supports, au service de toutes les capacités de mission.",
     size=13.5, fill=C["ink2"], italic=True)

# ---- bande transverse ---------------------------------------------------
ty, th = 644, 236
band(M, ty, W - 2 * M, th, "CAPACITÉS TRANSVERSES  ·  couvrent l'ensemble des capacités de mission",
     C["gov_band"], C["gov_stroke"], C["gov_badge"])
for j, (cid, fill, stroke, bdg, name, desc) in enumerate([
    ("CS09", C["gov_fill"], C["gov_stroke"], C["gov_badge"],
     "Gouverner, sécuriser et partager l'information de confiance",
     "Habilitations et besoin d'en connaître · classification et compartimentation · traçabilité et audit · traitement des incidents · contrôle des usages de l'IA · souveraineté et résilience de l'hébergement"),
    ("CS10", C["lrn_fill"], C["lrn_stroke"], C["lrn_badge"],
     "Apprendre et améliorer continuellement les capacités",
     "Retours d'expérience · indicateurs de pilotage · corrections humaines · incidents · mesures de qualité · évaluation des modèles : toute évolution reste sous validation institutionnelle"),
]):
    y = ty + 34 + j * 100
    rect(M + 28, y, W - 2 * M - 56, 78, fill, stroke, sw=2, r=8)
    badge(M + 46, y + 27, cid, bdg)
    text(M + 122, y + 32, name, size=18, weight="bold")
    text(M + 122, y + 56, desc, size=13.5, fill=C["ink2"], italic=True)

# ---- légende ------------------------------------------------------------
ly = 920
add(f'<line x1="{M}" y1="{ly - 22}" x2="{W - M}" y2="{ly - 22}" stroke="{C["line"]}" stroke-width="1"/>')
text(M, ly + 4, "Légende", size=13, weight="bold", fill=C["ink"], spacing=1)
lx = M + 110
for lab, fill, stroke in [("Cœur de mission", C["core_fill"], C["core_stroke"]), ("Habilitante", C["hab_fill"], C["hab_stroke"]),
                          ("Transverse · gouvernance et sécurité", C["gov_fill"], C["gov_stroke"]), ("Transverse · apprentissage", C["lrn_fill"], C["lrn_stroke"])]:
    rect(lx, ly - 12, 34, 20, fill, stroke, sw=1.5, r=3)
    text(lx + 44, ly + 3, lab, size=13.5, fill=C["ink2"])
    lx += 44 + len(lab) * 7.2 + 42
add(f'<path d="M {lx} {ly - 2} l 9 -9 l 9 9" fill="none" stroke="{C["muted2"]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(90 {lx + 9} {ly - 2})"/>')
text(lx + 30, ly + 3, "sens de lecture du cycle", size=13.5, fill=C["ink2"])
lx += 30 + 24 * 7.2 + 36
add(f'<line x1="{lx}" y1="{ly - 2}" x2="{lx + 34}" y2="{ly - 2}" stroke="{C["lrn_stroke"]}" stroke-width="2.6" stroke-dasharray="4 4"/>')
text(lx + 44, ly + 3, "boucle de retour (toutes les dépendances : vue dédiée)", size=13.5, fill=C["ink2"])

text(M, ly + 40, f"Niveau 1, capacités souveraines  ·  Niveau 2, sous-capacités  ·  Niveau 3, logigrammes opérationnels ({DATA['N']} documents)  ·  Niveau 4, services habilitants SENTINEL DEFENSE",
     size=12.5, fill=C["muted"])
text(W - M, ly + 40, "Proposé par HIDIYA  ·  DIFFUSION RESTREINTE", size=12.5, fill=C["muted"], anchor="end")

add("</svg>")
Path(__file__).with_name("capability_map.svg").write_text("\n".join(out), encoding="utf-8")
print("capability_map.svg écrit")
