import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Play, Pause, Square, Volume2, VolumeX } from 'lucide-react';
import { getState, subscribe, initMusic, playMusic, pauseMusic, stopMusic, toggleMute, WATCH_URL } from '../utils/Music';

// Always mounted (even during login) so the player survives the screen change.
export default function MusicDock() {
  const holder = useRef<HTMLDivElement>(null);
  const s = useSyncExternalStore(subscribe, getState);

  useEffect(() => { if (holder.current) initMusic(holder.current); }, []);

  return (
    <div className="p3-dock" role="region" aria-label="Music player">
      <div className="p3-dock__video" ref={holder} />
      <div className="p3-dock__bar">
        <span className={`p3-eq ${s.playing ? 'on' : ''}`} aria-hidden="true"><i /><i /><i /></span>
        <span className="p3-dock__label">
          {s.blocked && !s.playing ? 'TAP ▶ TO PLAY' : s.playing ? 'NOW PLAYING' : 'MUSIC'}
        </span>

        <button
          className="p3-dock__btn"
          onClick={() => (s.playing ? pauseMusic() : playMusic())}
          aria-label={s.playing ? 'Pause music' : 'Play music'}
        >
          {s.playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button className="p3-dock__btn" onClick={stopMusic} aria-label="Stop music">
          <Square size={14} />
        </button>
        <button
          className="p3-dock__btn"
          onClick={toggleMute}
          aria-label={s.muted ? 'Unmute music' : 'Mute music'}
          aria-pressed={s.muted}
        >
          {s.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
      <a className="p3-dock__yt" href={WATCH_URL} target="_blank" rel="noopener noreferrer">on YouTube ↗</a>
    </div>
  );
}
