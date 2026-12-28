import React from 'react';
import type { CategoryId } from '../types';

interface MotifProps {
  categoryId: CategoryId;
  className?: string;
}

/**
 * Custom editorial geometric motifs for each of the 8 FARADID categories.
 * Designed as subtle paper-cut risograph vignettes rather than generic line icons.
 */
export const CategoryMotif: React.FC<MotifProps> = ({ categoryId, className = 'w-16 h-16' }) => {
  switch (categoryId) {
    case 'digital-security':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="28" fill="#6D9477" fillOpacity="0.22" />
          <path d="M18 46C18 33.85 27.85 24 40 24C52.15 24 62 33.85 62 46" stroke="#29483D" strokeWidth="3" strokeLinecap="round" className="dark:stroke-[#C8DAC6]" />
          <path d="M26 48C26 40.268 32.268 34 40 34C47.732 34 54 40.268 54 48" stroke="#6D9477" strokeWidth="3" strokeLinecap="round" className="dark:stroke-[#8AA888]" />
          <circle cx="40" cy="50" r="8" fill="#E99B83" fillOpacity="0.92" />
          <rect x="20" y="59" width="40" height="3" rx="1.5" fill="#29483D" fillOpacity="0.45" className="dark:fill-[#C8DAC6]" />
        </svg>
      );

    case 'privacy':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="18" width="38" height="46" rx="19" fill="#E99B83" fillOpacity="0.32" />
          <rect x="30" y="14" width="34" height="50" rx="17" fill="#F1DEA0" fillOpacity="0.65" className="dark:fill-[#CBB878]/35" />
          <path d="M22 44C30 30 50 30 58 44" stroke="#8C3F2B" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" className="dark:stroke-[#F1C2B3]" />
          <circle cx="40" cy="44" r="6" fill="#29483D" className="dark:fill-[#EDEAE1]" />
          <circle cx="40" cy="44" r="14" stroke="#29483D" strokeOpacity="0.25" strokeWidth="2" className="dark:stroke-[#EDEAE1]/30" />
        </svg>
      );

    case 'networking':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <path d="M12 52C22 24 42 20 68 38" stroke="#64531D" strokeWidth="2.5" strokeLinecap="round" className="dark:stroke-[#E6D496]" />
          <path d="M12 36C28 58 52 58 68 24" stroke="#6D9477" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 4" className="dark:stroke-[#8AA888]" />
          <circle cx="16" cy="44" r="7" fill="#E99B83" />
          <circle cx="42" cy="30" r="10" fill="#29483D" fillOpacity="0.88" className="dark:fill-[#C8DAC6]" />
          <circle cx="63" cy="34" r="6" fill="#F1DEA0" stroke="#64531D" strokeWidth="1.5" className="dark:fill-[#CBB878]" />
          <circle cx="42" cy="54" r="5" fill="#B8CDB5" />
        </svg>
      );

    case 'vpn-proxy':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="12" y="24" width="56" height="32" rx="16" fill="#B8CDB5" fillOpacity="0.55" className="dark:fill-[#3D5242]" />
          <rect x="22" y="30" width="36" height="20" rx="10" fill="#FDFBF6" fillOpacity="0.8" className="dark:fill-[#1F2420]" />
          <path d="M10 40H32M48 40H70" stroke="#29483D" strokeWidth="3" strokeLinecap="round" className="dark:stroke-[#C8DAC6]" />
          <circle cx="40" cy="40" r="6.5" fill="#6D9477" />
          <path d="M36 20L40 16L44 20" stroke="#E99B83" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 60L40 64L44 60" stroke="#E99B83" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'cryptography':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="22" y="22" width="36" height="36" rx="6" transform="rotate(15 40 40)" fill="#F1DEA0" fillOpacity="0.7" className="dark:fill-[#CBB878]/35" />
          <rect x="22" y="22" width="36" height="36" rx="6" transform="rotate(-15 40 40)" stroke="#29483D" strokeWidth="2.2" className="dark:stroke-[#C8DAC6]" />
          <circle cx="40" cy="40" r="11" stroke="#6D9477" strokeWidth="2.5" strokeDasharray="5 3" />
          <circle cx="40" cy="40" r="4.5" fill="#E99B83" />
        </svg>
      );

    case 'open-source':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="34" width="22" height="22" rx="5" fill="#6D9477" fillOpacity="0.88" />
          <rect x="40" y="18" width="22" height="22" rx="5" fill="#F3D2B9" className="dark:fill-[#E99B83]/60" />
          <rect x="40" y="44" width="22" height="22" rx="5" fill="#29483D" fillOpacity="0.85" className="dark:fill-[#B8CDB5]" />
          <circle cx="25" cy="24" r="8" fill="#F1DEA0" className="dark:fill-[#CBB878]" />
          <path d="M25 24L40 29M36 45L40 52" stroke="#343A35" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="2 3" className="dark:stroke-[#EDEAE1]" />
        </svg>
      );

    case 'ai':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <path d="M20 56C20 34 32 20 56 20C56 44 42 56 20 56Z" fill="#E99B83" fillOpacity="0.48" />
          <rect x="28" y="30" width="26" height="26" rx="13" fill="#B8CDB5" fillOpacity="0.7" className="dark:fill-[#5E7D64]/70" />
          <circle cx="48" cy="28" r="9" fill="#F1DEA0" className="dark:fill-[#CBB878]" />
          <circle cx="34" cy="48" r="5" fill="#29483D" className="dark:fill-[#EDEAE1]" />
        </svg>
      );

    case 'internet-freedom':
      return (
        <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
          <path d="M22 60V34C22 24.059 30.059 16 40 16C49.941 16 58 24.059 58 34V60" fill="#F3D2B9" fillOpacity="0.75" className="dark:fill-[#4B3930]" />
          <path d="M22 60V34C22 24.059 30.059 16 40 16C49.941 16 58 24.059 58 34V60" stroke="#29483D" strokeWidth="2.6" className="dark:stroke-[#C8DAC6]" />
          <path d="M16 52C28 45 52 45 64 52" stroke="#6D9477" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M26 36C34 31 46 31 54 36" stroke="#E99B83" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="28" r="4.5" fill="#E99B83" />
        </svg>
      );
  }
};
