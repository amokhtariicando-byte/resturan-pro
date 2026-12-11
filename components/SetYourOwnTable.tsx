'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import {
  ALL_DISHES,
  TABLE_CATEGORIES,
  formatINR,
  type DishItem,
  type TableCategoryId,
} from '@/lib/wok-data';
import { useTableOrder } from '@/context/TableOrderContext';
import { DietMark } from '@/components/BrandMark';

const BASE_PLATE_PCT = 46;

/** Compute balanced radial coordinates on the round dining table for 1..8 placed plates */
function getPlateCoords(index: number, total: number): { left: number; top: number; sizePct: number } {
  if (total <= 1) {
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

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

/** Smooth counting total hook (respects prefers-reduced-motion) */
function useAnimatedNumber(target: number, durationMs = 420): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (currentRef.current === target) return;
    if (prefersReducedMotion()) {
      currentRef.current = target;
      const tId = window.setTimeout(() => setDisplay(target), 0);
      return () => window.clearTimeout(tId);
    }

    const from = currentRef.current;
    const delta = target - from;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = clamp((now - start) / durationMs, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(from + delta * eased);
      currentRef.current = val;
      setDisplay(val);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

interface FlightSpec {
  flightId: number;
  mode: 'add' | 'remove';
  dishId: string;
  plateImg: string;
  dishName: string;
  startX: number;
  startY: number;
  startSize: number;
  fallbackEndX: number;
  fallbackEndY: number;
  fallbackEndSize: number;
  startRot: number;
  arcBendX: number;
  durationMs: number;
}

interface FlyingPlateCloneProps {
  flight: FlightSpec;
  clothRef: React.RefObject<HTMLDivElement | null>;
  placedIdsRef: React.RefObject<string[]>;
  onComplete: (flight: FlightSpec) => void;
}

/**
 * Pure GPU transform/opacity quadratic-Bézier flying plate clone.
 * Updates DOM transforms directly via rAF (zero per-frame React re-renders, 60fps buttery arc).
 */
function FlyingPlateClone({
  flight,
  clothRef,
  placedIdsRef,
  onComplete,
}: FlyingPlateCloneProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = clamp((now - startTime) / flight.durationMs, 0, 1);
      const u = 1 - Math.pow(1 - p, 3); // smooth cubic ease-out

      // Dynamically resolve live landing coordinates on the cloth for 'add' flights so rapid taps land with zero jump
      let endX = flight.fallbackEndX;
      let endY = flight.fallbackEndY;
      let endSize = flight.fallbackEndSize;

      if (flight.mode === 'add' && clothRef.current) {
        const ids = placedIdsRef.current.slice(0, 8);
        const liveIdx = ids.indexOf(flight.dishId);
        if (liveIdx !== -1) {
          const clothRect = clothRef.current.getBoundingClientRect();
          const coords = getPlateCoords(liveIdx, ids.length);
          endX = clothRect.left + (coords.left / 100) * clothRect.width;
          endY = clothRect.top + (coords.top / 100) * clothRect.height;
          endSize = clothRect.width * (coords.sizePct / 100);
        }
      }

      const dx = endX - flight.startX;
      const dy = endY - flight.startY;
      const dist = Math.hypot(dx, dy);

      // Parabolic toss arc: rises smoothly above the higher point before descending onto the cloth
      const arcLift =
        flight.mode === 'add'
          ? clamp(dist * 0.34, 68, 148)
          : clamp(dist * 0.16, 26, 56);
      const ctrlX = (flight.startX + endX) * 0.5 + flight.arcBendX;
      const ctrlY = Math.min(flight.startY, endY) - arcLift;

      const inv = 1 - u;
      const curX = inv * inv * flight.startX + 2 * inv * u * ctrlX + u * u * endX;
      const curY = inv * inv * flight.startY + 2 * inv * u * ctrlY + u * u * endY;

      const baseSize = Math.max(40, flight.mode === 'add' ? endSize : flight.startSize);
      let scale = 1;
      let opacity = 1;
      let rot = 0;

      if (flight.mode === 'add') {
        const startScale = clamp(flight.startSize / baseSize, 0.38, 0.95);
        if (p < 0.82) {
          const t1 = p / 0.82;
          const e1 = 1 - Math.pow(1 - t1, 3);
          scale = startScale + (1.07 - startScale) * e1;
        } else {
          // Subtle soft cushion settle as plate touches down on cloth
          const t2 = (p - 0.82) / 0.18;
          scale = 1.07 - 0.07 * t2 - 0.04 * Math.sin(t2 * Math.PI);
        }
        rot = flight.startRot * inv * inv;
        opacity = p < 0.08 ? clamp(p / 0.08, 0.4, 1) : 1;
      } else {
        // Reverse remove: plate lifts slightly, shrinks and fades cleanly back toward the menu rail
        scale = 1 - 0.56 * u;
        rot = flight.startRot * u;
        opacity = clamp(1 - Math.pow(p, 1.45), 0, 1);
      }

      el.style.width = `${baseSize.toFixed(1)}px`;
      el.style.height = `${baseSize.toFixed(1)}px`;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(${(curX - baseSize / 2).toFixed(2)}px, ${(
        curY -
        baseSize / 2
      ).toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;

      // Ground contact shadow grows sharper and closer as the tossed plate lands
      if (shadowRef.current) {
        if (flight.mode === 'add') {
          const shadowOpacity = 0.12 + 0.42 * Math.pow(u, 1.5);
          const shadowScale = 0.72 + 0.28 * u;
          const shadowY = 18 * inv + 4;
          shadowRef.current.style.opacity = shadowOpacity.toFixed(3);
          shadowRef.current.style.transform = `translate3d(0, ${shadowY.toFixed(1)}px, 0) scale(${shadowScale.toFixed(3)})`;
        } else {
          shadowRef.current.style.opacity = (0.35 * inv).toFixed(3);
          shadowRef.current.style.transform = `translate3d(0, ${(6 + 14 * u).toFixed(1)}px, 0) scale(${(1 - 0.35 * u).toFixed(3)})`;
        }
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onCompleteRef.current(flight);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [flight, clothRef, placedIdsRef]);

  const initialSize = Math.max(
    40,
    flight.mode === 'add' ? flight.fallbackEndSize : flight.startSize
  );

  return (
    <div
      ref={wrapRef}
      style={{
        width: `${initialSize}px`,
        height: `${initialSize}px`,
        transform: `translate3d(${flight.startX - initialSize / 2}px, ${
          flight.startY - initialSize / 2
        }px, 0) scale(${(flight.startSize / initialSize).toFixed(3)})`,
        willChange: 'transform, opacity',
      }}
      className="fixed top-0 left-0 pointer-events-none"
      aria-hidden="true"
    >
      {/* Dynamic landing shadow that intensifies as the tossed plate meets the cloth */}
      <div
        ref={shadowRef}
        className="absolute inset-[8%] rounded-full bg-[#241004] blur-md pointer-events-none"
        style={{ opacity: 0.16, willChange: 'transform, opacity' }}
      />
      {/* Plate graphic */}
      <div className="relative w-full h-full rounded-full">
        <Image
          src={flight.plateImg}
          alt=""
          fill
          unoptimized
          loading="eager"
          sizes="256px"
          referrerPolicy="no-referrer"
          className="object-contain rounded-full select-none"
        />
      </div>
    </div>
  );
}

export function SetYourOwnTable() {
  const {
    dishQuantities,
    comboQuantities,
    cocktailQuantities,
    placedDishIds,
    preOrderLines,
    totalItems,
    totalAmount,
    addDish,
    decrementDish,
    decrementCombo,
    decrementCocktail,
    clearTable,
    restoreTableSnapshot,
    showToast,
    activeTableCategory,
    setActiveTableCategory,
    scrollToSection,
  } = useTableOrder();

  const clothRef = useRef<HTMLDivElement | null>(null);
  const mobileThumbRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const desktopThumbRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const plateSlotRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const plateAnimRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const catChipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const placedIdsRef = useRef<string[]>(placedDishIds);
  const hasMountedCatRef = useRef(false);
  const flightSeqRef = useRef(1);

  const [flights, setFlights] = useState<FlightSpec[]>([]);
  const [inFlightAddCounts, setInFlightAddCounts] = useState<Record<string, number>>({});
  const [badgePopSeq, setBadgePopSeq] = useState<Record<string, number>>({});

  useEffect(() => {
    placedIdsRef.current = placedDishIds;
  }, [placedDishIds]);

  const animatedTotal = useAnimatedNumber(totalAmount, 420);

  // Preload & decode every dish plate PNG once on mount so scrolling, tab-switching, and toss flights never flicker or jump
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

  // Auto-scroll active category chip smoothly into view when user switches categories (or jumps from Craving row)
  useEffect(() => {
    if (!hasMountedCatRef.current) {
      hasMountedCatRef.current = true;
      return;
    }
    const chip = catChipRefs.current[activeTableCategory];
    if (chip && typeof chip.scrollIntoView === 'function') {
      chip.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeTableCategory]);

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

  const triggerPlatePulse = useCallback((dishId: string) => {
    setBadgePopSeq((prev) => ({ ...prev, [dishId]: (prev[dishId] || 0) + 1 }));
    if (prefersReducedMotion()) return;
    window.requestAnimationFrame(() => {
      const animEl = plateAnimRefs.current[dishId];
      if (!animEl) return;
      animEl.classList.remove('animate-plate-settle');
      // Force CSS animation restart without remounting the <Image> node
      void animEl.offsetWidth;
      animEl.classList.add('animate-plate-settle');
    });
  }, []);

  const handleFlightComplete = useCallback(
    (flight: FlightSpec) => {
      setFlights((prev) => prev.filter((f) => f.flightId !== flight.flightId));
      if (flight.mode === 'add') {
        setInFlightAddCounts((prev) => {
          const next = (prev[flight.dishId] || 1) - 1;
          const copy = { ...prev };
          if (next <= 0) delete copy[flight.dishId];
          else copy[flight.dishId] = next;
          return copy;
        });
        triggerPlatePulse(flight.dishId);
      }
    },
    [triggerPlatePulse]
  );

  const handleAddWithToss = useCallback(
    (dish: DishItem, source: 'mobile' | 'desktop', triggerEl?: HTMLElement | null) => {
      const currentIds = placedIdsRef.current;
      const alreadyOnCloth = currentIds.includes(dish.id);
      const currentQty = dishQuantities[dish.id] || 0;
      const nextQty = currentQty + 1;

      // Update synchronous ref immediately so rapid repeated taps compute distinct next slots without losing items
      const nextIds = alreadyOnCloth ? currentIds : [...currentIds, dish.id];
      placedIdsRef.current = nextIds;

      // Commit to global cart state immediately
      addDish(dish.id, 1);

      if (alreadyOnCloth) {
        // Already on table: plate bounce + badge pulse (zero image jump!)
        triggerPlatePulse(dish.id);
        showToast({
          message: `Added ${dish.fullName} (×${nextQty})`,
          tone: 'success',
        });
        return;
      }

      // New dish on table: launch curved toss clone from tapped card thumbnail up to its exact radial slot
      const clothRect = clothRef.current?.getBoundingClientRect();
      const reduced = prefersReducedMotion();
      const willRenderOnCloth = nextIds.indexOf(dish.id) < 8;

      if (!reduced && clothRect && willRenderOnCloth) {
        const thumbEl =
          source === 'mobile'
            ? mobileThumbRefs.current[dish.id]
            : desktopThumbRefs.current[dish.id];
        const originRect = thumbEl?.getBoundingClientRect() ?? triggerEl?.getBoundingClientRect();

        if (originRect && originRect.width > 0) {
          const slotIdx = nextIds.indexOf(dish.id);
          const totalOnCloth = Math.min(8, nextIds.length);
          const coords = getPlateCoords(slotIdx, totalOnCloth);

          const startX = originRect.left + originRect.width / 2;
          const startY = originRect.top + originRect.height / 2;
          const startSize = Math.max(48, originRect.width);
          const endX = clothRect.left + (coords.left / 100) * clothRect.width;
          const endY = clothRect.top + (coords.top / 100) * clothRect.height;
          const endSize = clothRect.width * (coords.sizePct / 100);

          const sideDir = startX > endX ? -1 : 1;
          const flight: FlightSpec = {
            flightId: flightSeqRef.current++,
            mode: 'add',
            dishId: dish.id,
            plateImg: dish.plateImg,
            dishName: dish.fullName,
            startX,
            startY,
            startSize,
            fallbackEndX: endX,
            fallbackEndY: endY,
            fallbackEndSize: endSize,
            startRot: sideDir * 14,
            arcBendX: sideDir * Math.min(34, Math.abs(endX - startX) * 0.16 + 10),
            durationMs: 680,
          };

          setInFlightAddCounts((prev) => ({
            ...prev,
            [dish.id]: (prev[dish.id] || 0) + 1,
          }));
          setFlights((prev) => [...prev, flight]);
        } else {
          triggerPlatePulse(dish.id);
        }
      } else {
        triggerPlatePulse(dish.id);
      }

      showToast({
        message: `Added ${dish.fullName} to your table`,
        tone: 'success',
      });
    },
    [addDish, dishQuantities, showToast, triggerPlatePulse]
  );

  const handleRemoveWithReverse = useCallback(
    (dish: DishItem) => {
      const currentQty = dishQuantities[dish.id] || 0;
      if (currentQty <= 0) return;

      const isRemovingLast = currentQty === 1;
      const reduced = prefersReducedMotion();

      if (isRemovingLast && !reduced) {
        const plateEl = plateSlotRefs.current[dish.id];
        const plateRect = plateEl?.getBoundingClientRect();
        if (plateRect && plateRect.width > 0) {
          const thumbEl =
            mobileThumbRefs.current[dish.id] ?? desktopThumbRefs.current[dish.id];
          const thumbRect = thumbEl?.getBoundingClientRect();
          const hasVisibleThumb = Boolean(thumbRect && thumbRect.width > 0);

          const startX = plateRect.left + plateRect.width / 2;
          const startY = plateRect.top + plateRect.height / 2;
          const endX = hasVisibleThumb
            ? thumbRect!.left + thumbRect!.width / 2
            : startX;
          const endY = hasVisibleThumb
            ? thumbRect!.top + thumbRect!.height / 2
            : startY + 115;

          const flight: FlightSpec = {
            flightId: flightSeqRef.current++,
            mode: 'remove',
            dishId: dish.id,
            plateImg: dish.plateImg,
            dishName: dish.fullName,
            startX,
            startY,
            startSize: plateRect.width,
            fallbackEndX: endX,
            fallbackEndY: endY,
            fallbackEndSize: hasVisibleThumb ? thumbRect!.width : plateRect.width * 0.5,
            startRot: -12,
            arcBendX: (endX - startX) * 0.1,
            durationMs: 460,
          };
          setFlights((prev) => [...prev, flight]);
        }
      } else if (!isRemovingLast) {
        triggerPlatePulse(dish.id);
      }

      if (isRemovingLast) {
        placedIdsRef.current = placedIdsRef.current.filter((id) => id !== dish.id);
      }
      decrementDish(dish.id);

      showToast({
        message: `Removed ${dish.fullName}`,
        tone: 'info',
        actionLabel: 'Undo',
        onAction: () => {
          addDish(dish.id, 1);
          triggerPlatePulse(dish.id);
        },
      });
    },
    [addDish, decrementDish, dishQuantities, showToast, triggerPlatePulse]
  );

  const handleClearWithUndo = useCallback(() => {
    if (totalItems === 0) return;
    const snapshot = {
      dishQuantities: { ...dishQuantities },
      comboQuantities: { ...comboQuantities },
      cocktailQuantities: { ...cocktailQuantities },
      placedDishIds: [...placedDishIds],
    };
    placedIdsRef.current = [];
    clearTable();
    showToast({
      message: 'Cleared your table',
      tone: 'info',
      actionLabel: 'Undo',
      onAction: () => {
        placedIdsRef.current = snapshot.placedDishIds;
        restoreTableSnapshot(snapshot);
      },
    });
  }, [
    clearTable,
    cocktailQuantities,
    comboQuantities,
    dishQuantities,
    placedDishIds,
    restoreTableSnapshot,
    showToast,
    totalItems,
  ]);

  const handleDecrementLine = (id: string, kind: 'dish' | 'combo' | 'cocktail') => {
    if (kind === 'dish') {
      const dish = ALL_DISHES.find((d) => d.id === id);
      if (dish) handleRemoveWithReverse(dish);
      else decrementDish(id);
    } else if (kind === 'combo') {
      decrementCombo(id);
    } else {
      decrementCocktail(id);
    }
  };

  const handleCategoryChange = (catId: TableCategoryId) => {
    setActiveTableCategory(catId);
  };

  return (
    <section
      id="set-table"
      className="relative bg-white pt-6 pb-8 sm:py-16 lg:py-24 px-3.5 sm:px-8 lg:px-12 overflow-x-clip"
    >
      {/* FIXED GPU FLIGHT OVERLAY FOR PARABOLIC TOSS-TO-TABLE CLONES (Pointer-Events None, Above Content) */}
      {flights.length > 0 && (
        <div className="fixed inset-0 z-[80] pointer-events-none overflow-hidden" aria-hidden="true">
          {flights.map((flight) => (
            <FlyingPlateClone
              key={flight.flightId}
              flight={flight}
              clothRef={clothRef}
              placedIdsRef={placedIdsRef}
              onComplete={handleFlightComplete}
            />
          ))}
        </div>
      )}

      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-start">
        {/* LEFT COLUMN (Desktop) / FULL-WIDTH ROUND TABLE AT TOP (Mobile 00:11–00:17) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center lg:sticky lg:top-24">
          <div className="relative w-[92vw] max-w-[366px] sm:max-w-[430px] lg:w-full lg:max-w-[520px] aspect-square rounded-full p-[11px] sm:p-4 bg-[#593822] shadow-[0_20px_54px_rgba(38,20,8,0.24),inset_0_3px_10px_rgba(255,255,255,0.16)] shrink-0">
            <div
              ref={clothRef}
              className="relative w-full h-full rounded-full linen-cloth shadow-[inset_0_8px_24px_rgba(40,22,8,0.22)] overflow-hidden"
            >
              {/* Empty-state prompt stays mounted and crossfades via opacity only */}
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center text-center px-8 transition-opacity duration-300 pointer-events-none ${
                  platesOnCloth.length === 0 ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden={platesOnCloth.length > 0}
              >
                <div
                  className="absolute inset-[14%] rounded-full border border-dashed border-[#8E7152]/40 pointer-events-none"
                  aria-hidden="true"
                />
                <span className="font-display text-2xl sm:text-3xl text-[#6A4F34] uppercase tracking-wide">
                  YOUR TABLE AWAITS
                </span>
                <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#6A4F34] max-w-[220px]">
                  Tap + on any dish below to toss plates onto your table.
                </p>
              </div>

              {/* Placed Plates: Fixed Base Box Positioned Purely via Smooth GPU Transform (Zero Layout Reflow / Jump) */}
              {platesOnCloth.map((dish, idx) => {
                const qty = dishQuantities[dish.id] || 1;
                const isHiddenInFlight = (inFlightAddCounts[dish.id] || 0) > 0;
                const badgeCount = badgePopSeq[dish.id] || 0;
                const { left, top, sizePct } = getPlateCoords(idx, platesOnCloth.length);
                const translateXPct = ((left - 50) / BASE_PLATE_PCT) * 100;
                const translateYPct = ((top - 50) / BASE_PLATE_PCT) * 100;
                const scaleVal = sizePct / BASE_PLATE_PCT;

                return (
                  <div
                    key={dish.id}
                    ref={(el) => {
                      plateSlotRefs.current[dish.id] = el;
                    }}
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
                    {/* Opacity handoff from flying clone: invisible while clone is airborne, crisp settle bounce on land */}
                    <div
                      style={{ opacity: isHiddenInFlight ? 0 : 1 }}
                      className="relative w-full h-full rounded-full drop-shadow-[0_10px_18px_rgba(32,16,4,0.34)]"
                    >
                      <div
                        ref={(el) => {
                          plateAnimRefs.current[dish.id] = el;
                        }}
                        className="relative w-full h-full rounded-full"
                      >
                        {/* Tapping the plate itself removes 1 (with Undo toast) */}
                        <button
                          type="button"
                          onClick={() => handleRemoveWithReverse(dish)}
                          className="relative w-full h-full rounded-full cursor-pointer active:scale-95 transition-transform focus-visible:ring-2 focus-visible:ring-[#B50D2C]"
                          aria-label={`Remove one ${dish.fullName} from your table (currently ${qty})`}
                        >
                          <Image
                            src={dish.plateImg}
                            alt={dish.fullName}
                            fill
                            unoptimized
                            loading="eager"
                            sizes="256px"
                            referrerPolicy="no-referrer"
                            className="object-contain rounded-full select-none pointer-events-none"
                          />
                        </button>

                        {/* Pink/Crimson "-" Remove Badge on Top-Right of Plate (Visual 28px circle, ≥44px touch hit target) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveWithReverse(dish);
                          }}
                          className="absolute -top-2 -right-2 z-20 w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer group active:scale-90 transition-transform"
                          aria-label={`Remove one ${dish.fullName} from table`}
                        >
                          <span
                            key={`badge-minus-${badgeCount}`}
                            className={`w-7 h-7 rounded-full bg-[#C91D48] group-hover:bg-[#9E132B] text-white inline-flex items-center justify-center shadow-md border border-white/75 ${
                              badgeCount > 0 ? 'animate-badge-pop' : ''
                            }`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </span>
                        </button>

                        {/* Reserved Quantity Pill (Opacity/Scale Only, Pulses on Repeat Add) */}
                        <span
                          key={`qty-pill-${badgeCount}`}
                          className={`absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#1F120D] text-white font-wide text-[10px] font-extrabold shadow-md tabular-nums whitespace-nowrap transition-opacity duration-200 pointer-events-none ${
                            qty > 1 ? 'opacity-100 animate-badge-pop' : 'opacity-0'
                          }`}
                          aria-hidden={qty <= 1}
                        >
                          × {qty}
                        </span>
                      </div>
                    </div>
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

          {/* Interactive Category Pills (Horizontally scrollable on mobile with ≥44px touch height & active chip auto-scrolled into view) */}
          <div
            className="mt-2 lg:mt-5 flex lg:flex-wrap items-center gap-1.5 lg:gap-2 overflow-x-auto no-scrollbar py-1"
            role="tablist"
            aria-label="Menu categories"
          >
            {TABLE_CATEGORIES.map((cat) => {
              const active = cat.id === activeTableCategory;
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    catChipRefs.current[cat.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`min-h-[44px] px-3.5 py-2 lg:px-4 rounded-full font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.12em] uppercase transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#B50D2C] text-white shadow-[0_6px_16px_rgba(164,14,43,0.28)]'
                      : 'bg-white border border-neutral-300 text-neutral-700 hover:border-[#A40E2B]/60 hover:text-[#A40E2B]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* MOBILE ONLY: Always-Mounted Category Rails Inside Fixed Height Container (Zero Remount / Zero Image Jump on Tab Switch!) */}
          <div className="lg:hidden mt-2">
            <div className="relative h-[164px]">
              {TABLE_CATEGORIES.map((cat) => {
                const isActiveCat = cat.id === activeTableCategory;
                const dishes = dishesByCategory[cat.id] ?? [];
                return (
                  <div
                    key={cat.id}
                    aria-hidden={!isActiveCat}
                    className={`absolute inset-0 flex items-stretch gap-2.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-0.5 px-0.5 transition-opacity duration-200 ${
                      isActiveCat
                        ? 'opacity-100 z-10 pointer-events-auto'
                        : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    {dishes.map((dish) => {
                      const qty = dishQuantities[dish.id] || 0;
                      const popSeq = badgePopSeq[dish.id] || 0;
                      return (
                        <div
                          key={dish.id}
                          className={`w-[138px] h-[154px] shrink-0 snap-start rounded-2xl bg-white border p-2.5 flex flex-col justify-between shadow-[0_4px_14px_rgba(24,10,6,0.06)] transition-colors ${
                            qty > 0 ? 'border-[#B50D2C]/40' : 'border-neutral-200/85'
                          }`}
                        >
                          <div
                            ref={(el) => {
                              mobileThumbRefs.current[dish.id] = el;
                            }}
                            className="relative mx-auto w-[62px] h-[62px] shrink-0 mb-0.5"
                          >
                            <Image
                              src={dish.plateImg}
                              alt={dish.fullName}
                              fill
                              unoptimized
                              loading="eager"
                              sizes="256px"
                              referrerPolicy="no-referrer"
                              className="object-contain drop-shadow-sm select-none pointer-events-none"
                            />
                            {/* Always-mounted qty badge (opacity/scale only, pops on repeat add, zero shift) */}
                            <span
                              key={`m-badge-${popSeq}`}
                              className={`absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B50D2C] text-white font-wide text-[10px] font-extrabold inline-flex items-center justify-center shadow tabular-nums transition-opacity duration-200 pointer-events-none ${
                                qty > 0 ? 'opacity-100 animate-badge-pop' : 'opacity-0'
                              }`}
                              aria-hidden={qty === 0}
                            >
                              {qty}
                            </span>
                          </div>

                          <h3
                            className={`font-display text-[13.5px] uppercase tracking-wide leading-tight truncate transition-colors duration-200 ${
                              qty > 0 ? 'text-[#B50D2C]' : 'text-[#1A0805]'
                            }`}
                          >
                            {dish.fullName}
                          </h3>

                          {/* Bottom row: Price + Circular '+' OR compact '- qty +' stepper with generous ≥44px touch targets */}
                          <div className="flex items-center justify-between gap-1 -mb-1">
                            <span className="font-wide text-[12.5px] font-extrabold text-[#1A0805] tabular-nums shrink-0">
                              {formatINR(dish.price)}
                            </span>

                            {qty === 0 ? (
                              <button
                                type="button"
                                tabIndex={isActiveCat ? 0 : -1}
                                onClick={(e) =>
                                  handleAddWithToss(dish, 'mobile', e.currentTarget)
                                }
                                className="-mr-2 w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer shrink-0 group active:scale-90 transition-transform"
                                aria-label={`Add ${dish.fullName} to your table`}
                              >
                                <span className="w-8 h-8 rounded-full border border-neutral-300 group-hover:border-[#B50D2C] group-active:bg-[#1A0805] group-active:text-white text-[#1A0805] inline-flex items-center justify-center transition-colors">
                                  <Plus className="w-3.5 h-3.5" />
                                </span>
                              </button>
                            ) : (
                              <div className="-mr-1.5 inline-flex items-center">
                                <button
                                  type="button"
                                  tabIndex={isActiveCat ? 0 : -1}
                                  onClick={() => handleRemoveWithReverse(dish)}
                                  className="w-9 h-11 inline-flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                                  aria-label={`Remove one ${dish.fullName}`}
                                >
                                  <span className="w-7 h-7 rounded-full border border-[#B50D2C]/40 bg-[#FDF2F4] text-[#B50D2C] inline-flex items-center justify-center">
                                    <Minus className="w-3 h-3" />
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  tabIndex={isActiveCat ? 0 : -1}
                                  onClick={(e) =>
                                    handleAddWithToss(dish, 'mobile', e.currentTarget)
                                  }
                                  className="w-9 h-11 inline-flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                                  aria-label={`Add another ${dish.fullName}`}
                                >
                                  <span className="w-7 h-7 rounded-full bg-[#1A0805] text-white shadow inline-flex items-center justify-center">
                                    <Plus className="w-3 h-3" />
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Mobile Sticky Total Strip (Item Count + Animated Total + Safe-Area Padding + Disabled CTA When Empty) */}
            <div className="sticky bottom-2 z-30 mt-2 rounded-2xl bg-[#FDF7EE]/98 backdrop-blur-md border border-[#E8DAC6] px-3.5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2.5 shadow-[0_8px_24px_rgba(32,14,8,0.12)]">
              <div className="shrink-0 min-w-[106px]">
                <div className="flex items-center gap-2 min-h-[16px]">
                  <span className="font-wide text-[9px] font-extrabold tracking-[0.16em] uppercase text-neutral-600 tabular-nums">
                    TOTAL · {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearWithUndo}
                    tabIndex={totalItems > 0 ? 0 : -1}
                    aria-hidden={totalItems === 0}
                    className={`min-h-[24px] px-1 text-[9px] font-wide font-extrabold uppercase text-[#B50D2C] underline underline-offset-2 cursor-pointer transition-opacity duration-200 ${
                      totalItems > 0 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    CLEAR
                  </button>
                </div>
                <div className="font-display text-[1.65rem] leading-none text-[#B50D2C] tabular-nums mt-0.5">
                  {formatINR(animatedTotal)}
                </div>
              </div>

              <button
                type="button"
                disabled={totalItems === 0}
                aria-disabled={totalItems === 0}
                onClick={() => scrollToSection('booking')}
                className={`flex-1 max-w-[228px] min-h-[44px] py-2 pl-3.5 pr-1.5 rounded-full font-wide text-[9.5px] font-extrabold tracking-[0.08em] uppercase inline-flex items-center justify-between gap-2 transition-all ${
                  totalItems === 0
                    ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed shadow-none'
                    : 'bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] active:scale-95 shadow-[0_6px_16px_rgba(255,208,38,0.36)] cursor-pointer'
                }`}
              >
                <span className="truncate">
                  {totalItems === 0 ? 'TAP + TO ADD DISHES' : 'ORDER WITH MY BOOKING'}
                </span>
                <span
                  className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 ${
                    totalItems === 0
                      ? 'bg-neutral-300 text-neutral-500'
                      : 'bg-[#B50D2C] text-[#FFD026]'
                  }`}
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>

          {/* DESKTOP ONLY: Stacked Editorial Dish Rows (Matches Desktop 00:11–00:16) */}
          <div className="hidden lg:block mt-5 divide-y divide-neutral-200/80 border-t border-neutral-200/80">
            {visibleDishes.map((dish) => {
              const qty = dishQuantities[dish.id] || 0;
              const popSeq = badgePopSeq[dish.id] || 0;
              return (
                <div
                  key={dish.id}
                  className="py-4 flex items-center gap-4 group"
                >
                  <div
                    ref={(el) => {
                      desktopThumbRefs.current[dish.id] = el;
                    }}
                    className="relative w-16 h-16 shrink-0"
                  >
                    <Image
                      src={dish.plateImg}
                      alt={dish.fullName}
                      fill
                      unoptimized
                      loading="eager"
                      sizes="256px"
                      referrerPolicy="no-referrer"
                      className="object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
                    />
                    <span
                      key={`d-badge-${popSeq}`}
                      className={`absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B50D2C] text-white font-wide text-[10px] font-extrabold inline-flex items-center justify-center shadow tabular-nums transition-opacity duration-200 pointer-events-none ${
                        qty > 0 ? 'opacity-100 animate-badge-pop' : 'opacity-0'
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
                    <p className="mt-0.5 text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                      {dish.shortDesc}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-display text-2xl text-[#1A0805] tabular-nums">
                      {formatINR(dish.price)}
                    </span>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={(e) => handleAddWithToss(dish, 'desktop', e.currentTarget)}
                        className="w-11 h-11 rounded-full border border-neutral-300 hover:border-[#A40E2B] hover:bg-[#A40E2B] hover:text-white text-[#1A0805] inline-flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                        aria-label={`Add ${dish.fullName} to your table`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="inline-flex items-center rounded-full border border-neutral-300 bg-[#FAF6F0] p-0.5">
                        <button
                          type="button"
                          onClick={() => handleRemoveWithReverse(dish)}
                          className="w-10 h-10 rounded-full hover:bg-[#B50D2C]/10 text-[#B50D2C] inline-flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                          aria-label={`Remove one ${dish.fullName}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-wide text-xs font-extrabold text-[#1A0805] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleAddWithToss(dish, 'desktop', e.currentTarget)}
                          className="w-10 h-10 rounded-full bg-[#1A0805] hover:bg-[#A40E2B] text-white inline-flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                          aria-label={`Add another ${dish.fullName}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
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
                    onClick={handleClearWithUndo}
                    className="text-white/90 hover:text-[#FFD026] underline underline-offset-4 cursor-pointer"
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
                <div className="py-8 text-center text-xs text-neutral-600">
                  No dishes selected yet. Tap + on any dish to toss plates onto your table.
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
                        className="w-8 h-8 rounded-full border border-neutral-300 hover:border-[#9E132B] hover:text-[#9E132B] text-neutral-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                        aria-label={`Remove one ${line.name}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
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
                <span className="font-wide text-[11px] font-extrabold tracking-[0.18em] uppercase text-neutral-700">
                  TOTAL
                </span>
                <span className="font-display text-4xl text-[#B50D2C] tabular-nums">
                  {formatINR(animatedTotal)}
                </span>
              </div>

              <button
                type="button"
                disabled={totalItems === 0}
                aria-disabled={totalItems === 0}
                onClick={() => scrollToSection('booking')}
                className={`w-full min-h-[48px] py-3 px-4 rounded-full font-wide text-[11px] font-extrabold tracking-[0.1em] uppercase inline-flex items-center justify-between transition-all ${
                  totalItems === 0
                    ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed shadow-none'
                    : 'bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] active:scale-95 shadow-[0_8px_20px_rgba(255,208,38,0.38)] cursor-pointer'
                }`}
              >
                <span className="pl-2">
                  {totalItems === 0 ? 'ADD DISHES TO ORDER' : 'ORDER WITH MY BOOKING'}
                </span>
                <span
                  className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 ${
                    totalItems === 0
                      ? 'bg-neutral-300 text-neutral-500'
                      : 'bg-[#B50D2C] text-[#FFD026]'
                  }`}
                >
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
