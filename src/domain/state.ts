import type { AppState } from './types';
export const defaultState: AppState = {
  version: 2,
  completed: {},
  favorites: [],
  queue: [],
  temporaryExclusions: [],
  history: [],
  selectionDebt: {},
  bag: [],
  filters: { dex: 'all', huntableOnly: true, favoritesOnly: false, query: '' },
  settings: {
    theme: 'scarlet',
    colorMode: 'dark',
    reducedMotion: false,
    sound: false,
    game: 'both',
    difficulty: 'balanced',
    variety: 70,
  },
  mode: 'smart',
};
