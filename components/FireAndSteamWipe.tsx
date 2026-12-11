'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, MoveHorizontal } from 'lucide-react';
import { KitchenAtmosphereCanvas } from '@/components/KitchenAtmosphereCanvas';
import { useTableOrder } from '@/context/TableOrderContext';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function FireAndSteamWipe() {
  const { scrollToSection, setSeat3DModalOpen } = useTableOrder();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [wipePct, setWipePct] = useState(46);
  const wipePctRef = useRef(46);
  const targetPctRef = useRef(46);
  const [isDragging, setIsDragging] = useState(false);
  const userTouchedRef = useRef(false);

  // Calm autonomous sweep until touched + smooth rAF damping when user drags handle
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let visible = false;
    let rafId = 0;
    let startTime = performance.now();

    const tick = (now: number) => {
      if (!visible) {
        rafId = 0;
        return;
      }
      if (!userTouchedRef.current) {
        const elapsed = (now - startTime) * 0.00038;
        const next = 48 + Math.sin(elapsed) * 24;
        wipePctRef.current = next;
        targetPctRef.current = next;
        setWipePct(next);
      } else {
        const diff = targetPctRef.current - wipePctRef.current;
        if (Math.abs(diff) > 0.08) {
          wipePctRef.current += diff * 0.22;
          setWipePct(wipePctRef.current);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !rafId) {
          startTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { rootMargin: '120px' }
    );

    observer.observe(el);
    return () => {
      visible = false;
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = clamp(((clientX - rect.left) / rect.width) * 100, 6, 94);
    targetPctRef.current = pct;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      wipePctRef.current = pct;
      setWipePct(pct);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-action="cta"]')) return;
    userTouchedRef.current = true;
    try {
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    } catch {
      // fallback for browsers without pointer capture on touch
    }
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-action="cta"]')) return;
    const touch = e.touches[0];
    if (!touch) return;
    userTouchedRef.current = true;
    setIsDragging(true);
    updateFromClientX(touch.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    if (!touch) return;
    updateFromClientX(touch.clientX);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <section
      id="fire-and-steam"
      className="relative bg-white py-10 sm:py-16 overflow-hidden select-none"
    >
      {/* Top Oversized Kinetic Background Marquee (Screenshot 08-fire-and-steam.png & Mobile 00:53–00:56) */}
      <div className="w-full overflow-hidden -mb-5 sm:-mb-9 pointer-events-none" aria-hidden="true">
        <div className="flex w-max animate-marquee-slow">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-7 sm:gap-8 px-4 font-display italic uppercase text-[3.5rem] sm:text-[clamp(4.4rem,9vw,7.4rem)] leading-none tracking-tight whitespace-nowrap"
            >
              <span className="text-[#E04D1C]">FIRE</span>
              <span className="text-[#A40E2B]">&amp; STEAM</span>
              <span className="text-[#FFD026]">✦</span>
              <span className="text-outline-crimson">WOK HEI</span>
              <span className="text-[#FFD026]">✦</span>
              <span className="text-[#A40E2B]">DIM SUM</span>
              <span className="text-[#FFD026]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Split Wipe Frame */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-3 sm:px-8">
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          role="slider"
          tabIndex={0}
          aria-label="Drag handle to wipe between Fire station and Steam station"
          aria-valuemin={6}
          aria-valuemax={94}
          aria-valuenow={Math.round(wipePct)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              userTouchedRef.current = true;
              const next = clamp(targetPctRef.current - 5, 6, 94);
              targetPctRef.current = next;
              wipePctRef.current = next;
              setWipePct(next);
            } else if (e.key === 'ArrowRight') {
              userTouchedRef.current = true;
              const next = clamp(targetPctRef.current + 5, 6, 94);
              targetPctRef.current = next;
              wipePctRef.current = next;
              setWipePct(next);
            }
          }}
          className={`relative w-full h-[430px] sm:h-[520px] lg:h-[620px] rounded-[22px] sm:rounded-[34px] overflow-hidden bg-[#120705] shadow-[0_28px_72px_rgba(24,8,4,0.34)] touch-none ${
            isDragging ? 'cursor-ew-resize' : 'cursor-grab'
          }`}
        >
          {/* RIGHT BASE LAYER: 03 STEAM — BAMBOO, SLOW & SOFT */}
          <div className="absolute inset-0">
            <Image
              src="/images/kitchen-steam-dimsum.jpg"
              alt="Bamboo dim sum steam station at The Wok"
              fill
              sizes="(max-width: 768px) 100vw, 1380px"
              referrerPolicy="no-referrer"
              className="object-cover animate-ken-burns"
            />
            <div className="absolute inset-0 pointer-events-none">
              <KitchenAtmosphereCanvas mode="steam" />
            </div>
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30"
              aria-hidden="true"
            />

            {/* Bottom-Right STEAM Label */}
            <div className="absolute bottom-14 md:bottom-8 right-4 sm:right-10 text-right pointer-events-none">
              <div className="font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.2em] text-[#FFD026]">
                03
              </div>
              <div className="font-display italic uppercase text-4xl sm:text-7xl lg:text-8xl leading-[0.86] text-white drop-shadow-[0_6px_26px_rgba(255,255,255,0.45)]">
                STEAM
              </div>
              <div className="hidden sm:block mt-1 font-wide text-[10px] font-extrabold tracking-[0.24em] uppercase text-[#F5EFE4]/85">
                BAMBOO, SLOW &amp; SOFT
              </div>
            </div>
          </div>

          {/* LEFT CLIPPED LAYER: 02 FIRE — WOK HEI AT 400° */}
          <div
            className="absolute inset-0 will-change-[clip-path]"
            style={{ clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}
          >
            <Image
              src="/images/kitchen-wok-fire.jpg"
              alt="Wok fire station at 400 degrees"
              fill
              sizes="(max-width: 768px) 100vw, 1380px"
              referrerPolicy="no-referrer"
              className="object-cover animate-ken-burns"
            />
            <div className="absolute inset-0 pointer-events-none">
              <KitchenAtmosphereCanvas mode="fire" />
            </div>
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30"
              aria-hidden="true"
            />

            {/* Bottom-Left FIRE Label */}
            <div className="absolute bottom-14 md:bottom-8 left-4 sm:left-10 text-left pointer-events-none">
              <div className="font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.2em] text-[#FFD026]">
                02
              </div>
              <div className="font-display italic uppercase text-4xl sm:text-7xl lg:text-8xl leading-[0.86] text-[#FF6B1A] drop-shadow-[0_6px_26px_rgba(255,95,20,0.65)]">
                FIRE
              </div>
              <div className="hidden sm:block mt-1 font-wide text-[10px] font-extrabold tracking-[0.24em] uppercase text-[#F5EFE4]/85">
                WOK HEI AT 400°
              </div>
            </div>
          </div>

          {/* DESKTOP CENTER TOP BRAND OVERLAY ("TWO STATIONS. ONE KITCHEN.") */}
          <div className="hidden md:flex absolute top-10 inset-x-0 z-20 flex-col items-center text-center px-5 pointer-events-none">
            <h2 className="font-wide font-black uppercase leading-[0.95] tracking-tight text-4xl lg:text-[42px] text-white drop-shadow-lg">
              TWO STATIONS.
              <span className="block text-[#FFD026]">ONE KITCHEN.</span>
            </h2>
            <p className="mt-2 text-sm text-[#F5EFE4]/90 drop-shadow">
              Watch both stations fire up from your table.
            </p>
            <button
              type="button"
              data-action="cta"
              onClick={() => scrollToSection('booking')}
              className="pointer-events-auto mt-4 px-6 py-2.5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[11px] font-extrabold tracking-[0.14em] uppercase inline-flex items-center gap-2 shadow-[0_10px_28px_rgba(0,0,0,0.4)] transition-transform active:scale-95 cursor-pointer"
            >
              <span>BOOK A RESERVATION</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* MOBILE BOTTOM-CENTERED YELLOW CTA PILL (Exact match to Mobile 00:53–00:57, ≥44px height) */}
          <div className="md:hidden absolute bottom-3 inset-x-0 z-20 flex justify-center pointer-events-none">
            <button
              type="button"
              data-action="cta"
              onClick={() => scrollToSection('booking')}
              className="pointer-events-auto min-h-[44px] px-5 py-2.5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[10px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center gap-2 shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-transform active:scale-95 cursor-pointer"
            >
              <span>BOOK A RESERVATION</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* TOP-RIGHT FLOATING "PICK YOUR SEAT IN 3D" CARD (Desktop 00:53–00:56) */}
          <div className="hidden md:flex flex-col items-end absolute top-7 right-7 z-20 rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-4 text-right shadow-xl">
            <span className="font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#FFD026]">
              TONIGHT · FROM 6 PM
            </span>
            <span className="mt-0.5 font-wide text-sm font-extrabold text-white">
              Pick your seat in 3D
            </span>
            <button
              type="button"
              data-action="cta"
              onClick={() => setSeat3DModalOpen(true)}
              className="mt-2.5 min-h-[44px] px-4 py-2 rounded-full bg-white hover:bg-[#FFD026] text-[#1A0805] font-wide text-[10px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>EXPLORE THE VENUE</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* VERTICAL WIPE LINE & CIRCULAR DRAG HANDLE (48px handle) */}
          <div
            style={{ left: `${wipePct}%` }}
            className="absolute inset-y-0 z-30 -translate-x-1/2 pointer-events-none flex items-center justify-center"
          >
            <div className="w-[2px] h-full bg-white/95 shadow-[0_0_16px_rgba(0,0,0,0.65)]" />
            <div className="absolute w-12 h-12 rounded-full bg-white text-[#1A0805] shadow-[0_10px_28px_rgba(0,0,0,0.5)] flex items-center justify-center border-2 border-[#FFD026]/50">
              <MoveHorizontal className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Outlined Kinetic Marquee (Screenshot 08-fire-and-steam.png) */}
      <div className="w-full overflow-hidden -mt-4 sm:-mt-6 pointer-events-none" aria-hidden="true">
        <div className="flex w-max animate-marquee-reverse">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-8 px-4 font-display italic uppercase text-[clamp(3.2rem,8vw,6.4rem)] leading-none tracking-tight whitespace-nowrap"
            >
              <span className="text-outline-crimson">MADE TO ORDER</span>
              <span className="text-[#E04D1C]">✦</span>
              <span className="text-outline-crimson">SINCE THE FIRST FLAME</span>
              <span className="text-[#FFD026]">✦</span>
              <span className="text-outline-crimson">FIRE &amp; STEAM</span>
              <span className="text-[#E04D1C]">✦</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
