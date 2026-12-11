'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BOOKING_TIME_SLOTS,
  FLOOR_TABLES_3D,
  SEAT_ZONES,
  formatINR,
  type SeatZoneId,
} from '@/lib/wok-data';
import { getZoneName, useTableOrder } from '@/context/TableOrderContext';

interface DateChipOption {
  iso: string;
  dayShort: string;
  dateNum: string;
  monthShort: string;
  fullLabel: string;
  closed: boolean;
}

function buildUpcomingDates(): DateChipOption[] {
  const days: DateChipOption[] = [];
  const now = new Date();
  for (let i = 0; i < 8; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dow = d.getDay(); // 1 = Monday closed maintenance day example
    const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    const dateNum = String(d.getDate());
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    days.push({
      iso: d.toISOString().slice(0, 10),
      dayShort: dow === 1 && i !== 0 ? 'CLOSED' : dayShort,
      dateNum,
      monthShort,
      fullLabel: `${dayShort}, ${dateNum} ${monthShort}`,
      closed: dow === 1 && i !== 0,
    });
  }
  return days;
}

export function BookATable() {
  const {
    totalItems,
    totalAmount,
    preOrderLines,
    selectedZone,
    setSelectedZone,
    selectedTableId,
    setSelectedTableId,
    setSeat3DModalOpen,
    confirmedReservation,
    saveReservation,
    clearReservation,
    scrollToSection,
  } = useTableOrder();

  const dateOptions = useMemo(() => buildUpcomingDates(), []);
  const firstOpenDate = dateOptions.find((d) => !d.closed) ?? dateOptions[0];

  const [selectedDateIso, setSelectedDateIso] = useState(firstOpenDate.iso);
  const [selectedTime, setSelectedTime] = useState('8 PM');
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeDate = dateOptions.find((d) => d.iso === selectedDateIso) ?? firstOpenDate;
  const activeZoneObj = SEAT_ZONES.find((z) => z.id === selectedZone) ?? SEAT_ZONES[0];
  const activeTableObj = FLOOR_TABLES_3D.find((t) => t.id === selectedTableId);

  const handleZonePick = (zoneId: SeatZoneId) => {
    setSelectedZone(zoneId);
    const firstAvail = FLOOR_TABLES_3D.find((t) => t.zone === zoneId && !t.reserved);
    setSelectedTableId(firstAvail?.id ?? null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedPhone = guestPhone.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your name so our host can greet you.');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid contact phone number.');
      return;
    }
    setErrorMsg(null);
    const code = `WOK-${Math.floor(1000 + Math.random() * 9000)}`;
    saveReservation({
      code,
      dateLabel: activeDate.fullLabel,
      time: selectedTime,
      guests,
      zone: selectedZone,
      tableId: selectedTableId,
      name: trimmedName,
      phone: trimmedPhone,
      preOrderTotal: totalAmount,
      preOrderCount: totalItems,
      createdAt: new Date().toISOString(),
    });
  };

  const preOrderHeadline = useMemo(() => {
    if (totalItems === 0) return null;
    const names = preOrderLines.map((l) => `${l.qty > 1 ? `${l.qty} × ` : ''}${l.name}`).join(', ');
    return names;
  }, [preOrderLines, totalItems]);

  return (
    <section
      id="booking"
      className="bg-white py-6 sm:py-16 lg:py-22 px-3 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1340px] mx-auto rounded-[24px] sm:rounded-[34px] overflow-hidden bg-[#1D0B09] text-white shadow-[0_28px_80px_rgba(24,8,4,0.34)] border border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* LEFT PANEL (Desktop) / COMPACT PHOTO HEADER STRIP (Mobile 00:33–00:37) */}
          <div className="lg:col-span-5 relative h-[138px] sm:h-[210px] lg:h-auto lg:min-h-[600px] overflow-hidden flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZoneObj.id}
                initial={{ opacity: 0.35, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0"
              >
                <Image
                  src={activeZoneObj.image}
                  alt={activeZoneObj.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 540px"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>

            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1D0B09] via-[#1D0B09]/25 to-black/20"
              aria-hidden="true"
            />

            {/* Top-Left Slide Dots matching Mobile & Desktop 00:33–00:37 */}
            <div className="relative z-10 p-4 sm:p-6 flex items-center gap-1.5">
              {SEAT_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => handleZonePick(z.id)}
                  aria-label={`Preview ${z.name}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    z.id === selectedZone ? 'w-5 bg-[#FFD026]' : 'w-1.5 bg-white/55'
                  }`}
                />
              ))}
            </div>

            {/* DESKTOP ONLY: Crisp Cream "YOUR TABLE" Mini-Ticket Overlay (Matches Desktop 00:33–00:37) */}
            <div className="hidden lg:block relative z-10 p-6">
              <div className="relative rounded-xl bg-[#FBF6EE] text-[#1A0805] p-4 shadow-2xl border border-[#E5D7C4]">
                <div className="flex items-start justify-between border-b border-dashed border-[#D6C5AE] pb-2.5 mb-2.5">
                  <div>
                    <div className="font-wide text-[8px] font-extrabold tracking-[0.22em] uppercase text-[#B50D2C]">
                      THE WOK · BY THE SEA
                    </div>
                    <div className="font-display text-2xl tracking-wide uppercase leading-none mt-0.5">
                      {confirmedReservation ? confirmedReservation.name : guestName || 'YOUR TABLE'}
                    </div>
                  </div>
                  {confirmedReservation ? (
                    <motion.div
                      initial={{ scale: 1.4, rotate: -14, opacity: 0 }}
                      animate={{ scale: 1, rotate: -5, opacity: 1 }}
                      className="px-2.5 py-1 rounded border-2 border-[#B50D2C] bg-[#B50D2C] text-[#FFD026] font-wide text-[9px] font-black tracking-[0.16em] uppercase"
                    >
                      ✓ REQUESTED
                    </motion.div>
                  ) : (
                    <span className="text-[9px] font-wide font-bold uppercase tracking-widest text-neutral-400">
                      LIVE TICKET
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-[#3C221A] tabular-nums">
                  <span>
                    {confirmedReservation
                      ? `${confirmedReservation.dateLabel} · ${confirmedReservation.time}`
                      : `${activeDate.fullLabel} · ${selectedTime}`}
                  </span>
                  <span>
                    {confirmedReservation
                      ? `${confirmedReservation.guests} Guests · ${getZoneName(confirmedReservation.zone)}`
                      : `${guests} Guests · ${activeZoneObj.name}`}
                  </span>
                </div>

                {totalItems > 0 && (
                  <div className="mt-2 pt-2 border-t border-neutral-200 flex items-center justify-between text-[11px]">
                    <span className="text-neutral-500">
                      Pre-order ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className="font-wide font-extrabold text-[#B50D2C] tabular-nums">
                      {formatINR(totalAmount)}
                    </span>
                  </div>
                )}

                {confirmedReservation && (
                  <div className="mt-2 pt-2 border-t border-neutral-200 flex items-center justify-between text-[10px]">
                    <span className="text-emerald-700 font-bold">
                      Ref #{confirmedReservation.code} saved
                    </span>
                    <button
                      type="button"
                      onClick={clearReservation}
                      className="inline-flex items-center gap-1 text-neutral-500 hover:text-[#B50D2C] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Modify</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT PANEL (Desktop) / MAIN DARK FORM (Mobile 00:33–00:37) */}
          <div className="lg:col-span-7 px-4 pb-5 pt-2 sm:p-8 lg:p-9 flex flex-col justify-center">
            {/* Heading */}
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between mb-3.5 sm:mb-5">
              <h2 className="font-wide font-black text-[1.75rem] sm:text-4xl lg:text-[2.6rem] leading-none uppercase tracking-tight">
                BOOK A <span className="text-[#FFD026]">TABLE.</span>
              </h2>
              <span className="mt-1 lg:mt-0 font-wide text-[9px] sm:text-[10px] font-bold tracking-[0.22em] uppercase text-[#F5EFE4]/55">
                RESERVATIONS
              </span>
            </div>

            {/* Mobile Confirmation Banner (only appears after submitting on mobile) */}
            {confirmedReservation && (
              <div className="lg:hidden mb-3.5 rounded-xl bg-emerald-950/70 border border-[#FFD026]/55 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-wide text-[10px] font-black tracking-[0.14em] uppercase text-[#FFD026]">
                    ✓ REQUESTED · #{confirmedReservation.code}
                  </div>
                  <div className="text-[11px] text-[#F5EFE4]/85 truncate">
                    {confirmedReservation.dateLabel} · {confirmedReservation.time} ·{' '}
                    {confirmedReservation.guests} Guests · {getZoneName(confirmedReservation.zone)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearReservation}
                  className="text-[10px] font-wide font-bold uppercase text-white/75 underline shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              {/* 1. DATE CHIPS */}
              <div>
                <label className="block font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/55 mb-1.5">
                  DATE
                </label>
                <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {dateOptions.map((d) => {
                    const active = d.iso === selectedDateIso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        disabled={d.closed}
                        onClick={() => setSelectedDateIso(d.iso)}
                        className={`px-2.5 py-1.5 rounded-lg border text-center min-w-[56px] sm:min-w-[64px] transition-all shrink-0 tabular-nums ${
                          d.closed
                            ? 'border-white/5 bg-white/[0.02] text-white/30 cursor-not-allowed'
                            : active
                              ? 'border-[#FFD026] bg-[#FFD026] text-[#1A0805] font-extrabold shadow-[0_4px_14px_rgba(255,208,38,0.3)] cursor-pointer'
                              : 'border-white/12 bg-white/[0.04] hover:border-white/35 text-white cursor-pointer'
                        }`}
                      >
                        <div className="font-wide text-[8px] font-bold tracking-wider">
                          {d.dayShort}
                        </div>
                        <div className="font-display text-base sm:text-lg leading-tight">
                          {d.dateNum}
                        </div>
                        <div className="font-wide text-[7.5px] font-bold opacity-70">
                          {d.monthShort}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. TIME CHIPS (12-Hour Scrollable Pills Matching 00:33–00:37) */}
              <div>
                <label className="block font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/55 mb-1.5">
                  TIME
                </label>
                <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto lg:flex-wrap no-scrollbar pb-0.5">
                  {BOOKING_TIME_SLOTS.map((slot) => {
                    const active = slot === selectedTime;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`px-3 py-1.5 rounded-lg font-wide text-[10px] sm:text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#FFD026] text-[#1A0805] shadow'
                            : 'bg-white/[0.05] hover:bg-white/15 text-[#F5EFE4] border border-white/12'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. WHERE — 4 SEAT ZONE PHOTO TILES IN A SINGLE ROW (Matches Mobile & Desktop 00:33–00:37) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/55">
                    WHERE
                  </label>
                  {activeTableObj && (
                    <span className="font-wide text-[9.5px] font-bold text-[#FFD026]">
                      Seat: {activeTableObj.label}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                  {SEAT_ZONES.map((zone) => {
                    const active = zone.id === selectedZone;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => handleZonePick(zone.id)}
                        className={`group relative h-14 sm:h-[70px] rounded-lg overflow-hidden text-left border-2 transition-all cursor-pointer ${
                          active
                            ? 'border-[#FFD026] shadow-[0_0_0_1px_rgba(255,208,38,0.3)]'
                            : 'border-white/10 hover:border-white/35'
                        }`}
                      >
                        <Image
                          src={zone.image}
                          alt={zone.name}
                          fill
                          sizes="160px"
                          referrerPolicy="no-referrer"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
                        <div className="absolute bottom-1.5 left-1.5 right-1.5">
                          <div className="font-wide text-[8px] sm:text-[10px] font-extrabold text-white uppercase leading-tight truncate">
                            {zone.name}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. GUESTS + NAME ON ONE ROW (Mobile & Desktop) + PHONE */}
              <div className="grid grid-cols-[118px_1fr] sm:grid-cols-12 gap-2.5 sm:gap-3">
                <div className="sm:col-span-4">
                  <label className="block font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/55 mb-1">
                    GUESTS
                  </label>
                  <div className="h-10 rounded-lg bg-white/[0.06] border border-white/15 px-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="w-7 h-7 rounded hover:bg-white/15 inline-flex items-center justify-center text-white cursor-pointer"
                      aria-label="Decrease guests"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-display text-xl text-white tabular-nums leading-none">
                      {guests}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(20, g + 1))}
                      className="w-7 h-7 rounded hover:bg-white/15 inline-flex items-center justify-center text-white cursor-pointer"
                      aria-label="Increase guests"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-4">
                  <label
                    htmlFor="booking-name"
                    className="block font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/55 mb-1"
                  >
                    NAME
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.06] border border-white/15 focus:border-[#FFD026] focus:outline-none text-xs sm:text-sm text-white placeholder:text-white/30"
                  />
                </div>

                <div className="col-span-2 sm:col-span-4">
                  <label
                    htmlFor="booking-phone"
                    className="block font-wide text-[9px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/55 mb-1"
                  >
                    PHONE
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91"
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.06] border border-white/15 focus:border-[#FFD026] focus:outline-none text-xs sm:text-sm text-white placeholder:text-white/30"
                  />
                </div>
              </div>

              {/* 5. LIVE PRE-ORDER SUMMARY BAR (Matches Mobile & Desktop 00:33–00:37) */}
              <div className="rounded-lg bg-[#2A130E] border border-[#FFD026]/35 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                {totalItems > 0 ? (
                  <span className="text-[#F5EFE4]/90 truncate">
                    <strong className="text-[#FFD026] tabular-nums">
                      Pre-order · {formatINR(totalAmount)}
                    </strong>{' '}
                    · {preOrderHeadline}
                  </span>
                ) : (
                  <span className="text-[#F5EFE4]/65 truncate">
                    Pre-order · ₹0 · Add dishes from Set Your Table above (optional)
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => scrollToSection('set-table')}
                  className="font-wide text-[9.5px] font-extrabold tracking-wider uppercase text-[#FFD026] hover:underline shrink-0 cursor-pointer"
                >
                  {totalItems > 0 ? 'Edit' : 'Add'}
                </button>
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-rose-400" role="alert">
                  {errorMsg}
                </p>
              )}

              {/* 6. REQUEST MY TABLE (Yellow) + BOOK IN 3D VIEW (Dark Crimson Outlined) */}
              <div className="pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="submit"
                  className="flex-1 py-3 px-5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[11px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-[0_10px_24px_rgba(255,208,38,0.28)] cursor-pointer"
                >
                  {confirmedReservation ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>UPDATE TABLE REQUEST</span>
                    </>
                  ) : (
                    <>
                      <span>REQUEST MY TABLE</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSeat3DModalOpen(true)}
                  className="py-2.5 sm:py-3 px-5 rounded-full bg-[#3A1416] hover:bg-[#4F1A1D] border border-white/20 text-[#F5EFE4] font-wide text-[10.5px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>BOOK IN 3D VIEW</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
