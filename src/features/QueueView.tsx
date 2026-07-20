import { ArrowDown, ArrowUp, Play, Trash2 } from 'lucide-react';
import type { AppState, Target } from '../domain/types';
import { Artwork } from '../components/Artwork';
export function QueueView({
  targets,
  state,
  onRemove,
  onMove,
  onSelect,
}: {
  targets: readonly Target[];
  state: AppState;
  onRemove: (id: string) => void;
  onMove: (from: number, to: number) => void;
  onSelect: (id: string) => void;
}) {
  const map = new Map(targets.map((t) => [t.id, t]));
  const items = state.queue
    .map((id) => map.get(id))
    .filter((t): t is Target => Boolean(t))
    .filter((t) => !state.completed[t.id]);
  return (
    <section className="page-view">
      <header className="page-header">
        <div>
          <h1>Hunt Queue</h1>
          <p>A persistent shortlist. Completed targets are removed automatically.</p>
        </div>
      </header>
      {items.length ? (
        <div className="completed-list">
          {items.map((t, i) => (
            <article key={t.id}>
              <span className="queue-number">{i + 1}</span>
              <Artwork target={t} size="small" />
              <div>
                <h2>{t.name}</h2>
                <p>National #{String(t.nationalId).padStart(4, '0')}</p>
              </div>
              <div className="row-actions">
                <button onClick={() => onSelect(t.id)} aria-label={`Hunt ${t.name}`}>
                  <Play />
                </button>
                <button onClick={() => onMove(i, i - 1)} disabled={!i} aria-label="Move up">
                  <ArrowUp />
                </button>
                <button
                  onClick={() => onMove(i, i + 1)}
                  disabled={i === items.length - 1}
                  aria-label="Move down"
                >
                  <ArrowDown />
                </button>
                <button onClick={() => onRemove(t.id)} aria-label={`Remove ${t.name}`}>
                  <Trash2 />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-star">≋</span>
          <h2>Your queue is open</h2>
          <p>Add a target from the hunt screen to build a session.</p>
        </div>
      )}
    </section>
  );
}
