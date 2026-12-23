import React from 'react';

interface GoPrioLogoProps {
  collapsed?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const GoPrioLogo: React.FC<GoPrioLogoProps> = ({
  collapsed = false,
  size = 'md',
  showTagline = false,
}) => {
  const boxSize = size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-2xl' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 17 : size === 'lg' ? 23 : 19;

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`relative flex shrink-0 items-center justify-center bg-gradient-to-br from-blue-500 via-violet-600 to-indigo-600 shadow-glow-violet ${boxSize}`}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          <path
            d="M4 7.5C4 6.11929 5.11929 5 6.5 5H17.5C18.8807 5 20 6.11929 20 7.5V16.5C20 17.8807 18.8807 19 17.5 19H6.5C5.11929 19 4 17.8807 4 16.5V7.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M5 7L12 12.2L19 7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18.5" cy="5.5" r="2.75" fill="#38BDF8" stroke="#0A0A0A" strokeWidth="1.2" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-bold tracking-tight text-neutral-900 dark:text-white ${
                size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-[15px]' : 'text-[16px]'
              }`}
            >
              GoPrio
            </span>
          </div>
          {showTagline && (
            <p className="truncate text-[10.5px] font-medium text-neutral-500 dark:text-[#B3B3B3]">
              Email Intelligence
            </p>
          )}
        </div>
      )}
    </div>
  );
};
