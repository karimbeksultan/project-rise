import React from 'react';
import { PlayerAppearance } from '../types/game';

interface Props {
  appearance: PlayerAppearance;
  kitColor: string;
  secondaryColor?: string;
  shirtNumber: number;
  size?: number;
  showBack?: boolean;
}

export const PlayerPortrait: React.FC<Props> = ({
  appearance,
  kitColor,
  secondaryColor = '#ffffff',
  shirtNumber,
  size = 96,
  showBack = false,
}) => {
  const numColor =
    kitColor.toLowerCase() === '#f8fafc' || kitColor.toLowerCase() === '#ffffff' || kitColor.toLowerCase() === '#facc15'
      ? '#0f172a'
      : '#ffffff';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={{
        borderRadius: 12,
        background: 'linear-gradient(160deg, #132236 0%, #09111b 100%)',
        border: '1px solid rgba(255,255,255,0.12)',
        flexShrink: 0,
      }}
      aria-label="Player portrait"
    >
      {/* Subtle aura */}
      <circle cx="60" cy="48" r="42" fill={kitColor} opacity="0.14" />

      {/* Jersey shoulders */}
      <path
        d="M22 120 C24 88 38 78 60 78 C82 78 96 88 98 120 Z"
        fill={kitColor}
      />
      <path d="M46 79 L60 92 L74 79" fill="none" stroke={secondaryColor} strokeWidth="3.5" opacity="0.8" />

      {/* Jersey Number */}
      {showBack ? (
        <text
          x="60"
          y="108"
          textAnchor="middle"
          fill={numColor}
          fontFamily="Barlow Condensed, sans-serif"
          fontWeight="800"
          fontSize="26"
        >
          {shirtNumber}
        </text>
      ) : (
        <text
          x="74"
          y="104"
          textAnchor="middle"
          fill={numColor}
          fontFamily="Barlow Condensed, sans-serif"
          fontWeight="700"
          fontSize="13"
          opacity="0.9"
        >
          {shirtNumber}
        </text>
      )}

      {/* Neck */}
      <rect x="51" y="66" width="18" height="16" rx="4" fill={appearance.skinTone} />

      {/* Head */}
      <ellipse cx="60" cy="49" rx="22" ry="26" fill={appearance.skinTone} />

      {/* Hair */}
      {appearance.hairStyle === 'Buzz' ? (
        <path d="M38 45 C38 25 82 25 82 45 C78 36 42 36 38 45 Z" fill={appearance.hairColor} opacity="0.8" />
      ) : appearance.hairStyle === 'Spiky' ? (
        <path d="M36 46 L40 24 L50 32 L58 18 L66 30 L76 20 L84 44 C78 34 42 34 36 46 Z" fill={appearance.hairColor} />
      ) : appearance.hairStyle === 'Long' ? (
        <>
          <path d="M36 48 C34 22 86 22 84 48 L86 76 L76 74 L76 48 C70 36 50 36 44 48 L44 74 L34 76 Z" fill={appearance.hairColor} />
        </>
      ) : appearance.hairStyle === 'Curly' ? (
        <path d="M37 47 C32 34 42 21 52 24 C58 17 70 19 74 26 C85 26 88 38 82 47 C74 35 46 35 37 47 Z" fill={appearance.hairColor} />
      ) : (
        <path d="M37 46 C36 22 84 22 83 46 C76 34 44 34 37 46 Z" fill={appearance.hairColor} />
      )}

      {/* Accessory: Headband */}
      {appearance.accessory === 'Headband' && (
        <rect x="38" y="34" width="44" height="5" rx="2" fill="#00d98b" />
      )}

      {/* Front Face Features */}
      {!showBack && (
        <>
          {/* Eyebrows */}
          <path d="M47 45 L55 46.5" stroke="#1f1f1f" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M65 46.5 L73 45" stroke="#1f1f1f" strokeWidth="2.2" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="51" cy="50" r="2.4" fill="#111827" />
          <circle cx="69" cy="50" r="2.4" fill="#111827" />
          <circle cx="51.8" cy="49.2" r="0.8" fill="#ffffff" />
          <circle cx="69.8" cy="49.2" r="0.8" fill="#ffffff" />
          {/* Nose */}
          <path d="M60 51 L58.5 58 L61.5 58" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="1.6" strokeLinecap="round" />
          {/* Mouth */}
          <path
            d={appearance.faceStyle === 'Intense' ? 'M53 64 L67 64' : 'M54 63 Q60 67 66 63'}
            fill="none"
            stroke="#5a2e2e"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
};
