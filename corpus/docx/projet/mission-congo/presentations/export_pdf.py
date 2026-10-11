"""Exporte les présentations 02 à 06 et 10 en PDF (pdf/), par PowerPoint : copie de secours pour la projection.

    python corpus/docx/projet/mission-congo/presentations/export_pdf.py
"""
import glob, os, sys, win32com.client
SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); OUT = os.path.join(SRC, 'pdf')
pp = win32com.client.DispatchEx('PowerPoint.Application')
try:
    for f in sorted(glob.glob(os.path.join(SRC, '[01]*_Deck_*.pptx'))):
        p = pp.Presentations.Open(f, True, False, False)
        out = os.path.join(OUT, os.path.basename(f)[:-5] + '.pdf')
        p.SaveAs(out, 32); n = p.Slides.Count; p.Close()
        print('ok', os.path.basename(out), n, flush=True)
finally:
    pp.Quit()
