'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, Menu, X, UtensilsCrossed } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from '@/components/BrandMark';
import { useTableOrder } from '@/context/TableOrderContext';

const NAV_LINKS = [
  { id: 'hero-table', label: 'HOME' },
  { id: 'cocktails', label: 'COCKTAILS' },
  { id: 'menu-book', label: 'MENU' },
  { id: 'the-kitchen', label: 'KITCHEN' },
];

export function Navbar() {
  const { scrollToSection, setSeat3DModalOpen, totalItems } = useTableOrder();
  const [activeNav, setActiveNav] = useState('hero-table');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Track active section efficiently with IntersectionObserver (no per-frame DOM reads)
  useEffect(() => {
    const ids = ['hero-table', 'set-table', 'the-kitchen', 'dining-strips', 'menu-book', 'booking', 'cocktails'];
    const mapToNav = (id: string) => {
      if (id === 'cocktails') return 'cocktails';
      if (id === 'menu-book') return 'menu-book';
      if (id === 'the-kitchen' || id === 'dining-strips') return 'the-kitchen';
      return 'hero-table';
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(mapToNav(entry.target.id));
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      {/* Desktop Floating Crimson Pill Bar + Mobile Floating Crimson Capsule Nav */}
      <header className="fixed top-2 md:top-4 inset-x-0 z-50 px-2.5 md:px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto pointer-events-auto">
          {/* Desktop Bar */}
          <div className="hidden md:flex items-center justify-between gap-6 px-4 py-2 rounded-full bg-[#8D1225]/95 backdrop-blur-md border border-[#FFD026]/45 shadow-[0_14px_38px_rgba(20,4,8,0.45)]">
            <button
              type="button"
              onClick={() => handleNavClick('hero-table')}
              className="pl-2 pr-1 flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD026] rounded-full cursor-pointer"
              aria-label="The Wok Home"
            >
              <BrandMark size="sm" />
            </button>

            <nav className="flex items-center gap-1 lg:gap-2" aria-label="Main navigation">
              {NAV_LINKS.map((link) => {
                const isActive = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNavClick(link.id)}
                    className={`px-4 py-1.5 rounded-full font-wide text-[11px] tracking-[0.14em] uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#FFD026] text-[#1A0805] font-extrabold shadow-[0_2px_12px_rgba(255,208,38,0.45)]'
                        : 'text-[#F5EFE4]/90 hover:text-white font-bold'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSeat3DModalOpen(true)}
                className="px-4 py-1.5 rounded-full border border-[#F5EFE4]/55 text-[#F5EFE4] hover:border-[#FFD026] hover:text-[#FFD026] font-wide text-[11px] font-bold tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                BOOK IN 3D
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('booking')}
                className="pl-4 pr-1.5 py-1.5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[11px] font-extrabold tracking-[0.1em] uppercase inline-flex items-center gap-2.5 transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_16px_rgba(255,208,38,0.35)]"
              >
                <span>BOOK A TABLE</span>
                <span className="w-6 h-6 rounded-full bg-[#9E132B] text-[#FFD026] inline-flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Floating Crimson Capsule Nav (Matches Mobile 00:02–00:10, ≥44px touch targets) */}
          <div className="flex md:hidden items-center justify-between pl-3.5 pr-1 h-[48px] rounded-full bg-[#8D1225]/92 backdrop-blur-md border border-[#FFD026]/35 shadow-[0_10px_28px_rgba(20,4,8,0.42)]">
            <button
              type="button"
              onClick={() => handleNavClick('hero-table')}
              className="min-h-[44px] flex items-center shrink-0 cursor-pointer active:scale-95 transition-transform"
              aria-label="The Wok Home"
            >
              <BrandMark size="md" className="scale-[0.84] origin-left" />
            </button>

            <div className="flex items-center gap-1">
              {totalItems > 0 && (
                <button
                  type="button"
                  onClick={() => handleNavClick('set-table')}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-full inline-flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  aria-label={`View your table order (${totalItems} items)`}
                >
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFD026] text-[#1A0805] font-wide text-[10px] font-extrabold tabular-nums">
                    <UtensilsCrossed className="w-3 h-3" />
                    <span>{totalItems}</span>
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                className="w-11 h-11 rounded-full text-white inline-flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                <span className="w-8 h-8 rounded-full border border-white/45 bg-white/12 inline-flex items-center justify-center">
                  {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Down Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 top-[64px] z-50 md:hidden rounded-3xl bg-[#7C0E20]/98 backdrop-blur-xl border border-[#FFD026]/35 p-5 shadow-2xl"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`w-full text-left px-4 py-3 rounded-2xl font-display text-2xl tracking-wide transition-colors cursor-pointer ${
                    activeNav === link.id
                      ? 'bg-[#FFD026] text-[#1A0805]'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('set-table')}
                className="w-full text-left px-4 py-3 rounded-2xl font-display text-2xl tracking-wide text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                SET YOUR TABLE {totalItems > 0 ? `(${totalItems})` : ''}
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSeat3DModalOpen(true);
                }}
                className="py-3 px-3 rounded-full border border-[#F5EFE4]/60 text-white font-wide text-xs font-bold uppercase tracking-wider text-center cursor-pointer"
              >
                BOOK IN 3D
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('booking')}
                className="py-3 px-3 rounded-full bg-[#FFD026] text-[#1A0805] font-wide text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>BOOK TABLE</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
