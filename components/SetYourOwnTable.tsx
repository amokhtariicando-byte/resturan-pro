'use client';

import React, { useEffect, useMemo } from 'react';
import Image from 'next/image';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ALL_DISHES,
  TABLE_CATEGORIES,
  formatINR,
  type DishItem,
} from '@/lib/wok-data';
import { useTableOrder } from '@/context/TableOrderContext';
import { DietMark } from '@/components/BrandMark';

const BASE_PLATE_PCT = 46;

/** Compute balanced radial coordinates on the round dining table for 1..8 placed plates */
function getPlateCoords(index: number, total: number): { left: number; top: number; sizePct: number } {
  if (total === 1) {
    return { left: 50, top: 50, sizePct: 46 };
  }
  if (total === 2) {
    return index === 0
      ? { left: 29.5, top: 50, sizePct: 42 }
      : { left: 70.5, top: 50, sizePct: 42 };
  }
  if (total <= 6) {
    const startAngle = -90;
    const angleRad = ((startAngle + (index * 360) / total) * Math.PI) / 180;
    const r = total === 3 ? 24 : total === 4 ? 27 : 29;
    return {
      left: 50 + r * Math.cos(angleRad),
      top: 50 + r * Math.sin(angleRad),
      sizePct: total === 3 ? 38 : total === 4 ? 36 : 30.5,
    };
  }
  if (index === 0) {
    return { left: 50, top: 50, sizePct: 27 };
  }
  const outerTotal = total - 1;
  const angleRad = ((-90 + ((index - 1) * 360) / outerTotal) * Math.PI) / 180;
  return {
    left: 50 + 32 * Math.cos(angleRad),
    top: 50 + 32 * Math.sin(angleRad),
    sizePct: 26,
  };
}

