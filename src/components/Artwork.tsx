import { useState } from 'react';
import type { Target } from '../domain/types';
export function Artwork({ target, size = 'large' }: { target: Target; size?: 'small' | 'large' }) {
  const [failed, setFailed] = useState(false);
  const url = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${target.artworkId}.png`;
  return (
    <div className={`artwork artwork-${size}`}>
      {failed ? (
        <div
          className="art-fallback"
          role="img"
          aria-label={`Artwork unavailable for ${target.name}`}
        >
          <span>✦</span>
          <small>Artwork unavailable</small>
        </div>
      ) : (
        <img
          src={url}
          alt={`Shiny ${target.name}`}
          loading={size === 'small' ? 'lazy' : 'eager'}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
