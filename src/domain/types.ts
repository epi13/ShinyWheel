export type DexKey = 'all' | 'paldea' | 'kitakami';
export type Mode = 'smart' | 'random';
export interface Target {
  readonly id: string;
  readonly nationalId: number;
  readonly name: string;
  readonly species: string;
  readonly artworkId: number;
  readonly form?: string;
  readonly dex: { readonly paldea?: number; readonly kitakami?: number };
  readonly huntable: boolean;
  readonly restriction?: string;
  readonly types: readonly string[];
  readonly family: string;
  readonly confidence: 'verified' | 'derived' | 'unknown';
}
export interface Completion {
  targetId: string;
  completedAt: string;
}
export interface Filters {
  dex: DexKey;
  huntableOnly: boolean;
  favoritesOnly: boolean;
  query: string;
}
export interface Settings {
  theme: 'scarlet' | 'violet';
  colorMode: 'dark' | 'light';
  reducedMotion: boolean;
  sound: boolean;
  game: 'both' | 'scarlet' | 'violet';
  difficulty: 'any' | 'easy' | 'balanced' | 'challenge';
  variety: number;
}
export interface HistoryEntry {
  targetId: string;
  selectedAt: string;
  mode: Mode;
  score?: number;
}
export interface AppState {
  version: 2;
  completed: Record<string, Completion>;
  favorites: string[];
  queue: string[];
  temporaryExclusions: string[];
  history: HistoryEntry[];
  selectionDebt: Record<string, number>;
  bag: string[];
  filters: Filters;
  settings: Settings;
  mode: Mode;
  currentId?: string;
}
export interface Explanation {
  label: string;
  value: number;
  tone: 'positive' | 'negative';
}
export interface Pick {
  target: Target;
  score: number;
  explanations: Explanation[];
}
