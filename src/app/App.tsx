import {
  BarChart3,
  CheckCircle2,
  Download,
  Filter,
  Home,
  Info,
  List,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  Shuffle,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useReducer, useState } from 'react';
import rawTargets from '../data/targets.json';
import type { Explanation, Target } from '../domain/types';
import { eligibleTargets, emptyPoolReason } from '../domain/eligibility';
import { randomPick } from '../domain/random';
import { smartPick, updateDebt } from '../domain/smart';
import { reducer } from './reducer';
import { loadState, saveState, exportState, importState } from '../storage/persistence';
import { HuntView } from '../features/HuntView';
import { CompletedView } from '../features/CompletedView';
import { QueueView } from '../features/QueueView';
import { ProgressView } from '../features/ProgressView';
import { Dialog } from '../components/Dialog';
const targets = rawTargets as Target[];
const validIds = new Set(targets.map((t) => t.id));
const targetMap = new Map(targets.map((t) => [t.id, t]));
type View = 'hunt' | 'queue' | 'completed' | 'progress' | 'settings';
export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState(localStorage, validIds));
  const [view, setView] = useState<View>('hunt');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState<string>();
  const [details, setDetails] = useState(false);
  const [message, setMessage] = useState('');
  const [explanations, setExplanations] = useState<Explanation[]>([]);
  const eligible = useMemo(() => eligibleTargets(targets, state), [state]);
  const current = state.currentId ? targetMap.get(state.currentId) : undefined;
  useEffect(() => saveState(localStorage, state), [state]);
  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme;
    document.documentElement.dataset.mode = state.settings.colorMode;
    document.documentElement.classList.toggle('reduce-motion', state.settings.reducedMotion);
  }, [state.settings]);
  const announce = (s: string) => {
    setMessage(s);
    window.setTimeout(() => setMessage(''), 2500);
  };
  const roll = () => {
    if (!eligible.length) {
      announce(emptyPoolReason(state, targets.length));
      return;
    }
    if (state.mode === 'random') {
      const p = randomPick(eligible, state);
      if (p.target) {
        setExplanations([]);
        dispatch({ type: 'pick', id: p.target.id, mode: 'random', bag: p.bag });
        announce(`${p.target.name} drawn from the shuffled bag`);
      }
    } else {
      const p = smartPick(eligible, state);
      if (p) {
        setExplanations(p.explanations);
        dispatch({
          type: 'pick',
          id: p.target.id,
          mode: 'smart',
          score: p.score,
          debt: updateDebt(eligible, p.target.id, state),
        });
        announce(`${p.target.name} recommended`);
      }
    }
  };
  const complete = () => {
    if (!current) return;
    dispatch({ type: 'complete', id: current.id });
    setExplanations([]);
    announce(`${current.name} completed and removed from every selection mode.`);
  };
  const restore = (id: string) => {
    dispatch({ type: 'restore', id });
    setConfirmRestore(undefined);
    announce(`${targetMap.get(id)?.name ?? 'Target'} restored to eligibility.`);
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify(exportState(state), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shinywheel-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    announce('Progress exported');
  };
  const importData = async (file: File, mode: 'merge' | 'replace') => {
    try {
      const value = JSON.parse(await file.text());
      dispatch({ type: 'patch', patch: importState(value, state, validIds, mode) });
      announce(`Progress ${mode === 'merge' ? 'merged' : 'replaced'} successfully`);
    } catch (e) {
      announce(e instanceof Error ? e.message : 'Import failed');
    }
  };
  const selectQueue = (id: string) => {
    if (state.completed[id]) return;
    dispatch({ type: 'pick', id, mode: state.mode });
    setView('hunt');
  };
  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Sidebar view={view} setView={setView} completed={Object.keys(state.completed).length} />
      <header className="mobile-header">
        <button onClick={() => setFiltersOpen(true)} aria-label="Open filters">
          <Menu />
        </button>
        <Logo />
        <button
          onClick={() =>
            dispatch({
              type: 'patch',
              patch: {
                settings: {
                  ...state.settings,
                  colorMode: state.settings.colorMode === 'dark' ? 'light' : 'dark',
                },
              },
            })
          }
          aria-label="Toggle color mode"
        >
          {state.settings.colorMode === 'dark' ? <Sun /> : <Moon />}
        </button>
      </header>
      <main id="main">
        {view === 'hunt' ? (
          <>
            <div className="mode-bar">
              <button
                className={state.mode === 'smart' ? 'active' : ''}
                onClick={() => dispatch({ type: 'setMode', mode: 'smart' })}
              >
                <Sparkles />
                <span>
                  <b>Smart Pick</b>
                  <small>Variety, recency & fairness</small>
                </span>
              </button>
              <button
                className={state.mode === 'random' ? 'active' : ''}
                onClick={() => dispatch({ type: 'setMode', mode: 'random' })}
              >
                <Shuffle />
                <span>
                  <b>Pure Random</b>
                  <small>One fair shuffled bag</small>
                </span>
              </button>
              <button className="filter-button" onClick={() => setFiltersOpen(true)}>
                <Filter /> Filters <span>{eligible.length}</span>
              </button>
            </div>
            <HuntView
              target={current}
              mode={state.mode}
              explanations={explanations}
              isFavorite={Boolean(current && state.favorites.includes(current.id))}
              inQueue={Boolean(current && state.queue.includes(current.id))}
              onRoll={roll}
              onComplete={complete}
              onSkip={() => {
                if (current) {
                  dispatch({ type: 'skip', id: current.id });
                  announce(`${current.name} skipped for now`);
                }
              }}
              onFavorite={() => current && dispatch({ type: 'favorite', id: current.id })}
              onQueue={() => current && dispatch({ type: 'queue', id: current.id })}
              onDetails={() => setDetails(true)}
            />
            <Recent state={state} />
          </>
        ) : view === 'completed' ? (
          <CompletedView
            targets={targets}
            state={state}
            onRestore={setConfirmRestore}
            onExport={exportData}
          />
        ) : view === 'queue' ? (
          <QueueView
            targets={targets}
            state={state}
            onRemove={(id) => dispatch({ type: 'removeQueue', id })}
            onMove={(from, to) => dispatch({ type: 'moveQueue', from, to })}
            onSelect={selectQueue}
          />
        ) : view === 'progress' ? (
          <ProgressView targets={targets} state={state} />
        ) : (
          <SettingsView
            state={state}
            dispatch={dispatch}
            importData={importData}
            exportData={exportData}
          />
        )}
      </main>
      <Filters
        open={filtersOpen}
        close={() => setFiltersOpen(false)}
        state={state}
        eligible={eligible.length}
        dispatch={dispatch}
      />
      <MobileNav view={view} setView={setView} />
      <div className="live-region" aria-live="polite">
        {message}
      </div>
      {confirmRestore ? (
        <Dialog title="Restore completed target?" onClose={() => setConfirmRestore(undefined)}>
          <p>
            <strong>{targetMap.get(confirmRestore)?.name}</strong> will become eligible for random
            and smart picks again.
          </p>
          <div className="dialog-actions">
            <button className="button" onClick={() => setConfirmRestore(undefined)}>
              Keep completed
            </button>
            <button className="button button-danger" onClick={() => restore(confirmRestore)}>
              <RefreshCw /> Restore target
            </button>
          </div>
        </Dialog>
      ) : null}
      {details && current ? (
        <Dialog title={current.name} onClose={() => setDetails(false)}>
          <div className="details-grid">
            <p>
              <b>Canonical ID</b>
              <span>{current.id}</span>
            </p>
            <p>
              <b>Data confidence</b>
              <span>{current.confidence}</span>
            </p>
            <p>
              <b>Hunt status</b>
              <span>{current.huntable ? 'Normally huntable' : 'Special / shiny-locked'}</span>
            </p>
            <p>
              <b>Known limitation</b>
              <span>
                {current.restriction ||
                  'Locations and methods are not yet verified in this bundled release.'}
              </span>
            </p>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}
function Logo() {
  return (
    <div className="logo">
      <span>✦</span>
      <b>
        Shiny<span>Wheel</span>
      </b>
    </div>
  );
}
const nav = [
  ['hunt', Home, 'Hunt'],
  ['queue', List, 'Queue'],
  ['completed', CheckCircle2, 'Completed'],
  ['progress', BarChart3, 'Progress'],
  ['settings', Settings, 'Settings'],
] as const;
function Sidebar({
  view,
  setView,
  completed,
}: {
  view: View;
  setView: (v: View) => void;
  completed: number;
}) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav aria-label="Primary">
        {nav.map(([id, Icon, label]) => (
          <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>
            <Icon />
            {label}
            {id === 'queue' ? null : null}
          </button>
        ))}
      </nav>
      <div className="sidebar-progress">
        <span>Shiny Dex Progress</span>
        <strong>
          {completed} <i>/ {targets.length}</i>
        </strong>
        <div>
          <span style={{ width: `${(completed / targets.length) * 100}%` }} />
        </div>
        <small>{Math.round((completed / targets.length) * 100)}% complete</small>
      </div>
    </aside>
  );
}
function MobileNav({ view, setView }: { view: View; setView: (v: View) => void }) {
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {nav.map(([id, Icon, label]) => (
        <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>
          <Icon />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
function Filters({
  open,
  close,
  state,
  eligible,
  dispatch,
}: {
  open: boolean;
  close: () => void;
  state: ReturnType<typeof loadState>;
  eligible: number;
  dispatch: React.Dispatch<import('./reducer').Action>;
}) {
  return (
    <aside className={`filters ${open ? 'open' : ''}`} aria-label="Hunt filters">
      <header>
        <div>
          <h2>Hunt Preferences</h2>
          <p>{eligible} eligible targets</p>
        </div>
        <button className="icon-button" onClick={close} aria-label="Close filters">
          <X />
        </button>
      </header>
      <label>
        Pokédex
        <select
          value={state.filters.dex}
          onChange={(e) =>
            dispatch({
              type: 'patch',
              patch: {
                filters: { ...state.filters, dex: e.target.value as typeof state.filters.dex },
                bag: [],
              },
            })
          }
        >
          <option value="all">Paldea + Kitakami</option>
          <option value="paldea">Paldea</option>
          <option value="kitakami">Kitakami</option>
        </select>
      </label>
      <label>
        Game
        <select
          value={state.settings.game}
          onChange={(e) =>
            dispatch({
              type: 'patch',
              patch: {
                settings: { ...state.settings, game: e.target.value as typeof state.settings.game },
              },
            })
          }
        >
          <option value="both">Scarlet + Violet</option>
          <option value="scarlet">Scarlet</option>
          <option value="violet">Violet</option>
        </select>
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={state.filters.huntableOnly}
          onChange={(e) =>
            dispatch({
              type: 'patch',
              patch: { filters: { ...state.filters, huntableOnly: e.target.checked }, bag: [] },
            })
          }
        />
        <span>
          <b>Normally huntable only</b>
          <small>Excludes locked and special-only targets</small>
        </span>
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={state.filters.favoritesOnly}
          onChange={(e) =>
            dispatch({
              type: 'patch',
              patch: { filters: { ...state.filters, favoritesOnly: e.target.checked }, bag: [] },
            })
          }
        />
        <span>
          <b>Favorites only</b>
          <small>Still excludes completed targets</small>
        </span>
      </label>
      <button
        className="button"
        onClick={() => dispatch({ type: 'patch', patch: { temporaryExclusions: [], bag: [] } })}
      >
        Clear temporary skips
      </button>
      <div className="invariant-note">
        <CheckCircle2 />
        <p>
          <b>Completed hunts are always excluded.</b>
          <br />
          Restore them only from Completed Hunts.
        </p>
      </div>
    </aside>
  );
}
function Recent({ state }: { state: ReturnType<typeof loadState> }) {
  return (
    <section className="recent">
      <header>
        <h2>Recent Picks</h2>
        <span>{state.history.length} saved locally</span>
      </header>
      <div>
        {state.history.slice(0, 8).map((h, i) => {
          const t = targetMap.get(h.targetId);
          return t ? (
            <article key={`${h.selectedAt}-${i}`}>
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${t.artworkId}.png`}
                alt=""
              />
              <span>{t.name}</span>
              <small>{h.mode}</small>
            </article>
          ) : null;
        })}
        {!state.history.length ? <p>Roll your first target to begin your history.</p> : null}
      </div>
    </section>
  );
}
function SettingsView({
  state,
  dispatch,
  importData,
  exportData,
}: {
  state: ReturnType<typeof loadState>;
  dispatch: React.Dispatch<import('./reducer').Action>;
  importData: (f: File, m: 'merge' | 'replace') => void;
  exportData: () => void;
}) {
  return (
    <section className="page-view">
      <header className="page-header">
        <div>
          <h1>Settings & Data</h1>
          <p>Your progress stays in this browser unless you export it.</p>
        </div>
      </header>
      <div className="settings-grid">
        <article>
          <h2>Appearance</h2>
          <div className="segmented">
            <button
              className={state.settings.theme === 'scarlet' ? 'active' : ''}
              onClick={() =>
                dispatch({
                  type: 'patch',
                  patch: { settings: { ...state.settings, theme: 'scarlet' } },
                })
              }
            >
              Scarlet
            </button>
            <button
              className={state.settings.theme === 'violet' ? 'active' : ''}
              onClick={() =>
                dispatch({
                  type: 'patch',
                  patch: { settings: { ...state.settings, theme: 'violet' } },
                })
              }
            >
              Violet
            </button>
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={state.settings.colorMode === 'dark'}
              onChange={(e) =>
                dispatch({
                  type: 'patch',
                  patch: {
                    settings: { ...state.settings, colorMode: e.target.checked ? 'dark' : 'light' },
                  },
                })
              }
            />
            <span>
              <b>Dark mode</b>
            </span>
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={state.settings.reducedMotion}
              onChange={(e) =>
                dispatch({
                  type: 'patch',
                  patch: { settings: { ...state.settings, reducedMotion: e.target.checked } },
                })
              }
            />
            <span>
              <b>Reduce animation</b>
            </span>
          </label>
        </article>
        <article>
          <h2>Progress data</h2>
          <button className="button" onClick={exportData}>
            <Download /> Export JSON
          </button>
          <ImportButton label="Merge import" onFile={(f) => importData(f, 'merge')} />
          <ImportButton
            label="Replace import"
            onFile={(f) => {
              if (confirm('Replace all local ShinyWheel data?')) importData(f, 'replace');
            }}
          />
          <p className="privacy">
            <Info /> Files are validated as data and never executed. Replacement requires
            confirmation.
          </p>
        </article>
        <article>
          <h2>Randomization</h2>
          <button className="button" onClick={() => dispatch({ type: 'resetBag' })}>
            <Shuffle /> Reset shuffled bag
          </button>
          <button
            className="button"
            onClick={() => dispatch({ type: 'patch', patch: { selectionDebt: {}, history: [] } })}
          >
            <RefreshCw /> Reset recommendation history
          </button>
        </article>
      </div>
      <section className="source-note">
        <h2>Data sources & limits</h2>
        <p>
          Core Paldea and Kitakami membership is bundled from the audited prototype and does not
          require a live API. Artwork is loaded from the PokeAPI sprites repository with a local
          visual fallback. Types, locations, encounter methods, Blueberry data, and difficulty
          estimates are intentionally left unavailable where this release could not verify them
          consistently.
        </p>
      </section>
    </section>
  );
}
function ImportButton({ label, onFile }: { label: string; onFile: (f: File) => void }) {
  return (
    <label className="button file-button">
      <Upload />
      {label}
      <input
        type="file"
        accept="application/json,.json"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.currentTarget.value = '';
        }}
      />
    </label>
  );
}
