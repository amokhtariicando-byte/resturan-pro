'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, Check, Star } from 'lucide-react';
import {
  COMBO_DEALS,
  CRAVING_CATEGORIES,
  formatINR,
  type CravingCategory,
} from '@/lib/wok-data';
import { useTableOrder } from '@/context/TableOrderContext';
import { KitchenAtmosphereCanvas } from '@/components/KitchenAtmosphereCanvas';

export function KitchenAndCombos() {
  const {
    comboQuantities,
    addCombo,
    decrementCombo,
    showToast,
    setActiveTableCategory,
    jumpToMenuChapter,
    scrollToSection,
  } = useTableOrder();

  const handleCravingClick = (item: CravingCategory) => {
    if (item.targetSection === 'set-table' && item.tableCategory) {
      setActiveTableCategory(item.tableCategory);
      scrollToSection('set-table');
    } else if (item.targetSection === 'menu-book' && item.menuChapter !== undefined) {
      jumpToMenuChapter(item.menuChapter);
    } else {
      scrollToSection(item.targetSection);
    }
  };

  return (
    <section id="the-kitchen" className="bg-white pt-4 pb-14 sm:pb-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        {/* CHOOSE BY CRAVING ROW (Exact match to Mobile 00:17–00:19 & Desktop 00:17–00:19) */}
        <div className="mb-8 sm:mb-12">
          <div className="flex items-baseline gap-2.5 mb-5">
            <span className="text-sm sm:text-base font-bold text-[#E14A1E] leading-none">菜单</span>
            <span className="font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.22em] uppercase text-neutral-500">
              CHOOSE BY
            </span>
            <span className="font-display text-2xl sm:text-3xl text-[#B50D2C] leading-none lowercase tracking-tight">
              craving
            </span>
          </div>

          <div className="flex items-start gap-3.5 sm:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
            {CRAVING_CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleCravingClick(item)}
                className="group relative flex flex-col items-center text-center shrink-0 snap-start w-[114px] sm:w-[118px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B50D2C] rounded-2xl py-1"
              >
                <span className="absolute top-0 right-1 font-wide text-[9px] font-bold text-neutral-400 tabular-nums">
                  {item.indexLabel}
                </span>

                <div className="relative w-[86px] h-[86px] sm:w-[88px] sm:h-[88px] transition-transform duration-300 group-hover:-translate-y-1.5">
                  <Image
                    src={item.image}
                    alt={item.label}
                    fill
                    sizes="90px"
                    referrerPolicy="no-referrer"
                    className={`drop-shadow-[0_10px_16px_rgba(32,14,4,0.18)] ${
                      item.image.endsWith('.png')
                        ? 'object-contain'
                        : 'object-cover rounded-2xl'
                    }`}
                  />
                </div>

                <span className="mt-2 font-display text-[19px] text-[#1A0805] group-hover:text-[#B50D2C] transition-colors leading-none whitespace-nowrap">
                  {item.label}
                </span>
                <span className="mt-1 font-wide text-[9px] font-bold tracking-[0.12em] uppercase text-neutral-600 whitespace-nowrap tabular-nums">
                  {item.metaLabel}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* THE KITCHEN FULL-WIDTH CINEMA BANNER (Mobile 00:18–00:21 & Desktop 00:18–00:21) */}
        <div className="relative rounded-[24px] sm:rounded-[36px] overflow-hidden bg-[#120705] min-h-[440px] sm:min-h-[540px] shadow-[0_24px_70px_rgba(20,8,4,0.28)]">
          {/* High-Res Wok Flame Cinema Backdrop + Subtle Ken Burns */}
          <div className="absolute inset-0 overflow-hidden">
            <Image
              src="/images/kitchen-wok-fire.jpg"
              alt="Chef tossing a blazing wok at The Wok kitchen"
              fill
              sizes="(max-width: 768px) 100vw, 1440px"
              referrerPolicy="no-referrer"
              className="object-cover object-center animate-ken-burns"
            />
          </div>

          {/* Live 2D Canvas Embers & Fire Atmosphere */}
          <div className="absolute inset-0 z-10 pointer-events-none">
            <KitchenAtmosphereCanvas mode="fire" />
          </div>

          {/* Calibrated Scrim */}
          <div
            className="absolute inset-0 z-10"
            style={{
              background:
                'linear-gradient(105deg, rgba(16,6,3,0.9) 0%, rgba(16,6,3,0.58) 52%, rgba(16,6,3,0.2) 100%)',
            }}
            aria-hidden="true"
          />

          {/* Overlay Copy */}
          <div className="relative z-20 p-6 sm:p-12 lg:p-16 pb-32 sm:pb-36 max-w-2xl">
            <div className="flex items-center gap-3 mb-2.5 sm:mb-3">
              <span className="w-6 sm:w-7 h-[1.5px] bg-[#FFD026]" aria-hidden="true" />
              <span className="font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.26em] uppercase text-[#FFD026]">
                THE KITCHEN
              </span>
            </div>

            <h2 className="font-display uppercase leading-[0.92] tracking-tight text-[2.15rem] sm:text-[clamp(2.8rem,5.4vw,4.5rem)] text-white">
              CLEAN FLAVOURS, FIERCE FIRE,
              <span className="block">
                <span className="text-[#FFD026]">HONEST</span> INGREDIENTS
              </span>
            </h2>

            <p className="mt-3 sm:mt-4 text-xs sm:text-[15px] text-[#F5EFE4]/85 max-w-md leading-relaxed">
              No clutter, no shortcuts. A seasoned wok, a hot flame, and ingredients that speak
              for themselves — filmed live on our line.
            </p>

            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('menu-book')}
                className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/12 hover:bg-[#FFD026] text-white hover:text-[#1A0805] border border-white/25 hover:border-[#FFD026] backdrop-blur-md font-wide text-[10px] sm:text-[11px] font-extrabold tracking-[0.15em] uppercase transition-all cursor-pointer"
              >
                <span>SEE THE MENU</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-5 sm:mt-6 flex items-center gap-2.5 text-[9.5px] sm:text-[10px] font-wide font-bold tracking-[0.22em] uppercase text-[#F5EFE4]/65">
              <span className="text-[#FFD026]">01</span>
              <span>FULL FLAME · LIVE FROM THE LINE</span>
            </div>
          </div>
        </div>

        {/* 4 COMBO CARDS OVERLAPPING THE BOTTOM EDGE: Swipeable Horizontal Carousel on Mobile (00:20–00:21), 4-Col Grid on Desktop */}
        <div className="relative z-30 -mt-24 sm:-mt-24 px-0.5 sm:px-6 flex lg:grid lg:grid-cols-4 gap-3.5 lg:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar pb-2">
          {COMBO_DEALS.map((combo) => {
            const addedCount = comboQuantities[combo.id] || 0;
            return (
              <article
                key={combo.id}
                className="w-[288px] sm:w-[300px] lg:w-auto shrink-0 snap-start rounded-2xl overflow-hidden bg-white border border-neutral-200/80 shadow-[0_18px_42px_rgba(24,10,6,0.12)] flex flex-col transition-transform duration-300 hover:-translate-y-1.5"
              >
                {/* Photo Header */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1A0805]">
                  <Image
                    src={combo.image}
                    alt={combo.title}
                    fill
                    sizes="(max-width: 640px) 280px, (max-width: 1024px) 300px, 25vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25"
                    aria-hidden="true"
                  />

                  {/* Top-Left Yellow Tag */}
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FFD026] text-[#1A0805] font-wide text-[9.5px] font-extrabold tracking-[0.12em] uppercase shadow">
                    {combo.badge}
                  </span>

                  {/* Bottom-Left Station Label + Bottom-Right Rating */}
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm text-white font-wide text-[9px] font-bold tracking-[0.16em] uppercase">
                    {combo.stationTag}
                  </span>

                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white text-[#1A0805] font-wide text-[10px] font-extrabold inline-flex items-center gap-1 shadow tabular-nums">
                    <span>{combo.rating}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-neutral-300">|</span>
                    <span className="text-neutral-500 font-semibold">{combo.reviews}</span>
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl text-[#1A0805] uppercase tracking-wide">
                      {combo.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#B50D2C]">
                      {combo.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-dashed border-neutral-200">
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="text-xs text-neutral-400 line-through">
                          {formatINR(combo.oldPrice)}
                        </span>
                        <span className="font-wide text-lg font-extrabold text-[#1A0805]">
                          {formatINR(combo.price)}
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full border border-emerald-500/60 bg-emerald-50 text-emerald-700 font-wide text-[10px] font-bold tabular-nums">
                        Save {formatINR(combo.saveAmount)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addCombo(combo.id);
                        showToast({
                          message: `Added ${combo.title} to your booking`,
                          tone: 'success',
                          actionLabel: 'Undo',
                          onAction: () => decrementCombo(combo.id),
                        });
                      }}
                      className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl font-wide text-[11px] font-extrabold tracking-[0.08em] inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                        addedCount > 0
                          ? 'bg-[#B50D2C] text-white'
                          : 'bg-[#FAF6F0] hover:bg-[#1A0805] text-[#1A0805] hover:text-[#FFD026] border border-neutral-300'
                      }`}
                    >
                      {addedCount > 0 ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to booking ({addedCount})</span>
                        </>
                      ) : (
                        <>
                          <span>Add to my booking</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
