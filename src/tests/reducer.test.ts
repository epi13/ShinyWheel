import { describe, expect, it } from 'vitest';
import { defaultState } from '../domain/state';
import { reducer } from '../app/reducer';
describe('queue and preferences', () => {
  it('prevents duplicate entries and completed insertion', () => {
    let s = reducer(defaultState, { type: 'queue', id: 'species-1' });
    expect(reducer(s, { type: 'queue', id: 'species-1' }).queue).toEqual([]);
    s = reducer(s, { type: 'complete', id: 'species-1' });
    expect(reducer(s, { type: 'queue', id: 'species-1' })).toBe(s);
  });
  it('toggles favorites and skips temporarily', () => {
    let s = reducer(defaultState, { type: 'favorite', id: 'species-1' });
    expect(s.favorites).toEqual(['species-1']);
    s = reducer(
      { ...s, currentId: 'species-1', bag: ['species-1'] },
      { type: 'skip', id: 'species-1' },
    );
    expect(s.currentId).toBeUndefined();
    expect(s.bag).toEqual([]);
  });
});
