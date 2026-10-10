/**
 * Barre de commandes unique, en trois familles : Parcourir, Affichage, Lecture.
 *
 * Elle remplace les trois barres empilées de la version précédente (navigation, options du schéma,
 * lecture). Aucune logique métier : elle ne fait que changer de vue, d'option d'affichage ou d'étape.
 * Le zoom passe par le contexte React Flow, dont le fournisseur est posé par App.
 */
import type { ChangeEvent, ReactNode } from 'react';
import { useReactFlow } from '@xyflow/react';
import { GRAPH } from '../graph/load';
import { capabilities, capabilityCounts, workflowCounts, workflowsOf } from '../graph/queries';
import type { Layout } from '../graph/layout';
import { CURVES, DIRECTIONS, THEMES, type Curve, type Direction, type ThemeMode, type ViewOptions } from '../graph/viewOptions';
import type { PlaybackPrefs } from '../prefs';
import type { SplitState } from '../split';
import type { Playback } from '../usePlayback';
import type { Nav, NavPatch, ViewState } from '../App';
import { ExportMenu } from './ExportMenu';
import { PlaybackBar } from './PlaybackBar';

export interface CommandRailProps {
  state: ViewState;
  nav: Nav;
  layout: Layout;
  title: string;
  options: ViewOptions;
  onOptions: (patch: Partial<ViewOptions>) => void;
  split: SplitState;
  onPane: (pane: 'canvas' | 'text') => void;
  onResetSplit: () => void;
  playback: Playback;
  playbackPrefs: PlaybackPrefs;
  onPlaybackPrefs: (patch: Partial<PlaybackPrefs>) => void;
  onPresent: () => void;
}

/** Une destination de la barre : même boîte qu'un bouton, mais c'est un lien. */
const Lien = ({ nav, to, titre, children }: { nav: Nav; to: NavPatch; titre: string; children: ReactNode }) => (
  <a className="sd-btn" href={nav.href(to)} title={titre} aria-current={nav.at(to) ? 'page' : undefined}>{children}</a>
);

const Group = ({ label, children }: { label: string; children: ReactNode }) => (
  <section className="sd-rail-group" aria-label={label}>
    <span className="sd-rail-tag">{label}</span>
    {children}
  </section>
);

