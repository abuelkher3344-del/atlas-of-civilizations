import React from 'react';
import type { Civilization } from '../types/encyclopedia';

interface EraIconProps {
  iconKey: Civilization['iconKey'];
  className?: string;
}

export const EraIcon: React.FC<EraIconProps> = ({ iconKey, className = 'w-7 h-7' }) => {
  switch (iconKey) {
    case 'mesopotamia':
      // Stepped Ziggurat
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M4 26h24v-4H4v4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M7 22h18v-4H7v4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10 18h12v-4H10v4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 14h6V9h-6v5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M16 26V14" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="16" cy="5.5" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'near-east':
      // Phoenician Galley Ship & Waves
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 6v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9 10c4-1.5 10-1.5 14 0l-1.5 7c-3.5-1-7.5-1-11 0L9 10Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M5 20h22l-3 5H8l-3-5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M4 28c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0 5-1.5 9 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'classical-byzantine':
      // Classical Columns + Byzantine Dome
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M7 14a9 9 0 0 1 18 0" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5 14h22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8 14v11M13.3 14v11M18.7 14v11M24 14v11" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4 26h24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 3v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'umayyad':
      // Dome of the Rock Octagon & Arch
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M10 14c0-4.2 2.7-7 6-7s6 2.8 6 7" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 4v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5 15h22v11H5V15Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 26v-5a3 3 0 0 1 6 0v5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 19v3M24 19v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'abbasid':
      // Astrolabe / Spiral Minaret & Knowledge Star
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 3v5M16 24v5M3 16h5M24 16h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M11 11l10 10M21 11L11 21" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="16" cy="16" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'fatimid':
      // Al-Azhar Twin Minarets & Lantern Arch
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M7 26V11l2-4 2 4v15" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M21 26V11l2-4 2 4v15" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M11 26v-7c0-3 2.2-5.5 5-6.5 2.8 1 5 3.5 5 6.5v7" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4 26h24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16" cy="19" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'seljuk':
      // Seljuk 8-Pointed Star & Twin Arch
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="8" width="16" height="16" stroke="currentColor" strokeWidth="1.8" />
          <rect
            x="8"
            y="8"
            width="16"
            height="16"
            transform="rotate(45 16 16)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="16" cy="16" r="3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'mongols':
      // Horseman Bow & Steppe Banner
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M8 7c6 2.5 10 6.5 12 12.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M8 7L20 19.5" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2 2" />
          <path d="M6 25L25 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M20 6h5v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 22l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'mamluks':
      // Mamluk Carved Dome & Shield Emblem
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M6 16c0-6 4.5-10 10-12 5.5 2 10 6 10 12" stroke="currentColor" strokeWidth="1.8" />
          <path d="M11 16c0-4.5 2.2-8.5 5-11.5 2.8 3 5 7 5 11.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M5 16h22v10H5V16Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 26v-5c0-2.2 1.8-4 4-4s4 1.8 4 4v5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
  }
};

export const AtlasLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="36" height="36" rx="10" fill="#065F46" stroke="#C89D3C" strokeWidth="2" />
    <circle cx="20" cy="17" r="9" stroke="#F5D076" strokeWidth="1.6" />
    <path d="M20 8v18M11 17h18" stroke="#F5D076" strokeWidth="1.2" opacity="0.7" />
    <path d="M9 28c4-2 8-2 11 0 3-2 7-2 11 0" stroke="#F5D076" strokeWidth="2" strokeLinecap="round" />
    <path d="M20 11l2.2 6-2.2 2-2.2-2L20 11Z" fill="#F5D076" />
  </svg>
);
