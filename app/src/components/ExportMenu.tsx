/**
 * Export du schéma courant en SVG ou en PNG, replié dans un menu compact.
 * Le rendu vient de graph/svg.ts — le même code que les aperçus hors navigateur, de sorte que le
 * fichier téléchargé et l'image de contrôle ne peuvent pas diverger.
 */
import { useCallback, useState } from 'react';
import type { Layout } from '../graph/layout';
import { layoutToSvg, svgSize } from '../graph/svg';
import type { ThemeMode } from '../graph/viewOptions';
import { PALETTES } from '../theme';

/** Échelle de l'export PNG : 2 donne une image lisible à l'écran comme à l'impression. */
const PNG_SCALE = 2;

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60);

function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export interface ExportMenuProps { layout: Layout; title: string; theme: ThemeMode }

export function ExportMenu({ layout, title, theme }: ExportMenuProps) {
  const [busy, setBusy] = useState(false);
  const svgText = useCallback(() => layoutToSvg(layout, { title, colors: PALETTES[theme] }), [layout, title, theme]);

  const exportSvg = useCallback(() => {
    download(new Blob([svgText()], { type: 'image/svg+xml;charset=utf-8' }), `${slug(title)}.svg`);
  }, [svgText, title]);

  const exportPng = useCallback(() => {
    const { width, height } = svgSize(layout);
    const url = URL.createObjectURL(new Blob([svgText()], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    setBusy(true);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * PNG_SCALE);
      canvas.height = Math.round(height * PNG_SCALE);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = PALETTES[theme].bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      URL.revokeObjectURL(url);
      canvas.toBlob(blob => { if (blob) download(blob, `${slug(title)}.png`); setBusy(false); }, 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); setBusy(false); };
    img.src = url;
  }, [layout, svgText, title, theme]);

  const exportPdf = useCallback(() => {
    // le schéma est imprimé seul, depuis le même SVG que l'export : la boîte d'impression propose « Enregistrer en PDF »
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<!doctype html><meta charset="utf-8"><style>@page{margin:10mm}body{margin:0}svg{width:100%;height:auto}</style>${svgText()}`);
    w.document.title = title;
    w.document.close();
    setTimeout(() => w.print(), 400);
  }, [svgText, title]);

  return (
    <details className="sd-menu">
      <summary title="Exporter le schéma">{busy ? 'Export…' : 'Export'}</summary>
      <div className="sd-menu-body">
        <button type="button" onClick={exportSvg}>SVG : schéma vectoriel</button>
        <button type="button" onClick={exportPng} disabled={busy}>PNG : image ×{PNG_SCALE}</button>
        <button type="button" onClick={exportPdf}>PDF : imprimer le schéma</button>
      </div>
    </details>
  );
}
