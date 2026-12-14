import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { animate } from 'animejs';

const VIDEO_ID = 'BSp_jbL6Oh4';
const WATCH_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;
// The iframe is created when the pop-up opens, i.e. inside the user's tap/click,
// so autoplay=1 is allowed by the browser. Closing the pop-up removes it and stops the music.
const EMBED_URL =
  `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;

export default function MusicPlayer({ onClose }: { onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const close = () => {
    const modal = modalRef.current, overlay = overlayRef.current;
    if (!modal || !overlay) { onClose(); return; }
    animate(modal, { scale: 0.9, opacity: 0, translateY: 14, duration: 220, ease: 'inExpo' });
    animate(overlay, { opacity: 0, duration: 240, ease: 'outQuad', onComplete: onClose });
  };

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const modal = modalRef.current, overlay = overlayRef.current;
    if (overlay) animate(overlay, { opacity: [0, 1], duration: 250, ease: 'outQuad' });
    if (modal) {
      animate(modal, { scale: [0.85, 1], rotateX: [18, 0], translateY: [30, 0], opacity: [0, 1], duration: 500, ease: 'outExpo' });
      modal.focus();
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; opener?.focus?.(); };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab' || !modalRef.current) return;
    const f = Array.from(modalRef.current.querySelectorAll<HTMLElement>('button, a[href], iframe'));
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1], active = document.activeElement;
    if (e.shiftKey && (active === first || active === modalRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  };

  return createPortal(
    <div ref={overlayRef} className="p3-overlay" style={{ opacity: 0 }} onClick={close}>
      <div
        ref={modalRef}
        className="p3-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-title"
        tabIndex={-1}
        style={{ opacity: 0, perspective: 900 }}
        onClick={e => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="p3-modal__head">
          <span id="mp-title" className="p3-modal__title">♪ NOW PLAYING</span>
          <button className="p3-modal__close" onClick={close} aria-label="Close music player">✕</button>
        </div>

        <div className="p3-modal__body">
          <div className="p3-video">
            <iframe
              src={EMBED_URL}
              title="Hakase Shiro — music"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <p className="p3-help" style={{ marginTop: 12 }}>
            If the music doesn’t start by itself, tap play on the video.
          </p>
        </div>

        <div className="p3-modal__foot">
          Closing this window stops the music ·{' '}
          <a href={WATCH_URL} target="_blank" rel="noopener noreferrer">Open on YouTube</a>
        </div>
      </div>
    </div>,
    document.body
  );
}
