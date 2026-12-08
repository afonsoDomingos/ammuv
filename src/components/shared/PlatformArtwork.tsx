import React from 'react';
import type { LearningModeId } from '../../types/platform';

export const ModeIllustration: React.FC<{ mode: LearningModeId }> = ({ mode }) => {
  const stroke = '#3545D9';
  const accentSoft = '#EEF2FF';
  const slate = '#64748B';
  const success = '#16A34A';
  const warn = '#D97706';

  switch (mode) {
    case 'chat':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <rect x="20" y="16" width="96" height="34" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <rect x="32" y="27" width="54" height="5" rx="2.5" fill={stroke} />
          <rect x="32" y="37" width="38" height="4" rx="2" fill="#CBD5E1" />
          <rect x="64" y="56" width="96" height="30" rx="12" fill={stroke} />
          <rect x="78" y="67" width="60" height="5" rx="2.5" fill="#FFFFFF" />
          <circle cx="144" cy="24" r="10" fill={accentSoft} stroke={stroke} strokeWidth="2" />
          <path d="M140 24h8M144 20v8" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sentence':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <rect x="20" y="20" width="140" height="24" rx="8" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <rect x="28" y="29" width="42" height="6" rx="3" fill={stroke} />
          <rect x="76" y="29" width="32" height="6" rx="3" fill={success} />
          <rect x="24" y="56" width="40" height="24" rx="8" fill={accentSoft} stroke={stroke} strokeWidth="1.5" />
          <rect x="70" y="56" width="44" height="24" rx="8" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <rect x="120" y="56" width="36" height="24" rx="8" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        </svg>
      );
    case 'word':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <rect x="34" y="18" width="58" height="66" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" transform="rotate(-6 63 51)" />
          <rect x="86" y="18" width="60" height="66" rx="12" fill={accentSoft} stroke={stroke} strokeWidth="2" transform="rotate(5 116 51)" />
          <text x="116" y="48" textAnchor="middle" fill={stroke} fontSize="14" fontWeight="700">Aa</text>
          <rect x="98" y="58" width="36" height="5" rx="2.5" fill={stroke} opacity="0.5" />
          <rect x="44" y="42" width="34" height="5" rx="2.5" fill={slate} opacity="0.5" />
          <rect x="44" y="52" width="24" height="5" rx="2.5" fill={slate} opacity="0.35" />
        </svg>
      );
    case 'dialogue':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <circle cx="48" cy="40" r="16" fill={accentSoft} stroke={stroke} strokeWidth="2" />
          <circle cx="48" cy="36" r="5" fill={stroke} />
          <path d="M38 50c3-5 17-5 20 0" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="132" cy="58" r="16" fill="#F0FDF4" stroke={success} strokeWidth="2" />
          <circle cx="132" cy="54" r="5" fill={success} />
          <path d="M122 68c3-5 17-5 20 0" stroke={success} strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="70" y="20" width="58" height="22" rx="10" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <rect x="52" y="64" width="56" height="20" rx="10" fill={stroke} />
        </svg>
      );
    case 'flashcards':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <rect x="46" y="18" width="94" height="62" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="38" y="24" width="96" height="62" rx="14" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="86" cy="46" r="10" fill={accentSoft} />
          <path d="M81 46l3 3 7-7" stroke={stroke} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="60" y="65" width="52" height="6" rx="3" fill={slate} opacity="0.4" />
        </svg>
      );
    case 'podcasts':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <circle cx="90" cy="48" r="28" fill={accentSoft} stroke={stroke} strokeWidth="2" />
          <path d="M72 48v-4a18 18 0 0 1 36 0v4" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x="67" y="45" width="9" height="16" rx="4" fill={stroke} />
          <rect x="104" y="45" width="9" height="16" rx="4" fill={stroke} />
          <path d="M40 50v-6M48 56V40M132 56V40M140 50v-6" stroke={warn} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'call':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <rect x="66" y="14" width="48" height="72" rx="12" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="90" cy="42" r="12" fill={accentSoft} />
          <path d="M85 42c0-3 2-5 5-5s5 2 5 5v4a5 5 0 0 1-10 0v-4z" fill={stroke} />
          <circle cx="90" cy="70" r="6" fill={success} />
          <path d="M44 38c-5 8-5 16 0 24M136 38c5 8 5 16 0 24" stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'simulations':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <rect x="28" y="22" width="124" height="58" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
          <rect x="40" y="34" width="44" height="34" rx="8" fill={accentSoft} stroke={stroke} strokeWidth="1.5" />
          <rect x="94" y="36" width="44" height="6" rx="3" fill={stroke} />
          <rect x="94" y="48" width="36" height="5" rx="2.5" fill="#CBD5E1" />
          <rect x="94" y="60" width="28" height="8" rx="4" fill={success} />
        </svg>
      );
    case 'debates':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <line x1="90" y1="22" x2="90" y2="78" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="50" y1="36" x2="130" y2="36" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M50 36l-12 22h24L50 36z" fill={accentSoft} stroke={stroke} strokeWidth="2" />
          <path d="M130 36l-12 22h24l-12-22z" fill="#FFFBEB" stroke={warn} strokeWidth="2" />
          <rect x="70" y="76" width="40" height="6" rx="3" fill={stroke} />
        </svg>
      );
    case 'characters':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <circle cx="62" cy="48" r="20" fill={accentSoft} stroke={stroke} strokeWidth="2" />
          <circle cx="118" cy="48" r="20" fill="#FFFBEB" stroke={warn} strokeWidth="2" />
          <circle cx="62" cy="43" r="6" fill={stroke} />
          <path d="M50 58c4-6 20-6 24 0" stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="118" cy="43" r="6" fill={warn} />
          <path d="M106 58c4-6 20-6 24 0" stroke={warn} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'photo':
      return (
        <svg viewBox="0 0 180 100" width="150" height="86" aria-hidden="true">
          <rect x="38" y="20" width="104" height="62" rx="12" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="66" cy="40" r="7" fill={warn} />
          <path d="M48 70l24-22 18 16 14-12 28 18H48z" fill={accentSoft} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="122" y="14" width="26" height="16" rx="6" fill={stroke} />
          <circle cx="135" cy="22" r="3" fill="#FFFFFF" />
        </svg>
      );
  }
};

export const TutorAvatar: React.FC<{
  initials: string;
  accentColor: string;
  softBg: string;
  size?: number;
}> = ({ initials, accentColor, softBg, size = 48 }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: softBg,
        border: `2px solid ${accentColor}`,
        color: accentColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: Math.round(size * 0.36),
        flexShrink: 0
      }}
    >
      {initials}
    </div>
  );
};
