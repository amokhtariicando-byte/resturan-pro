'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { DINING_STRIPS } from '@/lib/wok-data';

export function DiningStrips() {
  // Default open index = 1 ("Dim Sum") matching screenshot 04-dining-strips.png
  const [activeIndex, setActiveIndex] = useState(1);
  const activeIndexRef = useRef(1);
  const lastSwitchTimeRef = useRef(0);
  const mobileCardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tapLockScrollYRef = useRef<number | null>(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Mobile scroll-driven expansion with calm hysteresis, switch cooldown & tap-override lock
  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth >= 1024) return;

      if (tapLockScrollYRef.current !== null) {
        const moved = Math.abs(window.scrollY - tapLockScrollYRef.current);
        if (moved < window.innerHeight * 0.42) {
          return;
        }
        tapLockScrollYRef.current = null;
      }

      const now = performance.now();
      if (now - lastSwitchTimeRef.current < 200) return;

      const targetLine = window.innerHeight * 0.46;
      let closestIdx = -1;
      let closestDist = Infinity;
      let currentDist = Infinity;

      mobileCardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetLine);
        if (idx === activeIndexRef.current) {
          currentDist = dist;
        }
        if (rect.bottom > 40 && rect.top < window.innerHeight - 40 && dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      // Require clear 26px hysteresis margin before switching to avoid rapid fluttering during a swipe
      if (
        closestIdx !== -1 &&
        closestIdx !== activeIndexRef.current &&
        closestDist + 26 < currentDist
      ) {
        lastSwitchTimeRef.current = now;
        activeIndexRef.current = closestIdx;
        setActiveIndex(closestIdx);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    const initTimer = window.setTimeout(() => {
      if (window.innerWidth < 1024) {
        activeIndexRef.current = 0;
        setActiveIndex(0);
      }
    }, 0);
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleMobileTap = (idx: number) => {
    tapLockScrollYRef.current = window.scrollY;
    activeIndexRef.current = idx;
    setActiveIndex(idx);
  };

  return (
    <section
      id="dining-strips"
      className="bg-white py-16 sm:py-24 px-3 sm:px-8 lg:px-10 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Section Heading */}
        <div className="text-center mb-7 sm:mb-14">
          <div className="inline-flex items-center gap-3 text-[#B50D2C] font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.26em] uppercase mb-1.5">
            <span className="w-6 sm:w-7 h-[1px] bg-[#B50D2C]/50" aria-hidden="true" />
            <span>FOOD &amp; DRINKS</span>
            <span className="w-6 sm:w-7 h-[1px] bg-[#B50D2C]/50" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[2.6rem] sm:text-[clamp(2.8rem,6.5vw,5.4rem)] leading-[0.94] text-[#A40E2B] uppercase tracking-tight">
            DINING AT THE WOK
          </h2>
          <p className="mt-2.5 max-w-xl mx-auto text-xs sm:text-[15px] text-neutral-600 px-2">
            A concise kitchen menu: honest plates built around clean ingredients and careful fire.
          </p>
        </div>

        {/* DESKTOP: 9 Horizontal Expanding Photo Strips (Screenshot 04-dining-strips.png) */}
        <div
          className="hidden lg:flex items-stretch gap-2.5 h-[520px] xl:h-[580px]"
          aria-label="Dining stations gallery"
        >
          {DINING_STRIPS.map((strip, idx) => {
            const isOpen = idx === activeIndex;
            return (
              <button
                key={strip.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                style={{
                  flex: isOpen ? '6.2 1 0%' : '0.88 1 0%',
                  transition: 'flex 0.62s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="relative rounded-[22px] overflow-hidden bg-[#140806] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B50D2C]"
                aria-expanded={isOpen}
              >
                <Image
                  src={strip.image}
                  alt={strip.title}
                  fill
                  sizes={isOpen ? '760px' : '140px'}
                  referrerPolicy="no-referrer"
                  className={`object-cover transition-transform duration-700 ${
                    isOpen ? 'scale-100' : 'scale-110 brightness-75'
                  }`}
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isOpen
                      ? 'bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-100'
                      : 'bg-gradient-to-t from-black/80 via-black/35 to-black/20 opacity-95'
                  }`}
                  aria-hidden="true"
                />

                {/* Expanded Bottom-Left Title */}
                <div
                  className={`absolute bottom-6 left-7 right-7 transition-all duration-500 ${
                    isOpen
                      ? 'opacity-100 translate-y-0 delay-100'
                      : 'opacity-0 translate-y-3 pointer-events-none'
                  }`}
                >
                  <div className="font-wide text-[10px] font-extrabold tracking-[0.24em] uppercase text-[#FFD026] mb-1">
                    {strip.eyebrow}
                  </div>
                  <h3 className="font-display italic text-4xl xl:text-5xl text-white tracking-wide leading-none">
                    {strip.title}
                  </h3>
                  <p className="mt-2 text-xs xl:text-sm text-[#F5EFE4]/85 max-w-md">
                    {strip.caption}
                  </p>
                </div>

                {/* Collapsed Vertical Rotated Label */}
                <div
                  className={`absolute inset-x-0 bottom-6 flex justify-center transition-opacity duration-300 ${
                    isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                >
                  <span
                    className="font-wide text-[11px] font-extrabold tracking-[0.26em] uppercase text-white/90 whitespace-nowrap"
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                  >
                    {strip.verticalLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* MOBILE: Full-Width Stacked Horizontal Photo Bands (Calm Pace, Matches Mobile Video 00:22–00:24) */}
        <div className="flex lg:hidden flex-col gap-[10px]">
          {DINING_STRIPS.map((strip, idx) => {
            const isOpen = idx === activeIndex;
            return (
              <button
                key={strip.id}
                ref={(el) => {
                  mobileCardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => handleMobileTap(idx)}
                style={{
                  height: isOpen ? '270px' : '50px',
                  transition: 'height 0.62s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`relative w-full overflow-hidden bg-[#140806] text-left cursor-pointer ${
                  isOpen ? 'rounded-[16px]' : 'rounded-[11px]'
                }`}
                aria-expanded={isOpen}
              >
                <Image
                  src={strip.image}
                  alt={strip.title}
                  fill
                  loading="eager"
                  sizes="100vw"
                  referrerPolicy="no-referrer"
                  className={`object-cover transition-transform duration-700 ${
                    isOpen ? 'scale-100 brightness-95' : 'scale-105 brightness-60'
                  }`}
                />
                <div
                  className={`absolute inset-0 ${
                    isOpen
                      ? 'bg-gradient-to-t from-black/80 via-black/15 to-transparent'
                      : 'bg-gradient-to-r from-black/75 via-black/45 to-black/30'
                  }`}
                  aria-hidden="true"
                />

                {isOpen ? (
                  <div className="absolute bottom-3.5 left-4 right-4">
                    <div className="font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#FFD026]">
                      {strip.eyebrow}
                    </div>
                    <h3 className="font-display italic text-[2.1rem] text-white leading-none drop-shadow">
                      {strip.title}
                    </h3>
                  </div>
                ) : (
                  <div className="absolute inset-0 px-3.5 flex items-center">
                    <span className="font-wide text-[10px] font-extrabold tracking-[0.18em] uppercase text-white/95 drop-shadow">
                      {strip.verticalLabel}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
