import { describe, expect, it } from 'vitest';
import { defaultState } from '../domain/state';
import {
  exportState,
  importState,
  loadState,
  saveState,
  STORAGE_KEY,
} from '../storage/persistence';
const valid = new Set(['species-1', 'species-2']);
class Memory {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}
describe('persistence', () => {
  it('persists after reload', () => {
    const s = new Memory(),
      state = {
        ...defaultState,
        completed: { 'species-1': { targetId: 'species-1', completedAt: '2025' } },
      };
    saveState(s, state);
    expect(loadState(s, valid).completed['species-1']).toBeDefined();
  });
  it('migrates legacy numeric IDs', () => {
    const s = new Memory();
    s.setItem('scarlet-shiny-caught', '[1,2,999]');
    expect(Object.keys(loadState(s, valid, () => 'now').completed)).toEqual([
      'species-1',
      'species-2',
    ]);
  });
  it('recovers from corruption', () => {
    const s = new Memory();
    s.setItem(STORAGE_KEY, 'bad');
    expect(loadState(s, valid)).toEqual(defaultState);
  });
  it('exports, replaces, merges, and rejects malformed input', () => {
    const a = { ...defaultState, favorites: ['species-2'], queue: ['species-2'] };
    expect(importState(exportState(a), defaultState, valid, 'replace')).toMatchObject(a);
    const current = {
      ...defaultState,
      completed: { 'species-1': { targetId: 'species-1', completedAt: 'old' } },
    };
    const next = importState(exportState(a), current, valid, 'merge');
    expect(next.completed['species-1']).toBeDefined();
    expect(() => importState({ evil: true }, current, valid, 'merge')).toThrow();
  });
});
