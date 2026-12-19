import React from 'react';

const AVATAR_PALETTES = [
  'bg-[#d9efe0] text-[#155724]',
  'bg-[#e2ecd9] text-[#28531b]',
  'bg-[#dbeafe] text-[#1e40af]',
  'bg-[#fef3c7] text-[#92400e]',
  'bg-[#e8e3f5] text-[#4c1d95]',
];

export const Avatar: React.FC<{ name: string; size?: 'sm' | 'md' | 'lg' }> = ({
  name,
  size = 'md',
}) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  const colorIdx =
    name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % AVATAR_PALETTES.length;

  const sizeClass =
    size === 'sm'
      ? 'w-7 h-7 text-xs'
      : size === 'lg'
        ? 'w-11 h-11 text-sm'
        : 'w-9 h-9 text-xs';

  return (
    <div
      className={`${sizeClass} ${AVATAR_PALETTES[colorIdx]} rounded-full font-bold flex items-center justify-center shrink-0 ring-2 ring-white shadow-xs`}
    >
      {initials || 'JR'}
    </div>
  );
};
