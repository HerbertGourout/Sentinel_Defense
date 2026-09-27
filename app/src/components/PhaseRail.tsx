/**
 * Rail narratif : les phases du workflow lues comme des chapitres, sous le schéma.
 *
 * Les libellés, l'ordre et les étapes couvertes viennent du graphe (graph/phases.ts) — rien n'est
 * rédigé ici. Cliquer un chapitre sélectionne sa première étape ; le chapitre courant est celui de
 * l'étape sélectionnée, sinon celui de la dernière étape révélée.
 */
import { firstStepOf, type PhaseCard } from '../graph/phases';

export interface PhaseRailProps {
  cards: PhaseCard[];
  activeId: string;
  onSelect: (stepId: string) => void;
}

const PALETTE_CLASS: Record<string, string> = {
  governance: 'gov', security: 'gov', human: 'human', decision: 'decision', effect: 'human', business: 'core',
};

export function PhaseRail({ cards, activeId, onSelect }: PhaseRailProps) {
  if (!cards.length) return null;
  return (
    <nav className="sd-phases" aria-label="Phases du logigramme">
      {cards.map((c, i) => {
        const active = c.id === activeId;
        return (
          <button
            key={c.id}
            type="button"
            className={`sd-phase pal-${PALETTE_CLASS[c.palette] ?? 'core'}${active ? ' on' : ''}`}
            aria-current={active ? 'step' : undefined}
            onClick={() => onSelect(firstStepOf(c))}
            disabled={!c.steps.length}
            title={c.detail || c.title}
          >
            <span className="sd-phase-rank">{c.rank || `Phase ${i + 1}`}</span>
            <span className="sd-phase-title">{c.title}</span>
            <span className="sd-phase-detail">{c.detail || `${c.steps.length} étape${c.steps.length > 1 ? 's' : ''}`}</span>
          </button>
        );
      })}
    </nav>
  );
}