export function CommandRail(p: CommandRailProps) {
  const { zoomIn, zoomOut, fitView, setViewport } = useReactFlow();
  // les 25 workflows se répartissent entre les dix capacités sans recouvrement : on les présente ainsi
  const parCapacite = capabilities(GRAPH)
    .map(cs => ({ cs, list: workflowsOf(GRAPH, cs.id) }))
    .filter(g => g.list.length > 0);
  // l'accueil ne porte pas de schéma : afficher ses commandes d'affichage et de lecture n'aurait rien à piloter
  const schema = p.state.view !== 'home' && p.state.view !== 'compare';
  const [premiere, seconde] = capabilities(GRAPH);
  // capacité courante : celle du focus ou du parcours ; à défaut la première, pour que le lien mène quelque part
  const csCourante = p.state.view === 'focus' || p.state.view === 'parcours' ? p.state.cs : premiere?.id ?? '';

  return (
    <div className="sd-rail" role="toolbar" aria-label="Commandes">
      <Group label="Parcourir">
        {/* Cinq destinations, donc cinq liens : Ctrl+clic les ouvre dans un onglet, et l'état
            actif n'a plus qu'une source, `aria-current`, lue aussi par les lecteurs d'écran. */}
        <Lien nav={p.nav} to={{ view: 'home' }} titre="Revenir à l'accueil">Accueil</Lien>
        <Lien nav={p.nav} to={{ view: 'map' }} titre="Revenir à la carte des dix capacités">Carte</Lien>
        <Lien nav={p.nav} to={{ view: 'garanties' }} titre="Les sept garanties transverses confrontées aux dix capacités">Garanties</Lien>
        <Lien nav={p.nav} to={{ view: 'registre' }} titre="Les points d'architecture : ce que le corpus ne tranche pas">Registre</Lien>
        <Lien nav={p.nav} to={{ view: 'phase0' }} titre="Phase 0, préfiguration et expérimentation : composantes, jalons, livrables">Phase 0</Lien>
        {csCourante && (
          <Lien nav={p.nav} to={{ view: 'parcours', cs: csCourante }} titre="Parcours d'une capacité : ses logigrammes, ce qui passe de l'un à l'autre, ce qui entre et ce qui sort">Parcours</Lien>
        )}
        {premiere && seconde && (
          <Lien nav={p.nav} to={{ view: 'compare', cs: premiere.id, cs2: seconde.id }} titre="Comparer deux capacités côte à côte">Comparer</Lien>
        )}
        {/* dans un parcours, choisir une capacité ouvre son parcours ; ailleurs, son focus */}
        <select value={p.state.view === 'focus' || p.state.view === 'parcours' ? p.state.cs : ''} aria-label="Capacité"
          onChange={(e: ChangeEvent<HTMLSelectElement>) => e.target.value && p.nav({ view: p.state.view === 'parcours' ? 'parcours' : 'focus', cs: e.target.value })}>
          <option value="">Capacité…</option>
          {capabilities(GRAPH).map(c => {
            const n = capabilityCounts(GRAPH, c.id);
            return (
              <option key={c.id} value={c.id}>
                {c.id} - {c.label} · {n.subs} sous-cap. · {n.workflows} logigr. · {n.services} serv.
                {n.open > 0 ? ` · ${n.open} point${n.open > 1 ? 's' : ''} ouvert${n.open > 1 ? 's' : ''}` : ''}
              </option>
            );
          })}
        </select>
        <select value={p.state.view === 'workflow' ? p.state.wf : ''} aria-label="Flux d'un logigramme"
          onChange={(e: ChangeEvent<HTMLSelectElement>) => e.target.value && p.nav({ view: 'workflow', wf: e.target.value })}>
          <option value="">Logigramme…</option>
          {/* groupés par la capacité qui les porte : la liste disait les workflows sans dire de quoi
              ils relèvent, alors que le graphe le sait (une arête REALIZED_BY par workflow) */}
          {parCapacite.map(({ cs, list }) => (
            <optgroup key={cs.id} label={`${cs.id} - ${cs.label}`}>
              {list.map(w => {
                const n = workflowCounts(GRAPH, w.id);
                return (
                  <option key={w.id} value={w.id}>
                    {w.label} · {n.steps} étapes · {n.services} serv.
                    {n.points > 0 ? ` · ${n.points} point${n.points > 1 ? 's' : ''}` : ''}
                  </option>
                );
              })}
            </optgroup>
          ))}
        </select>
      </Group>

      {schema && <Group label="Affichage">
        <span className="sd-segmented" role="group" aria-label="Disposition">
          <button className={p.split.mode === 'canvas' ? 'on' : ''} onClick={() => p.onPane('canvas')} title="Schéma seul">Schéma</button>
          <button className={p.split.mode === 'both' ? 'on' : ''} onClick={p.onResetSplit} title="Partage 50 / 50">Partagé</button>
          <button className={p.split.mode === 'text' ? 'on' : ''} onClick={() => p.onPane('text')} title="Texte seul">Texte</button>
        </span>
        {/* un calendrier se lit de gauche à droite : le réorienter mettrait des mois l'un sur l'autre */}
        <select value={p.options.direction ?? p.layout.direction} aria-label="Sens de lecture"
          disabled={p.state.view === 'phase0'}
          title={p.state.view === 'phase0' ? 'Le calendrier de la Phase 0 se lit de gauche à droite' : undefined}
          onChange={e => p.onOptions({ direction: e.target.value as Direction })}>
          {DIRECTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
        <select value={p.options.curve} aria-label="Tracé des liens"
          onChange={e => p.onOptions({ curve: e.target.value as Curve })}>
          {CURVES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={p.options.theme} aria-label="Thème"
          onChange={e => p.onOptions({ theme: e.target.value as ThemeMode })}>
          {THEMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <span className="sd-segmented" role="group" aria-label="Zoom">
          <button onClick={() => zoomOut()} title="Dézoomer" aria-label="Dézoomer">−</button>
          <button onClick={() => zoomIn()} title="Zoomer" aria-label="Zoomer">+</button>
          <button onClick={() => setViewport({ x: 0, y: 0, zoom: 1 })} title="Zoom 100 %">100 %</button>
          <button onClick={() => fitView({ padding: 0.12 })} title="Ajuster à la fenêtre">Ajuster</button>
        </span>
        <ExportMenu layout={p.layout} title={p.title} theme={p.options.theme} />
        <button onClick={p.onPresent} title="Mode présentation : plein écran, commandes masquées (Échap pour sortir)">⛶ Présentation</button>
      </Group>}

      {schema && <Group label="Lecture">
        <PlaybackBar playback={p.playback} prefs={p.playbackPrefs} onPrefs={p.onPlaybackPrefs} />
      </Group>}
    </div>
  );
}
