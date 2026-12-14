import { useRef, useEffect } from 'react';
import { animate } from 'animejs';
import { LucideIcon } from 'lucide-react';

interface SocialLinkProps {
  icon: LucideIcon;
  label: string;
  href: string;
  delay?: number;
  accent?: string;
  side?: string;
}

// Row styled like a P3R menu entry. Hover/focus styles live in index.css (.p3-row).
export default function SocialLink({ icon: Icon, label, href, delay = 0, accent, side = '->' }: SocialLinkProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    animate(ref.current, { translateX: [-60, 0], opacity: [0, 1], duration: 700, delay, ease: 'outExpo' });
  }, [delay]);

  return (
    <div ref={ref} style={{ opacity: 0 }}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="p3-row"
        style={accent ? ({ '--accent': accent } as React.CSSProperties) : undefined}
      >
        <span className="p3-row__main">
          <Icon className="p3-row__icon" aria-hidden="true" />
          <span className="p3-row__label">{label}</span>
        </span>
        <span className="p3-row__side">{side}</span>
      </a>
    </div>
  );
}
