import React from 'react';
import { formatInitials } from '../../utils/priority';

interface ProfileAvatarProps {
  name?: string | null;
  email?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({ name, email, size = 'md' }) => {
  const initials = formatInitials(name, email);
  const sizeClass =
    size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-12 w-12 text-base' : 'h-9 w-9 text-xs';

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 font-semibold text-white ring-2 ring-white/10 ${sizeClass}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
};
