import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
  monochrome?: boolean;
  inverted?: boolean;
}

/**
 * Original FARADID emblem: "Layered Horizon" (افق لایه‌لایه)
 * Three nested geometric arcs opening outward from a calm focal point,
 * evoking curiosity, perspective, and seeing beyond the surface —
 * deliberately avoiding book, brain, lightbulb, shield, or eye clichés.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 32,
  className = '',
  monochrome = false,
  inverted = false,
}) => {
  const outer = monochrome
    ? 'currentColor'
    : inverted
      ? '#EFECE3'
      : '#29483D';
  const mid = monochrome
    ? 'currentColor'
    : inverted
      ? '#9DBB9B'
      : '#6D9477';
  const accent = monochrome
    ? 'currentColor'
    : inverted
      ? '#E8A58F'
      : '#E99B83';
  const warm = monochrome
    ? 'currentColor'
    : inverted
      ? '#E6D496'
      : '#F1DEA0';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back warm horizon disk */}
      <circle
        cx="24"
        cy="28"
        r="12"
        fill={warm}
        fillOpacity={monochrome ? 0.2 : 0.85}
      />
      {/* Left unfolding plane */}
      <path
        d="M8 34C8 22.954 16.954 14 28 14V24C22.477 24 18 28.477 18 34H8Z"
        fill={mid}
        fillOpacity={monochrome ? 0.55 : 0.92}
      />
      {/* Outer framing arc reaching beyond surface */}
      <path
        d="M14 38V26C14 14.954 22.954 6 34 6H40V14H34C27.373 14 22 19.373 22 26V38H14Z"
        fill={outer}
      />
      {/* Rising focal point of curiosity */}
      <circle
        cx="35"
        cy="29"
        r="5.5"
        fill={accent}
        fillOpacity={monochrome ? 0.85 : 1}
      />
      {/* Grounding horizon bar */}
      <rect
        x="8"
        y="37"
        width="32"
        height="3.5"
        rx="1.75"
        fill={outer}
      />
    </svg>
  );
};
