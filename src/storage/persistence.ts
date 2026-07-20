import { z } from 'zod';
import type { AppState } from '../domain/types';
import { defaultState } from '../domain/state';
export const STORAGE_KEY = 'shinywheel:state:v2';
const completion = z.object({ targetId: z.string(), completedAt: z.string() });
const schema = z.object({
  version: z.literal(2),
  completed: z.record(z.string(), completion),
  favorites: z.array(z.string()),
  queue: z.array(z.string()),
  temporaryExclusions: z.array(z.string()),
  history: z.array(
    z.object({
      targetId: z.string(),
      selectedAt: z.string(),
      mode: z.enum(['smart', 'random']),
      score: z.number().optional(),
    }),
  ),
  selectionDebt: z.record(z.string(), z.number()),
  bag: z.array(z.string()),
  filters: z.object({
    dex: z.enum(['all', 'paldea', 'kitakami']),
    huntableOnly: z.boolean(),
    favoritesOnly: z.boolean(),
    query: z.string(),
  }),
  settings: z.object({
    theme: z.enum(['scarlet', 'violet']),
    colorMode: z.enum(['dark', 'light']),
    reducedMotion: z.boolean(),
    sound: z.boolean(),
    game: z.enum(['both', 'scarlet', 'violet']),
    difficulty: z.enum(['any', 'easy', 'balanced', 'challenge']),
    variety: z.number(),
  }),
  mode: z.enum(['smart', 'random']),
  currentId: z.string().optional(),
});
const unique = (xs: string[]) => [...new Set(xs)];
export function sanitize(state: AppState, valid: Set<string>): AppState {
  const completed = Object.fromEntries(
    Object.entries(state.completed).filter(([id]) => valid.has(id)),
  );
  return {
    ...state,
    completed,
    favorites: unique(state.favorites.filter(valid.has.bind(valid))),
    queue: unique(state.queue.filter((id) => valid.has(id) && !completed[id])),
    temporaryExclusions: unique(
      state.temporaryExclusions.filter((id) => valid.has(id) && !completed[id]),
    ),
    bag: unique(state.bag.filter((id) => valid.has(id) && !completed[id])),
    history: state.history.filter((h) => valid.has(h.targetId)).slice(0, 200),
  };
}
export function loadState(
  storage: Pick<Storage, 'getItem'>,
  valid: Set<string>,
  now = () => new Date().toISOString(),
): AppState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = schema.safeParse(JSON.parse(raw));
      if (parsed.success) return sanitize(parsed.data, valid);
    }
  } catch {
    /* corrupted state safely resets */
  }
  const completed: AppState['completed'] = {};
  try {
    const old = JSON.parse(storage.getItem('scarlet-shiny-caught') ?? '[]') as unknown[];
    for (const value of old) {
      const id = typeof value === 'number' ? `species-${value}` : String(value);
      if (valid.has(id)) completed[id] = { targetId: id, completedAt: now() };
    }
  } catch {
    /* malformed legacy data ignored */
  }
  return sanitize({ ...defaultState, completed }, valid);
}
export function saveState(storage: Pick<Storage, 'setItem'>, state: AppState) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
export interface ExportFile {
  schemaVersion: 2;
  exportedAt: string;
  state: AppState;
}
export const exportState = (state: AppState): ExportFile => ({
  schemaVersion: 2,
  exportedAt: new Date().toISOString(),
  state,
});
export function importState(
  value: unknown,
  current: AppState,
  valid: Set<string>,
  mode: 'merge' | 'replace',
) {
  const parsed = z
    .object({ schemaVersion: z.literal(2), exportedAt: z.string(), state: schema })
    .safeParse(value);
  if (!parsed.success) throw new Error('This file is not a valid ShinyWheel export.');
  const incoming = sanitize(parsed.data.state, valid);
  if (mode === 'replace') return incoming;
  return sanitize(
    {
      ...current,
      completed: { ...current.completed, ...incoming.completed },
      favorites: unique([...current.favorites, ...incoming.favorites]),
      queue: unique([...current.queue, ...incoming.queue]),
      history: [...incoming.history, ...current.history].slice(0, 200),
    },
    valid,
  );
}
