'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, MoveHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  SIGNATURE_DISHES,
  formatINR,
  getOpenStatus,
  type DishItem,
} from '@/lib/wok-data';
import { DietMark } from '@/components/BrandMark';
import { BottomTicker } from '@/components/BottomTicker';
import { useTableOrder } from '@/context/TableOrderContext';

const STEP_DEG = 360 / SIGNATURE_DISHES.length; // 45 deg per dish

function wrapIndex(n: number, len: number) {
  return ((n % len) + len) % len;
}

const FLAVOUR_KEYS: { key: keyof DishItem['flavour']; label: string }[] = [
  { key: 'heat', label: 'HEAT' },
  { key: 'umami', label: 'UMAMI' },
  { key: 'sweet', label: 'SWEET' },
  { key: 'tang', label: 'TANG' },
  { key: 'smoke', label: 'SMOKE' },
];

/** Exact 5-pip segmented flavour bar row matching mobile 00:06/00:09 & desktop 00:06/00:09 */
function SegmentedFlavourRow({ flavour }: { flavour: DishItem['flavour'] }) {
  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3">
      {FLAVOUR_KEYS.map(({ key, label }) => {
        const filled = Math.max(0, Math.min(5, Math.round(flavour[key] / 20)));
        return (
          <div key={key} className="flex flex-col gap-1">
            <span className="font-wide text-[8px] sm:text-[9px] font-bold tracking-[0.12em] uppercase text-[#F5EFE4]/65">
              {label}
            </span>
            <div className="flex items-center gap-[3px]">
              {[0, 1, 2, 3, 4].map((pip) => (
                <span
                  key={pip}
                  className={`h-2.5 w-[5px] sm:w-[6px] rounded-[2px] transition-colors ${
                    pip < filled ? 'bg-[#F5EFE4]' : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function HeroRotatingTable() {
  const { addDish, showToast } = useTableOrder();
  const [stepCount, setStepCount] = useState(0);
  const [dragOffsetDeg, setDragOffsetDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailQty, setDetailQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [openStatus, setOpenStatus] = useState(() => getOpenStatus());
  const [isMobile, setIsMobile] = useState(false);
  const [viewportReady, setViewportReady] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const wasDraggedRef = useRef(false);

  useEffect(() => {
    const updateViewport = () => {
      setIsMobile(window.innerWidth < 1024);
      setViewportReady(true);
    };
    const initTimer = window.setTimeout(updateViewport, 0);
    window.addEventListener('resize', updateViewport);
    const clock = window.setInterval(() => setOpenStatus(getOpenStatus()), 60000);
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener('resize', updateViewport);
      window.clearInterval(clock);
    };
  }, []);

  const activeIndex = wrapIndex(stepCount, SIGNATURE_DISHES.length);
  const activeDish = SIGNATURE_DISHES[activeIndex];

  const resetDetailState = () => {
    setDetailQty(1);
    setJustAdded(false);
  };

  const goToRelative = (delta: number) => {
    setDetailOpen(false);
    resetDetailState();
    setStepCount((prev) => prev + delta);
  };

  const goToIndex = (targetIdx: number) => {
    if (targetIdx === activeIndex) {
      setDetailOpen(true);
      return;
    }
    setDetailOpen(false);
    resetDetailState();
    let diff = targetIdx - activeIndex;
    if (diff > SIGNATURE_DISHES.length / 2) diff -= SIGNATURE_DISHES.length;
    if (diff < -SIGNATURE_DISHES.length / 2) diff += SIGNATURE_DISHES.length;
    setStepCount((prev) => prev + diff);
  };

  // Pointer drag rotation with inertia snap to nearest 45deg dish
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (detailOpen) return;
    try {
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore if pointer capture unavailable
    }
    wasDraggedRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const delta = isMobile ? dx * 0.28 : dy * 0.22 - dx * 0.14;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      dragStartRef.current.moved = true;
      wasDraggedRef.current = true;
    }
    setDragOffsetDeg(delta);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    const stepsMoved = Math.round(-dragOffsetDeg / STEP_DEG);
    if (stepsMoved !== 0) {
      resetDetailState();
      setStepCount((prev) => prev + stepsMoved);
    }
    setDragOffsetDeg(0);
    setIsDragging(false);
    dragStartRef.current = null;
    window.setTimeout(() => {
      wasDraggedRef.current = false;
    }, 50);
  };

  const handleAddToTable = () => {
    addDish(activeDish.id, detailQty);
    setJustAdded(true);
    showToast({
      message: `Added ${detailQty > 1 ? `${detailQty} × ` : ''}${activeDish.fullName} to your table`,
      tone: 'success',
    });
    window.setTimeout(() => setJustAdded(false), 2400);
  };

  // Focal angle: 180deg (9 o'clock) on desktop, -90deg (12 o'clock top) on mobile
  const focalBaseDeg = isMobile ? -90 : 180;
  const tableRotationDeg = -stepCount * STEP_DEG + dragOffsetDeg;

  return (
    <section
      id="hero-table"
      className="relative h-[100svh] min-h-[580px] lg:h-[100svh] lg:min-h-[700px] w-full overflow-hidden transition-colors duration-700 flex flex-col justify-between"
      style={{
        backgroundColor: activeDish.heroBg,
        backgroundImage:
          'radial-gradient(circle at 22% 28%, rgba(255, 208, 38, 0.12) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(0, 0, 0, 0.32) 0%, transparent 65%)',
      }}
    >
      {/* Main Hero Content + Rotating Table Container */}
      <div className="relative z-10 flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-14 pt-[56px] md:pt-24 flex flex-col lg:grid lg:grid-cols-12 lg:items-center justify-start lg:justify-center gap-0.5 lg:gap-4 overflow-hidden">
        {/* LEFT PANEL (Desktop) / COMPACT UPPER DARK PANEL (Mobile 00:03–00:10) */}
        <div className="lg:col-span-5 relative z-20 flex flex-col justify-center shrink-0">
          {/* Eyebrow Row: 鑊氣 + THE WOK · CHINESE KITCHEN BY THE SEA + Mobile OPEN NOW pill */}
          <div className="flex items-center justify-between lg:justify-start gap-2 text-[#F5EFE4]/80 mb-1 lg:mb-3">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <span className="inline-block h-[1px] w-3.5 sm:w-6 bg-[#FFD026]/70 shrink-0" aria-hidden="true" />
              <span className="text-[#FF7847] text-[10px] sm:text-xs font-bold leading-none shrink-0">
                鑊氣
              </span>
              <span className="font-wide text-[8.5px] sm:text-[11px] font-bold tracking-[0.14em] sm:tracking-[0.2em] uppercase truncate">
                THE WOK · CHINESE KITCHEN BY THE SEA
              </span>
            </div>

            {/* Compact OPEN NOW Pill on Mobile */}
            <div className="lg:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/15 text-[#F5EFE4] font-wide text-[7.5px] font-extrabold tracking-[0.12em] uppercase shrink-0">
              <span
                className={`w-1.5 h-1.5 rounded-full ${openStatus.isOpen ? 'bg-[#FFD026]' : 'bg-white/45'}`}
                aria-hidden="true"
              />
              <span>{openStatus.isOpen ? 'OPEN NOW' : 'OPENS 12:00'}</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!detailOpen ? (
              /* DEFAULT HERO ROTATING TABLE STATE (Mobile 00:03–00:04, 00:07, 00:10; Desktop 00:03–00:10) */
              <motion.div
                key={`overview-${activeDish.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-2 text-[#F5EFE4]/75 font-wide text-[9px] sm:text-[11px] font-bold tracking-[0.18em] uppercase mb-0.5 lg:mb-2 tabular-nums">
                  <span className="text-[#FFD026]">{activeDish.indexLabel}</span>
                  <span className="text-white/35">|</span>
                  <span>0{SIGNATURE_DISHES.length}</span>
                  <span className="w-6 h-[1px] bg-white/30" aria-hidden="true" />
                  <span>{activeDish.categoryLabel}</span>
                </div>

                <h1 className="font-display uppercase leading-[0.86] tracking-tight text-[2.05rem] sm:text-[3.2rem] lg:text-[clamp(3.8rem,6vw,5.6rem)]">
                  <span className="block text-white">{activeDish.nameTop}</span>
                  <span className="block text-[#FFD026]">{activeDish.nameBottom}</span>
                </h1>

                <p className="mt-1 lg:mt-3.5 max-w-md text-[11px] sm:text-sm lg:text-[15px] leading-snug lg:leading-relaxed text-[#F5EFE4]/85 line-clamp-2 lg:line-clamp-none">
                  {activeDish.shortDesc}
                </p>

                {/* Price + View Dish CTA */}
                <div className="mt-1.5 lg:mt-5 flex items-center gap-3 lg:gap-4">
                  <div className="inline-flex items-center gap-1.5 sm:gap-2">
                    <DietMark diet={activeDish.diet} light />
                    <span className="font-display text-[1.55rem] sm:text-3xl lg:text-4xl text-white tabular-nums tracking-wide leading-none">
                      {formatINR(activeDish.price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDetailOpen(true)}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-white hover:bg-[#FFD026] text-[#1A0805] font-wide text-[9.5px] sm:text-[11px] font-extrabold tracking-[0.14em] uppercase transition-all shadow-[0_10px_28px_rgba(0,0,0,0.3)] active:scale-95 cursor-pointer"
                  >
                    <span>VIEW THE DISH</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Single-Row Carousel Arrows + 8-Dash Progress + Inline DRAG THE TABLE Hint (≥44px hit areas via negative margin, zero height bloat) */}
                <div className="mt-1 lg:mt-5 flex items-center justify-between lg:justify-start gap-1">
                  <div className="inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => goToRelative(-1)}
                      className="-ml-2 w-11 h-11 rounded-full text-white inline-flex items-center justify-center transition-transform active:scale-90 cursor-pointer shrink-0 group"
                      aria-label="Previous dish"
                    >
                      <span className="w-7 h-7 lg:w-9 lg:h-9 rounded-full border border-white/40 group-hover:border-[#FFD026] group-hover:bg-white/10 inline-flex items-center justify-center transition-colors">
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </span>
                    </button>

                    <div className="flex items-center gap-1 lg:gap-1.5 px-0.5" role="tablist" aria-label="Select signature dish">
                      {SIGNATURE_DISHES.map((dish, idx) => (
                        <button
                          key={dish.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === activeIndex}
                          aria-label={dish.fullName}
                          onClick={() => goToIndex(idx)}
                          className="min-h-[36px] inline-flex items-center px-[1px] cursor-pointer"
                        >
                          <span
                            className={`h-[3px] rounded-full transition-all ${
                              idx === activeIndex
                                ? 'w-5 sm:w-7 bg-[#FFD026]'
                                : 'w-1.5 sm:w-2.5 bg-white/35 hover:bg-white/70'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => goToRelative(1)}
                      className="w-11 h-11 rounded-full text-white inline-flex items-center justify-center transition-transform active:scale-90 cursor-pointer shrink-0 group"
                      aria-label="Next dish"
                    >
                      <span className="w-7 h-7 lg:w-9 lg:h-9 rounded-full border border-white/40 group-hover:border-[#FFD026] group-hover:bg-white/10 inline-flex items-center justify-center transition-colors">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </div>

                  {/* Mobile Compact Inline DRAG THE TABLE Hint */}
                  <div className="lg:hidden inline-flex items-center gap-1 text-[8px] font-wide font-bold tracking-[0.14em] uppercase text-[#F5EFE4]/80 whitespace-nowrap shrink-0">
                    <MoveHorizontal className="w-3 h-3 text-[#FFD026]" />
                    <span>DRAG THE TABLE</span>
                  </div>
                </div>

                <div className="hidden lg:inline-flex mt-4 items-center gap-2 text-[11px] font-wide tracking-[0.2em] uppercase text-[#F5EFE4]/60">
                  <MoveHorizontal className="w-3.5 h-3.5 text-[#FFD026]" />
                  <span>DRAG THE TABLE · TAP THE DISH TO SEE WHAT&apos;S INSIDE</span>
                </div>
              </motion.div>
            ) : (
              /* DISH DETAIL STATE (Exact match to Mobile 00:05–00:06, 00:09 & Desktop 00:05–00:06, 00:09) */
              <motion.div
                key={`detail-${activeDish.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-md"
              >
                <div className="flex items-center gap-2 text-[#F5EFE4]/75 font-wide text-[9.5px] font-bold tracking-[0.18em] uppercase mb-0.5 tabular-nums">
                  <span className="text-[#FFD026]">{activeDish.indexLabel}</span>
                  <span className="text-white/35">|</span>
                  <span>0{SIGNATURE_DISHES.length}</span>
                  <span className="w-7 h-[1px] bg-white/30" aria-hidden="true" />
                  <span>{activeDish.categoryLabel}</span>
                </div>

                <h2 className="font-display uppercase leading-[0.86] text-[2rem] sm:text-[3rem] lg:text-[4.2rem]">
                  <span className="block text-white">{activeDish.nameTop}</span>
                  <span className="block text-[#FFD026]">{activeDish.nameBottom}</span>
                </h2>

                <button
                  type="button"
                  onClick={() => setDetailOpen(false)}
                  className="mt-1 inline-flex items-center gap-1.5 text-[9.5px] font-wide font-bold tracking-[0.18em] uppercase text-[#F5EFE4]/75 hover:text-[#FFD026] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>BACK TO THE TABLE</span>
                </button>

                <p className="mt-1 text-[11px] sm:text-sm leading-snug text-[#F5EFE4]/85 line-clamp-2 lg:line-clamp-3">
                  {activeDish.shortDesc}
                </p>

                {/* FLAVOUR TRIO + HORIZONTAL 5-COLUMN SEGMENTED BARS */}
                <div className="mt-1.5 lg:mt-4">
                  <div className="font-wide text-[8px] sm:text-[9px] font-bold tracking-[0.22em] uppercase text-[#F5EFE4]/55">
                    FLAVOUR
                  </div>
                  <p className="font-script text-[1.15rem] sm:text-2xl text-[#FFD026] leading-tight mb-1">
                    {activeDish.flavourTags.join(', ')}
                  </p>
                  <SegmentedFlavourRow flavour={activeDish.flavour} />
                </div>

                {/* Desktop Ingredients Quick List */}
                <div className="hidden lg:block mt-4 pt-3 border-t border-white/15">
                  <div className="font-wide text-[9px] font-bold tracking-[0.22em] uppercase text-[#F5EFE4]/55 mb-2">
                    WHAT&apos;S INSIDE
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#F5EFE4]/85">
                    {activeDish.ingredients.map((ing) => (
                      <span key={ing.name} className="inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FFD026]" />
                        <span>{ing.name}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Quantity +/- & Add to Your Table Pill (≥44px touch targets) */}
                <div className="mt-2 lg:mt-5 flex items-center gap-2">
                  <div className="inline-flex items-center rounded-full border border-white/30 bg-black/25 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                      className="w-11 h-11 rounded-full text-white hover:bg-white/15 inline-flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 lg:w-7 text-center font-wide text-xs lg:text-sm font-bold text-white tabular-nums">
                      {detailQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.min(10, q + 1))}
                      className="w-11 h-11 rounded-full text-white hover:bg-white/15 inline-flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToTable}
                    className={`flex-1 min-h-[44px] px-4 py-2 lg:py-3 rounded-full font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.1em] uppercase inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-[0_10px_24px_rgba(0,0,0,0.32)] whitespace-nowrap ${
                      justAdded
                        ? 'bg-[#FFD026] text-[#1A0805]'
                        : 'bg-[#F5EFE4] hover:bg-[#FFD026] text-[#1A0805]'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <span>ADDED TO YOUR TABLE</span>
                        <Check className="w-3.5 h-3.5 text-emerald-800" />
                      </>
                    ) : (
                      <span>
                        ADD TO YOUR TABLE · {formatINR(activeDish.price * detailQty)}
                      </span>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT STAGE (Desktop) / RAISED HUGE CREAM TABLE ARC FILLING LOWER HALF ABOVE MARQUEE (Mobile 00:03–00:10) */}
        <div className="lg:col-span-7 relative flex-1 min-h-0 flex items-start lg:items-center justify-center w-full pt-1 lg:pt-0 lg:min-h-[600px] overflow-visible">
          <AnimatePresence mode="wait">
            {!detailOpen ? (
              /* ROTATING 8-DISH CREAM LINEN TABLE (Raised 580px mobile arc: ~201px active plate high in lower half + large ~156px neighbours >80% visible on both sides above bottom marquee) */
              <motion.div
                key="rotating-table-view"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                data-testid="hero-rotating-table"
                className={`relative select-none touch-none shrink-0 ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                } w-[580px] h-[580px] sm:w-[660px] sm:h-[660px] lg:w-[920px] lg:h-[920px] mt-0.5 lg:mt-0 lg:translate-x-[23%]`}
              >
                {/* Round Cream Linen Table Surface (Pure CSS Rotate) */}
                <div
                  className="w-full h-full rounded-full linen-cloth relative shadow-[0_28px_80px_rgba(0,0,0,0.55),inset_0_0_0_2px_rgba(255,255,255,0.45)]"
                  style={{
                    transform: `rotate(${tableRotationDeg}deg)`,
                    transition:
                      isDragging || !viewportReady
                        ? 'none'
                        : 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'transform',
                  }}
                >
                  {/* Decorative Stamped Circular Table Emblem */}
                  <svg
                    viewBox="0 0 400 400"
                    className="absolute inset-[18%] w-[64%] h-[64%] opacity-30 pointer-events-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id="tableRingText"
                        d="M 200, 200 m -138, 0 a 138,138 0 1,1 276,0 a 138,138 0 1,1 -276,0"
                      />
                    </defs>
                    <circle
                      cx="200"
                      cy="200"
                      r="116"
                      fill="none"
                      stroke="#7D6245"
                      strokeWidth="1"
                      strokeDasharray="4 6"
                    />
                    <circle
                      cx="200"
                      cy="200"
                      r="160"
                      fill="none"
                      stroke="#7D6245"
                      strokeWidth="1"
                    />
                    <text
                      fill="#6D5236"
                      fontFamily="var(--font-anton), Anton, sans-serif"
                      fontSize="20"
                      letterSpacing="8"
                    >
                      <textPath href="#tableRingText">
                        WOK HEI · BY THE SEA · FIRE &amp; SMOKE · THE WOK ·
                      </textPath>
                    </text>
                  </svg>

                  {/* 8 Plates Placed Along the 360deg Ring (45deg Increments, Counter-Rotated Upright) */}
                  {SIGNATURE_DISHES.map((dish, idx) => {
                    const angleRad = ((idx * STEP_DEG + focalBaseDeg) * Math.PI) / 180;
                    const r = 34.5;
                    const leftPct = 50 + r * Math.cos(angleRad);
                    const topPct = 50 + r * Math.sin(angleRad);
                    const isSelected = idx === activeIndex;

                    return (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (wasDraggedRef.current) return;
                          goToIndex(idx);
                        }}
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          transform: `translate(-50%, -50%) rotate(${-tableRotationDeg}deg) scale(${
                            isSelected ? 1.24 : isMobile ? 0.96 : 0.86
                          })`,
                          transition:
                            isDragging || !viewportReady
                              ? 'none'
                              : 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        className="group absolute w-[28%] lg:w-[26%] aspect-square rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD026] cursor-pointer"
                        aria-label={`Select ${dish.fullName}`}
                      >
                        {/* Painted Brush Ring Halo on Active Dish */}
                        {isSelected && (
                          <span
                            className="absolute -inset-4 sm:-inset-5 rounded-full pointer-events-none opacity-95"
                            style={{
                              background: `radial-gradient(circle, transparent 54%, ${dish.haloColor}e6 62%, ${dish.haloColor}aa 72%, transparent 82%)`,
                              filter: 'blur(0.5px)',
                            }}
                            aria-hidden="true"
                          />
                        )}
                        <div className="relative w-full h-full rounded-full drop-shadow-[0_14px_22px_rgba(32,14,4,0.34)] transition-transform duration-300 group-hover:scale-105">
                          <Image
                            src={dish.plateImg}
                            alt={dish.fullName}
                            fill
                            sizes="256px"
                            priority
                            referrerPolicy="no-referrer"
                            className="object-contain rounded-full"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              /* DISH DETAIL VIEW: HUGE CREAM TABLE ARC WITH ACTIVE PLATE CENTERED + CURVED-ARC INGREDIENT CUTOUTS & DARK TAGS (Mobile 00:06/00:09 & Desktop 00:06/00:09) */
              <motion.div
                key={`zoom-plate-${activeDish.id}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-[580px] h-[580px] sm:w-[660px] sm:h-[660px] lg:w-[880px] lg:h-[880px] mt-0.5 lg:mt-0 lg:translate-x-[18%] shrink-0"
              >
                {/* Same Full Cream Linen Table Arc */}
                <div className="absolute inset-0 rounded-full linen-cloth shadow-[0_28px_80px_rgba(0,0,0,0.55),inset_0_0_0_2px_rgba(255,255,255,0.45)]" />

                {/* Active Plate + Painted Brush Halo Positioned High-Center (Mobile) / Center-Left (Desktop) */}
                <div className="absolute left-1/2 top-[20%] lg:left-[38%] lg:top-1/2 -translate-x-1/2 -translate-y-1/2 w-[184px] h-[184px] sm:w-[230px] sm:h-[230px] lg:w-[320px] lg:h-[320px] flex items-center justify-center">
                  {/* Painted Brush Halo Ring */}
                  <div
                    className="absolute -inset-5 sm:-inset-7 rounded-full pointer-events-none"
                    style={{
                      background: `radial-gradient(circle, transparent 54%, ${activeDish.haloColor}e6 62%, ${activeDish.haloColor}aa 72%, transparent 82%)`,
                    }}
                    aria-hidden="true"
                  />
                  <motion.div
                    initial={{ scale: 0.88, rotate: -6 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 w-full h-full rounded-full drop-shadow-[0_22px_32px_rgba(24,8,2,0.42)]"
                  >
                    <Image
                      src={activeDish.plateImg}
                      alt={activeDish.fullName}
                      fill
                      sizes="(max-width: 768px) 220px, 340px"
                      priority
                      referrerPolicy="no-referrer"
                      className="object-contain rounded-full"
                    />
                  </motion.div>
                </div>

                {/* MOBILE: Curved U-Arc Cutout Ingredient Sprites + Dark Label Chips Hugging the Plate Rim (Mobile 00:06 & 00:09) */}
                <div className="lg:hidden absolute left-1/2 top-[20%] -translate-x-1/2 w-[364px] h-[225px] z-20 pointer-events-none">
                  {activeDish.ingredients.map((ing, i) => {
                    // Precise curved U-arc coordinates around the lower half of the 184px plate
                    const arcPositions = [
                      { left: 14, top: 52 },
                      { left: 38, top: 68 },
                      { left: 62, top: 68 },
                      { left: 86, top: 52 },
                    ];
                    const pos = arcPositions[i % arcPositions.length];
                    return (
                      <motion.div
                        key={ing.name}
                        initial={{ opacity: 0, scale: 0.5, left: '50%', top: '12%' }}
                        animate={{ opacity: 1, scale: 1, left: `${pos.left}%`, top: `${pos.top}%` }}
                        transition={{
                          delay: 0.08 + i * 0.07,
                          duration: 0.45,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                      >
                        <div className="relative w-[48px] h-[48px] drop-shadow-[0_10px_14px_rgba(32,14,4,0.42)]">
                          <Image
                            src={ing.image}
                            alt={ing.name}
                            fill
                            sizes="52px"
                            referrerPolicy="no-referrer"
                            className="object-contain"
                          />
                        </div>
                        <span className="mt-0.5 px-2 py-[2.5px] rounded-[4px] bg-[#2B1B14]/92 text-[#F5EFE4] font-wide text-[8px] font-bold tracking-tight whitespace-nowrap shadow-md">
                          {ing.name.split(' ').slice(0, 2).join(' ')}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>

                {/* DESKTOP: Scattered Real Cutout Ingredients Fanned Out Along the Right Arc of the Plate (Desktop 00:06 & 00:09) */}
                <div className="hidden lg:block absolute inset-0 pointer-events-none z-20">
                  {activeDish.ingredients.map((ing, i) => {
                    const fanCoords = [
                      { left: 56, top: 24 },
                      { left: 67, top: 38 },
                      { left: 69, top: 57 },
                      { left: 58, top: 74 },
                    ];
                    const pos = fanCoords[i % fanCoords.length];

                    return (
                      <motion.div
                        key={ing.name}
                        initial={{ opacity: 0, scale: 0.4, left: '38%', top: '50%' }}
                        animate={{ opacity: 1, scale: 1, left: `${pos.left}%`, top: `${pos.top}%` }}
                        transition={{
                          delay: 0.08 + i * 0.08,
                          duration: 0.48,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2.5"
                      >
                        <div className="relative w-16 h-16 shrink-0 drop-shadow-[0_10px_16px_rgba(24,8,2,0.38)]">
                          <Image
                            src={ing.image}
                            alt={ing.name}
                            fill
                            sizes="72px"
                            referrerPolicy="no-referrer"
                            className="object-contain"
                          />
                        </div>
                        <div className="px-2.5 py-1 rounded-md bg-[#2A1C15]/90 border border-white/15 shadow-lg whitespace-nowrap">
                          <div className="font-wide text-[10px] font-extrabold text-white leading-tight">
                            {ing.name}
                          </div>
                          <div className="text-[9px] text-[#FFD026] leading-tight">
                            {ing.note}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Live Opening Hours Pill (Desktop bottom-right above ticker) */}
      <div className="hidden lg:flex items-center gap-2.5 absolute bottom-12 right-12 z-30 px-4 py-2 rounded-full bg-[#241612]/80 backdrop-blur-md border border-white/15 text-[#F5EFE4] font-wide text-[10px] font-bold tracking-[0.18em] uppercase">
        <span
          className={`w-2 h-2 rounded-full ${openStatus.isOpen ? 'bg-[#FFD026]' : 'bg-white/40'}`}
          aria-hidden="true"
        />
        <span>{openStatus.label}</span>
      </div>

      {/* Bottom Crimson Marquee Ticker — Sits at Bottom of HERO Only and Scrolls Away With Hero */}
      <BottomTicker />
    </section>
  );
}
