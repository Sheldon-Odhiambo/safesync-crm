import React, { useEffect, useState } from 'react';
import { SAFESYNC_LOGO_DARK_URL, SAFESYNC_LOGO_LIGHT_URL } from '../data/seedData';

interface SafeSyncLogoProps {
  className?: string;
  variant?: 'dark' | 'light';
}

export const SafeSyncLogo: React.FC<SafeSyncLogoProps> = ({
  className = 'w-10 h-10',
  variant = 'dark',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const logoSrc = variant === 'light' ? SAFESYNC_LOGO_LIGHT_URL : SAFESYNC_LOGO_DARK_URL;

  useEffect(() => {
    setImgFailed(false);
  }, [logoSrc]);

  if (imgFailed) {
    return (
      <div
        className={`${className} rounded ${
          variant === 'light'
            ? 'bg-surface-subtle border border-outline-variant'
            : 'bg-primary-container border border-on-primary-container/20'
        } flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M18 4L30 9.5V17.5C30 24.8 24.9 31.1 18 33C11.1 31.1 6 24.8 6 17.5V9.5L18 4Z"
            fill="#14243A"
            stroke="#D4E3FF"
            strokeWidth="2"
          />
          <path
            d="M12.5 18.5L16.5 22.5L24 14"
            stroke="#E31B2B"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={logoSrc}
      alt="SafeSync"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${className} object-contain shrink-0`}
    />
  );
};
