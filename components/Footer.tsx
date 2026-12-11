'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { RESTAURANT_INFO } from '@/lib/wok-data';
import { BrandMark } from '@/components/BrandMark';
import { useTableOrder } from '@/context/TableOrderContext';

export function Footer() {
  const { scrollToSection, setSeat3DModalOpen } = useTableOrder();

  return (
    <footer className="bg-white pt-3 px-3 sm:px-6 lg:px-8 pb-5">
      <div className="max-w-[1400px] mx-auto rounded-[22px] sm:rounded-[34px] bg-[#C11232] text-white px-5 sm:px-12 lg:px-14 pt-7 sm:pt-12 pb-6 sm:pb-9 shadow-[0_24px_70px_rgba(120,8,28,0.28)]">
        {/* Top Row: "Let's Raise a Glass Together." Left + THE WOK Logo Right (Exact match to Mobile 00:57–00:59 & Desktop 00:58–00:59) */}
        <div className="flex items-start justify-between gap-4 pb-5 sm:pb-8 border-b border-white/15">
          <h2 className="font-wide font-black tracking-tight leading-[1.02] text-[1.55rem] sm:text-[2.3rem] lg:text-[2.7rem]">
            <span className="block text-white">Let&apos;s</span>
            <span className="block">
              <span className="text-white">Raise a </span>
              <span className="text-[#F8B86A]">Glass</span>
            </span>
            <span className="block text-[#F8B86A]">Together.</span>
          </h2>

          <div className="flex flex-col items-end shrink-0 pt-0.5">
            <BrandMark size="sm" />
            <span className="mt-1 font-wide text-[7.5px] sm:text-[8.5px] font-bold tracking-[0.24em] uppercase text-white/75">
              BAR &amp; KITCHEN
            </span>
          </div>
        </div>

        {/* Columns: Mobile 2-col (EXPLORE | RESERVATIONS) + FIND US & Hours below; Desktop 4-col inline */}
        <div className="py-5 sm:py-8 grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-5 text-xs sm:text-[13px]">
          {/* EXPLORE */}
          <div className="lg:col-span-2">
            <h3 className="font-wide text-[9.5px] sm:text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#F8B86A] mb-2.5">
              EXPLORE
            </h3>
            <ul className="space-y-0.5 sm:space-y-2 text-[#F5EFE4] font-medium">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('menu-book')}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#FFD026] transition-colors cursor-pointer"
                >
                  Food menu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('cocktails')}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#FFD026] transition-colors cursor-pointer"
                >
                  Drinks
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('the-kitchen')}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#FFD026] transition-colors cursor-pointer"
                >
                  Offers
                </button>
              </li>
            </ul>
          </div>

          {/* RESERVATIONS */}
          <div className="lg:col-span-3">
            <h3 className="font-wide text-[9.5px] sm:text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#F8B86A] mb-2.5 sm:mb-3">
              RESERVATIONS
            </h3>
            <ul className="space-y-0.5 sm:space-y-2 text-[#F5EFE4] font-medium">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('booking')}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#FFD026] transition-colors cursor-pointer"
                >
                  Book a table
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setSeat3DModalOpen(true)}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#FFD026] transition-colors cursor-pointer"
                >
                  Book in 3D view
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('dining-strips')}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-[#FFD026] transition-colors cursor-pointer"
                >
                  Photo credits
                </button>
              </li>
            </ul>
          </div>

          {/* FIND US */}
          <div className="col-span-2 lg:col-span-4 space-y-2">
            <h3 className="font-wide text-[9.5px] sm:text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#F8B86A] mb-2.5">
              FIND US
            </h3>
            <p className="text-[#F5EFE4]/95 leading-relaxed">
              {RESTAURANT_INFO.address}
              <span className="block text-[#F5EFE4]/85">{RESTAURANT_INFO.city}</span>
            </p>
            <p className="text-[#F5EFE4]/95 tabular-nums">
              <a href={`mailto:${RESTAURANT_INFO.email}`} className="inline-flex items-center min-h-[44px] sm:min-h-0 hover:text-[#FFD026]">
                {RESTAURANT_INFO.email}
              </a>{' '}
              <span className="ml-2 text-[#F5EFE4]/90">{RESTAURANT_INFO.phone}</span>
            </p>
            <button
              type="button"
              onClick={() => scrollToSection('hero-table')}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 text-[#F5EFE4] hover:text-[#FFD026] font-semibold transition-colors cursor-pointer"
            >
              <span>Instagram</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* HOURS */}
          <div className="col-span-2 lg:col-span-3 space-y-1 text-[#F5EFE4]/90 lg:pt-6">
            <div>Mon · Closed</div>
            <div>Tue–Thu · 6:30 PM – 1 AM</div>
            <div>Fri–Sat · 6:30 PM – 2 AM</div>
            <div>Sun · 5 PM – 1 AM</div>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] sm:text-xs text-[#F5EFE4]/85 pb-[env(safe-area-inset-bottom)]">
          <p>© 2026 The Wok · Bar &amp; Kitchen. All rights reserved.</p>
          <p>Please drink responsibly.</p>
        </div>
      </div>
    </footer>
  );
}
