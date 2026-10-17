#!/usr/bin/env bash
# SENTINEL DEFENSE — chaîne de régénération du corpus.
#
#   bash build.sh            # dumps + données analytiques + graph (ce dont l'application a besoin)
#   bash build.sh dumps      # tous les workflows Word (docx/out/) + leurs dumps JSON (dump/)
#   bash build.sh analytique # analytique_data.json (rattachement des indicateurs) à partir des dumps
#   bash build.sh graph      # graph/graph.json à partir des sources
#   bash build.sh docs       # tous les documents d'architecture (fiches, flux par capacité, et les trois à schéma)
#   bash build.sh images     # schémas SVG + PNG et les trois documents qui les embarquent
#   bash build.sh check      # vérifie que les documents Word des workflows sont inchangés (byte-identiques hors métadonnées)
#
# Principe : une seule source (les .mmd + .config.json + les fichiers *content.js) ; tout le reste est dérivé.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"

KEYS="orientation collecte qualification offline structuration validation memoire recherche geospatial detection alertes production brq decision execution logistique diffusion acces audit incident ia continuite homologation habilitations retex"

dumps() {
  mkdir -p docx/out dump
  for k in $KEYS; do
    # le nom du document Word est porté par le config (title) ; ici on nomme par clé, le dump est l'objet principal
    node docx/mermaid2docx.js "docx/$k.mmd" "docx/out/$k.docx" "docx/$k.config.json" --dump "dump/$k.json" > /dev/null
    echo "dump/$k.json"
  done
}

# analytique_data.json rattache les 111 indicateurs des dumps à leur famille et à leur maillon ;
# build_graph.js le lit : il se régénère donc avec les dumps, avant le graphe.
analytique() {
  ( cd archi/analytique && node compute_analytique.js )
}

graph() {
  node graph/build_graph.js
}

# Les trois documents de lecture ministérielle embarquent un schéma : chaque schéma est d'abord produit
# en SVG (positions calculées, reproductible), puis rasterisé par le Chromium de Playwright.
# Prérequis : python3 et « npx playwright install chromium » une fois.
images() {
  ( cd archi && PYTHONIOENCODING=utf-8 python3 build_map_svg.py && PYTHONIOENCODING=utf-8 python3 build_deps_svg.py )
  ( cd archi/agentique && PYTHONIOENCODING=utf-8 python3 build_agentique_svg.py )
  ( cd archi/analytique && PYTHONIOENCODING=utf-8 python3 build_analytique_svg.py )
  ( cd archi && node agentique/render_png.js capability_map.svg capability_map_exec.png )
  ( cd archi && node agentique/render_png.js dependencies.svg dependencies.png )
  ( cd archi/agentique && node render_png.js agentique_synthese.svg agentique_synthese.png )
  ( cd archi/analytique && node ../agentique/render_png.js analytique_chaine.svg analytique_chaine.png )
  ( cd archi && node build_archi_docx.js )
  ( cd archi/agentique && node build_agentique_docx.js )
  ( cd archi/analytique && node build_analytique_docx.js )
}

docs() {
  analytique
  ( cd archi/flows && node build_capa_flows.js )
  ( cd archi && node build_fiches_docx.js )
  ( cd archi && node build_decisions_docx.js )
  ( cd archi && node build_note_docx.js )
  ( cd archi && node build_realisation_docx.js )
  ( cd archi/analytique && node build_bilan_docx.js )
  ( cd archi/donnees && node build_donnees_docx.js )
  ( cd archi/diagnostic && node build_hypotheses_docx.js && node build_methode_docx.js && node build_instruments_docx.js && { python3 -c "import openpyxl" 2>/dev/null && python3 build_xlsform.py || python build_xlsform.py; } && node build_cadre_analyse_docx.js )
  images
}

check() {
  # PYTHONIOENCODING : la console Windows est en cp1252 et ne peut pas écrire « → » sans cela.
  PYTHONIOENCODING=utf-8 python3 - <<'PY'
import zipfile, hashlib, subprocess, glob, os, sys, tempfile
D = os.path.abspath('docx'); tmp = tempfile.mkdtemp()
ref = {os.path.basename(f): f for f in glob.glob(os.path.join(D, 'ref', '*.docx'))}
if not ref:
    print("Aucune référence dans docx/ref/ — déposer les documents Word validés pour activer le contrôle."); sys.exit(0)
core = lambda z: {n: hashlib.md5(z.read(n)).hexdigest() for n in z.namelist() if n != 'docProps/core.xml'}
# Deux situations distinctes : un ÉCART sur un document qui a une référence validée est une régression
# (sortie en erreur) ; un document SANS référence est un document nouveau, pas encore validé par
# l'institution — il est signalé, il ne fait pas échouer le contrôle.
bad = 0; unref = []
for cfg in sorted(glob.glob(os.path.join(D, '*.config.json'))):
    k = os.path.basename(cfg)[:-12]; out = os.path.join(tmp, k + '.docx')
    subprocess.run(['node', os.path.join(D, 'mermaid2docx.js'), os.path.join(D, k + '.mmd'), out, cfg], check=True, capture_output=True)
    hn = core(zipfile.ZipFile(out)); m = None
    for name, f in ref.items():
        ze = zipfile.ZipFile(f)
        if hashlib.md5(ze.read('word/header1.xml')).hexdigest() == hn['word/header1.xml']: m = (name, core(ze)); break
    if not m: print(f'{k:14s} -- sans référence déposée (document nouveau, à faire valider)'); unref.append(k); continue
    diff = [n for n in set(hn) | set(m[1]) if hn.get(n) != m[1].get(n)]
    print(f'{k:14s} → {m[0]:58s} ' + ('IDENTIQUE' if not diff else 'DIFF ' + str(diff)))
    bad += bool(diff)
print(f'écarts : {bad}' + (f' · sans référence : {len(unref)} ({", ".join(unref)})' if unref else ''))
sys.exit(1 if bad else 0)
PY
}

case "${1:-all}" in
  dumps)      dumps ;;
  analytique) analytique ;;
  graph)      graph ;;
  docs)       docs ;;
  images)     images ;;
  check)      check ;;
  all)        dumps; analytique; graph ;;
  *) echo "usage: build.sh [dumps|analytique|graph|docs|images|check]"; exit 2 ;;
esac
