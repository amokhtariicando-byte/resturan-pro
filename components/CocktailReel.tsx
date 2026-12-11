'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Check, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COCKTAILS, formatINR, type CocktailItem } from '@/lib/wok-data';
import { useTableOrder } from '@/context/TableOrderContext';

const LEAD_WORDS = ['SERIOUSLY', 'DANGEROUSLY', 'MUCH TOO', 'WILDLY'];

const RIBBON_TEXT =
  'JASMINE NEGRONI   ◆   LYCHEE SPRITZ   ◆   CHAMPAGNE NIGHTS   ◆   SUNSET SESSIONS   ◆   NEON FRIDAYS   ◆   SICHUAN RITA   ◆   YUZU SUNSET   ◆   OOLONG FASHIONED   ◆   ';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/** Interactive SVG Jelly Ribbon reacting to mouse movement, paused off-screen */
function JellyCocktailRibbon() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const textPathRef = useRef<SVGTextPathElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let visible = false;
    let rafId = 0;
    let phase = 0;
    let textOffset = 0;

    const tick = () => {
      if (!visible) return;
      phase += 0.016;
      textOffset = (textOffset + 0.048) % 50;

      const p = pointerRef.current;
      const pts: [number, number][] = [];
      const segments = 10;
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const x = u * 1600;
        let y = 52 + Math.sin(u * Math.PI * 3 + phase) * 14;
        if (p.active) {
          const dist = Math.abs(u - p.x);
          const pull = Math.exp(-dist * dist * 16) * (p.y - 0.5) * 34;
          y += pull;
        }
        pts.push([x, y]);
      }

      // Build smooth quadratic path through control points
      let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}, ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      const last = pts[pts.length - 1];
      d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;

      pathRef.current?.setAttribute('d', d);
      textPathRef.current?.setAttribute('startOffset', `${-textOffset}%`);

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          window.cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(tick);
        } else {
          window.cancelAnimationFrame(rafId);
        }
      },
      { rootMargin: '120px' }
    );

    observer.observe(wrap);
    return () => {
      visible = false;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
          y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="w-full h-24 sm:h-28 overflow-hidden select-none pointer-events-auto"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1600 104"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <path
            id="wokJellyRibbonPath"
            ref={pathRef}
            d="M 0 52 Q 200 32, 400 52 T 800 52 T 1200 52 T 1600 52"
          />
        </defs>
        {/* Ribbon Strip Stroke */}
        <use
          href="#wokJellyRibbonPath"
          fill="none"
          stroke="#59091A"
          strokeWidth="56"
          strokeLinecap="round"
        />
        {/* Scrolling Cocktail Names */}
        <text
          fill="#F7EFE4"
          fontFamily="var(--font-anton), Anton, sans-serif"
          fontSize="21"
          letterSpacing="4"
          dy="7"
        >
          <textPath href="#wokJellyRibbonPath" ref={textPathRef} startOffset="0%">
            {RIBBON_TEXT}
            {RIBBON_TEXT}
            {RIBBON_TEXT}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function CocktailReel() {
  const { cocktailQuantities, addCocktail, decrementCocktail, showToast } = useTableOrder();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [typedWord, setTypedWord] = useState(LEAD_WORDS[0]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [progressRatio, setProgressRatio] = useState(0);
  const [selectedCocktail, setSelectedCocktail] = useState<CocktailItem | null>(null);

  // Typing & deleting lead word: SERIOUSLY / DANGEROUSLY / MUCH TOO / WILDLY
  useEffect(() => {
    let wordIdx = 0;
    let charIdx = LEAD_WORDS[0].length;
    let deleting = true;
    let timeoutId = 0;

    const step = () => {
      const currentWord = LEAD_WORDS[wordIdx];
      if (deleting) {
        charIdx -= 1;
        setTypedWord(currentWord.slice(0, Math.max(0, charIdx)));
        if (charIdx <= 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % LEAD_WORDS.length;
          timeoutId = window.setTimeout(step, 340);
        } else {
          timeoutId = window.setTimeout(step, 75);
        }
      } else {
        const nextWord = LEAD_WORDS[wordIdx];
        charIdx += 1;
        setTypedWord(nextWord.slice(0, charIdx));
        if (charIdx >= nextWord.length) {
          deleting = true;
          timeoutId = window.setTimeout(step, 2100);
        } else {
          timeoutId = window.setTimeout(step, 115);
        }
      }
    };

    timeoutId = window.setTimeout(step, 1800);
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Pinned vertical scroll -> eased horizontal translation + velocity card wobble + live 01/08 -> 08/08 counter
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    let maxX = Math.max(1, track.scrollWidth - window.innerWidth + 24);
    const measureMaxX = () => {
      const extraPad = window.innerWidth < 640 ? 0 : 96;
      maxX = Math.max(1, track.scrollWidth - window.innerWidth + extraPad);
    };

    measureMaxX();
    const ro = new ResizeObserver(measureMaxX);
    ro.observe(section);
    ro.observe(track);
    window.addEventListener('resize', measureMaxX);

    let currentX = 0;
    let lastReportedIdx = -1;
    let lastReportedPct = -1;
    let isVisible = false;
    let rafId = 0;

    const computeRawProgress = () => {
      const rect = section.getBoundingClientRect();
      const span = Math.max(1, section.offsetHeight - window.innerHeight);
      const hold = span * 0.04;
      const scrolled = -rect.top;
      return clamp((scrolled - hold) / Math.max(1, span - hold * 2), 0, 1);
    };

    const tick = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const rawP = computeRawProgress();
      const targetX = -rawP * maxX;
      const diff = targetX - currentX;
      currentX += diff * 0.075;

      const wobble = clamp(diff * 0.018, -5, 5);
      track.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
      track.style.setProperty('--reel-wobble', `${wobble.toFixed(2)}deg`);

      const pct = Math.round(rawP * 100);
      if (pct !== lastReportedPct) {
        lastReportedPct = pct;
        setProgressRatio(rawP);
      }

      const idx = clamp(Math.round(rawP * (COCKTAILS.length - 1)), 0, COCKTAILS.length - 1);
      if (idx !== lastReportedIdx) {
        lastReportedIdx = idx;
        setActiveSlideIdx(idx);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onScrollSync = () => {
      const rawP = computeRawProgress();
      const pct = Math.round(rawP * 100);
      if (pct !== lastReportedPct) {
        lastReportedPct = pct;
        setProgressRatio(rawP);
      }
      const idx = clamp(Math.round(rawP * (COCKTAILS.length - 1)), 0, COCKTAILS.length - 1);
      if (idx !== lastReportedIdx) {
        lastReportedIdx = idx;
        setActiveSlideIdx(idx);
      }
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId) {
          measureMaxX();
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(section);
    window.addEventListener('scroll', onScrollSync, { passive: true });

    return () => {
      isVisible = false;
      ro.disconnect();
      observer.disconnect();
      window.removeEventListener('resize', measureMaxX);
      window.removeEventListener('scroll', onScrollSync);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="cocktails"
      ref={sectionRef}
      className="relative bg-white h-[640vh] sm:h-[520vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between pt-[60px] sm:pt-16 pb-5 sm:pb-10 overflow-hidden">
        {/* Top Interactive Jelly Ribbon (Compact on Mobile 00:38–00:44, Full Wave on Desktop) */}
        <div className="w-full shrink-0 -mt-1">
          <div className="sm:hidden w-full h-9 bg-[#59091A] flex items-center overflow-hidden">
            <div className="flex w-max animate-marquee-fast">
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  className="flex items-center gap-4 px-3 font-wide text-[9.5px] font-extrabold tracking-[0.2em] uppercase text-[#F7EFE4] whitespace-nowrap"
                >
                  <span>JASMINE NEGRONI</span>
                  <span className="text-[#FFD026]">◆</span>
                  <span>LYCHEE SPRITZ</span>
                  <span className="text-[#FFD026]">◆</span>
                  <span>CHAMPAGNE NIGHTS</span>
                  <span className="text-[#FFD026]">◆</span>
                  <span>SICHUAN RITA</span>
                  <span className="text-[#FFD026]">◆</span>
                </div>
              ))}
            </div>
          </div>
          <div className="hidden sm:block">
            <JellyCocktailRibbon />
          </div>
        </div>

        {/* Centerpiece Stage: Cycling Headline + Horizontal Moving Cards */}
        <div className="relative flex-1 flex flex-col justify-center overflow-hidden">
          {/* Pinned Giant Cycling Headline */}
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-10 mb-6 sm:mb-4 relative z-10 pointer-events-none">
            <div className="font-wide text-[9.5px] sm:text-[11px] font-extrabold tracking-[0.22em] uppercase text-[#B50D2C]/85 mb-1">
              THE COCKTAIL BAR OF THE WOK
            </div>
            <h2 className="font-wide font-black uppercase leading-[0.88] tracking-tight text-[2.15rem] sm:text-[clamp(3rem,6.5vw,5.6rem)] text-[#B50D2C]">
              <span className="block min-h-[1em] whitespace-nowrap">
                {typedWord}
                <span className="inline-block w-[3px] h-[0.82em] bg-[#1A0805]/60 ml-1 align-baseline animate-pulse" />
              </span>
              <span className="block">DELICIOUS.</span>
            </h2>
          </div>

          {/* Horizontal Scroll Track (One large prominent tilted card centered on mobile with next card peeking, matching 00:38–00:44) */}
          <div
            ref={trackRef}
            style={{ ['--reel-wobble' as string]: '0deg' }}
            className="relative z-20 flex items-center gap-6 sm:gap-9 px-[15vw] sm:px-14 w-max will-change-transform mt-2 sm:-mt-8"
          >
            {COCKTAILS.map((cocktail) => {
              const qty = cocktailQuantities[cocktail.id] || 0;
              return (
                <button
                  key={cocktail.id}
                  type="button"
                  onClick={() => setSelectedCocktail(cocktail)}
                  style={{
                    transform: `rotate(calc(${cocktail.tiltDeg}deg + var(--reel-wobble, 0deg)))`,
                  }}
                  className="group relative w-[258px] sm:w-[290px] lg:w-[310px] aspect-[3/3.65] shrink-0 text-left cursor-pointer rounded-[22px] transition-shadow duration-300"
                >
                  {/* Oversized Fiery Orange Index (01–08) Overhanging Top-Right */}
                  <span
                    className="absolute -top-8 right-1 z-30 font-display text-[3.5rem] sm:text-6xl text-[#F0441A] leading-none drop-shadow-[0_4px_10px_rgba(255,255,255,0.85)] tabular-nums pointer-events-none"
                    aria-hidden="true"
                  >
                    {cocktail.index}
                  </span>

                  {/* Card Frame */}
                  <div className="relative w-full h-full rounded-[22px] overflow-hidden bg-[#1A0805] shadow-[0_22px_48px_rgba(24,8,4,0.28)] border border-black/5">
                    <Image
                      src={cocktail.image}
                      alt={cocktail.name}
                      fill
                      loading="eager"
                      sizes="320px"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                      aria-hidden="true"
                    />

                    {qty > 0 && (
                      <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#FFD026] text-[#1A0805] font-wide text-[10px] font-extrabold uppercase tabular-nums shadow">
                        {qty} in booking
                      </span>
                    )}

                    <div className="absolute bottom-5 inset-x-4 text-center">
                      <div className="font-display text-[2.1rem] sm:text-4xl text-white uppercase tracking-wide leading-none drop-shadow-md">
                        {cocktail.name}
                      </div>
                      <div className="mt-1 text-[10px] font-wide font-bold tracking-wider text-[#FFD026] tabular-nums">
                        {formatINR(cocktail.price)} · Tap for notes
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Progress Bar: Clean Minimal Track + 01/08 on Mobile (00:38–00:44), Right-Aligned Pill on Desktop */}
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-10 flex justify-center sm:justify-end shrink-0">
          <div className="inline-flex items-center gap-3 px-2 py-1 sm:px-4 sm:py-1.5 sm:rounded-full sm:bg-[#FAF6F0] sm:border sm:border-[#B50D2C]/20 sm:shadow-sm">
            <span className="hidden sm:inline font-wide text-[10px] font-extrabold tracking-[0.18em] uppercase text-[#B50D2C]">
              SCROLL →
            </span>
            <div className="w-32 sm:w-28 h-[3px] rounded-full bg-[#B50D2C]/20 overflow-hidden">
              <div
                className="h-full bg-[#B50D2C] rounded-full"
                style={{ width: `${Math.max(12, Math.round(progressRatio * 100))}%` }}
              />
            </div>
            <span className="font-wide text-[11px] font-extrabold text-[#1A0805] tabular-nums">
              0{activeSlideIdx + 1} / 0{COCKTAILS.length}
            </span>
          </div>
        </div>
      </div>

      {/* Cocktail Quick-Tasting & Pre-Order Modal */}
      <AnimatePresence>
        {selectedCocktail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCocktail(null)}
            className="fixed inset-0 z-[85] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={selectedCocktail.name}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl overflow-hidden bg-[#1A0B07] border border-[#FFD026]/30 text-white shadow-2xl"
            >
              <div className="relative h-56 w-full">
                <Image
                  src={selectedCocktail.image}
                  alt={selectedCocktail.name}
                  fill
                  sizes="440px"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A0B07] via-transparent to-black/30" />
                <button
                  type="button"
                  onClick={() => setSelectedCocktail(null)}
                  className="absolute top-2.5 right-2.5 w-11 h-11 rounded-full bg-black/65 hover:bg-black/85 text-white inline-flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                  aria-label="Close cocktail details"
                >
                  <X className="w-5 h-5" />
                </button>
                <span className="absolute bottom-3 left-5 font-display text-4xl text-[#F0441A] leading-none">
                  {selectedCocktail.index}
                </span>
              </div>

              <div className="p-6">
                <div className="font-wide text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#FFD026]">
                  {selectedCocktail.spirit}
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-3xl tracking-wide uppercase">
                    {selectedCocktail.name}
                  </h3>
                  <span className="font-display text-2xl text-[#FFD026] tabular-nums">
                    {formatINR(selectedCocktail.price)}
                  </span>
                </div>
                <p className="mt-1 font-script text-xl text-rose-300">
                  {selectedCocktail.notes}
                </p>
                <p className="mt-2.5 text-sm text-[#F5EFE4]/85 leading-relaxed">
                  {selectedCocktail.description}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    addCocktail(selectedCocktail.id);
                    showToast({
                      message: `Added ${selectedCocktail.name} to your booking`,
                      tone: 'success',
                      actionLabel: 'Undo',
                      onAction: () => decrementCocktail(selectedCocktail.id),
                    });
                  }}
                  className="mt-5 w-full min-h-[48px] py-3.5 px-5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-xs font-extrabold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer"
                >
                  {(cocktailQuantities[selectedCocktail.id] || 0) > 0 ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>
                        ADDED TO BOOKING ({cocktailQuantities[selectedCocktail.id]}) · ADD ANOTHER
                      </span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>ADD TO MY BOOKING</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
