import { Download, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AppState, Target } from '../domain/types';
import { Artwork } from '../components/Artwork';
export function CompletedView({
  targets,
  state,
  onRestore,
  onExport,
}: {
  targets: readonly Target[];
  state: AppState;
  onRestore: (id: string) => void;
  onExport: () => void;
}) {
  const [q, setQ] = useState('');
  const items = useMemo(
    () =>
      targets
        .filter((t) => state.completed[t.id] && t.name.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) =>
          state.completed[b.id].completedAt.localeCompare(state.completed[a.id].completedAt),
        ),
    [q, state.completed, targets],
  );
  return (
    <section className="page-view">
      <header className="page-header">
        <div>
          <h1>Completed Hunts</h1>
          <p>{Object.keys(state.completed).length} caught · Restore targets here only.</p>
        </div>
        <button className="button" onClick={onExport}>
          <Download /> Export progress
        </button>
      </header>
      <label className="search">
        <Search />
        <span className="sr-only">Search completed hunts</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name…" />
      </label>
      {items.length ? (
        <div className="completed-list">
          {items.map((t) => (
            <article key={t.id}>
              <Artwork target={t} size="small" />
              <div>
                <h2>{t.name}</h2>
                <p>
                  Completed {new Date(state.completed[t.id].completedAt).toLocaleDateString()} ·
                  National #{String(t.nationalId).padStart(4, '0')}
                </p>
              </div>
              <button className="button button-danger" onClick={() => onRestore(t.id)}>
                <RotateCcw /> Restore
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <StarIcon />
          <h2>No completed hunts found</h2>
          <p>Finished targets will appear here with their completion date.</p>
        </div>
      )}
    </section>
  );
}
function StarIcon() {
  return <span className="empty-star">✦</span>;
}
