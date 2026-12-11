'use client';

import React from 'react';
import type { DietType } from '@/lib/wok-data';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

/**
 * Custom "THE WOK" wordmark matching the reference preloader, nav bar, and footer:
 * stacked "THE" + "W [wok pan + flame] K"
 */
export function BrandMark({ size = 'md', showSubtitle = false, className = '' }: BrandMarkProps) {
  const scaleClass =
    size === 'sm'
      ? 'h-8'
      : size === 'lg'
        ? 'h-24 sm:h-28'
        : 'h-10';

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <svg
        viewBox="0 0 180 86"
        className={`${scaleClass} w-auto overflow-visible`}
        aria-label="The Wok"
      >
        <defs>
          <linearGradient id="wokFlameGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#FF3B1D" />
            <stop offset="50%" stopColor="#FF8811" />
            <stop offset="100%" stopColor="#FFE14D" />
          </linearGradient>
        </defs>

        {/* "THE" stacked above W */}
        <text
          x="14"
          y="29"
          fill="#FFFFFF"
          fontFamily="var(--font-anton), Anton, sans-serif"
          fontSize="24"
          letterSpacing="2"
        >
          THE
        </text>

        {/* "W" */}
        <text
          x="10"
          y="74"
          fill="#FFFFFF"
          fontFamily="var(--font-anton), Anton, sans-serif"
          fontSize="50"
        >
          W
        </text>

        {/* Animated Flame rising from wok pan */}
        <g className="animate-flame">
          <path
            d="M84 54 C74 44, 72 30, 82 18 C81 26, 86 28, 89 19 C94 11, 95 4, 93 1 C104 10, 108 24, 102 36 C106 32, 109 27, 109 23 C114 33, 111 47, 99 54 Z"
            fill="url(#wokFlameGrad)"
          />
          <path
            d="M88 53 C83 47, 83 38, 90 30 C92 36, 97 38, 98 31 C102 38, 101 48, 94 53 Z"
            fill="#FFF099"
            opacity="0.88"
          />
        </g>

        {/* Wok pan bowl forming the "O" + handle extending up-right */}
        <path
          d="M66 53 C66 69, 77 77, 92 77 C107 77, 118 69, 118 53 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="115"
          y1="52"
          x2="152"
          y2="16"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="155" cy="13" r="3" fill="#FFD026" />

        {/* "K" */}
        <text
          x="126"
          y="74"
          fill="#FFFFFF"
          fontFamily="var(--font-anton), Anton, sans-serif"
          fontSize="48"
        >
          K
        </text>
      </svg>

      {showSubtitle && (
        <span className="mt-2 font-wide text-[11px] sm:text-xs tracking-[0.42em] uppercase text-[#F5EFE4]/85">
          CHINESE KITCHEN
        </span>
      )}
    </div>
  );
}

/** Authentic Indian veg / non-veg dietary indicator square */
export function DietMark({
  diet,
  className = '',
  light = false,
}: {
  diet: DietType;
  className?: string;
  light?: boolean;
}) {
  const isVeg = diet === 'veg';
  const borderColor = isVeg
    ? light
      ? 'border-emerald-400'
      : 'border-emerald-600'
    : light
      ? 'border-rose-400'
      : 'border-[#B5281C]';
  const dotColor = isVeg
    ? light
      ? 'bg-emerald-400'
      : 'bg-emerald-600'
    : light
      ? 'bg-rose-400'
      : 'bg-[#B5281C]';

  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border ${borderColor} shrink-0 ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
    </span>
  );
}
