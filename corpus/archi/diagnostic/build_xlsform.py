"""SENTINEL DEFENSE — Diagnostic terrain : questionnaire au format XLSForm (KoboToolbox, ODK), utilisable hors ligne.

    node build_instruments_docx.js   (écrit questionnaire.json)
    python build_xlsform.py

Une question ne s'affiche qu'aux niveaux où elle est posée (A1) et, le cas échéant, sous sa condition. Aucune
donnée nominative : niveau, type de site, fonction, code de site. Sortie : docx/ref/capability/.
"""
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font

ICI = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(ICI, 'questionnaire.json'), encoding='utf-8'))
OUT = os.path.normpath(os.path.join(ICI, '..', '..', 'docx', 'ref', 'capability', 'SENTINEL_DEFENSE_Diagnostic_Questionnaire_XLSForm.xlsx'))
TOUS = {'N1', 'N2', 'N3', 'N4'}

# version du formulaire : date du corpus (graph.json, meta.corpus, « 25 octobre 2026 ») au format AAAAMMJJ01
MOIS = {'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8,
        'septembre': 9, 'octobre': 10, 'novembre': 11, 'décembre': 12}
GRAPHE = json.load(open(os.path.join(ICI, '..', '..', 'graph', 'graph.json'), encoding='utf-8'))
_j, _m, _a = GRAPHE['meta']['corpus'].split()
VERSION = f"{int(_a):04d}{MOIS[_m]:02d}{int(_j.removesuffix('er')):02d}01"

wb = Workbook()
sv = wb.active; sv.title = 'survey'
sv.append(['type', 'name', 'label', 'hint', 'required', 'relevant', 'constraint', 'constraint_message'])
for sec, lib in D['SECTIONS']:
    qs = [q for q in D['QUESTIONS'] if q['section'] == sec]
    niv_sec = set().union(*[set(q['niveaux']) for q in qs])
    rel_sec = '' if sec == 'A' or niv_sec >= TOUS else ' or '.join(f"${{a1}} = '{n}'" for n in sorted(niv_sec))
    sv.append(['begin_group', f'section_{sec.lower()}', f'{sec}. {lib}', '', '', rel_sec, '', ''])
    groupe = None
    for q in qs:
        if q.get('groupe') and q['groupe'] != groupe:
            sv.append(['note', f"note_{q['id'].lower()}", q['groupe'], '', '', '', '', '']); groupe = q['groupe']
        typ = q['type'] + (f" {q['choix']}" if q.get('choix') else '')
        rel = []
        if set(q['niveaux']) != niv_sec and set(q['niveaux']) != TOUS:
            rel.append('(' + ' or '.join(f"${{a1}} = '{n}'" for n in q['niveaux']) + ')')
        if q.get('si'):
            si = q['si']
            for x in D['QUESTIONS']:
                si = si.replace('${' + x['id'] + '}', '${' + x['id'].lower() + '}')
            rel.append('(' + si + ')')
        cons = q.get('contrainte', '')
        if q['type'] == 'integer' and not cons: cons = '. >= 0'
        sv.append([typ, q['id'].lower(), q['texte'], 'Hypothèses : ' + ', '.join(q['hyp']) if q['hyp'] else '',
                   'yes' if q.get('requis') else '', ' and '.join(rel), cons, 'Valeur hors limites' if cons else ''])
    sv.append(['end_group', '', '', '', '', '', '', ''])

ch = wb.create_sheet('choices')
ch.append(['list_name', 'name', 'label'])
for nom, liste in D['CHOIX'].items():
    for code, lib in liste: ch.append([nom, code, lib])

st = wb.create_sheet('settings')
st.append(['form_title', 'form_id', 'version', 'default_language'])
st.append(['SENTINEL DEFENSE : diagnostic terrain, questionnaire', 'sentinel_diagnostic_p0', VERSION, 'Français (fr)'])
for ws in wb.worksheets:
    for c in ws[1]: c.font = Font(bold=True)
    for col in ws.columns: ws.column_dimensions[col[0].column_letter].width = 22 if col[0].column_letter != 'C' else 70
wb.save(OUT)
print('écrit', os.path.basename(OUT), '·', len(D['QUESTIONS']), 'questions')
