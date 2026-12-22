import { useState } from 'react';
import { Users } from 'lucide-react';
import { getInitials } from '../data/seedData';

interface AvatarProps {
  src?: string;
  name: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isGroup?: boolean;
  ring?: 'none' | 'unviewed' | 'viewed';
  className?: string;
}

const SIZE_MAP = {
  xs: 'h-8 w-8 text-[11px]',
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-28 w-28 text-3xl',
};

export function Avatar({
  src,
  name,
  color = '#008069',
  size = 'md',
  isGroup = false,
  ring = 'none',
  className = '',
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const ringClass =
    ring === 'unviewed'
      ? 'ring-2 ring-[#00A884] ring-offset-2 ring-offset-white dark:ring-offset-[#111B21]'
      : ring === 'viewed'
        ? 'ring-2 ring-[#8696A0]/60 ring-offset-2 ring-offset-white dark:ring-offset-[#111B21]'
        : '';

  return (
    <div
      className={`relative shrink-0 rounded-full overflow-hidden flex items-center justify-center font-semibold text-white select-none ${SIZE_MAP[size]} ${ringClass} ${className}`}
      style={{ backgroundColor: color }}
      aria-label={name}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : isGroup ? (
        <Users className={size === 'xl' ? 'h-12 w-12' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'} />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
