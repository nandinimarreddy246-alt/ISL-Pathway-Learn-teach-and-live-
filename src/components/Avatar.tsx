import type { AvatarColor } from '../types/isl';
import { getInitials } from '../utils/curriculum';

interface AvatarProps {
  name: string;
  color?: AvatarColor;
  size?: 'sm' | 'md' | 'lg';
}

const COLOR_MAP: Record<AvatarColor, string> = {
  violet: 'bg-[#6D28D9] text-white',
  indigo: 'bg-[#4338CA] text-white',
  plum: 'bg-[#7E22CE] text-white',
  amethyst: 'bg-[#5B21B6] text-white',
};

const SIZE_MAP: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
};

export function Avatar({ name, color = 'violet', size = 'md' }: AvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`${SIZE_MAP[size]} ${COLOR_MAP[color]} rounded-xl flex items-center justify-center font-semibold tracking-tight shrink-0 select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
