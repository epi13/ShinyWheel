import {
  Check,
  ChevronRight,
  Heart,
  Info,
  ListPlus,
  RefreshCw,
  Sparkles,
  Star,
  TimerOff,
} from 'lucide-react';
import type { Explanation, Target } from '../domain/types';
import { Artwork } from '../components/Artwork';
export function HuntView({
  target,
  mode,
  explanations,
  isFavorite,
  inQueue,
  onRoll,
  onComplete,
  onSkip,
  onFavorite,
  onQueue,
  onDetails,
}: {
  target?: Target;
  mode: string;
  explanations: Explanation[];
  isFavorite: boolean;
  inQueue: boolean;
  onRoll: () => void;
  onComplete: () => void;
  onSkip: () => void;
  onFavorite: () => void;
  onQueue: () => void;
  onDetails: () => void;
}) {
  return (
    <section className="hunt-view" aria-labelledby="hunt-title">
      <div className="hunt-stage">
        {target ? (
          <>
            <div className="identity">
              <div className="meta-line">
                National #{String(target.nationalId).padStart(4, '0')}
              </div>
              <h1 id="hunt-title">{target.name}</h1>
              {target.form ? <p>{target.form}</p> : null}
              <div className="dex-line">
                {target.dex.paldea ? (
                  <span>Paldea #{String(target.dex.paldea).padStart(3, '0')}</span>
                ) : null}
                {target.dex.kitakami ? (
                  <span>Kitakami #{String(target.dex.kitakami).padStart(3, '0')}</span>
                ) : null}
              </div>
            </div>
            <div className="art-halo">
              <Artwork target={target} />
            </div>
            <div className="why">
              <h2>
                <Sparkles /> Why this pick?
              </h2>
              {explanations.length ? (
                <ul>
                  {explanations.slice(0, 3).map((x) => (
                    <li key={x.label} className={x.tone}>
                      {x.label}
                      <b>
                        {x.value > 0 ? '+' : ''}
                        {x.value}
                      </b>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  {mode === 'random'
                    ? 'Drawn fairly from your shuffled bag. Every eligible target gets a turn before the bag resets.'
                    : 'A balanced pick using variety, recency, favorites, and selection debt.'}
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="ready">
            <div className="ready-orbit">
              <Star />
            </div>
            <h1 id="hunt-title">Ready for a new hunt?</h1>
            <p>Completed targets are always removed before ShinyWheel makes a pick.</p>
          </div>
        )}
      </div>
      <div className="primary-actions">
        <button className="button button-primary" onClick={onRoll}>
          <Sparkles /> {target ? 'Find another hunt' : 'Find my next hunt'}
        </button>
        {target ? (
          <button className="button button-complete" onClick={onComplete}>
            <Check /> Mark Complete
          </button>
        ) : null}
        {target ? (
          <button className="button" onClick={onSkip}>
            <TimerOff /> Skip for Now
          </button>
        ) : null}
      </div>
      {target ? (
        <div className="secondary-actions">
          <button
            className={isFavorite ? 'active' : ''}
            onClick={onFavorite}
            aria-pressed={isFavorite}
          >
            <Heart /> {isFavorite ? 'Favorited' : 'Favorite'}
          </button>
          <button className={inQueue ? 'active' : ''} onClick={onQueue} aria-pressed={inQueue}>
            <ListPlus /> {inQueue ? 'In Queue' : 'Add to Queue'}
          </button>
          <button onClick={onRoll}>
            <RefreshCw /> Reroll
          </button>
          <button onClick={onDetails}>
            <Info /> Details <ChevronRight />
          </button>
        </div>
      ) : null}
    </section>
  );
}
