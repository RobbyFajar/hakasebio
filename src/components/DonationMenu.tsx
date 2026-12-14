import { Coffee, Heart, Zap, Gift, Sparkles } from 'lucide-react';
import SocialLink from './SocialLink';

export const donationOptions = [
  { icon: Coffee, label: 'Secangkir Kopi', amount: 'Ko-fi', href: 'https://ko-fi.com/hakaseshiro', color: '#22c55e' },
  { icon: Heart, label: 'Socialbuzz', amount: 'Mediashare', href: 'https://sociabuzz.com/hakaseshiro/tribe', color: '#ef4444' },
  { icon: Zap, label: 'Saweria', amount: 'Mediashare', href: 'https://saweria.co/zeonzilt', color: '#eab308' },
  { icon: Gift, label: 'Trakteer', amount: 'Trakteer', href: 'https://trakteer.id/hakaseshiro', color: '#ef4444' },
  { icon: Sparkles, label: 'Tako.id', amount: 'Support', href: 'https://tako.id/shironohakase', color: '#06b6d4' },
];

// Inline list (shown in the SUPPORT tab) instead of a separate pop-up.
export default function DonationMenu() {
  return (
    <div className="p3-rows">
      {donationOptions.map((o, i) => (
        <SocialLink
          key={o.label}
          icon={o.icon}
          label={o.label}
          href={o.href}
          accent={o.color}
          side={`${o.amount} ->`}
          delay={i * 80}
        />
      ))}
    </div>
  );
}
