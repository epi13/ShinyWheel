import type { AppState, Mode } from '../domain/types';
export type Action =
  | {
      type: 'pick';
      id: string;
      mode: Mode;
      score?: number;
      bag?: string[];
      debt?: Record<string, number>;
    }
  | { type: 'complete'; id: string; at?: string }
  | { type: 'restore'; id: string }
  | { type: 'skip'; id: string }
  | { type: 'favorite'; id: string }
  | { type: 'queue'; id: string }
  | { type: 'removeQueue'; id: string }
  | { type: 'moveQueue'; from: number; to: number }
  | { type: 'setMode'; mode: Mode }
  | { type: 'patch'; patch: Partial<AppState> }
  | { type: 'resetBag' };
const unique = (xs: string[]) => [...new Set(xs)];
export function reducer(state: AppState, a: Action): AppState {
  switch (a.type) {
    case 'pick':
      return {
        ...state,
        currentId: a.id,
        mode: a.mode,
        bag: a.bag ?? state.bag,
        selectionDebt: a.debt ?? state.selectionDebt,
        history: [
          { targetId: a.id, selectedAt: new Date().toISOString(), mode: a.mode, score: a.score },
          ...state.history,
        ].slice(0, 200),
      };
    case 'complete':
      return {
        ...state,
        completed: {
          ...state.completed,
          [a.id]: { targetId: a.id, completedAt: a.at ?? new Date().toISOString() },
        },
        queue: state.queue.filter((id) => id !== a.id),
        temporaryExclusions: state.temporaryExclusions.filter((id) => id !== a.id),
        bag: state.bag.filter((id) => id !== a.id),
        currentId: state.currentId === a.id ? undefined : state.currentId,
      };
    case 'restore': {
      const completed = { ...state.completed };
      delete completed[a.id];
      return { ...state, completed };
    }
    case 'skip':
      return {
        ...state,
        temporaryExclusions: unique([...state.temporaryExclusions, a.id]),
        bag: state.bag.filter((id) => id !== a.id),
        currentId: state.currentId === a.id ? undefined : state.currentId,
      };
    case 'favorite':
      return {
        ...state,
        favorites: state.favorites.includes(a.id)
          ? state.favorites.filter((id) => id !== a.id)
          : [...state.favorites, a.id],
      };
    case 'queue':
      if (state.completed[a.id]) return state;
      return {
        ...state,
        queue: state.queue.includes(a.id)
          ? state.queue.filter((id) => id !== a.id)
          : [...state.queue, a.id],
      };
    case 'removeQueue':
      return { ...state, queue: state.queue.filter((id) => id !== a.id) };
    case 'moveQueue': {
      const queue = [...state.queue];
      const [item] = queue.splice(a.from, 1);
      if (item) queue.splice(a.to, 0, item);
      return { ...state, queue };
    }
    case 'setMode':
      return { ...state, mode: a.mode };
    case 'patch':
      return { ...state, ...a.patch };
    case 'resetBag':
      return { ...state, bag: [] };
  }
}
