import type { AppState, Explanation, Pick, Target } from './types';
import type { RandomSource } from './random';
import { secureRandom } from './random';
export function deterministicScore(target: Target, state: AppState) {
  let score = 50;
  const factors: Explanation[] = [];
  const recent = state.history.slice(0, 20);
  const seen = recent.findIndex((h) => h.targetId === target.id);
  const debt = state.selectionDebt[target.id] ?? 0;
  if (debt) {
    const v = Math.min(20, debt);
    score += v;
    factors.push({ label: 'Has waited longer for a turn', value: v, tone: 'positive' });
  }
  if (seen >= 0) {
    const v = -Math.max(8, 25 - seen);
    score += v;
    factors.push({ label: 'Suggested recently', value: v, tone: 'negative' });
  }
  if (state.favorites.includes(target.id)) {
    score += 18;
    factors.push({ label: 'One of your favorites', value: 18, tone: 'positive' });
  }
  const regions = Object.keys(target.dex).length;
  if (regions === 1) {
    score += 4;
    factors.push({ label: 'Adds regional variety', value: 4, tone: 'positive' });
  }
  if (!target.huntable) {
    score -= 1000;
    factors.push({ label: 'Not normally shiny-huntable', value: -1000, tone: 'negative' });
  }
  return { score, factors };
}
export function smartPick(
  pool: readonly Target[],
  state: AppState,
  rng: RandomSource = secureRandom,
): Pick | undefined {
  if (!pool.length) return;
  const scored = pool
    .map((target) => {
      const d = deterministicScore(target, state);
      const random = Math.round(rng() * 14);
      return {
        target,
        score: d.score + random,
        explanations: [
          ...d.factors,
          { label: 'Controlled variety bonus', value: random, tone: 'positive' as const },
        ],
      };
    })
    .sort((a, b) => b.score - a.score || a.target.id.localeCompare(b.target.id));
  return scored[0];
}
export function updateDebt(pool: readonly Target[], pickedId: string, state: AppState) {
  const debt = { ...state.selectionDebt };
  for (const t of pool) debt[t.id] = t.id === pickedId ? 0 : Math.min(20, (debt[t.id] ?? 0) + 1);
  return debt;
}
