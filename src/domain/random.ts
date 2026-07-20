import type { AppState, Target } from './types';
export type RandomSource = () => number;
export const secureRandom: RandomSource = () => {
  if (globalThis.crypto?.getRandomValues) {
    const n = new Uint32Array(1);
    globalThis.crypto.getRandomValues(n);
    return n[0] / 4294967296;
  }
  return Math.random();
};
export function shuffle(ids: readonly string[], rng: RandomSource = secureRandom) {
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function randomPick(
  pool: readonly Target[],
  state: AppState,
  rng: RandomSource = secureRandom,
): { target?: Target; bag: string[] } {
  if (!pool.length) return { bag: [] };
  const eligible = new Map(pool.map((t) => [t.id, t]));
  let bag = state.bag.filter((id) => eligible.has(id));
  if (!bag.length) bag = shuffle([...eligible.keys()], rng);
  if (bag.length > 1 && bag[0] === state.currentId) {
    const next = bag[1];
    bag[1] = bag[0];
    bag[0] = next;
  }
  const id = bag.shift();
  return { target: id ? eligible.get(id) : undefined, bag };
}
export function sessionPicks(
  pool: readonly Target[],
  state: AppState,
  count: number,
  rng: RandomSource = secureRandom,
) {
  const out: Target[] = [];
  let next = { ...state, bag: [...state.bag] };
  for (let i = 0; i < count; i++) {
    const pick = randomPick(
      pool.filter((t) => !out.some((x) => x.id === t.id)),
      next,
      rng,
    );
    if (!pick.target) break;
    out.push(pick.target);
    next = { ...next, bag: pick.bag, currentId: pick.target.id };
  }
  return out;
}
