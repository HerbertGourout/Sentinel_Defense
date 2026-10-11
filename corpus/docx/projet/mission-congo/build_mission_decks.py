# -*- coding: utf-8 -*-
"""SENTINEL-DEFENSE — les diaporamas du séjour, tirés du dossier de projet v3 par sélection de pages.

    python corpus/docx/projet/mission-congo/build_mission_decks.py

Aucune page n'est réécrite : chaque diaporama est une sélection ordonnée des pages du dossier v3, que
PowerPoint enregistre ensuite (suppression propre des pages non retenues). Une correction du dossier se
reporte donc dans les diaporamas en relançant ce script.

Règle : les montants ne sont projetés qu'en séance restreinte (J4, et la restitution au cabinet J5).
Les pages 21, 22, 24 à 28 portent des montants ; elles n'apparaissent pas dans les decks J1 à J3.
"""
import os, shutil, sys
import win32com.client

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(ICI), "Plateforme d'intelligence de defense — v3 (27 sept. 2026).pptx")

DECKS = {
    '02_Deck_J1_Audience_cabinet.pptx':        [1, 2, 3, 4, 5, 7, 18, 23, 63],
    '03_Deck_J2_Presentation_pleniere.pptx':   [1, 2, 3, 4, 5, 6, 7, 8, 13, 67, 18, 19, 20, 23, 29, 30, 41, 45, 53, 55, 56, 57, 62, 63],
    '04_Deck_J3_Atelier_metier.pptx':          [1, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 67, 68, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
    '05_Deck_J3_Atelier_technique.pptx':       [1, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
    '06_Deck_J4_Phase0_budget_RESTREINT.pptx': [1, 21, 22, 23, 24, 25, 26, 27, 28, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66],
    '10_Deck_J5_Restitution.pptx':             [1, 5, 26, 23, 55, 63],
}
MONTANTS = {21, 22, 24, 25, 26, 27, 28, 65}
for nom, pages in DECKS.items():
    if not nom.startswith(('06', '10')):
        assert not MONTANTS & set(pages), f'{nom} : une page à montants ne doit pas être projetée hors séance restreinte'

app = win32com.client.Dispatch('PowerPoint.Application')
try:
    for nom, pages in DECKS.items():
        out = os.path.join(ICI, nom)
        shutil.copyfile(SRC, out)
        pres = app.Presentations.Open(out, False, False, False)
        n = pres.Slides.Count
        # les pages gardent leur ordre dans le dossier ; on déplace ensuite celles que la sélection réordonne
        for i in range(n, 0, -1):
            if i not in pages:
                pres.Slides(i).Delete()
        garde = sorted(pages)
        for cible, page in enumerate(pages, start=1):
            pos = garde.index(page) + 1
            if pos != cible:
                pres.Slides(pos).MoveTo(cible)
                garde.insert(cible - 1, garde.pop(pos - 1))
        pres.Save(); pres.Close()
        print('✔', nom, len(pages), 'pages')
finally:
    app.Quit()
