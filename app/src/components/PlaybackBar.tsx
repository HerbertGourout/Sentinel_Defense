/**
 * Commandes de la révélation progressive : lecture, pause, pas à pas, vitesse, progression.
 *
 * Le composant n'anime rien lui-même — il pilote l'état exposé par usePlayback et les préférences.
 * L'ordre des étapes vient du corpus (graph/reveal.ts), jamais d'un choix d'interface.
 *
 * Deux présentations du même groupe : dans la barre de commandes, et en mode présentation où seules
 * les commandes de transport et le compteur restent visibles.
 */
import type { ChangeEvent } from 'react';
import { SPEED_MAX_MS, SPEED_MIN_MS, speedLabel, type PlaybackPrefs } from '../prefs';
import type { Playback } from '../usePlayback';

export interface PlaybackBarProps {
  playback: Playback;
  prefs: PlaybackPrefs;
  onPrefs: (patch: Partial<PlaybackPrefs>) => void;
  /** en mode présentation : transport et compteur seulement */
  compact?: boolean;
}

export function PlaybackBar({ playback, prefs, onPrefs, compact = false }: PlaybackBarProps) {
  const { index, total, playing, steps } = playback;
  const shown = Math.min(index + 1, total);
  const progress = total ? (shown / total) * 100 : 0;
  const current = index >= 0 && index < total ? steps[index] : undefined;
  const off = prefs.showAll;

  // le curseur va de lent à rapide : on inverse la valeur pour que « vers la droite » accélère
  const onSpeed = (e: ChangeEvent<HTMLInputElement>) =>
    onPrefs({ speedMs: SPEED_MAX_MS + SPEED_MIN_MS - Number(e.target.value) });

  return (
    <>
      <span className="sd-pb-group">
        <button type="button" onClick={playback.reset} disabled={off} title="Tout masquer et revenir au début" aria-label="Revenir au début">⏹</button>
        <button type="button" onClick={playback.prev} disabled={off || index < 0} title="Étape précédente" aria-label="Étape précédente">⏮</button>
        <button type="button" className="sd-pb-play" onClick={playback.toggle} disabled={off}
          title={playing ? 'Pause' : 'Dérouler'} aria-label={playing ? 'Pause' : 'Dérouler'}>{playing ? '⏸' : '▶'}</button>
        <button type="button" onClick={playback.next} disabled={off || index >= total - 1} title="Étape suivante" aria-label="Étape suivante">⏭</button>
        {!compact && <button type="button" onClick={playback.replay} disabled={off} title="Recommencer depuis le début" aria-label="Recommencer">🔄</button>}
      </span>

      <span className="sd-pb-progress">
        <span className="sd-pb-count">{off ? `${total} étapes` : `Étape ${Math.max(shown, 0)} / ${total}`}</span>
        <span className="sd-pb-bar"><span className={off ? 'sd-pb-fill off' : 'sd-pb-fill'} style={{ width: `${off ? 100 : progress}%` }} /></span>
        {!compact && <span className="sd-pb-label">{off ? 'schéma entier' : current ? current.label : 'schéma vide'}</span>}
      </span>

      {!compact && (
        <>
          <span className="sd-pb-group">
            <label htmlFor="sd-pb-speed">Vitesse</label>
            <input id="sd-pb-speed" type="range" min={SPEED_MIN_MS} max={SPEED_MAX_MS} step={100} disabled={off}
              value={SPEED_MAX_MS + SPEED_MIN_MS - prefs.speedMs} onChange={onSpeed}
              aria-valuetext={`${speedLabel(prefs.speedMs)}, ${prefs.speedMs} millisecondes par étape`} />
            <span className="sd-pb-speed">{speedLabel(prefs.speedMs)}</span>
          </span>
          <span className="sd-pb-group">
            <label><input type="checkbox" checked={prefs.autoplay} disabled={off}
              onChange={e => onPrefs({ autoplay: e.target.checked })} /> Auto</label>
            <label><input type="checkbox" checked={prefs.showAll}
              onChange={e => onPrefs({ showAll: e.target.checked })} /> Tout</label>
          </span>
        </>
      )}
    </>
  );
}
