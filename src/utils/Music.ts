// Tiny singleton wrapper around the YouTube IFrame API so the music keeps playing
// from the login screen into the main page (the player is never re-created).

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

export const VIDEO_ID = 'BSp_jbL6Oh4';
export const WATCH_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;

export interface MusicState { ready: boolean; playing: boolean; muted: boolean; blocked: boolean }

let state: MusicState = { ready: false, playing: false, muted: false, blocked: false };
const listeners = new Set<() => void>();
let player: any = null;
let wantPlay = false;
let initialized = false;
let blockedTimer = 0;

function set(patch: Partial<MusicState>) {
  state = { ...state, ...patch };
  listeners.forEach(l => l());
}

export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const getState = () => state;

function loadApi(): Promise<void> {
  return new Promise(resolve => {
    if (window.YT?.Player) { resolve(); return; }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(); };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    }
  });
}

/** Call once with a container element that React does not manage children of. */
export function initMusic(container: HTMLElement) {
  if (initialized) return;
  initialized = true;
  loadApi().then(() => {
    const mount = document.createElement('div'); // YT replaces this node with the iframe
    container.appendChild(mount);
    player = new window.YT.Player(mount, {
      videoId: VIDEO_ID,
      width: '100%',
      height: '100%',
      playerVars: { autoplay: 0, controls: 0, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1 },
      events: {
        onReady: () => {
          set({ ready: true, muted: !!player.isMuted?.() });
          if (wantPlay) player.playVideo();
        },
        onStateChange: (e: { data: number }) => {
          if (e.data === 1) { window.clearTimeout(blockedTimer); set({ playing: true, blocked: false }); }
          else if (e.data === 0) { player.seekTo(0); player.playVideo(); } // loop
          else if (e.data === 2 || e.data === 5 || e.data === -1) set({ playing: false });
        },
      },
    });
  });
}

export function playMusic() {
  wantPlay = true;
  if (player && state.ready) player.playVideo();
  // If the browser refuses to autoplay, tell the dock to prompt a tap.
  window.clearTimeout(blockedTimer);
  blockedTimer = window.setTimeout(() => { if (wantPlay && !state.playing) set({ blocked: true }); }, 2500);
}

export function pauseMusic() { wantPlay = false; player?.pauseVideo?.(); }

export function stopMusic() {
  wantPlay = false;
  player?.stopVideo?.();
  set({ playing: false, blocked: false });
}

export function toggleMute() {
  if (!player) return;
  if (player.isMuted()) { player.unMute(); set({ muted: false }); }
  else { player.mute(); set({ muted: true }); }
}
