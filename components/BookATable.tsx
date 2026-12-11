'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Check,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  X,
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

interface BookingFieldErrors {
  date?: string;
  time?: string;
  guests?: string;
  name?: string;
  phone?: string;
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
    showToast,
    scrollToSection,
  } = useTableOrder();

  const dateOptions = useMemo(() => buildUpcomingDates(), []);
  const firstOpenDate = dateOptions.find((d) => !d.closed) ?? dateOptions[0];

  const [selectedDateIso, setSelectedDateIso] = useState(firstOpenDate.iso);
  const [selectedTime, setSelectedTime] = useState('8 PM');
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});
  const [ticketDismissed, setTicketDismissed] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  const activeDate = dateOptions.find((d) => d.iso === selectedDateIso);
  const activeZoneObj = SEAT_ZONES.find((z) => z.id === selectedZone) ?? SEAT_ZONES[0];
  const activeTableObj = FLOOR_TABLES_3D.find((t) => t.id === selectedTableId);

  const handleZonePick = (zoneId: SeatZoneId) => {
    setSelectedZone(zoneId);
    const firstAvail = FLOOR_TABLES_3D.find((t) => t.zone === zoneId && !t.reserved);
    setSelectedTableId(firstAvail?.id ?? null);
  };

  const handleShareTicket = async () => {
    if (!confirmedReservation) return;
    const seatPart = confirmedReservation.tableId
      ? ` · Table ${confirmedReservation.tableId}`
      : '';
    const preOrderPart =
      confirmedReservation.preOrderCount > 0
        ? `\nPre-order: ${confirmedReservation.preOrderCount} items (${formatINR(
            confirmedReservation.preOrderTotal
          )})`
        : '';
    const shareText = `The Wok Reservation #${confirmedReservation.code}\n${confirmedReservation.dateLabel} at ${confirmedReservation.time} · ${confirmedReservation.guests} Guests\n${getZoneName(confirmedReservation.zone)}${seatPart}${preOrderPart}`;

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `The Wok Table #${confirmedReservation.code}`,
          text: shareText,
        });
        showToast({ message: 'Reservation ticket shared', tone: 'success' });
        return;
      }
    } catch {
      // Fall through to clipboard if user cancels or share unavailable
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        showToast({ message: 'Booking details copied to clipboard', tone: 'success' });
        return;
      }
    } catch {
      // ignore clipboard errors
    }

    showToast({
      message: `Ticket #${confirmedReservation.code} ready to show at the host stand`,
      tone: 'info',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: BookingFieldErrors = {};

    if (!activeDate || activeDate.closed) {
      errors.date = 'Please select an open dining date.';
    }
    if (!selectedTime) {
      errors.time = 'Please choose a dining time.';
    }
    if (!guests || guests < 1 || guests > 20) {
      errors.guests = 'Party size must be between 1 and 20 guests.';
    }
    const trimmedName = guestName.trim();
    if (trimmedName.length < 2) {
      errors.name = 'Enter your name (at least 2 characters).';
    }
    const trimmedPhone = guestPhone.trim();
    if (trimmedPhone.replace(/\D/g, '').length < 7) {
      errors.phone = 'Enter a valid phone number (7+ digits).';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      if (errors.name) nameInputRef.current?.focus();
      else if (errors.phone) phoneInputRef.current?.focus();
      showToast({
        message: 'Please fix the highlighted booking details.',
        tone: 'info',
      });
      return;
    }

    const code = confirmedReservation?.code ?? `WOK-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketDismissed(false);
    saveReservation({
      code,
      dateLabel: activeDate!.fullLabel,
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
    showToast({
      message: `Table request #${code} confirmed for ${activeDate!.fullLabel} · ${selectedTime}`,
      tone: 'success',
    });
  };

  const preOrderHeadline = useMemo(() => {
    if (totalItems === 0) return null;
    return preOrderLines
      .map((l) => `${l.qty > 1 ? `${l.qty} × ` : ''}${l.name}`)
      .join(', ');
  }, [preOrderLines, totalItems]);

  const showSuccessTicket = Boolean(confirmedReservation && !ticketDismissed);

  return (
    <section
      id="booking"
      className="bg-white py-6 sm:py-16 lg:py-22 px-3 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1340px] mx-auto rounded-[24px] sm:rounded-[34px] overflow-hidden bg-[#1D0B09] text-white shadow-[0_28px_80px_rgba(24,8,4,0.34)] border border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* LEFT PANEL (Desktop) / COMPACT PHOTO HEADER STRIP (Mobile 00:33–00:37) */}
          <div className="lg:col-span-5 relative h-[142px] sm:h-[210px] lg:h-auto lg:min-h-[600px] overflow-hidden flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZoneObj.id}
                initial={{ opacity: 0.35, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.4 }}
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
              className="absolute inset-0 bg-gradient-to-t from-[#1D0B09] via-[#1D0B09]/25 to-black/25"
              aria-hidden="true"
            />

            {/* Top-Left Slide Dots matching Mobile & Desktop 00:33–00:37 (≥44px hit height) */}
            <div className="relative z-10 px-3 pt-2 sm:p-5 flex items-center gap-0.5">
              {SEAT_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => handleZonePick(z.id)}
                  aria-label={`Preview ${z.name}`}
                  aria-pressed={z.id === selectedZone}
                  className="min-w-[36px] min-h-[44px] inline-flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`h-1.5 rounded-full transition-all ${
                      z.id === selectedZone ? 'w-5 bg-[#FFD026]' : 'w-2 bg-white/65'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* DESKTOP ONLY: Crisp Cream "YOUR TABLE" Mini-Ticket Overlay (Matches Desktop 00:33–00:37) */}
            <div className="hidden lg:block relative z-10 p-6">
              <div className="relative rounded-xl bg-[#FBF6EE] text-[#1A0805] p-4 shadow-2xl border border-[#E5D7C4]">
                <div className="flex items-start justify-between border-b border-dashed border-[#D6C5AE] pb-2.5 mb-2.5">
                  <div>
                    <div className="font-wide text-[8.5px] font-extrabold tracking-[0.22em] uppercase text-[#B50D2C]">
                      THE WOK · BY THE SEA
                    </div>
                    <div className="font-display text-2xl tracking-wide uppercase leading-none mt-0.5">
                      {confirmedReservation ? confirmedReservation.name : guestName || 'YOUR TABLE'}
                    </div>
                  </div>
                  {confirmedReservation ? (
                    <motion.div
                      initial={{ scale: 1.3, rotate: -14, opacity: 0 }}
                      animate={{ scale: 1, rotate: -5, opacity: 1 }}
                      className="px-2.5 py-1 rounded border-2 border-[#B50D2C] bg-[#B50D2C] text-[#FFD026] font-wide text-[9px] font-black tracking-[0.16em] uppercase"
                    >
                      ✓ REQUESTED
                    </motion.div>
                  ) : (
                    <span className="text-[9px] font-wide font-bold uppercase tracking-widest text-neutral-600">
                      LIVE TICKET
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-[#3C221A] tabular-nums gap-2">
                  <span>
                    {confirmedReservation
                      ? `${confirmedReservation.dateLabel} · ${confirmedReservation.time}`
                      : `${activeDate?.fullLabel ?? 'Select date'} · ${selectedTime || 'Select time'}`}
                  </span>
                  <span className="text-right">
                    {confirmedReservation
                      ? `${confirmedReservation.guests} Guests · ${getZoneName(confirmedReservation.zone)}${
                          confirmedReservation.tableId ? ` (${confirmedReservation.tableId})` : ''
                        }`
                      : `${guests} Guests · ${activeZoneObj.name}${
                          activeTableObj ? ` (${activeTableObj.id})` : ''
                        }`}
                  </span>
                </div>

                {totalItems > 0 && (
                  <div className="mt-2 pt-2 border-t border-neutral-200 flex items-center justify-between text-[11px]">
                    <span className="text-neutral-600">
                      Pre-order ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className="font-wide font-extrabold text-[#B50D2C] tabular-nums">
                      {formatINR(totalAmount)}
                    </span>
                  </div>
                )}

                {confirmedReservation && (
                  <div className="mt-2.5 pt-2.5 border-t border-neutral-200 flex items-center justify-between gap-2 text-[10px]">
                    <span className="text-emerald-800 font-extrabold tabular-nums">
                      Ref #{confirmedReservation.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleShareTicket}
                        className="min-h-[36px] px-2.5 rounded-lg bg-[#1A0805] hover:bg-[#B50D2C] text-white font-wide text-[9px] font-bold uppercase inline-flex items-center gap-1 transition-colors cursor-pointer"
                        aria-label="Share reservation ticket"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Share</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearReservation();
                          showToast({ message: 'Booking cleared — edit details below', tone: 'info' });
                        }}
                        className="min-h-[36px] px-2 rounded-lg text-neutral-600 hover:text-[#B50D2C] hover:bg-neutral-200/70 inline-flex items-center gap-1 transition-colors cursor-pointer"
                        aria-label="Modify reservation"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    </div>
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
              <span className="mt-1 lg:mt-0 font-wide text-[9.5px] sm:text-[10px] font-bold tracking-[0.22em] uppercase text-[#F5EFE4]/75">
                RESERVATIONS
              </span>
            </div>

            {/* Mobile Dismissable & Shareable Confirmation Ticket */}
            <AnimatePresence>
              {showSuccessTicket && confirmedReservation && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="lg:hidden mb-4 rounded-2xl bg-[#FBF6EE] text-[#1A0805] border-2 border-[#FFD026] p-3.5 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-dashed border-[#D6C5AE] pb-2">
                    <div className="min-w-0">
                      <div className="font-wide text-[9.5px] font-black tracking-[0.16em] uppercase text-[#B50D2C]">
                        ✓ TABLE REQUESTED · #{confirmedReservation.code}
                      </div>
                      <div className="font-display text-xl uppercase leading-tight mt-0.5 truncate">
                        {confirmedReservation.name}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTicketDismissed(true)}
                      className="-mr-1.5 -mt-1.5 w-11 h-11 rounded-full text-neutral-600 hover:bg-neutral-200 inline-flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label="Dismiss reservation ticket"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-2 text-xs font-semibold text-[#3C221A] space-y-0.5 tabular-nums">
                    <div>
                      {confirmedReservation.dateLabel} · {confirmedReservation.time} ·{' '}
                      {confirmedReservation.guests} Guests
                    </div>
                    <div className="flex items-center gap-1 text-[#9E132B]">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {getZoneName(confirmedReservation.zone)}
                        {confirmedReservation.tableId ? ` · Seat ${confirmedReservation.tableId}` : ''}
                      </span>
                    </div>
                    {confirmedReservation.preOrderCount > 0 && (
                      <div className="text-neutral-700">
                        Pre-order: {confirmedReservation.preOrderCount} items ·{' '}
                        <strong className="text-[#B50D2C]">
                          {formatINR(confirmedReservation.preOrderTotal)}
                        </strong>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleShareTicket}
                      className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#B50D2C] hover:bg-[#9E132B] text-white font-wide text-[10px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share Ticket</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearReservation();
                        showToast({ message: 'Booking cleared — edit details below', tone: 'info' });
                      }}
                      className="min-h-[44px] px-3.5 rounded-xl border border-neutral-300 bg-white text-[#1A0805] font-wide text-[10px] font-extrabold tracking-[0.1em] uppercase inline-flex items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} noValidate className="space-y-3 sm:space-y-4">
              {/* 1. DATE CHIPS */}
              <div>
                <label className="block font-wide text-[9.5px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/75 mb-1.5">
                  DATE <span className="text-[#FFD026]">*</span>
                </label>
                <div
                  className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5"
                  role="radiogroup"
                  aria-label="Reservation date"
                >
                  {dateOptions.map((d) => {
                    const active = d.iso === selectedDateIso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={d.closed}
                        onClick={() => {
                          setSelectedDateIso(d.iso);
                          setFieldErrors((prev) => ({ ...prev, date: undefined }));
                        }}
                        className={`min-h-[56px] min-w-[60px] sm:min-w-[66px] px-2.5 py-1.5 rounded-lg border text-center transition-all active:scale-95 shrink-0 tabular-nums ${
                          d.closed
                            ? 'border-white/10 bg-white/[0.03] text-white/40 cursor-not-allowed'
                            : active
                              ? 'border-[#FFD026] bg-[#FFD026] text-[#1A0805] font-extrabold shadow-[0_4px_14px_rgba(255,208,38,0.3)] cursor-pointer'
                              : 'border-white/18 bg-white/[0.05] hover:border-white/40 text-white cursor-pointer'
                        }`}
                      >
                        <div className="font-wide text-[8px] font-bold tracking-wider">
                          {d.dayShort}
                        </div>
                        <div className="font-display text-base sm:text-lg leading-tight">
                          {d.dateNum}
                        </div>
                        <div className="font-wide text-[7.5px] font-bold opacity-80">
                          {d.monthShort}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.date && (
                  <p className="mt-1 text-xs font-semibold text-rose-300" role="alert">
                    {fieldErrors.date}
                  </p>
                )}
              </div>

              {/* 2. TIME CHIPS (12-Hour Scrollable Pills Matching 00:33–00:37, ≥44px height) */}
              <div>
                <label className="block font-wide text-[9.5px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/75 mb-1.5">
                  TIME <span className="text-[#FFD026]">*</span>
                </label>
                <div
                  className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto lg:flex-wrap no-scrollbar pb-0.5"
                  role="radiogroup"
                  aria-label="Reservation time"
                >
                  {BOOKING_TIME_SLOTS.map((slot) => {
                    const active = slot === selectedTime;
                    return (
                      <button
                        key={slot}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setSelectedTime(slot);
                          setFieldErrors((prev) => ({ ...prev, time: undefined }));
                        }}
                        className={`min-h-[44px] px-3.5 py-2 rounded-lg font-wide text-[10.5px] sm:text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer ${
                          active
                            ? 'bg-[#FFD026] text-[#1A0805] shadow'
                            : 'bg-white/[0.06] hover:bg-white/15 text-[#F5EFE4] border border-white/18'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.time && (
                  <p className="mt-1 text-xs font-semibold text-rose-300" role="alert">
                    {fieldErrors.time}
                  </p>
                )}
              </div>

              {/* 3. WHERE — 4 SEAT ZONE PHOTO TILES IN A SINGLE ROW (Synced Clearly with 3D Seat Picker) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="font-wide text-[9.5px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/75">
                    WHERE
                  </label>
                  {activeTableObj && (
                    <button
                      type="button"
                      onClick={() => setSeat3DModalOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFD026]/15 border border-[#FFD026]/50 font-wide text-[9.5px] font-extrabold text-[#FFD026] hover:bg-[#FFD026]/25 transition-colors cursor-pointer"
                      aria-label={`Selected seat ${activeTableObj.label}. Tap to change in 3D view.`}
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[190px] sm:max-w-none">
                        {activeTableObj.id} · {activeTableObj.label}
                      </span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                  {SEAT_ZONES.map((zone) => {
                    const active = zone.id === selectedZone;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleZonePick(zone.id)}
                        className={`group relative h-[58px] sm:h-[72px] rounded-lg overflow-hidden text-left border-2 transition-all active:scale-95 cursor-pointer ${
                          active
                            ? 'border-[#FFD026] shadow-[0_0_0_1px_rgba(255,208,38,0.35)]'
                            : 'border-white/15 hover:border-white/40'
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
                        <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/15" />
                        {active && (
                          <span
                            className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FFD026] text-[#1A0805] inline-flex items-center justify-center"
                            aria-hidden="true"
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                        <div className="absolute bottom-1.5 left-1.5 right-1.5">
                          <div className="font-wide text-[8.5px] sm:text-[10px] font-extrabold text-white uppercase leading-tight truncate">
                            {zone.name}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. GUESTS + NAME ON ONE ROW (Mobile & Desktop) + PHONE (≥44px inputs & steppers) */}
              <div className="grid grid-cols-[132px_1fr] sm:grid-cols-12 gap-2.5 sm:gap-3">
                <div className="sm:col-span-4">
                  <label className="block font-wide text-[9.5px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/75 mb-1">
                    GUESTS <span className="text-[#FFD026]">*</span>
                  </label>
                  <div className="h-11 rounded-lg bg-white/[0.06] border border-white/18 px-0.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setGuests((g) => Math.max(1, g - 1));
                        setFieldErrors((prev) => ({ ...prev, guests: undefined }));
                      }}
                      disabled={guests <= 1}
                      className="w-11 h-11 rounded-lg hover:bg-white/15 disabled:opacity-35 inline-flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer disabled:cursor-not-allowed"
                      aria-label="Decrease guests"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      className="font-display text-xl text-white tabular-nums leading-none"
                      aria-live="polite"
                    >
                      {guests}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setGuests((g) => Math.min(20, g + 1));
                        setFieldErrors((prev) => ({ ...prev, guests: undefined }));
                      }}
                      disabled={guests >= 20}
                      className="w-11 h-11 rounded-lg hover:bg-white/15 disabled:opacity-35 inline-flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer disabled:cursor-not-allowed"
                      aria-label="Increase guests"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {fieldErrors.guests && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-300" role="alert">
                      {fieldErrors.guests}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-4 min-w-0">
                  <label
                    htmlFor="booking-name"
                    className="block font-wide text-[9.5px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/75 mb-1"
                  >
                    NAME <span className="text-[#FFD026]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="booking-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={guestName}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'booking-name-error' : undefined}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your name"
                    className={`w-full h-11 px-3 rounded-lg bg-white/[0.06] border focus:outline-none text-sm text-white placeholder:text-white/50 ${
                      fieldErrors.name
                        ? 'border-rose-400 focus:border-rose-300'
                        : 'border-white/18 focus:border-[#FFD026]'
                    }`}
                  />
                  {fieldErrors.name && (
                    <p id="booking-name-error" className="mt-1 text-[11px] font-semibold text-rose-300" role="alert">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="col-span-2 sm:col-span-4 min-w-0">
                  <label
                    htmlFor="booking-phone"
                    className="block font-wide text-[9.5px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/75 mb-1"
                  >
                    PHONE <span className="text-[#FFD026]">*</span>
                  </label>
                  <input
                    ref={phoneInputRef}
                    id="booking-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    value={guestPhone}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? 'booking-phone-error' : undefined}
                    onChange={(e) => {
                      setGuestPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="+91 98765 43210"
                    className={`w-full h-11 px-3 rounded-lg bg-white/[0.06] border focus:outline-none text-sm text-white placeholder:text-white/50 ${
                      fieldErrors.phone
                        ? 'border-rose-400 focus:border-rose-300'
                        : 'border-white/18 focus:border-[#FFD026]'
                    }`}
                  />
                  {fieldErrors.phone && (
                    <p id="booking-phone-error" className="mt-1 text-[11px] font-semibold text-rose-300" role="alert">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* 5. LIVE PRE-ORDER SUMMARY BAR (Matches Mobile & Desktop 00:33–00:37) */}
              <div className="rounded-lg bg-[#2A130E] border border-[#FFD026]/35 pl-3 pr-1.5 py-1 flex items-center justify-between gap-2 text-xs min-h-[44px]">
                {totalItems > 0 ? (
                  <span className="text-[#F5EFE4]/95 truncate">
                    <strong className="text-[#FFD026] tabular-nums">
                      Pre-order · {formatINR(totalAmount)}
                    </strong>{' '}
                    · {preOrderHeadline}
                  </span>
                ) : (
                  <span className="text-[#F5EFE4]/80 truncate">
                    Pre-order · ₹0 · Add dishes from Set Your Table above
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => scrollToSection('set-table')}
                  className="min-h-[44px] px-3 font-wide text-[10px] font-extrabold tracking-wider uppercase text-[#FFD026] hover:underline shrink-0 cursor-pointer"
                >
                  {totalItems > 0 ? 'Edit' : 'Add'}
                </button>
              </div>

              {/* 6. REQUEST MY TABLE (Yellow) + BOOK IN 3D VIEW (Dark Crimson Outlined) */}
              <div className="pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] py-3 px-5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[11px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-[0_10px_24px_rgba(255,208,38,0.28)] cursor-pointer"
                >
                  {confirmedReservation ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>UPDATE TABLE REQUEST</span>
                    </>
                  ) : (
                    <>
                      <span>REQUEST MY TABLE</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSeat3DModalOpen(true)}
                  className="min-h-[48px] py-3 px-5 rounded-full bg-[#3A1416] hover:bg-[#4F1A1D] border border-white/25 text-[#F5EFE4] font-wide text-[10.5px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {activeTableObj ? `3D SEAT (${activeTableObj.id})` : 'BOOK IN 3D VIEW'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
