'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  RotateCcw,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FLOOR_TABLES_3D,
  SEAT_ZONES,
  type FloorTable3D,
  type SeatZoneId,
} from '@/lib/wok-data';
import { useTableOrder } from '@/context/TableOrderContext';

const ZONE_CAMERA_PRESETS: Record<SeatZoneId, { rotX: number; rotZ: number; zoom: number }> = {
  bar: { rotX: 55, rotZ: 18, zoom: 1.08 },
  lounge: { rotX: 52, rotZ: 14, zoom: 1.08 },
  terrace: { rotX: 54, rotZ: -16, zoom: 1.06 },
  sunset: { rotX: 50, rotZ: -20, zoom: 1.1 },
};

/**
 * Pure CSS 3D Floor Plan Seat Picker Modal (ZERO Three.js / WebGL).
 * Uses CSS perspective + transform-style: preserve-3d + interactive rotateX/rotateZ orbit.
 */
export function SeatPicker3DModal() {
  const {
    seat3DModalOpen,
    setSeat3DModalOpen,
    selectedZone,
    setSelectedZone,
    selectedTableId,
    setSelectedTableId,
    showToast,
    scrollToSection,
  } = useTableOrder();

  useEffect(() => {
    if (!seat3DModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSeat3DModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [seat3DModalOpen, setSeat3DModalOpen]);

  const [rotX, setRotX] = useState(54);
  const [rotZ, setRotZ] = useState(-14);
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; y: number; startRotX: number; startRotZ: number } | null>(
    null
  );

  const selectedTable =
    FLOOR_TABLES_3D.find((t) => t.id === selectedTableId) ?? FLOOR_TABLES_3D[10];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setDragging(true);
    dragRef.current = { x: e.clientX, y: e.clientY, startRotX: rotX, startRotZ: rotZ };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRotZ(Math.max(-42, Math.min(42, dragRef.current.startRotZ - dx * 0.25)));
    setRotX(Math.max(36, Math.min(68, dragRef.current.startRotX - dy * 0.18)));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragRef.current = null;
  };

  const focusZone = (zoneId: SeatZoneId) => {
    setSelectedZone(zoneId);
    const preset = ZONE_CAMERA_PRESETS[zoneId];
    setRotX(preset.rotX);
    setRotZ(preset.rotZ);
    setZoom(preset.zoom);
    const avail = FLOOR_TABLES_3D.find((t) => t.zone === zoneId && !t.reserved);
    if (avail) setSelectedTableId(avail.id);
  };

  const pickTable = (table: FloorTable3D) => {
    if (table.reserved) return;
    setSelectedTableId(table.id);
    setSelectedZone(table.zone);
  };

  const confirmAndClose = () => {
    const zoneLabel = SEAT_ZONES.find((z) => z.id === selectedTable.zone)?.name ?? 'Sunset Deck';
    setSeat3DModalOpen(false);
    showToast({
      message: `Seat ${selectedTable.id} (${zoneLabel}) synced to your booking`,
      tone: 'success',
    });
    scrollToSection('booking');
  };

  return (
    <AnimatePresence>
      {seat3DModalOpen && (
        <motion.div
          key="seat-3d-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Pick your seat in 3D view"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl rounded-[28px] bg-[#160A07] border border-[#FFD026]/30 text-white shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            {/* Top Modal Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[#9E132B] text-[#FFD026] inline-flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4" />
                </span>
                <div>
                  <div className="font-wide text-[10px] font-extrabold tracking-[0.24em] uppercase text-[#FFD026]">
                    INTERACTIVE CSS 3D FLOOR PLAN
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl tracking-wide uppercase leading-none">
                    PICK YOUR SEAT AT THE WOK
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSeat3DModalOpen(false)}
                className="w-11 h-11 rounded-full bg-white/12 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors active:scale-95 cursor-pointer shrink-0"
                aria-label="Close 3D seat picker"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT: PURE CSS 3D INTERACTIVE FLOOR PLAN VIEWPORT */}
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`lg:col-span-8 relative h-[360px] sm:h-[460px] bg-[radial-gradient(circle_at_50%_40%,#2B120C_0%,#120705_75%)] overflow-hidden flex items-center justify-center select-none touch-none ${
                  dragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{ perspective: '1150px' }}
              >
                {/* Orbit Hint & Camera Controls */}
                <div className="absolute top-3 left-4 z-30 flex items-center gap-2 text-[10px] font-wide font-bold tracking-[0.16em] uppercase text-[#F5EFE4]/80 pointer-events-none">
                  <span>DRAG TO ORBIT · TAP ANY TABLE</span>
                </div>

                <div className="absolute top-2 right-2 sm:top-3 sm:right-4 z-30 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.25, z + 0.1))}
                    className="w-11 h-11 rounded-full bg-black/60 border border-white/20 hover:border-[#FFD026] text-white inline-flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                    aria-label="Zoom in floor plan"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.8, z - 0.1))}
                    className="w-11 h-11 rounded-full bg-black/60 border border-white/20 hover:border-[#FFD026] text-white inline-flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                    aria-label="Zoom out floor plan"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRotX(54);
                      setRotZ(-14);
                      setZoom(1);
                    }}
                    className="w-11 h-11 rounded-full bg-black/60 border border-white/20 hover:border-[#FFD026] text-white inline-flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                    aria-label="Reset camera view"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {/* CSS 3D ARCHITECTURAL FLOOR SLAB */}
                <div
                  className="relative w-[330px] h-[250px] sm:w-[490px] sm:h-[360px] preserve-3d"
                  style={{
                    transform: `scale(${zoom}) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
                    transition: dragging ? 'none' : 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {/* Base Timber & Stone Slab */}
                  <div
                    className="absolute inset-0 rounded-2xl border-2 border-[#FFD026]/35 shadow-[0_32px_60px_rgba(0,0,0,0.85)]"
                    style={{
                      background:
                        'linear-gradient(135deg, #2C1510 0%, #23110D 48%, #341E14 48%, #2E1911 75%, #1E2C36 75%, #12222E 100%)',
                    }}
                  />

                  {/* Architectural Floor Thickness Extrusion */}
                  <div
                    className="absolute inset-x-0 -bottom-3 h-3 rounded-b-xl bg-[#0D0503] border-x border-b border-white/10"
                    style={{ transform: 'rotateX(-90deg)', transformOrigin: 'top center' }}
                    aria-hidden="true"
                  />

                  {/* Zone Floor Labels */}
                  <div className="absolute top-3 left-4 font-wide text-[9px] font-extrabold tracking-[0.2em] uppercase text-[#FFD026]/70">
                    BAR COUNTER &amp; WOK PASS
                  </div>
                  <div className="absolute bottom-3 left-4 font-wide text-[9px] font-extrabold tracking-[0.2em] uppercase text-rose-300/75">
                    RED VELVET LOUNGE
                  </div>
                  <div className="absolute top-3 right-4 font-wide text-[9px] font-extrabold tracking-[0.2em] uppercase text-amber-200/75">
                    LANTERN TERRACE
                  </div>
                  <div className="absolute bottom-2.5 right-4 font-wide text-[9px] font-extrabold tracking-[0.2em] uppercase text-sky-300/85">
                    SEAFRONT SUNSET DECK ~~~
                  </div>

                  {/* Extruded 3D Crimson Marble Bar Counter Block */}
                  <div
                    className="absolute left-[10%] top-[10%] w-[44%] h-[11%] rounded-md bg-gradient-to-r from-[#8E1226] via-[#B50D2C] to-[#7C0E20] border border-[#FFD026]/55 shadow-lg"
                    style={{ transform: 'translateZ(18px)' }}
                    aria-hidden="true"
                  >
                    <div className="w-full h-full flex items-center justify-center font-wide text-[8px] font-extrabold tracking-[0.26em] text-[#FFD026]">
                      COCKTAIL BAR
                    </div>
                  </div>

                  {/* Glowing Wok Station Pass Divider */}
                  <div
                    className="absolute left-[54%] top-[8%] w-1.5 h-[84%] rounded-full bg-gradient-to-b from-[#FF6B2B]/65 via-[#FFD026]/35 to-sky-400/35"
                    style={{ transform: 'translateZ(8px)' }}
                    aria-hidden="true"
                  />

                  {/* 11 Interactive CSS 3D Tables */}
                  {FLOOR_TABLES_3D.map((table) => {
                    const isSelected = table.id === selectedTableId;
                    const isReserved = Boolean(table.reserved);
                    const shapeClasses =
                      table.shape === 'round'
                        ? 'min-w-[44px] min-h-[44px] w-11 h-11 sm:w-14 sm:h-14 rounded-full'
                        : table.shape === 'stool'
                          ? 'min-w-[44px] min-h-[44px] w-11 h-11 sm:w-11 sm:h-11 rounded-full'
                          : 'min-w-[56px] min-h-[44px] w-14 h-11 sm:w-20 sm:h-12 rounded-xl';

                    return (
                      <button
                        key={table.id}
                        type="button"
                        disabled={isReserved}
                        aria-pressed={isSelected}
                        onClick={() => pickTable(table)}
                        style={{
                          left: `${table.xPct}%`,
                          top: `${table.yPct}%`,
                          transform: `translate(-50%, -50%) translateZ(${
                            isSelected ? 24 : 12
                          }px)`,
                          transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        className={`absolute ${shapeClasses} flex flex-col items-center justify-center font-wide text-[10px] font-extrabold border-2 shadow-[0_12px_18px_rgba(0,0,0,0.65)] ${
                          isReserved
                            ? 'bg-neutral-800/85 border-neutral-600/50 text-neutral-400 cursor-not-allowed'
                            : isSelected
                              ? 'bg-[#FFD026] border-white text-[#1A0805] shadow-[0_0_24px_rgba(255,208,38,0.85)] ring-2 ring-[#FFD026]/50 cursor-pointer'
                              : 'bg-[#F4ECDD] hover:bg-[#FFE680] border-[#9E132B] text-[#1A0805] cursor-pointer'
                        }`}
                        aria-label={`${table.label} (${table.seats} seats)${
                          isReserved ? ' - Reserved' : isSelected ? ' - Selected' : ''
                        }`}
                      >
                        <span className="leading-none">{table.id}</span>
                        <span className="text-[8.5px] opacity-80 leading-none mt-0.5">
                          {isReserved ? 'FULL' : `${table.seats}P`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Legend Bar */}
                <div className="absolute bottom-3 inset-x-4 flex items-center justify-center gap-4 text-[10px] font-wide uppercase tracking-wider text-[#F5EFE4]/75">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F4ECDD] border border-[#9E132B]" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFD026]" />
                    Selected
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
                    Reserved
                  </span>
                </div>
              </div>

              {/* RIGHT: ZONE CAMERA PRESETS & SELECTED TABLE SUMMARY */}
              <div className="lg:col-span-4 p-5 sm:p-6 bg-[#1C0D09] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between gap-5">
                <div>
                  <div className="font-wide text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#F5EFE4]/55 mb-2.5">
                    JUMP TO ZONE
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {SEAT_ZONES.map((z) => {
                      const active = z.id === selectedZone;
                      return (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => focusZone(z.id)}
                          className={`px-3 py-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#9E132B] border-[#FFD026] text-white'
                              : 'bg-white/[0.04] border-white/10 hover:border-white/30 text-[#F5EFE4]/80'
                          }`}
                        >
                          <div className="font-wide text-[11px] font-extrabold">{z.name}</div>
                          <div className="text-[10px] opacity-70 truncate">{z.vibe}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Table Inspector */}
                  <div className="mt-5 rounded-2xl bg-black/35 border border-[#FFD026]/25 p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-wide text-[10px] font-extrabold tracking-[0.2em] uppercase text-[#FFD026]">
                        SELECTED TABLE
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-white tabular-nums">
                        <Users className="w-3.5 h-3.5 text-[#FFD026]" />
                        {selectedTable.seats} seats
                      </span>
                    </div>
                    <h4 className="font-display text-2xl tracking-wide text-white uppercase">
                      {selectedTable.label}
                    </h4>
                    <p className="mt-1 text-xs text-[#F5EFE4]/75 leading-relaxed">
                      {selectedTable.vantage}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={confirmAndClose}
                  className="w-full min-h-[48px] py-3.5 px-5 rounded-full bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-xs font-extrabold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-[0_10px_24px_rgba(255,208,38,0.3)] cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>CONFIRM SEAT ({selectedTable.id})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
