/**
 * Barre d'outils du schéma : sens de lecture, tracé des liens, thème, zoom et export SVG / PNG.
 *
 * Elle ne contient aucune logique métier : elle change des options d'affichage (viewOptions.ts) et
 * appelle le rendu SVG pur (graph/svg.ts) pour l'export. Elle est rendue à l'intérieur du
 * ReactFlowProvider de FlowCanvas, ce qui lui donne accès au zoom du canevas.
 */
import { useCallback, useState, type ChangeEvent } from 'react';
import { useReactFlow } from '@xyflow/react';
import type { Layout } from '../graph/layout';
import { layoutToSvg, svgSize } from '../graph/svg';
import { CURVES, DIRECTIONS, THEMES, type Curve, type Direction, type ThemeMode, type ViewOptions } from '../graph/viewOptions';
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

export interface DiagramToolbarProps {
  layout: Layout;
  /** intitulé de la vue : titre du SVG exporté et base du nom de fichier */
  title: string;
  options: ViewOptions;
  onChange: (patch: Partial<ViewOptions>) => void;
}

export function DiagramToolbar({ layout, title, options, onChange }: DiagramToolbarProps) {
  const { zoomIn, zoomOut, fitView, setViewport } = useReactFlow();
  const [busy, setBusy] = useState(false);

  const svgText = useCallback(() => layoutToSvg(layout, { title, colors: PALETTES[options.theme] }), [layout, title, options.theme]);

  const exportSvg = useCallback(() => {
    download(new Blob([svgText()], { type: 'image/svg+xml;charset=utf-8' }), `${slug(title)}.svg`);
  }, [svgText, title]);

  const exportPng = useCallback(() => {
    const { width, height } = svgSize(layout);
    const source = new Blob([svgText()], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(source);
    const img = new Image();
    setBusy(true);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * PNG_SCALE);
      canvas.height = Math.round(height * PNG_SCALE);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = PALETTES[options.theme].bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      URL.revokeObjectURL(url);
      canvas.toBlob(blob => { if (blob) download(blob, `${slug(title)}.png`); setBusy(false); }, 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); setBusy(false); };
    img.src = url;
  }, [layout, svgText, title, options.theme]);

  return (
    <div className="sd-diagram-toolbar" role="toolbar" aria-label="Affichage du schéma">
      <span className="sd-dt-group">
        <label htmlFor="sd-dt-dir">Sens</label>
        <select id="sd-dt-dir" value={options.direction ?? layout.direction}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange({ direction: e.target.value as Direction })}>
          {DIRECTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
      </span>
      <span className="sd-dt-group">
        <label htmlFor="sd-dt-curve">Liens</label>
        <select id="sd-dt-curve" value={options.curve}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange({ curve: e.target.value as Curve })}>
          {CURVES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </span>
      <span className="sd-dt-group">
        <label htmlFor="sd-dt-theme">Thème</label>
        <select id="sd-dt-theme" value={options.theme}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange({ theme: e.target.value as ThemeMode })}>
          {THEMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </span>
      <span className="sd-dt-sep" />
      <span className="sd-dt-group">
        <button type="button" onClick={() => zoomOut()} title="Dézoomer" aria-label="Dézoomer">−</button>
        <button type="button" onClick={() => zoomIn()} title="Zoomer" aria-label="Zoomer">+</button>
        <button type="button" onClick={() => setViewport({ x: 0, y: 0, zoom: 1 })} title="Zoom 100 %">100 %</button>
        <button type="button" onClick={() => fitView({ padding: 0.12 })} title="Ajuster à la fenêtre">Ajuster</button>
      </span>
      <span className="sd-dt-sep" />
      <span className="sd-dt-group">
        <button type="button" onClick={exportSvg} title="Télécharger le schéma en SVG">SVG</button>
        <button type="button" onClick={exportPng} disabled={busy} title="Télécharger le schéma en PNG">{busy ? '…' : 'PNG'}</button>
      </span>
    </div>
  );
}
