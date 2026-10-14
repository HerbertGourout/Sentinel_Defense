"""Recueil des 25 logigrammes de référence en un seul document Word (et son PDF), dans l'ordre du cycle.

    python corpus/docx/recueil_logigrammes.py

L'ordre est celui des capacités (CS01 à CS10) et, dans chaque capacité, celui du discours des logigrammes
(docx/projet/discours/contenu/logigrammes_a.js et _b.js), lu par node : il n'est pas recopié ici. Chaque
logigramme est le document Word généré (docx/out/<clé>.docx, identique à sa référence déposée), inséré dans
sa propre section : sa mise en page, ses en-têtes et ses pieds de page sont conservés. Une page de sommaire
ouvre le recueil. Sortie : docx/ref/capability/SENTINEL_DEFENSE_Recueil_des_logigrammes.docx et .pdf.
Prérequis : bash build.sh dumps (docx/out à jour), Microsoft Word.
"""
import json, os, subprocess, sys
import win32com.client

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ICI, 'out')
DEST = os.path.join(ICI, 'ref', 'capability', 'SENTINEL_DEFENSE_Recueil_des_logigrammes.docx')

script = ("const L=[...require('./projet/discours/contenu/logigrammes_a'),...require('./projet/discours/contenu/logigrammes_b')];"
          "const G=require('../graph/graph.json');"
          "const cap=Object.fromEntries(G.nodes.filter(n=>n.type==='Capability').map(c=>[c.id,c.label]));"
          "console.log(JSON.stringify(L.map(l=>({cle:l.cle,cap:l.cap,capLabel:cap[l.cap],titre:l.titre}))))")
ordre = json.loads(subprocess.run(['node', '-e', script], cwd=ICI, capture_output=True, text=True, encoding='utf-8', check=True).stdout)
if len(ordre) != 25:
    sys.exit(f'{len(ordre)} logigrammes dans l\'ordre du discours, 25 attendus')
manque = [o['cle'] for o in ordre if not os.path.exists(os.path.join(OUT, o['cle'] + '.docx'))]
if manque:
    sys.exit('documents absents de docx/out (lancer bash build.sh dumps) : ' + ', '.join(manque))

word = win32com.client.DispatchEx('Word.Application')
word.Visible = False
word.DisplayAlerts = 0
try:
    doc = word.Documents.Add()
    sel = word.Selection
    # page de sommaire
    sel.Font.Name = 'Bell MT'
    sel.Font.Size = 22; sel.Font.Bold = True
    sel.TypeText('SENTINEL DEFENSE'); sel.TypeParagraph()
    sel.Font.Size = 16; sel.Font.Bold = False
    sel.TypeText('Recueil des vingt-cinq logigrammes de référence'); sel.TypeParagraph()
    sel.Font.Size = 11
    sel.TypeText("Dans l'ordre du cycle : capacité par capacité, de l'orientation de la recherche au retour d'expérience. "
                 "Chaque logigramme est reproduit tel que son document de référence, avec sa mise en page."); sel.TypeParagraph(); sel.TypeParagraph()
    cap_prec = None
    for i, o in enumerate(ordre, 1):
        if o['cap'] != cap_prec:
            sel.Font.Bold = True; sel.Font.Size = 12
            sel.TypeText(f"{o['cap']} - {o['capLabel']}"); sel.TypeParagraph()
            cap_prec = o['cap']
        sel.Font.Bold = False; sel.Font.Size = 11
        sel.TypeText(f"    {i}. {o['titre']}"); sel.TypeParagraph()
    # les logigrammes, chacun dans sa section ; InsertFile n'emporte pas la mise en page des sections du
    # document inséré : elle est relevée sur l'original et reportée section par section
    CHAMPS = ['Orientation', 'PageWidth', 'PageHeight', 'TopMargin', 'BottomMargin', 'LeftMargin', 'RightMargin',
              'HeaderDistance', 'FooterDistance', 'Gutter']
    total = 0
    for o in ordre:
        src = os.path.join(OUT, o['cle'] + '.docx')
        s = word.Documents.Open(src, False, True, False)
        mises = [{c: getattr(s.Sections(k).PageSetup, c) for c in CHAMPS} for k in range(1, s.Sections.Count + 1)]
        n_src = s.ComputeStatistics(2)
        s.Close(False)
        rng = doc.Content
        rng.Collapse(0)  # fin du document
        rng.InsertBreak(2)  # saut de section, page suivante
        rng = doc.Content
        rng.Collapse(0)
        rng.InsertFile(src)
        n = doc.Sections.Count
        for k, m in enumerate(mises):
            ps = doc.Sections(n - len(mises) + 1 + k).PageSetup
            for c in CHAMPS:
                setattr(ps, c, m[c])
        total += n_src
        print('inséré', o['cap'], o['cle'], n_src, 'p.', flush=True)
    print('pages des originaux :', total, flush=True)
    doc.SaveAs2(DEST, FileFormat=16)
    doc.SaveAs2(DEST[:-5] + '.pdf', FileFormat=17)
    print('pages', doc.ComputeStatistics(2), flush=True)
    doc.Close(False)
finally:
    word.Quit()
print('écrit :', os.path.basename(DEST), 'et .pdf')
