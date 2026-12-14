import { useRef, useEffect, useState } from 'react';
import { animate } from 'animejs';

interface Profile3DProps {
  imageUrl: string;
  name: string;
  status?: string;
}

// P3-style bio card: white frame, red offset shadow, pointer/touch 3D tilt.
export default function Profile3D({ imageUrl, name, status = 'ONLINE' }: Profile3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current, card = cardRef.current, glare = glareRef.current;
    if (!wrap || !card || !glare) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
    const loop = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      card.style.transform = `rotateX(${cy}deg) rotateY(${cx}deg)`;
      glare.style.background = `radial-gradient(circle at ${50 + cx * 2.5}% ${50 - cy * 2.5}%, rgba(255,255,255,0.35) 0%, transparent 60%)`;
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);

    const move = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2 * 16;
      ty = -((e.clientY - r.top) / r.height - 0.5) * 2 * 16;
    };
    const reset = () => { tx = 0; ty = 0; };

    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerleave', reset);
    wrap.addEventListener('pointercancel', reset);
    wrap.addEventListener('pointerup', reset);

    let bob: ReturnType<typeof animate> | undefined;
    if (!reduce) {
      bob = animate(wrap, { translateY: [-5, 5], duration: 3000, direction: 'alternate', loop: true, ease: 'inOutSine' });
    }

    return () => {
      cancelAnimationFrame(raf);
      bob?.pause();
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerleave', reset);
      wrap.removeEventListener('pointercancel', reset);
      wrap.removeEventListener('pointerup', reset);
    };
  }, []);

  // Occasional colour glitch burst
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t2 = 0;
    const id = window.setInterval(() => {
      setGlitch(true);
      t2 = window.setTimeout(() => setGlitch(false), 160);
    }, 5000 + Math.random() * 3000);
    return () => { window.clearInterval(id); window.clearTimeout(t2); };
  }, []);

  return (
    <div ref={wrapRef} className="p3-profile">
      <div ref={cardRef} className="p3-profile__card">
        <img
          src={imageUrl}
          alt={name}
          draggable={false}
          style={{ filter: glitch ? 'hue-rotate(180deg) saturate(2.5)' : 'none' }}
        />
        <div ref={glareRef} className="p3-profile__glare" />
      </div>
      <div className="p3-profile__tag">
        <span className="p3-profile__dot" />
        {name}
        <span className="p3-profile__status">// {status}</span>
      </div>
    </div>
  );
}