export function SetYourOwnTable() {
  const {
    dishQuantities,
    placedDishIds,
    preOrderLines,
    totalItems,
    totalAmount,
    addDish,
    decrementDish,
    decrementCombo,
    decrementCocktail,
    clearTable,
    activeTableCategory,
    setActiveTableCategory,
    scrollToSection,
  } = useTableOrder();

  // Preload & decode every dish plate PNG once on mount so scrolling, tab-switching, and adding plates never flicker or jump
  useEffect(() => {
    const uniqueSrcs = Array.from(new Set(ALL_DISHES.map((d) => d.plateImg)));
    uniqueSrcs.forEach((src) => {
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

  const dishesByCategory = useMemo(() => {
    const map: Record<string, DishItem[]> = {};
    for (const cat of TABLE_CATEGORIES) {
      map[cat.id] = ALL_DISHES.filter((d) => d.category === cat.id);
    }
    return map;
  }, []);

  const visibleDishes = dishesByCategory[activeTableCategory] ?? [];

  // Up to 8 unique dishes displayed on the round table cloth
  const platesOnCloth = useMemo(() => {
    return placedDishIds
      .slice(0, 8)
      .map((id) => ALL_DISHES.find((d) => d.id === id))
      .filter((d): d is NonNullable<typeof d> => Boolean(d));
  }, [placedDishIds]);

  const handleDecrementLine = (id: string, kind: 'dish' | 'combo' | 'cocktail') => {
    if (kind === 'dish') decrementDish(id);
    else if (kind === 'combo') decrementCombo(id);
    else decrementCocktail(id);
  };

  return (
    <section
      id="set-table"
      className="relative bg-white pt-6 pb-8 sm:py-16 lg:py-24 px-3.5 sm:px-8 lg:px-12 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-start">
        {/* LEFT COLUMN (Desktop) / FULL-WIDTH ROUND TABLE AT TOP (Mobile 00:11–00:17) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center lg:sticky lg:top-24">
          <div className="relative w-[92vw] max-w-[366px] sm:max-w-[430px] lg:w-full lg:max-w-[520px] aspect-square rounded-full p-[11px] sm:p-4 bg-[#593822] shadow-[0_20px_54px_rgba(38,20,8,0.24),inset_0_3px_10px_rgba(255,255,255,0.16)] shrink-0">
            <div className="relative w-full h-full rounded-full linen-cloth shadow-[inset_0_8px_24px_rgba(40,22,8,0.22)] overflow-hidden">
              {/* Empty-state prompt stays mounted and crossfades via opacity only */}
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center text-center px-8 transition-opacity duration-300 pointer-events-none ${
                  platesOnCloth.length === 0 ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden={platesOnCloth.length > 0}
              >
                <div
                  className="absolute inset-[14%] rounded-full border border-dashed border-[#8E7152]/35 pointer-events-none"
                  aria-hidden="true"
                />
                <span className="font-display text-2xl sm:text-3xl text-[#7D6245]/65 uppercase tracking-wide">
                  YOUR TABLE AWAITS
                </span>
                <p className="mt-1.5 text-xs sm:text-sm text-[#7D6245]/80 max-w-[210px]">
                  Tap + on any dish below to set plates onto your table.
                </p>
              </div>

              {/* Placed Plates: Fixed Base Box Positioned Purely via Smooth GPU Transform (Zero Layout Reflow / Jump) */}
              {platesOnCloth.map((dish, idx) => {
                const qty = dishQuantities[dish.id] || 1;
                const { left, top, sizePct } = getPlateCoords(idx, platesOnCloth.length);
                const translateXPct = ((left - 50) / BASE_PLATE_PCT) * 100;
                const translateYPct = ((top - 50) / BASE_PLATE_PCT) * 100;
                const scaleVal = sizePct / BASE_PLATE_PCT;

                return (
                  <div
                    key={dish.id}
                    style={{
                      width: `${BASE_PLATE_PCT}%`,
                      height: `${BASE_PLATE_PCT}%`,
                      left: '50%',
                      top: '50%',
                      marginLeft: `${-BASE_PLATE_PCT / 2}%`,
                      marginTop: `${-BASE_PLATE_PCT / 2}%`,
                      transform: `translate3d(${translateXPct.toFixed(2)}%, ${translateYPct.toFixed(2)}%, 0) scale(${scaleVal.toFixed(4)})`,
                      transition: 'transform 0.56s cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'transform',
                    }}
                    className="absolute"
                  >
                    <motion.div
                      initial={{ opacity: 0, scale: 0.65, y: -14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                      className="relative w-full h-full rounded-full drop-shadow-[0_10px_18px_rgba(32,16,4,0.34)]"
                    >
                      <Image
                        src={dish.plateImg}
                        alt={dish.fullName}
                        fill
                        loading="eager"
                        sizes="256px"
                        referrerPolicy="no-referrer"
                        className="object-contain rounded-full select-none pointer-events-none"
                      />
                      {/* Crimson "-" Remove Badge on Top-Right of Plate (Matches Mobile 00:11–00:16) */}
                      <button
                        type="button"
                        onClick={() => decrementDish(dish.id)}
                        className="absolute top-0 right-0 z-20 w-7 h-7 rounded-full bg-[#C91D48] hover:bg-[#9E132B] text-white inline-flex items-center justify-center shadow-md border border-white/65 transition-transform active:scale-90 cursor-pointer"
                        aria-label={`Remove one ${dish.fullName} from table`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      {/* Reserved Quantity Pill (Opacity/Scale Only, Zero Layout Shift) */}
                      <span
                        className={`absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#1F120D] text-white font-wide text-[10px] font-extrabold shadow-md tabular-nums whitespace-nowrap transition-all duration-200 pointer-events-none ${
                          qty > 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                        }`}
                        aria-hidden={qty <= 1}
                      >
                        × {qty}
                      </span>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: HEADING + CATEGORY TABS + MOBILE COMPACT CAROUSEL / DESKTOP ROWS */}
        <div className="lg:col-span-4 flex flex-col min-w-0">
          <h2 className="font-display text-[2.15rem] sm:text-[2.8rem] lg:text-[4.2rem] leading-[0.92] text-[#A40E2B] uppercase tracking-tight">
            SET YOUR OWN{' '}
            <span className="lg:block">TABLE</span>
          </h2>

          {/* Interactive Category Pills (Single scrollable row on mobile 00:11–00:17, wrap on desktop) */}
          <div
            className="mt-2.5 lg:mt-5 flex lg:flex-wrap items-center gap-1.5 lg:gap-2 overflow-x-auto no-scrollbar pb-0.5"
            role="tablist"
            aria-label="Menu categories"
          >
            {TABLE_CATEGORIES.map((cat) => {
              const active = cat.id === activeTableCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTableCategory(cat.id)}
                  className={`px-3.5 py-1.5 lg:px-4 lg:py-2 rounded-full font-wide text-[9.5px] sm:text-[11px] font-extrabold tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#B50D2C] text-white shadow-[0_6px_16px_rgba(164,14,43,0.28)]'
                      : 'bg-white border border-neutral-200 text-neutral-500 hover:border-[#A40E2B]/50 hover:text-[#A40E2B]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* MOBILE ONLY: Always-Mounted Category Rails Inside Fixed Height Container (Zero Remount / Zero Image Jump on Tab Switch!) */}
          <div className="lg:hidden mt-3">
            <div className="relative h-[156px]">
              {TABLE_CATEGORIES.map((cat) => {
                const isActiveCat = cat.id === activeTableCategory;
                const dishes = dishesByCategory[cat.id] ?? [];
                return (
                  <div
                    key={cat.id}
                    aria-hidden={!isActiveCat}
                    className={`absolute inset-0 flex items-stretch gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-0.5 px-0.5 transition-opacity duration-200 ${
                      isActiveCat
                        ? 'opacity-100 z-10 pointer-events-auto'
                        : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    {dishes.map((dish) => {
                      const qty = dishQuantities[dish.id] || 0;
                      return (
                        <div
                          key={dish.id}
                          className="w-[122px] h-[146px] shrink-0 snap-start rounded-2xl bg-white border border-neutral-200/85 p-2 flex flex-col justify-between shadow-[0_4px_14px_rgba(24,10,6,0.06)]"
                        >
                          <div className="relative mx-auto w-[64px] h-[64px] shrink-0 mb-1">
                            <Image
                              src={dish.plateImg}
                              alt={dish.fullName}
                              fill
                              loading="eager"
                              sizes="256px"
                              referrerPolicy="no-referrer"
                              className="object-contain drop-shadow-sm select-none pointer-events-none"
                            />
                            {/* Always-mounted qty badge (opacity/scale only, zero shift) */}
                            <span
                              className={`absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B50D2C] text-white font-wide text-[10px] font-extrabold inline-flex items-center justify-center shadow tabular-nums transition-all duration-200 pointer-events-none ${
                                qty > 0 ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                              }`}
                              aria-hidden={qty === 0}
                            >
                              {qty}
                            </span>
                          </div>

                          <h3
                            className={`font-display text-[14px] uppercase tracking-wide leading-tight truncate transition-colors duration-200 ${
                              qty > 0 ? 'text-[#B50D2C]' : 'text-[#1A0805]'
                            }`}
                          >
                            {dish.fullName}
                          </h3>

                          <div className="mt-1.5 flex items-center justify-between gap-1.5">
                            <span className="font-wide text-[13px] font-extrabold text-[#1A0805] tabular-nums">
                              {formatINR(dish.price)}
                            </span>
                            <button
                              type="button"
                              tabIndex={isActiveCat ? 0 : -1}
                              onClick={() => addDish(dish.id, 1)}
                              className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors transition-transform active:scale-90 cursor-pointer shrink-0 ${
                                qty > 0
                                  ? 'bg-[#1A0805] text-white shadow'
                                  : 'border border-neutral-300 text-[#1A0805] hover:border-[#B50D2C]'
                              }`}
                              aria-label={`Add ${dish.fullName} to your table`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Mobile Clean Bottom Total Strip (Reserved Fixed Dimensions — Zero Shift When Adding First Item) */}
            <div className="mt-2 h-[64px] rounded-2xl bg-[#FDF7EE] border border-[#E8DAC6] px-3.5 flex items-center justify-between gap-3 shadow-[0_6px_18px_rgba(32,14,8,0.07)]">
              <div className="shrink-0 min-w-[96px]">
                <div className="flex items-center gap-2 h-[14px]">
                  <span className="font-wide text-[8.5px] font-extrabold tracking-[0.18em] uppercase text-neutral-500">
                    TOTAL
                  </span>
                  <button
                    type="button"
                    onClick={clearTable}
                    tabIndex={totalItems > 0 ? 0 : -1}
                    className={`text-[8.5px] font-wide font-bold uppercase text-[#B50D2C] underline cursor-pointer transition-opacity duration-200 ${
                      totalItems > 0 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    CLEAR
                  </button>
                </div>
                <div className="font-display text-[1.65rem] leading-none text-[#B50D2C] tabular-nums">
                  {formatINR(totalAmount)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollToSection('booking')}
                className="flex-1 max-w-[228px] py-2 pl-3.5 pr-1.5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[9.5px] font-extrabold tracking-[0.08em] uppercase inline-flex items-center justify-between gap-2 transition-transform active:scale-95 shadow-[0_6px_16px_rgba(255,208,38,0.36)] cursor-pointer"
              >
                <span className="truncate">ORDER WITH MY BOOKING</span>
                <span className="w-6 h-6 rounded-full bg-[#B50D2C] text-[#FFD026] inline-flex items-center justify-center shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>

          {/* DESKTOP ONLY: Stacked Editorial Dish Rows (Matches Desktop 00:11–00:16) */}
          <div className="hidden lg:block mt-5 divide-y divide-neutral-200/80 border-t border-neutral-200/80">
            {visibleDishes.map((dish) => {
              const qty = dishQuantities[dish.id] || 0;
              return (
                <div
                  key={dish.id}
                  className="py-4 flex items-center gap-4 group"
                >
                  <div className="relative w-16 h-16 shrink-0">
                    <Image
                      src={dish.plateImg}
                      alt={dish.fullName}
                      fill
                      loading="eager"
                      sizes="256px"
                      referrerPolicy="no-referrer"
                      className="object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
                    />
                    <span
                      className={`absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B50D2C] text-white font-wide text-[10px] font-extrabold inline-flex items-center justify-center shadow tabular-nums transition-all duration-200 pointer-events-none ${
                        qty > 0 ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                      }`}
                      aria-hidden={qty === 0}
                    >
                      {qty}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3
                        className={`font-display text-xl uppercase tracking-wide truncate ${
                          qty > 0 ? 'text-[#B50D2C]' : 'text-[#1A0805]'
                        }`}
                      >
                        {dish.fullName}
                      </h3>
                      <DietMark diet={dish.diet} />
                    </div>
                    <p className="mt-0.5 text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                      {dish.shortDesc}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-display text-2xl text-[#1A0805] tabular-nums">
                      {formatINR(dish.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addDish(dish.id, 1)}
                      className="w-10 h-10 rounded-full border border-neutral-300 hover:border-[#A40E2B] hover:bg-[#A40E2B] hover:text-white text-[#1A0805] inline-flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                      aria-label={`Add ${dish.fullName} to your table`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DESKTOP ONLY RIGHT COLUMN: LIVE NOTCHED "YOUR TABLE" TICKET (Matches Desktop 00:11–00:17) */}
        <div className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24">
          <div className="relative rounded-2xl overflow-hidden bg-[#FDF9F2] shadow-[0_22px_50px_rgba(32,12,10,0.16)] border border-neutral-200/80 lg:rotate-[1.2deg] hover:rotate-0 transition-transform duration-300">
            {/* Crimson Ticket Header */}
            <div
              className="px-5 py-4 text-white relative"
              style={{
                background:
                  'repeating-linear-gradient(-45deg, #981129, #981129 10px, #A8142F 10px, #A8142F 20px)',
                borderBottom: '3px solid #FFD026',
              }}
            >
              <div className="flex items-center justify-between text-[10px] font-wide font-bold tracking-[0.2em] uppercase text-[#FFD026]">
                <span className="tabular-nums">— {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}</span>
                {totalItems > 0 && (
                  <button
                    type="button"
                    onClick={clearTable}
                    className="text-white/80 hover:text-[#FFD026] underline underline-offset-4 cursor-pointer"
                  >
                    CLEAR TABLE
                  </button>
                )}
              </div>
              <h3 className="mt-0.5 font-display text-3xl tracking-wide uppercase">
                YOUR TABLE
              </h3>
            </div>

            {/* Itemised Pre-Order List */}
            <div className="px-5 py-4 min-h-[150px] max-h-[290px] overflow-y-auto divide-y divide-neutral-200/70">
              {preOrderLines.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400">
                  No dishes selected yet. Add plates to pre-order with your booking.
                </div>
              ) : (
                preOrderLines.map((line) => (
                  <div
                    key={`${line.kind}-${line.id}`}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-[#9E132B] tabular-nums mr-1.5">
                        {line.qty}×
                      </span>
                      <span className="font-semibold text-[#1A0805] truncate">
                        {line.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-[#1A0805] tabular-nums">
                        {formatINR(line.lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDecrementLine(line.id, line.kind)}
                        className="w-6 h-6 rounded-full border border-neutral-300 hover:border-[#9E132B] hover:text-[#9E132B] text-neutral-500 inline-flex items-center justify-center transition-colors cursor-pointer"
                        aria-label={`Remove one ${line.name}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Ticket Cutout Divider */}
            <div className="relative flex items-center">
              <span className="w-4 h-4 -ml-2 rounded-full bg-white border-r border-neutral-200" aria-hidden="true" />
              <div className="flex-1 border-t border-dashed border-neutral-300" />
              <span className="w-4 h-4 -mr-2 rounded-full bg-white border-l border-neutral-200" aria-hidden="true" />
            </div>

            {/* Total + Carry to Booking CTA */}
            <div className="px-5 py-4 bg-[#F9F0E6]">
              <div className="flex items-baseline justify-between mb-3.5">
                <span className="font-wide text-[11px] font-extrabold tracking-[0.18em] uppercase text-neutral-600">
                  TOTAL
                </span>
                <span className="font-display text-4xl text-[#B50D2C] tabular-nums">
                  {formatINR(totalAmount)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => scrollToSection('booking')}
                className="w-full py-3 px-4 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[11px] font-extrabold tracking-[0.1em] uppercase inline-flex items-center justify-between transition-transform active:scale-95 shadow-[0_8px_20px_rgba(255,208,38,0.38)] cursor-pointer"
              >
                <span className="pl-2">ORDER WITH MY BOOKING</span>
                <span className="w-7 h-7 rounded-full bg-[#B50D2C] text-[#FFD026] inline-flex items-center justify-center shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
