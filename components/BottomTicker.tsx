'use client';

import React from 'react';
import { RESTAURANT_INFO } from '@/lib/wok-data';

export function BottomTicker() {
  const items = RESTAURANT_INFO.tickerItems;

  return (
    <div
      className="relative w-full z-30 h-8 sm:h-10 bg-gradient-to-r from-[#A50E2A] via-[#C11330] to-[#9E1028] border-t border-[#FFD026]/25 overflow-hidden flex items-center select-none shrink-0"
      aria-label="Restaurant announcements"
    >
      <div className="flex w-max animate-marquee pause-on-hover items-center">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center shrink-0">
            {items.map((text, idx) => (
              <span
                key={`${dup}-${idx}`}
                className="inline-flex items-center gap-3.5 sm:gap-5 px-3.5 sm:px-5 font-wide text-[9.5px] sm:text-[11px] font-bold leading-none tracking-[0.18em] uppercase text-white whitespace-nowrap"
              >
                <span>{text}</span>
                <span className="text-[#FFD026] text-[11px] leading-none" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
