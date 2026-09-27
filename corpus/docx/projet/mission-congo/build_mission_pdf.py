# -*- coding: utf-8 -*-
"""SENTINEL-DEFENSE — versions PDF du dossier de mission, prêtes à imprimer.

    python corpus/docx/projet/mission-congo/build_mission_pdf.py

1. 14_Ecrans_de_demonstration.pdf : les captures de capture_demo.cjs, une par page (secours si la
   démonstration ne peut pas être projetée).
2. pdf/*.pdf : chaque document Word du dossier, converti par Word, et le nombre de pages de chacun.
"""
import glob, os, shutil
from PIL import Image
import win32com.client

ICI = os.path.dirname(os.path.abspath(__file__))

caps = sorted(glob.glob(os.path.join(ICI, 'captures', '*.png')))
if caps:
    ims = [Image.open(f).convert('RGB') for f in caps]
    ims[0].save(os.path.join(ICI, '14_Ecrans_de_demonstration.pdf'), save_all=True, append_images=ims[1:], resolution=150)
    print('✔ 14_Ecrans_de_demonstration.pdf', len(ims), 'pages')
    shutil.rmtree(os.path.join(ICI, 'captures'), ignore_errors=True)

os.makedirs(os.path.join(ICI, 'pdf'), exist_ok=True)
word = win32com.client.Dispatch('Word.Application')
word.Visible = False
try:
    for f in sorted(glob.glob(os.path.join(ICI, '*.docx'))):
        d = word.Documents.Open(f, ReadOnly=True)
        pages = d.ComputeStatistics(2)  # wdStatisticPages
        out = os.path.join(ICI, 'pdf', os.path.basename(f)[:-5] + '.pdf')
        d.SaveAs2(out, FileFormat=17)   # wdFormatPDF
        d.Close(False)
        print(f'✔ {os.path.basename(out)} — {pages} page(s)')
finally:
    word.Quit()
