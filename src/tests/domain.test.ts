import { describe, expect, it } from 'vitest';
import type { AppState, Target } from '../domain/types';
import { defaultState } from '../domain/state';
import { eligibleTargets } from '../domain/eligibility';
import { randomPick, sessionPicks } from '../domain/random';
import { smartPick, updateDebt } from '../domain/smart';
import { reducer } from '../app/reducer';
const targets: Target[] = [1, 2, 3, 4].map((n) => ({
  id: `species-${n}`,
  nationalId: n,
  name: `Target ${n}`,
  species: `Target ${n}`,
  artworkId: n,
  dex: { paldea: n, kitakami: n },
  huntable: true,
  types: [],
  family: n < 3 ? 'family-a' : `family-${n}`,
  confidence: 'verified',
}));
const complete = (...ids: string[]): AppState => ({
  ...defaultState,
  completed: Object.fromEntries(
    ids.map((id) => [id, { targetId: id, completedAt: '2025-01-01T00:00:00Z' }]),
  ),
});
describe('central completed invariant', () => {
  it('excludes completed targets in every mode thousands of times', () => {
    const state = complete('species-2');
    const pool = eligibleTargets(targets, state);
    for (let i = 0; i < 5000; i++) {
      expect(randomPick(pool, state, () => (i % 97) / 97).target?.id).not.toBe('species-2');
      expect(smartPick(pool, state, () => (i % 89) / 89)?.target.id).not.toBe('species-2');
      expect(sessionPicks(pool, state, 4, () => (i % 83) / 83).map((t) => t.id)).not.toContain(
        'species-2',
      );
    }
  });
  it('never weakens empty-pool fallback', () => {
    const state = complete(...targets.map((t) => t.id));
    const pool = eligibleTargets(targets, state);
    expect(randomPick(pool, state).target).toBeUndefined();
    expect(smartPick(pool, state)).toBeUndefined();
  });
  it('survives filters and explicit restore is the only return path', () => {
    let state = complete('species-2');
    for (const dex of ['all', 'paldea', 'kitakami'] as const) {
      state = { ...state, filters: { ...state.filters, dex } };
      expect(eligibleTargets(targets, state).some((t) => t.id === 'species-2')).toBe(false);
    }
    state = reducer(state, { type: 'restore', id: 'species-2' });
    expect(eligibleTargets(targets, state).some((t) => t.id === 'species-2')).toBe(true);
  });
  it('completion clears current, queue and bag', () => {
    const next = reducer(
      { ...defaultState, currentId: 'species-2', queue: ['species-2'], bag: ['species-2'] },
      { type: 'complete', id: 'species-2' },
    );
    expect(next.currentId).toBeUndefined();
    expect(next.queue).toEqual([]);
    expect(next.bag).toEqual([]);
  });
  it('supports independently huntable form IDs', () => {
    const forms = [
      { ...targets[0], id: 'tauros-combat' },
      { ...targets[0], id: 'tauros-blaze' },
    ];
    expect(eligibleTargets(forms, complete('tauros-combat')).map((t) => t.id)).toEqual([
      'tauros-blaze',
    ]);
  });
});
describe('selection engines', () => {
  it('shuffled bag cycles without replacement', () => {
    let state = { ...defaultState };
    const seen = new Set<string>();
    for (let i = 0; i < targets.length; i++) {
      const p = randomPick(targets, state, () => 0.25);
      seen.add(p.target!.id);
      state = { ...state, bag: p.bag, currentId: p.target!.id };
    }
    expect(seen.size).toBe(targets.length);
  });
  it('reconciles stale bag and avoids immediate repeat', () => {
    expect(
      randomPick(
        targets,
        { ...defaultState, currentId: 'species-1', bag: ['deleted', 'species-1', 'species-2'] },
        () => 0,
      ).target?.id,
    ).toBe('species-2');
  });
  it('smart scoring is testable and fairness debt rotates candidates', () => {
    let state = { ...defaultState };
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const pool = eligibleTargets(targets, state);
      const p = smartPick(pool, state, () => 0)!;
      seen.add(p.target.id);
      state = reducer(state, {
        type: 'pick',
        id: p.target.id,
        mode: 'smart',
        debt: updateDebt(pool, p.target.id, state),
      });
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});
