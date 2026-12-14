import { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { playKeyClick, playLineOk, playWelcomeFanfare } from '../utils/sounds';
import P3Background from './P3Background';
import cutinImg from '../img/hakase-cutin.png';

interface LoadingScreenProps {
  onComplete: () => void;
}

type Phase = 'idle' | 'typing' | 'loading' | 'complete';

const BOOT_LINES = ['SYSTEM://INITIALIZING...', 'USER://HAKASE_SHIRO', 'ACCESS://GRANTED'];

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const charRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const fanfarePlayed = useRef(false);
  const doneRef = useRef(false);

  const [phase, setPhase] = useState<Phase>('idle');
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState('');
  const [progress, setProgress] = useState(0);

  // 3D entrance (anime.js): panel swings in, character cut-in slides from the left
  useEffect(() => {
    if (charRef.current) {
      animate(charRef.current, { translateX: [-160, 0], opacity: [0, 1], duration: 900, ease: 'outExpo' });
    }
    if (panelRef.current) {
      animate(panelRef.current, {
        rotateY: [-65, -8],
        rotateZ: [4, -2],
        translateY: [40, 0],
        opacity: [0, 1],
        duration: 1000,
        delay: 150,
        ease: 'outExpo',
      });
    }
  }, []);

  // Pointer / touch tilt on an inner wrapper so it never fights the entrance animation
  const onPointerMove = (e: React.PointerEvent) => {
    const t = tiltRef.current;
    if (!t) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    t.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
  };

  // Typing effect with keyboard sounds
  useEffect(() => {
    if (phase !== 'typing') return;
    const text = BOOT_LINES[line];
    if (!text) { setPhase('loading'); return; }

    const timers: number[] = [];
    let i = 0;
    const iv = window.setInterval(() => {
      if (i <= text.length) {
        setTyped(text.slice(0, i));
        if (i > 0) playKeyClick(text[i - 1] === ' ' ? 'space' : 'normal');
        i++;
      } else {
        window.clearInterval(iv);
        playKeyClick('enter');
        timers.push(window.setTimeout(playLineOk, 80));
        timers.push(
          window.setTimeout(() => {
            if (line < BOOT_LINES.length - 1) { setLine(l => l + 1); setTyped(''); }
            else setPhase('loading');
          }, 250)
        );
      }
    }, 45);

    return () => { window.clearInterval(iv); timers.forEach(clearTimeout); };
  }, [line, phase]);

  // Loading bar
  useEffect(() => {
    if (phase !== 'loading') return;
    const iv = window.setInterval(() => {
      setProgress(p => {
        if (p >= 100) { window.clearInterval(iv); setPhase('complete'); return 100; }
        return p + 2;
      });
    }, 35);
    return () => window.clearInterval(iv);
  }, [phase]);

  // Welcome fanfare + exit
  useEffect(() => {
    if (phase !== 'complete') return;
    if (!fanfarePlayed.current) { fanfarePlayed.current = true; playWelcomeFanfare(); }
    const t = window.setTimeout(() => {
      const root = rootRef.current;
      if (!root) return;
      animate(root, {
        opacity: 0,
        scale: 1.04,
        duration: 700,
        ease: 'inExpo',
        onComplete: () => { if (!doneRef.current) { doneRef.current = true; onComplete(); } },
      });
    }, 1600);
    return () => window.clearTimeout(t);
  }, [phase, onComplete]);

  const start = () => { playKeyClick('enter'); setPhase('typing'); };
  const skip = () => { setProgress(100); setPhase('complete'); };

  return (
    <div ref={rootRef} className="p3-login" onPointerMove={onPointerMove}>
      <P3Background bubbles={16} />

      <div className="p3-login__stage">
        <div ref={charRef} className="p3-login__char" aria-hidden="true">
          <img src={cutinImg} alt="" />
        </div>

        <div className="p3-login__persp">
          <div ref={panelRef} className="p3-login__panel">
            <div ref={tiltRef} className="p3-login__tilt">
              <div className="p3-login__top">
                <b>LOGIN</b>
                <span>HAKASE.VER_2.0</span>
              </div>

              <div className="p3-login__body" aria-live="polite">
                {phase === 'idle' ? (
                  <>
                    <div className="p3-boot-line">Masuk kehalaman bio ?<span className="p3-caret" /></div>
                    <button className="p3-btn p3-start" onClick={start} autoFocus>
                      MASUK ▸
                    </button>
                  </>
                ) : (
                  BOOT_LINES.slice(0, line + 1).map((l, idx) => {
                    const isCurrent = idx === line && phase === 'typing';
                    const done = idx < line || phase !== 'typing';
                    return (
                      <div key={idx} className={`p3-boot-line ${done ? 'done' : ''}`}>
                        <span>{done ? l : typed}</span>
                        {isCurrent && <span className="p3-caret" />}
                        {done && <span className="ok">OK</span>}
                      </div>
                    );
                  })
                )}

                {phase === 'loading' && (
                  <div className="p3-load">
                    <div className="p3-bar p3-bar--hp" style={{ height: 12 }}>
                      <i style={{ width: `${progress}%` }} />
                    </div>
                    <div className="p3-load__meta">
                      <span>{'>>'} BOOTING</span>
                      <span>{progress}%</span>
                    </div>
                  </div>
                )}

                {phase === 'complete' && <div className="p3-welcome">WELCOME, HAKASE_SHIRO</div>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {phase !== 'idle' && phase !== 'complete' && (
        <button className="p3-skip" onClick={skip}>SKIP ▸</button>
      )}
    </div>
  );
}
