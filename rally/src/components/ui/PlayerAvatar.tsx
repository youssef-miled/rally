import React from 'react';
import { SkillLevel } from '../../domain/enums';

interface PlayerAvatarProps {
  name: string;
  skillLevel?: SkillLevel | string;
  size?: 'sm' | 'md' | 'lg';
}

const ACCENT_PALETTE = [
  'bg-[#20262A] text-[#C8FF42] border-[#C8FF42]/30',
  'bg-[#1B2420] text-[#80B947] border-[#80B947]/35',
  'bg-[#20252B] text-[#E2E8F0] border-white/15',
  'bg-[#23221D] text-[#FDE047] border-[#FDE047]/30',
];

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  name,
  skillLevel,
  size = 'md',
}) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const hash = name
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const styleClass =
    skillLevel === SkillLevel.COMPETITIVE
      ? ACCENT_PALETTE[0]
      : ACCENT_PALETTE[hash % ACCENT_PALETTE.length];

  const dims =
    size === 'sm'
      ? 'h-9 w-9 text-xs'
      : size === 'lg'
        ? 'h-16 w-16 text-lg'
        : 'h-11 w-11 text-sm';

  return (
    <div
      className={`shrink-0 rounded-xl border font-display font-semibold flex items-center justify-center tracking-tight select-none ${dims} ${styleClass}`}
      aria-label={name}
    >
      {initials}
    </div>
  );
};
