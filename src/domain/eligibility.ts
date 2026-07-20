import type { AppState, Target } from './types';
export function eligibleTargets(targets: readonly Target[], state: AppState): Target[] {
  const completed = new Set(Object.keys(state.completed));
  const excluded = new Set(state.temporaryExclusions);
  const favorites = new Set(state.favorites);
  const q = state.filters.query.trim().toLowerCase();
  return targets
    .filter((t) => t.id && t.nationalId > 0)
    .filter((t) => state.filters.dex === 'all' || Boolean(t.dex[state.filters.dex]))
    .filter((t) => !state.filters.huntableOnly || t.huntable)
    .filter((t) => !state.filters.favoritesOnly || favorites.has(t.id))
    .filter((t) => !q || t.name.toLowerCase().includes(q))
    .filter((t) => !completed.has(t.id))
    .filter((t) => !excluded.has(t.id));
}
export function emptyPoolReason(state: AppState, total: number) {
  if (Object.keys(state.completed).length >= total)
    return 'Every supported target is complete. Restore one from Completed Hunts to continue.';
  if (state.filters.favoritesOnly) return 'No unfinished favorites match these filters.';
  if (state.temporaryExclusions.length)
    return 'Your filters and temporary skips leave no eligible targets.';
  return 'No eligible targets match these filters. Adjust filters or restore a completed hunt.';
}
