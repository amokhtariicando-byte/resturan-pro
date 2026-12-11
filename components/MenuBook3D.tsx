'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  MENU_BOOK_CHAPTERS,
  TASTING_MENU,
  formatINR,
  type MenuBookChapter,
} from '@/lib/wok-data';
import { BrandMark, DietMark } from '@/components/BrandMark';
import { useTableOrder } from '@/context/TableOrderContext';

const CHAPTER_CHIPS = [
  { id: 'cover', label: 'COVER', char: '书', spreadIndex: 0 },
  { id: 'dim-sum', label: 'DIM SUM', char: '点', spreadIndex: 1 },
  { id: 'from-the-wok', label: 'FROM THE WOK', char: '镬', spreadIndex: 2 },
  { id: 'roast', label: 'ROAST', char: '烧', spreadIndex: 3 },
  { id: 'noodles-rice', label: 'NOODLES & RICE', char: '面', spreadIndex: 4 },
  { id: 'bar-tea', label: 'BAR & TEA', char: '茶', spreadIndex: 5 },
  { id: 'tasting', label: 'TASTING', char: '宴', spreadIndex: 6 },
];

const TOTAL_LEAVES = 6; // 0..5 turning leaves => 7 spread states (0=Cover .. 6=Tasting/Thank You)

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Right-side cream menu list page with realistic concave spine gutter shadow & zero text clipping */
function ChapterMenuPage({ chapter }: { chapter: MenuBookChapter }) {
  return (
    <div className="w-full h-full menu-paper flex flex-col justify-between text-[#2B1410] select-none relative overflow-hidden py-3 pl-3.5 pr-2 sm:py-5 sm:pl-7 sm:pr-5 lg:py-7 lg:pl-11 lg:pr-8">
      {/* Realistic 3D Book Spine Gutter Shadow + Subtle Curved Paper Highlight on Left Edge */}
      <div
        className="absolute inset-y-0 left-0 w-6 sm:w-9 lg:w-12 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(32,16,6,0.34) 0%, rgba(32,16,6,0.14) 22%, rgba(32,16,6,0.03) 50%, rgba(255,253,248,0.28) 76%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      {/* Right Outer Edge Subtle Paper Rim */}
      <div
        className="absolute inset-y-0 right-0 w-1.5 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(270deg, rgba(120,90,62,0.16) 0%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-20">
        {/* Chapter Header */}
        <div className="flex items-start justify-between gap-1 lg:gap-3">
          <div className="flex items-center gap-1 lg:gap-3 min-w-0">
            <span className="font-bold text-[#D9381E] leading-none [writing-mode:vertical-rl] shrink-0 text-[13px] sm:text-xl lg:text-3xl">
              {chapter.chineseTitle}
            </span>
            <div className="min-w-0">
              <div className="font-wide font-extrabold tracking-[0.16em] uppercase text-[#A40E2B] text-[6px] sm:text-[8px] lg:text-[9px]">
                {chapter.chapterNum}
              </div>
              <h3 className="font-display text-[#9E132B] uppercase leading-[0.92] tracking-wide text-[1.08rem] sm:text-2xl lg:text-4xl">
                {chapter.title}
              </h3>
            </div>
          </div>

          {/* Red Seal Stamp */}
          <div className="rounded bg-[#C93B2B] text-[#F5EFE4] font-bold flex items-center justify-center rotate-3 shadow-sm border border-[#A02518] shrink-0 w-5 h-5 text-[9.5px] sm:w-7 sm:h-7 sm:text-sm lg:w-9 lg:h-9 lg:text-lg lg:rounded-md">
            {chapter.sealChar}
          </div>
        </div>

        {/* Decorative Crimson Wave Rule */}
        <svg
          viewBox="0 0 240 10"
          className="w-full text-[#B50D2C]/55 h-1.5 my-1 lg:h-2.5 lg:my-2.5"
          aria-hidden="true"
        >
          <path
            d="M0 5 Q 40 1, 80 5 T 160 5 T 240 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>

        <p className="font-script text-[#4A251A] leading-tight text-[10px] sm:text-sm lg:text-xl mb-1.5 lg:mb-3.5">
          {chapter.subtitle}
        </p>

        {/* Dish Entries with Full Wrapped Names, Dotted Leaders & ₹ Prices (Zero Ellipsis) */}
        <div className="space-y-1.5 sm:space-y-2.5 lg:space-y-3">
          {chapter.items.map((item) => (
            <div key={item.name} className="flex items-start gap-1 lg:gap-2">
              <DietMark
                diet={item.diet}
                className="w-2 h-2 lg:w-3.5 lg:h-3.5 mt-[2px] lg:mt-[3.5px] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-end gap-1 lg:gap-2">
                  <span className="font-display text-[#9E132B] tracking-[0.015em] leading-[1.06] text-[10.5px] sm:text-[13px] lg:text-[17px] break-words">
                    {item.name}
                  </span>
                  <span
                    className="flex-1 min-w-[8px] dotted-leader h-2 mb-[1.5px]"
                    aria-hidden="true"
                  />
                  <span className="font-wide font-extrabold text-[#C9481A] tabular-nums whitespace-nowrap shrink-0 text-[8.5px] sm:text-[11px] lg:text-sm leading-none mb-[1px]">
                    {formatINR(item.price)}
                  </span>
                </div>
                <p className="text-[#6B4A3E] leading-[1.18] text-[7px] sm:text-[9.5px] lg:text-xs mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Key & Page Number */}
      <div className="relative z-20 border-t border-[#8C6A52]/20 flex items-center justify-between text-[#7D5E4E] pt-1 text-[6.5px] sm:text-[8.5px] lg:pt-3 lg:text-[10px]">
        <div className="flex items-center gap-1.5 lg:gap-2.5">
          <span className="inline-flex items-center gap-0.5">
            <DietMark diet="veg" className="w-2 h-2 lg:w-2.5 lg:h-2.5" /> Veg
          </span>
          <span className="inline-flex items-center gap-0.5">
            <DietMark diet="non-veg" className="w-2 h-2 lg:w-2.5 lg:h-2.5" /> Non-veg
          </span>
        </div>
        <span className="font-wide font-bold tracking-widest tabular-nums">
          {chapter.pageNumberRight}
        </span>
      </div>
    </div>
  );
}

/** Left-side editorial full-bleed photo page or Welcome TOC page */
function ChapterPhotoPage({
  chapter,
  isWelcome,
}: {
  chapter: MenuBookChapter;
  isWelcome?: boolean;
}) {
  if (isWelcome) {
    return (
      <div className="w-full h-full menu-paper flex flex-col justify-between text-[#2B1410] select-none relative overflow-hidden py-3.5 pl-3 pr-4 sm:py-5 sm:pl-5 sm:pr-7 lg:py-7 lg:pl-8 lg:pr-10">
        {/* Realistic Right Spine Gutter Shadow */}
        <div
          className="absolute inset-y-0 right-0 w-7 sm:w-9 lg:w-12 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(270deg, rgba(32,16,6,0.36) 0%, rgba(32,16,6,0.14) 24%, rgba(32,16,6,0.03) 52%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-20">
          <div className="relative w-full aspect-[16/9] rounded-[4px] lg:rounded-md overflow-hidden shadow-md mb-2.5 lg:mb-4">
            <Image
              src={chapter.photo}
              alt={chapter.title}
              fill
              priority
              unoptimized
              loading="eager"
              sizes="(max-width: 768px) 220px, 460px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>

          <div className="font-bold text-[#E14A1E] leading-none text-base sm:text-xl lg:text-2xl mb-1">
            镬气
          </div>
          <h3 className="font-display tracking-wide uppercase leading-[0.95] text-lg sm:text-2xl lg:text-3xl">
            <span className="text-[#9E132B]">WELCOME TO </span>
            <span className="text-[#EAB308]">THE WOK</span>
          </h3>
          <p className="text-[#5E4237] leading-snug lg:leading-relaxed mt-1.5 lg:mt-2 text-[8px] sm:text-[10px] lg:text-xs">
            {chapter.photoSubtitle}
          </p>

          {/* Table of Contents */}
          <div className="mt-3 lg:mt-4 space-y-1.5 text-[8.5px] sm:text-[10px] lg:text-[11px]">
            {MENU_BOOK_CHAPTERS.map((ch) => (
              <div key={ch.id} className="flex items-baseline gap-1.5">
                <span className="text-[#C9481A] font-bold shrink-0">{ch.chineseTitle}</span>
                <span className="font-semibold text-[#5E3A2F] whitespace-nowrap">{ch.chipLabel}</span>
                <span className="flex-1 dotted-leader h-1.5 min-w-[6px]" aria-hidden="true" />
                <span className="font-wide font-extrabold text-[#9E132B] tabular-nums shrink-0">
                  {ch.pageNumberRight}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-20 font-wide font-bold tracking-widest text-[#7D5E4E] tabular-nums text-[7.5px] lg:text-[10px]">
          {chapter.pageNumberLeft}
        </div>
      </div>
    );
  }

  /* FULL-BLEED LEFT PHOTO PAGE (Zero border/padding, matches m-28, m-30, m-32) */
  return (
    <div className="w-full h-full relative overflow-hidden bg-[#1A0805] select-none">
      <Image
        src={chapter.photo}
        alt={chapter.photoTitle}
        fill
        priority
        unoptimized
        loading="eager"
        sizes="(max-width: 768px) 220px, 460px"
        referrerPolicy="no-referrer"
        className="object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/20 to-black/20"
        aria-hidden="true"
      />
      {/* Deep Spine Fold Shadow Along Right Edge */}
      <div
        className="absolute inset-y-0 right-0 w-8 sm:w-10 lg:w-12 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(270deg, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.22) 32%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      {/* Editorial Corner L-Bracket Mark Top-Left (Matches m-30 / m-32) */}
      <div
        className="absolute top-3 left-3 w-4 h-4 border-t border-l border-white/45 pointer-events-none z-10"
        aria-hidden="true"
      />

      <div className="absolute bottom-6 sm:bottom-7 left-3.5 right-4 lg:bottom-8 lg:left-6 lg:right-8 text-white z-20">
        <div className="font-bold text-[#FFD026] text-xs sm:text-base lg:text-xl mb-0.5 lg:mb-1">
          {chapter.chineseTitle}
        </div>
        <h3 className="font-display tracking-wide leading-[0.94] text-[1.45rem] sm:text-2xl lg:text-4xl">
          {chapter.photoTitle}
        </h3>
        <p className="font-script text-[#F5EFE4]/90 mt-1 text-[11px] sm:text-sm lg:text-lg leading-tight">
          {chapter.photoSubtitle}
        </p>
      </div>
      <span className="absolute bottom-2 left-3.5 lg:bottom-3 lg:left-6 font-wide font-bold tracking-widest text-white/60 tabular-nums text-[7.5px] lg:text-[10px] z-20">
        {chapter.pageNumberLeft}
      </span>
    </div>
  );
}

/** Final Spread Left: THE FIRE TASTING + RESERVE THE TASTING CTA (Matches Desktop & Mobile 00:32) */
function TastingLeftPage({ onReserve }: { onReserve: () => void }) {
  return (
    <div className="w-full h-full menu-paper flex flex-col justify-between text-[#2B1410] select-none relative overflow-hidden py-3.5 pl-3 pr-4 sm:py-5 sm:pl-5 sm:pr-7 lg:py-7 lg:pl-8 lg:pr-10">
      <div
        className="absolute inset-y-0 right-0 w-7 sm:w-9 lg:w-12 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(270deg, rgba(32,16,6,0.34) 0%, rgba(32,16,6,0.12) 26%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div className="relative z-20 text-center">
        <div className="font-bold text-[#D9381E] text-sm sm:text-lg lg:text-xl mb-0.5 lg:mb-1">
          {TASTING_MENU.chineseHeader}
        </div>
        <h3 className="font-display text-[#9E132B] tracking-wide uppercase leading-none text-xl sm:text-3xl lg:text-4xl">
          {TASTING_MENU.title}
        </h3>

        <div className="text-left border-y border-[#8C6A52]/25 mt-2 space-y-1 py-2 lg:mt-4 lg:space-y-1.5 lg:py-3.5">
          {TASTING_MENU.courses.map((course) => (
            <p
              key={course}
              className="font-medium text-[#3A1E16] leading-snug text-[7.5px] sm:text-[10px] lg:text-xs"
            >
              {course}
            </p>
          ))}
        </div>

        <div className="mt-2.5 lg:mt-3.5">
          <div className="font-display text-[#B50D2C] tabular-nums leading-none text-xl sm:text-2xl lg:text-3xl">
            {formatINR(TASTING_MENU.price)}
          </div>
          <div className="font-wide font-bold tracking-[0.14em] uppercase text-[#7D5E4E] text-[6.5px] sm:text-[8px] lg:text-[9.5px] mt-0.5">
            {TASTING_MENU.unit}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReserve();
            }}
            className="mt-2.5 rounded-full bg-[#B50D2C] hover:bg-[#8E0A22] text-white font-wide font-extrabold tracking-[0.12em] uppercase transition-colors cursor-pointer px-3 py-1.5 text-[7.5px] sm:px-4 sm:py-1.5 sm:text-[9px] lg:px-5 lg:py-2 lg:text-[10px]"
          >
            RESERVE THE TASTING
          </button>
        </div>
      </div>

      <div className="relative z-20 font-wide font-bold tracking-widest text-[#7D5E4E] tabular-nums text-[7.5px] lg:text-[10px]">
        12
      </div>
    </div>
  );
}

/** Final Spread Right: Thank You Page (谢谢 + THE WOK) */
function ClosingThankYouPage() {
  return (
    <div className="w-full h-full menu-paper flex flex-col items-center justify-center text-center relative overflow-hidden select-none p-4 sm:p-6 lg:p-8">
      <div
        className="absolute inset-y-0 left-0 w-7 sm:w-9 lg:w-12 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(32,16,6,0.34) 0%, rgba(32,16,6,0.12) 26%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div className="relative z-20 flex flex-col items-center">
        <div className="font-bold text-[#B50D2C] tracking-widest text-3xl sm:text-4xl lg:text-5xl mb-2.5 lg:mb-3">
          谢谢
        </div>
        <div className="bg-[#9E132B] rounded-xl shadow-md px-3.5 py-2 lg:px-5 lg:py-3 mb-2.5 lg:mb-4">
          <BrandMark size="sm" />
        </div>
        <p className="font-wide font-extrabold tracking-[0.18em] uppercase text-[#6B4A3E] text-[7.5px] sm:text-[9px] lg:text-[10px]">
          CHINESE KITCHEN BY THE SEA
        </p>
        <p className="text-[#7D5E4E] max-w-[165px] lg:max-w-[210px] mt-1.5 lg:mt-2 text-[8px] sm:text-[10px] lg:text-xs leading-snug">
          Thank you for dining around our fire. Ask your host about private sunset cabanas.
        </p>
      </div>
    </div>
  );
}

/** Embossed Leather Book Cover Front (Matches 00:24 Closed Cover on Mobile & Desktop) */
function LeatherCoverFront() {
  return (
    <div
      className="w-full h-full rounded-r-xl flex flex-col items-center justify-between text-center relative overflow-hidden select-none border-l-[6px] border-[#381A10] p-5 sm:p-7 lg:p-8"
      style={{
        background:
          'radial-gradient(circle at 42% 30%, #442316 0%, #261109 65%, #150804 100%)',
        boxShadow:
          'inset 0 0 0 1px rgba(255,208,38,0.24), inset 16px 0 26px rgba(0,0,0,0.5)',
      }}
    >
      {/* Embossed Gold Inner Frame */}
      <div className="absolute inset-3 sm:inset-4 rounded-lg border border-[#FFD026]/30 pointer-events-none" />
      <div className="absolute inset-y-0 left-1.5 w-[2px] bg-[#FFD026]/18 pointer-events-none" />

      <div className="font-wide text-[8px] sm:text-[9.5px] lg:text-[10px] font-bold tracking-[0.28em] uppercase text-[#FFD026]/80 mt-1">
        EST. SEAFRONT PROMENADE
      </div>

      <div className="flex flex-col items-center">
        <BrandMark size="md" />
        <div className="font-script text-[#FFD026] tracking-wide mt-3 text-3xl sm:text-4xl lg:text-5xl drop-shadow">
          The Menu
        </div>
        <div className="mt-2 w-10 h-[1.5px] bg-[#FFD026]/65" />
      </div>

      <div className="font-wide text-[7.5px] sm:text-[8.5px] lg:text-[9px] font-bold tracking-[0.24em] uppercase text-[#F5EFE4]/60 mb-1">
        CHINESE KITCHEN BY THE SEA
      </div>
    </div>
  );
}

export function MenuBook3D() {
  const { requestedMenuChapter, clearRequestedMenuChapter, scrollToSection } = useTableOrder();
  const sectionRef = useRef<HTMLElement | null>(null);

  // Unified scroll-driven 3D CSS page-turn progress p in [0, TOTAL_LEAVES] for BOTH mobile & desktop!
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const metricsRef = useRef({ top: 0, span: 1 });
  const isNearRef = useRef(false);
  const lastScrollTimeRef = useRef(0);

  // Preload & decode all chapter photos upfront so turning pages never flash or jump
  useEffect(() => {
    const uniquePhotos = Array.from(new Set(MENU_BOOK_CHAPTERS.map((ch) => ch.photo)));
    uniquePhotos.forEach((src) => {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // ignore decode cancellation
        });
      }
    });
  }, []);

  useEffect(() => {
    const measure = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      metricsRef.current = {
        top: rect.top + window.scrollY,
        span: Math.max(1, el.offsetHeight - window.innerHeight),
      };
    };

    const onScrollActivity = () => {
      lastScrollTimeRef.current = performance.now();
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (sectionRef.current) ro.observe(sectionRef.current);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScrollActivity, { passive: true });

    let rafId = 0;
    const tick = (now: number) => {
      if (!isNearRef.current) {
        rafId = 0;
        return;
      }
      const { top, span } = metricsRef.current;
      const raw = clamp((window.scrollY - top) / span, 0, 1) * TOTAL_LEAVES;

      // Calm weighted tracking while scrolling, then settle cleanly onto nearest flat spread at rest
      const isScrolling = now - lastScrollTimeRef.current < 220;
      targetRef.current = isScrolling ? raw : Math.round(raw);

      const diff = targetRef.current - progressRef.current;
      if (Math.abs(diff) > 0.003) {
        progressRef.current += diff * (isScrolling ? 0.095 : 0.13);
        setProgress(progressRef.current);
      } else if (progressRef.current !== targetRef.current) {
        progressRef.current = targetRef.current;
        setProgress(progressRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isNearRef.current = entry.isIntersecting;
        if (isNearRef.current && !rafId) {
          measure();
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { rootMargin: '280px' }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      ro.disconnect();
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScrollActivity);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToSpread = (spreadIdx: number) => {
    const clamped = clamp(spreadIdx, 0, TOTAL_LEAVES);
    lastScrollTimeRef.current = performance.now();
    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const span = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight);
      const targetY = top + (clamped / TOTAL_LEAVES) * span;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (requestedMenuChapter === null) return;
    const targetChapter = requestedMenuChapter;
    const rafId = window.requestAnimationFrame(() => {
      const clamped = clamp(targetChapter, 0, TOTAL_LEAVES);
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const span = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight);
        const targetY = top + (clamped / TOTAL_LEAVES) * span;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      clearRequestedMenuChapter();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [requestedMenuChapter, clearRequestedMenuChapter]);

  const activeSpread = clamp(Math.round(progress), 0, TOTAL_LEAVES);
  const handleReserveTasting = () => scrollToSection('booking');

  // 6 double-sided leaves for pure CSS 3D book (works identically on mobile & desktop)
  const leaves = [
    {
      front: <LeatherCoverFront />,
      back: <ChapterPhotoPage chapter={MENU_BOOK_CHAPTERS[0]} isWelcome />,
    },
    {
      front: <ChapterMenuPage chapter={MENU_BOOK_CHAPTERS[0]} />,
      back: <ChapterPhotoPage chapter={MENU_BOOK_CHAPTERS[1]} />,
    },
    {
      front: <ChapterMenuPage chapter={MENU_BOOK_CHAPTERS[1]} />,
      back: <ChapterPhotoPage chapter={MENU_BOOK_CHAPTERS[2]} />,
    },
    {
      front: <ChapterMenuPage chapter={MENU_BOOK_CHAPTERS[2]} />,
      back: <ChapterPhotoPage chapter={MENU_BOOK_CHAPTERS[3]} />,
    },
    {
      front: <ChapterMenuPage chapter={MENU_BOOK_CHAPTERS[3]} />,
      back: <ChapterPhotoPage chapter={MENU_BOOK_CHAPTERS[4]} />,
    },
    {
      front: <ChapterMenuPage chapter={MENU_BOOK_CHAPTERS[4]} />,
      back: <TastingLeftPage onReserve={handleReserveTasting} />,
    },
  ];

  // Center closed cover at progress=0, smoothly open to full 2-page spread by progress=1
  const openRatio = clamp(progress, 0, 1);
  const bookCenterShiftPct = Number(((1 - openRatio) * -25).toFixed(2));
  const bookTiltX = Number((2.5 + openRatio * 2.5).toFixed(2));

  // Dwell plateaus around every integer spread (±0.22) so spreads always sit 100% flat at rest
  let topLeftIdx = -1;
  let topRightIdx = -1;
  const leafAngles = leaves.map((_, i) => {
    const t = easeInOutCubic(clamp((progress - i - 0.22) / 0.56, 0, 1));
    if (t >= 0.996) topLeftIdx = i;
    if (t <= 0.004 && topRightIdx === -1) topRightIdx = i;
    return t;
  });

  return (
    <section
      id="menu-book"
      ref={sectionRef}
      className="relative bg-white h-[660vh] lg:h-[600vh]"
    >
      {/* UNIFIED STICKY PURE CSS 3D BOOK STAGE (Mobile 00:24–00:32 & m-26/28/30/32 + Desktop 00:24–00:32) */}
      <div className="sticky top-0 h-[100svh] w-full flex flex-col items-center justify-between pt-[64px] pb-6 sm:pt-18 sm:pb-8 lg:py-20 px-1.5 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle Architectural Background Characters (菜单) */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.04]"
          aria-hidden="true"
        >
          <span className="font-bold text-[190px] sm:text-[260px] lg:text-[340px] tracking-[0.18em] text-[#9E132B]">
            菜单
          </span>
        </div>

        {/* Heading: — THE MENU — / OPEN THE (crimson) BOOK (yellow) */}
        <div className="relative z-20 text-center shrink-0">
          <div className="inline-flex items-center gap-2.5 lg:gap-3 text-[#B50D2C] font-wide text-[9.5px] sm:text-[10.5px] lg:text-[11px] font-extrabold tracking-[0.26em] uppercase mb-0.5 lg:mb-1">
            <span className="w-6 lg:w-7 h-[1px] bg-[#B50D2C]/50" aria-hidden="true" />
            <span>THE MENU</span>
            <span className="w-6 lg:w-7 h-[1px] bg-[#B50D2C]/50" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[2.35rem] sm:text-5xl xl:text-6xl leading-none uppercase tracking-tight">
            <span className="text-[#9E132B]">OPEN THE </span>
            <span className="text-[#F5B800]">BOOK</span>
          </h2>
        </div>

        {/* REAL 3D PHYSICAL OPEN BOOK STAGE (Pure CSS Perspective & RotateY, Zero WebGL) */}
        <div
          className="relative z-20 flex items-center justify-center w-full flex-1 min-h-0 my-2 lg:my-0"
          style={{ perspective: '1900px' }}
          onTouchStart={(e) => {
            const t = e.touches[0];
            if (t) (e.currentTarget as HTMLDivElement).dataset.swipeX = String(t.clientX);
          }}
          onTouchEnd={(e) => {
            const startX = Number((e.currentTarget as HTMLDivElement).dataset.swipeX || '0');
            const endX = e.changedTouches[0]?.clientX ?? startX;
            const dx = endX - startX;
            if (dx < -40) jumpToSpread(activeSpread + 1);
            else if (dx > 40) jumpToSpread(activeSpread - 1);
          }}
        >
          {/* Soft Cast Table Shadow Directly Under the Open Book */}
          <div
            className="absolute bottom-[6%] lg:bottom-[3%] w-[90%] max-w-[370px] sm:max-w-[540px] lg:max-w-[880px] h-8 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(36,16,8,0.28) 0%, rgba(36,16,8,0.12) 48%, transparent 74%)',
              transform: `translateX(${bookCenterShiftPct * 0.4}%)`,
            }}
            aria-hidden="true"
          />

          <div
            className="relative w-[min(98.5vw,386px)] h-[432px] sm:w-[560px] sm:h-[465px] lg:w-[860px] xl:w-[920px] lg:h-[520px] xl:h-[560px] preserve-3d"
            style={{
              transform: `translateX(${bookCenterShiftPct}%) rotateX(${bookTiltX}deg)`,
            }}
          >
            {/* HARDCOVER BACKING BOARD + LAYERED PAPER BLOCK THICKNESS AT translateZ(-12px) — ALWAYS STRICTLY BEHIND ALL PAGES */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                transform: 'translateZ(-12px)',
                opacity: openRatio > 0.04 ? openRatio : 0,
              }}
              aria-hidden="true"
            >
              {/* Dark Leather Hardcover Rim Behind Open Pages */}
              <div className="absolute -inset-x-[4px] -bottom-[6px] -top-[2px] rounded-xl bg-[#2E160D] shadow-[0_22px_50px_rgba(30,12,6,0.34)]" />
              {/* Layered Cream Paper Stack Edges (Left & Right Outer Sides) */}
              <div
                className="absolute top-[2px] bottom-[-3px] -left-[3px] w-[5px] rounded-l-md"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #EFE5D3 0px, #EFE5D3 1px, #CBB99B 1px, #CBB99B 2px)',
                }}
              />
              <div
                className="absolute top-[2px] bottom-[-3px] -right-[3px] w-[5px] rounded-r-md"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #CBB99B 0px, #CBB99B 1px, #EFE5D3 1px, #EFE5D3 2px)',
                }}
              />
              {/* Bottom Layered Page-Block Thickness */}
              <div
                className="absolute inset-x-[2px] -bottom-[4px] h-[5px] rounded-b-lg"
                style={{
                  background:
                    'repeating-linear-gradient(180deg, #EFE5D3 0px, #EFE5D3 1.5px, #C7B394 1.5px, #C7B394 3px)',
                }}
              />
              {/* Crimson Satin Bookmark Ribbon Hanging from Bottom-Right (Exact match to m-26/28/30/32!) */}
              <div
                className="absolute -bottom-[28px] right-[12px] sm:right-[18px] w-[10px] sm:w-[12px] h-[30px] sm:h-[34px] shadow-md"
                style={{
                  background: 'linear-gradient(180deg, #8A0E22 0%, #B50D2C 55%, #7D0B1D 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
                }}
              />
            </div>

            {/* PERMANENT BACK-RIGHT CLOSING THANK YOU PAGE (Always Mounted Beneath Leaf Stack at z = 0px) */}
            <div
              className="absolute top-0 right-0 w-1/2 h-full rounded-r-[10px] lg:rounded-r-xl overflow-hidden shadow-[0_18px_42px_rgba(38,16,8,0.26)] border border-[#D4C2A6]"
              style={{ transform: 'translateZ(0px)', zIndex: 5 }}
            >
              <ClosingThankYouPage />
            </div>

            {/* ALL 6 DOUBLE-SIDED CSS 3D LEAVES PERMANENTLY MOUNTED AT opacity: 1 (True 3D Z-Order, Zero Occlusion, Zero Photo Jump!) */}
            {leaves.map((leaf, i) => {
              const t = leafAngles[i];
              const isTurning = t > 0.004 && t < 0.996;
              const isTopLeft = i === topLeftIdx;
              const isTopRight = i === topRightIdx;

              const deg = -180 * t;
              const lift = isTurning ? Math.sin(Math.PI * t) : 0;

              // C0-continuous positive Z ordering in world space (translateZ applied BEFORE rotateY!)
              // Right resting: 9.0..1.5px (leaf 0 on top); Left resting: 1.5..9.0px (leaf 5 on top); Turning: lifts smoothly up to +19.5px
              const zRight = (TOTAL_LEAVES - i) * 1.5;
              const zLeft = (i + 1) * 1.5;
              const zOffset = zRight * (1 - t) + zLeft * t + lift * 12;

              const zIndex = isTurning
                ? 60 + i
                : t >= 0.5
                  ? 20 + i
                  : 20 + (TOTAL_LEAVES - i);
              const showBack = t >= 0.5;
              const isInteractive = !isTurning && (isTopLeft || isTopRight);

              return (
                <div
                  key={i}
                  onClick={() => {
                    if (isTurning) return;
                    if (isTopLeft) jumpToSpread(activeSpread - 1);
                    else if (isTopRight) jumpToSpread(activeSpread + 1);
                  }}
                  style={{
                    zIndex,
                    transformOrigin: 'left center',
                    transform: `translateZ(${zOffset.toFixed(2)}px) rotateY(${deg.toFixed(2)}deg)`,
                    pointerEvents: isInteractive ? 'auto' : 'none',
                    willChange: 'transform',
                  }}
                  className={`absolute top-0 left-1/2 w-1/2 h-full preserve-3d ${
                    isInteractive ? 'cursor-pointer' : ''
                  }`}
                >
                  {/* FRONT FACE (Right Page / Cover) — Permanently Mounted & Composited, 0.35px Front Offset */}
                  <div
                    className={`absolute inset-0 backface-hidden rounded-r-[10px] lg:rounded-r-xl overflow-hidden shadow-[0_18px_42px_rgba(38,16,8,0.26)] border border-[#D4C2A6] ${
                      showBack ? 'pointer-events-none' : ''
                    }`}
                    style={{
                      transform: 'translateZ(0.35px)',
                    }}
                  >
                    {leaf.front}
                    {/* Soft Paper Turn Shading Overlay (Opacity-Only, Zero GPU Filter Flash) */}
                    <div
                      className="absolute inset-0 bg-black pointer-events-none z-40"
                      style={{ opacity: Number((lift * 0.14).toFixed(3)) }}
                      aria-hidden="true"
                    />
                  </div>

                  {/* BACK FACE (Left Photo / Welcome / Tasting Page) — Permanently Mounted & Composited, 0.35px Outward Offset */}
                  <div
                    className={`absolute inset-0 backface-hidden rounded-l-[10px] lg:rounded-l-xl overflow-hidden shadow-[0_18px_42px_rgba(38,16,8,0.22)] border border-[#D4C2A6] ${
                      !showBack ? 'pointer-events-none' : ''
                    }`}
                    style={{
                      transform: 'rotateY(180deg) translateZ(0.35px)',
                    }}
                  >
                    {leaf.back}
                    {/* Soft Paper Turn Shading Overlay (Opacity-Only, Zero GPU Filter Flash) */}
                    <div
                      className="absolute inset-0 bg-black pointer-events-none z-40"
                      style={{ opacity: Number((lift * 0.14).toFixed(3)) }}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              );
            })}

            {/* VISIBLE CENTER SPINE FOLD CREASE LINE (Sits Just Above Resting Pages at z = 10px, Behind Turning Leaves) */}
            <div
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] pointer-events-none z-[45]"
              style={{
                transform: 'translateZ(10px)',
                opacity: openRatio > 0.12 ? openRatio : 0,
                background:
                  'linear-gradient(90deg, rgba(28,12,4,0.45) 0%, rgba(255,248,236,0.25) 50%, rgba(28,12,4,0.38) 100%)',
              }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* CHAPTER CHIPS NAVIGATION BAR BELOW THE BOOK (Chinese Seals on Mobile m-26..m-32, Full Labels on Desktop, ≥44px touch targets) */}
        <div className="relative z-30 flex items-center justify-center gap-1.5 lg:gap-3 shrink-0 pt-2">
          <button
            type="button"
            onClick={() => jumpToSpread(activeSpread - 1)}
            disabled={activeSpread <= 0}
            className="w-11 h-11 rounded-full bg-[#B50D2C] hover:bg-[#910A23] disabled:opacity-35 text-white inline-flex items-center justify-center shadow transition-transform active:scale-90 cursor-pointer disabled:cursor-not-allowed shrink-0"
            aria-label="Previous chapter"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Mobile Chinese Character Chips Pill (Exact match to m-26, m-28, m-30, m-32 with 44px vertical touch area) */}
          <div className="flex lg:hidden items-center gap-0.5 px-1.5 rounded-full border border-[#B50D2C]/50 bg-white shadow-sm">
            {CHAPTER_CHIPS.map((chip) => {
              const active = chip.spreadIndex === activeSpread;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => jumpToSpread(chip.spreadIndex)}
                  aria-label={chip.label}
                  aria-pressed={active}
                  className="min-h-[44px] min-w-[34px] inline-flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                >
                  <span
                    className={`w-7 h-7 rounded-full font-bold text-xs inline-flex items-center justify-center transition-all ${
                      active
                        ? 'bg-[#FFD026] text-[#1A0805] shadow-sm scale-105'
                        : 'text-[#5A3028] hover:text-[#B50D2C]'
                    }`}
                  >
                    {chip.char}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop English Chapter Labels Pill */}
          <div className="hidden lg:flex items-center gap-1 p-1.5 rounded-full border border-[#B50D2C]/35 bg-white shadow-sm">
            {CHAPTER_CHIPS.map((chip) => {
              const active = chip.spreadIndex === activeSpread;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => jumpToSpread(chip.spreadIndex)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-wide text-[10px] font-extrabold tracking-[0.14em] uppercase transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#FFD026] text-[#1A0805] shadow-sm'
                      : 'text-[#5A3028] hover:text-[#B50D2C]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => jumpToSpread(activeSpread + 1)}
            disabled={activeSpread >= TOTAL_LEAVES}
            className="w-11 h-11 rounded-full bg-[#B50D2C] hover:bg-[#910A23] disabled:opacity-35 text-white inline-flex items-center justify-center shadow transition-transform active:scale-90 cursor-pointer disabled:cursor-not-allowed shrink-0"
            aria-label="Next chapter"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
