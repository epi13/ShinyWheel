import type { AppState, Target } from '../domain/types';
export function ProgressView({ targets, state }: { targets: readonly Target[]; state: AppState }) {
  const completed = new Set(Object.keys(state.completed));
  const total = targets.length;
  const done = completed.size;
  const rows = (['paldea', 'kitakami'] as const).map((key) => {
    const all = targets.filter((t) => t.dex[key]);
    return {
      name: key === 'paldea' ? 'Paldea' : 'Kitakami',
      done: all.filter((t) => completed.has(t.id)).length,
      total: all.length,
    };
  });
  return (
    <section className="page-view">
      <header className="page-header">
        <div>
          <h1>Progress</h1>
          <p>Your collection at a glance, with text equivalents for every visual.</p>
        </div>
      </header>
      <div className="progress-hero">
        <div>
          <strong>{done}</strong>
          <span>completed</span>
        </div>
        <div>
          <strong>{total - done}</strong>
          <span>remaining</span>
        </div>
        <div>
          <strong>{Math.round((done / total) * 100)}%</strong>
          <span>overall</span>
        </div>
      </div>
      <div className="progress-rows">
        {rows.map((r) => (
          <article key={r.name}>
            <div>
              <h2>{r.name} Pokédex</h2>
              <p>
                {r.done} of {r.total} completed
              </p>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label={`${r.name} completion`}
              aria-valuenow={r.done}
              aria-valuemin={0}
              aria-valuemax={r.total}
            >
              <span style={{ width: `${(r.done / r.total) * 100}%` }} />
            </div>
            <strong>{Math.round((r.done / r.total) * 100)}%</strong>
          </article>
        ))}
      </div>
    </section>
  );
}
