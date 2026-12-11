'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MOOD_NIGHTS, OFFER_SLIDES } from '@/lib/wok-data';
import { useTableOrder } from '@/context/TableOrderContext';

export function OffersAndMoods() {
  const { scrollToSection } = useTableOrder();

  // Offers Slider State (defaults to slide 1: Dim Sum Brunch Feast matching 06-offers.png)
  const [offerIdx, setOfferIdx] = useState(1);
  const [offerPaused, setOfferPaused] = useState(false);

  // Every Night Has a Mood Active Card State (hovered on desktop or tapped on mobile)
  const [activeMoodKey, setActiveMoodKey] = useState<string | null>(null);

  useEffect(() => {
    if (offerPaused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setOfferIdx((i) => (i + 1) % OFFER_SLIDES.length);
    }, 7800);
    return () => window.clearInterval(timer);
  }, [offerPaused]);

  const currentOffer = OFFER_SLIDES[offerIdx];

  return (
    <section className="bg-white py-8 sm:py-16 lg:py-20 px-3 sm:px-8 lg:px-12 space-y-12 sm:space-y-20 overflow-hidden">
      {/* PART 1: OFFERS SLIDER (Mobile 00:45–00:47 & Desktop 00:45–00:47) */}
      <div
        className="max-w-[1160px] mx-auto"
        onMouseEnter={() => setOfferPaused(true)}
        onMouseLeave={() => setOfferPaused(false)}
      >
        <div className="relative">
          {/* Left / Right Circular Navigation Arrows (Desktop edge, Mobile subtle inside edge) */}
          <button
            type="button"
            onClick={() =>
              setOfferIdx((i) => (i - 1 + OFFER_SLIDES.length) % OFFER_SLIDES.length)
            }
            className="hidden sm:inline-flex absolute -left-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-[#F5EFE4] hover:bg-[#FFD026] text-[#59091A] shadow-lg items-center justify-center transition-colors cursor-pointer"
            aria-label="Previous offer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setOfferIdx((i) => (i + 1) % OFFER_SLIDES.length)}
            className="hidden sm:inline-flex absolute -right-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-[#F5EFE4] hover:bg-[#FFD026] text-[#59091A] shadow-lg items-center justify-center transition-colors cursor-pointer"
            aria-label="Next offer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Rounded Crimson Wood-Burst Promo Card */}
          <div
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) (e.currentTarget as HTMLDivElement).dataset.swipeX = String(t.clientX);
            }}
            onTouchEnd={(e) => {
              const startX = Number((e.currentTarget as HTMLDivElement).dataset.swipeX || '0');
              const endX = e.changedTouches[0]?.clientX ?? startX;
              const dx = endX - startX;
              if (dx < -36) setOfferIdx((i) => (i + 1) % OFFER_SLIDES.length);
              else if (dx > 36) setOfferIdx((i) => (i - 1 + OFFER_SLIDES.length) % OFFER_SLIDES.length);
            }}
            className="relative rounded-[22px] sm:rounded-[34px] overflow-hidden crimson-wood-burst text-white shadow-[0_26px_70px_rgba(72,6,18,0.34)] min-h-[535px] sm:min-h-[410px] lg:min-h-[450px]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentOffer.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-6 p-5 sm:p-10 lg:p-14 min-h-[535px] sm:min-h-[410px] lg:min-h-[450px]"
              >
                {/* Top-Right Circular Promo Discount Stamp (Mobile top-right corner matches 00:45-00:47) */}
                <div className="md:hidden absolute top-4 right-3 z-30 w-[78px] h-[78px] rounded-full bg-[#5C0616]/90 border-2 border-[#FFD026]/80 p-1 shadow-xl rotate-6 flex items-center justify-center">
                  <div className="w-full h-full rounded-full border border-dashed border-[#FFD026]/65 flex flex-col items-center justify-center text-center leading-tight">
                    <span className="font-wide text-[6.5px] font-bold tracking-wider uppercase text-white/90">
                      {currentOffer.badgeTop}
                    </span>
                    <span className="font-display text-base text-[#FFD026] leading-none my-0.5">
                      {currentOffer.badgeMain}
                    </span>
                    <span className="font-wide text-[6.5px] font-extrabold tracking-wider uppercase text-white">
                      {currentOffer.badgeSub}
                    </span>
                  </div>
                </div>

                {/* Left Copy Stack */}
                <div className="md:col-span-6 relative z-20 flex flex-col items-start">
                  <div className="mb-2.5">
                    <div className="font-display text-base sm:text-lg tracking-wider leading-none text-white">
                      THE WOK
                    </div>
                    <div className="font-wide text-[7.5px] sm:text-[8px] font-bold tracking-[0.26em] uppercase text-[#FFD026]">
                      CHINESE KITCHEN
                    </div>
                  </div>

                  <span className="font-script text-[1.7rem] sm:text-4xl text-[#FFD026] -rotate-2 leading-none">
                    {currentOffer.kickerScript}
                  </span>

                  <h3 className="mt-0.5 font-display uppercase leading-[0.86] text-[3.4rem] sm:text-[clamp(3.6rem,6.4vw,5.4rem)] text-white tracking-tight">
                    {currentOffer.headlineTop}
                  </h3>
                  <div className="font-display uppercase leading-[0.94] text-[2.1rem] sm:text-[clamp(2.2rem,4.4vw,3.7rem)] text-[#FFD026] tracking-tight">
                    {currentOffer.headlineYellow}
                  </div>

                  <div className="mt-2 inline-block font-script text-lg sm:text-2xl text-white border-b-2 border-[#FFD026] pb-0.5 -rotate-1">
                    {currentOffer.schedule}
                  </div>

                  {/* Desktop CTA Row */}
                  <div className="hidden md:flex mt-6 flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={() => scrollToSection(currentOffer.ctaAction)}
                      className="px-7 py-3 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-xs font-extrabold tracking-[0.14em] uppercase shadow-[0_10px_24px_rgba(0,0,0,0.3)] transition-transform active:scale-95 cursor-pointer"
                    >
                      {currentOffer.ctaLabel}
                    </button>

                    <div className="leading-tight -rotate-2">
                      <div className="font-display text-xl text-[#FFD026] leading-none">
                        24/7
                      </div>
                      <div className="font-script text-base text-white/90 leading-none">
                        {currentOffer.deliveryNote}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right / Center-Bottom Circular Food Flat-Lay + Dashed Promo Seal */}
                <div className="md:col-span-6 relative flex flex-col items-center justify-center py-2">
                  {/* Dotted Orbit Circle */}
                  <div
                    className="absolute w-[278px] h-[278px] sm:w-[335px] sm:h-[335px] rounded-full border border-dashed border-[#FFD026]/35 pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Top-Down Dish Plate */}
                  <div className="relative w-[245px] h-[245px] sm:w-[290px] sm:h-[290px] lg:w-[320px] lg:h-[320px] drop-shadow-[0_24px_40px_rgba(20,2,6,0.55)]">
                    <Image
                      src={currentOffer.plateImg}
                      alt={currentOffer.headlineTop}
                      fill
                      loading="eager"
                      sizes="256px"
                      referrerPolicy="no-referrer"
                      className="object-contain rounded-full"
                    />
                  </div>

                  {/* Desktop Circular Promo Discount Stamp */}
                  <div className="hidden md:flex absolute top-2 right-2 w-28 h-28 rounded-full bg-[#5C0616]/90 border-2 border-[#FFD026]/80 p-1.5 shadow-xl rotate-6 items-center justify-center">
                    <div className="w-full h-full rounded-full border border-dashed border-[#FFD026]/65 flex flex-col items-center justify-center text-center leading-tight">
                      <span className="font-wide text-[9px] font-bold tracking-widest uppercase text-white/90">
                        {currentOffer.badgeTop}
                      </span>
                      <span className="font-display text-2xl text-[#FFD026] leading-none my-0.5">
                        {currentOffer.badgeMain}
                      </span>
                      <span className="font-wide text-[9px] font-extrabold tracking-widest uppercase text-white">
                        {currentOffer.badgeSub}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mobile Bottom CTA Bar (Matches Mobile 00:45–00:47: ORDER NOW pill bottom-left + URL bottom-right) */}
                <div className="md:hidden relative z-20 flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => scrollToSection(currentOffer.ctaAction)}
                    className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[11px] font-extrabold tracking-[0.14em] uppercase shadow-[0_10px_24px_rgba(0,0,0,0.3)] transition-transform active:scale-95 cursor-pointer"
                  >
                    {currentOffer.ctaLabel}
                  </button>
                  <span className="font-wide text-[8.5px] font-bold tracking-[0.2em] uppercase text-[#FFD026]/85">
                    WWW.THEWOK.EXAMPLE
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            <span className="hidden md:block absolute bottom-4 right-7 font-wide text-[9px] font-bold tracking-[0.22em] uppercase text-[#FFD026]/80">
              WWW.THEWOK.EXAMPLE
            </span>
          </div>
        </div>

        {/* Dot Indicators (≥44px hit height) */}
        <div className="mt-2 flex items-center justify-center gap-0.5" role="tablist" aria-label="Offers slides">
          {OFFER_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === offerIdx}
              onClick={() => setOfferIdx(idx)}
              className="min-h-[44px] min-w-[36px] inline-flex items-center justify-center cursor-pointer"
              aria-label={`View offer ${idx + 1}: ${s.headlineTop}`}
            >
              <span
                className={`h-2 rounded-full transition-all ${
                  idx === offerIdx
                    ? 'w-9 bg-[#B50D2C]'
                    : 'w-2.5 bg-[#B50D2C]/30 hover:bg-[#B50D2C]/55'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* PART 2: EVERY NIGHT HAS A MOOD (Mobile 00:48–00:52 & Desktop 00:48–00:52) */}
      <div className="max-w-[1380px] mx-auto rounded-[24px] sm:rounded-[38px] bg-[#B50D2C] text-white py-9 sm:py-14 min-h-[455px] sm:min-h-0 overflow-hidden shadow-[0_26px_70px_rgba(110,8,28,0.28)]">
        {/* Header Row */}
        <div className="px-5 sm:px-12 flex flex-col lg:flex-row lg:items-baseline gap-1.5 lg:gap-6 mb-5 sm:mb-10">
          <span className="font-wide text-[10px] sm:text-sm font-extrabold tracking-[0.2em] uppercase text-[#FFD026] shrink-0">
            AT THE BAR THIS WEEK
          </span>
          <h2 className="font-wide font-black uppercase leading-[0.95] tracking-tight text-[1.75rem] sm:text-[clamp(2.4rem,4.8vw,3.9rem)] text-white">
            EVERY NIGHT HAS A MOOD.
          </h2>
        </div>

        {/* Seamless Auto-Scrolling Strip of Tilted Photo Cards */}
        <div className="relative overflow-hidden py-4 sm:py-6">
          <div
            className={`flex w-max animate-marquee-slow ${
              activeMoodKey ? 'marquee-paused' : ''
            }`}
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-start gap-5 sm:gap-7 px-3 shrink-0">
                {MOOD_NIGHTS.map((card) => {
                  const uniqueKey = `${dup}-${card.id}`;
                  const isOpen = activeMoodKey === uniqueKey;

                  return (
                    <article
                      key={uniqueKey}
                      role="button"
                      tabIndex={0}
                      aria-expanded={isOpen}
                      aria-label={`${card.title} (${card.whenLabel})`}
                      onMouseEnter={() => setActiveMoodKey(uniqueKey)}
                      onMouseLeave={() => setActiveMoodKey(null)}
                      onClick={() =>
                        setActiveMoodKey((prev) => (prev === uniqueKey ? null : uniqueKey))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveMoodKey((prev) => (prev === uniqueKey ? null : uniqueKey));
                        }
                      }}
                      style={{
                        transform: isOpen
                          ? 'rotate(0deg) translateY(-8px)'
                          : `rotate(${card.tiltDeg}deg)`,
                        transition: 'transform 0.36s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      className="w-[256px] sm:w-[300px] shrink-0 rounded-2xl overflow-hidden bg-white text-[#1A0805] shadow-[0_18px_40px_rgba(32,4,10,0.3)] cursor-pointer select-none"
                    >
                      {/* Photo + Day Pill */}
                      <div className="relative aspect-[4/3.6] sm:aspect-[4/3.2] w-full overflow-hidden bg-[#1A0805]">
                        <Image
                          src={card.image}
                          alt={card.title}
                          fill
                          loading="eager"
                          sizes="300px"
                          referrerPolicy="no-referrer"
                          className={`object-cover transition-transform duration-500 ${
                            isOpen ? 'scale-105' : 'scale-100'
                          }`}
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                          aria-hidden="true"
                        />
                        <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#FFD026] text-[#1A0805] font-wide text-[9px] font-extrabold tracking-[0.14em] uppercase shadow">
                          {card.dayPill}
                        </span>
                      </div>

                      {/* White Title Bar + Round Arrow */}
                      <div className="px-4 py-3.5 flex items-center justify-between gap-2 bg-white">
                        <h3 className="font-display text-2xl sm:text-[26px] text-[#B50D2C] uppercase tracking-wide leading-none truncate">
                          {card.title}
                        </h3>
                        <span
                          className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 transition-colors duration-300 ${
                            isOpen
                              ? 'bg-[#B50D2C] text-white'
                              : 'bg-rose-50 text-[#B50D2C]'
                          }`}
                          aria-hidden="true"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>

                      {/* Expandable Details Drawer (exact screenshot 09-every-night-has-a-mood.png) */}
                      <div
                        className="grid transition-all duration-300 ease-out"
                        style={{
                          gridTemplateRows: isOpen ? '1fr' : '0fr',
                        }}
                      >
                        <div className="overflow-hidden">
                          <div className="px-4 pb-4 pt-2 border-t border-neutral-100">
                            <div className="flex items-center justify-between text-[11px] mb-1.5">
                              <span className="text-neutral-400 font-medium">When</span>
                              <span className="font-wide font-extrabold text-[#1A0805] tracking-wider uppercase">
                                {card.whenLabel}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-600 leading-relaxed">
                              {card.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
