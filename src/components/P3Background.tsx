import { useMemo } from 'react';

// Deterministic-per-mount bubbles (same look as the Persona 3 Reload template)
export default function P3Background({ bubbles = 24 }: { bubbles?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: bubbles }).map(() => ({
        size: 6 + Math.random() * 20,
        left: Math.random() * 100,
        duration: 9 + Math.random() * 13,
        delay: -Math.random() * 15,
      })),
    [bubbles]
  );

  return (
    <div className="p3-bg" aria-hidden="true">
      <div className="p3-bg__surface" />
      <div className="p3-bg__rays" />
      <div className="p3-bg__caustics" />
      {items.map((b, i) => (
        <div
          key={i}
          className="p3-bubble"
          style={{
            width: b.size,
            height: b.size,
            left: `${b.left}%`,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
