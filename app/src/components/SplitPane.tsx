/**
 * Partage redimensionnable entre le schéma et le panneau de détail.
 *
 * Aucune logique de calcul ici : les bornes, le ratio et la disposition viennent de src/split.ts (pur).
 * La poignée répond à la souris, au tactile (évènements Pointer) et au clavier, et porte les rôles ARIA
 * d'un séparateur pour rester utilisable sans souris.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { KEYBOARD_STEP, clampRatio, orientationFor, paneSizes, ratioFromPointer, type SplitState } from '../split';

export interface SplitPaneProps {
  state: SplitState;
  onChange: (state: SplitState) => void;
  /** remise au partage par défaut (double-clic sur la poignée) */
  onReset: () => void;
  first: ReactNode;
  second: ReactNode;
  labels: { first: string; second: string };
}

export function SplitPane({ state, onChange, onReset, first, second, labels }: SplitPaneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [vertical, setVertical] = useState(() => orientationFor(typeof window === 'undefined' ? 1200 : window.innerWidth) === 'column');
  // La taille du conteneur est mesurée puis conservée en état : lue seulement pendant le rendu, elle
  // vaudrait zéro au premier passage (la ref n'est pas encore attachée) et le partage retomberait au
  // milieu quelle que soit la préférence.
  const [measured, setMeasured] = useState(0);

  useEffect(() => {
    const onResize = () => setVertical(orientationFor(window.innerWidth) === 'column');
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const box = el.getBoundingClientRect();
      setMeasured(vertical ? box.height : box.width);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [vertical]);

  const extent = useCallback(() => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return { start: 0, size: measured || 1 };
    return vertical ? { start: box.top, size: box.height } : { start: box.left, size: box.width };
  }, [vertical, measured]);

  const move = useCallback((clientPos: number) => {
    const { start, size } = extent();
    onChange({ ...state, ratio: ratioFromPointer(clientPos, start, size) });
  }, [extent, onChange, state]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.preventDefault();
    move(vertical ? e.clientY : e.clientX);
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const back = vertical ? 'ArrowUp' : 'ArrowLeft', fwd = vertical ? 'ArrowDown' : 'ArrowRight';
    if (e.key !== back && e.key !== fwd && e.key !== 'Home') return;
    e.preventDefault();
    if (e.key === 'Home') return onReset();
    const { size } = extent();
    onChange({ ...state, ratio: clampRatio(state.ratio + (e.key === fwd ? KEYBOARD_STEP : -KEYBOARD_STEP), size) });
  };

  const sizes = paneSizes(state, measured);
  const span = (value: number) => (vertical ? { height: `${value}%` } : { width: `${value}%` });
  const pct = Math.round(sizes.canvas);

  return (
    <div ref={ref} className={`sd-split${vertical ? ' vertical' : ''}${dragging ? ' dragging' : ''}`}>
      {state.mode !== 'text' && <div className="sd-split-pane" style={span(sizes.canvas)}>{first}</div>}
      {state.mode === 'both' && (
        <div
          className="sd-split-handle"
          role="separator"
          tabIndex={0}
          aria-orientation={vertical ? 'horizontal' : 'vertical'}
          aria-label={`Partage entre ${labels.first} et ${labels.second}`}
          aria-valuenow={pct}
          aria-valuemin={20}
          aria-valuemax={80}
          title="Glisser pour redimensionner · double-clic pour réinitialiser"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={onReset}
          onKeyDown={onKeyDown}
        >
          <span className="sd-split-grip" aria-hidden="true" />
        </div>
      )}
      {state.mode !== 'canvas' && <div className="sd-split-pane" style={span(sizes.text)}>{second}</div>}
    </div>
  );
}
