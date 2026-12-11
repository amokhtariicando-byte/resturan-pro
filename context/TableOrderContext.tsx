'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  ALL_DISHES,
  COMBO_DEALS,
  COCKTAILS,
  SEAT_ZONES,
  type SeatZoneId,
  type TableCategoryId,
} from '@/lib/wok-data';

export interface PreOrderLine {
  id: string;
  kind: 'dish' | 'combo' | 'cocktail';
  name: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  plateImg?: string;
}

export interface ConfirmedReservation {
  code: string;
  dateLabel: string;
  time: string;
  guests: number;
  zone: SeatZoneId;
  tableId: string | null;
  name: string;
  phone: string;
  preOrderTotal: number;
  preOrderCount: number;
  createdAt: string;
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'info' | 'success';
  actionLabel?: string;
  onAction?: () => void;
}

export interface TableSnapshot {
  dishQuantities: Record<string, number>;
  comboQuantities: Record<string, number>;
  cocktailQuantities: Record<string, number>;
  placedDishIds: string[];
}

interface TableOrderContextValue {
  dishQuantities: Record<string, number>;
  comboQuantities: Record<string, number>;
  cocktailQuantities: Record<string, number>;
  /** Ordered list of dish IDs currently placed on the Set Your Own Table cloth (max 8 unique slots) */
  placedDishIds: string[];
  preOrderLines: PreOrderLine[];
  totalItems: number;
  totalAmount: number;
  addDish: (dishId: string, qty?: number) => void;
  decrementDish: (dishId: string) => void;
  addCombo: (comboId: string) => void;
  decrementCombo: (comboId: string) => void;
  addCocktail: (cocktailId: string) => void;
  decrementCocktail: (cocktailId: string) => void;
  clearTable: () => void;
  restoreTableSnapshot: (snapshot: TableSnapshot) => void;

  // Global feedback toast queue
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Cross-section navigation & UI coordination
  activeTableCategory: TableCategoryId;
  setActiveTableCategory: (cat: TableCategoryId) => void;
  requestedMenuChapter: number | null;
  jumpToMenuChapter: (chapterIdx: number) => void;
  clearRequestedMenuChapter: () => void;
  scrollToSection: (sectionId: string) => void;

  // Booking & CSS 3D Seat Picker state
  selectedZone: SeatZoneId;
  setSelectedZone: (zone: SeatZoneId) => void;
  selectedTableId: string | null;
  setSelectedTableId: (tableId: string | null) => void;
  seat3DModalOpen: boolean;
  setSeat3DModalOpen: (open: boolean) => void;
  confirmedReservation: ConfirmedReservation | null;
  saveReservation: (res: ConfirmedReservation) => void;
  clearReservation: () => void;
}

const STORAGE_KEY_ORDER = 'thewok_preorder_v2';
const LEGACY_STORAGE_KEY_ORDER = 'thewok_preorder_v1';
const STORAGE_KEY_BOOKING = 'thewok_booking_v1';

const TableOrderContext = createContext<TableOrderContextValue | null>(null);

export function TableOrderProvider({ children }: { children: React.ReactNode }) {
  // Start completely empty (0 items, ₹0) — fills only as the guest adds items
  const [dishQuantities, setDishQuantities] = useState<Record<string, number>>({});
  const [comboQuantities, setComboQuantities] = useState<Record<string, number>>({});
  const [cocktailQuantities, setCocktailQuantities] = useState<Record<string, number>>({});
  const [placedDishIds, setPlacedDishIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [activeTableCategory, setActiveTableCategory] = useState<TableCategoryId>('to-start');
  const [requestedMenuChapter, setRequestedMenuChapter] = useState<number | null>(null);

  const [selectedZone, setSelectedZone] = useState<SeatZoneId>('sunset');
  const [selectedTableId, setSelectedTableId] = useState<string | null>('S2');
  const [seat3DModalOpen, setSeat3DModalOpen] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState<ConfirmedReservation | null>(null);

  // Hydrate from localStorage asynchronously on client mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        // Clear any previously seeded default cart from v1
        window.localStorage.removeItem(LEGACY_STORAGE_KEY_ORDER);

        const savedOrder = window.localStorage.getItem(STORAGE_KEY_ORDER);
        if (savedOrder) {
          const parsed = JSON.parse(savedOrder);
          if (parsed && typeof parsed === 'object') {
            if (parsed.dishQuantities) setDishQuantities(parsed.dishQuantities);
            if (parsed.comboQuantities) setComboQuantities(parsed.comboQuantities);
            if (parsed.cocktailQuantities) setCocktailQuantities(parsed.cocktailQuantities);
            if (Array.isArray(parsed.placedDishIds)) setPlacedDishIds(parsed.placedDishIds);
          }
        }
        const savedBooking = window.localStorage.getItem(STORAGE_KEY_BOOKING);
        if (savedBooking) {
          setConfirmedReservation(JSON.parse(savedBooking));
        }
      } catch {
        // ignore malformed storage
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist order updates
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY_ORDER,
        JSON.stringify({ dishQuantities, comboQuantities, cocktailQuantities, placedDishIds })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [dishQuantities, comboQuantities, cocktailQuantities, placedDishIds, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-1), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.actionLabel ? 4600 : 2800);
  }, []);

  const addDish = useCallback((dishId: string, qty = 1) => {
    setDishQuantities((prev) => ({
      ...prev,
      [dishId]: (prev[dishId] || 0) + qty,
    }));
    setPlacedDishIds((prev) => (prev.includes(dishId) ? prev : [...prev, dishId]));
  }, []);

  const decrementDish = useCallback((dishId: string) => {
    setDishQuantities((prev) => {
      const nextQty = (prev[dishId] || 0) - 1;
      const copy = { ...prev };
      if (nextQty <= 0) {
        delete copy[dishId];
        setPlacedDishIds((placed) => placed.filter((id) => id !== dishId));
      } else {
        copy[dishId] = nextQty;
      }
      return copy;
    });
  }, []);

  const addCombo = useCallback((comboId: string) => {
    setComboQuantities((prev) => ({ ...prev, [comboId]: (prev[comboId] || 0) + 1 }));
  }, []);

  const decrementCombo = useCallback((comboId: string) => {
    setComboQuantities((prev) => {
      const next = (prev[comboId] || 0) - 1;
      const copy = { ...prev };
      if (next <= 0) delete copy[comboId];
      else copy[comboId] = next;
      return copy;
    });
  }, []);

  const addCocktail = useCallback((cocktailId: string) => {
    setCocktailQuantities((prev) => ({ ...prev, [cocktailId]: (prev[cocktailId] || 0) + 1 }));
  }, []);

  const decrementCocktail = useCallback((cocktailId: string) => {
    setCocktailQuantities((prev) => {
      const next = (prev[cocktailId] || 0) - 1;
      const copy = { ...prev };
      if (next <= 0) delete copy[cocktailId];
      else copy[cocktailId] = next;
      return copy;
    });
  }, []);

  const clearTable = useCallback(() => {
    setDishQuantities({});
    setComboQuantities({});
    setCocktailQuantities({});
    setPlacedDishIds([]);
  }, []);

  const restoreTableSnapshot = useCallback((snapshot: TableSnapshot) => {
    setDishQuantities(snapshot.dishQuantities);
    setComboQuantities(snapshot.comboQuantities);
    setCocktailQuantities(snapshot.cocktailQuantities);
    setPlacedDishIds(snapshot.placedDishIds);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  const jumpToMenuChapter = useCallback((chapterIdx: number) => {
    setRequestedMenuChapter(chapterIdx);
    const el = document.getElementById('menu-book');
    if (el) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  const clearRequestedMenuChapter = useCallback(() => {
    setRequestedMenuChapter(null);
  }, []);

  const saveReservation = useCallback((res: ConfirmedReservation) => {
    setConfirmedReservation(res);
    try {
      window.localStorage.setItem(STORAGE_KEY_BOOKING, JSON.stringify(res));
    } catch {
      // ignore
    }
  }, []);

  const clearReservation = useCallback(() => {
    setConfirmedReservation(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY_BOOKING);
    } catch {
      // ignore
    }
  }, []);

  const { preOrderLines, totalItems, totalAmount } = useMemo(() => {
    const lines: PreOrderLine[] = [];

    for (const [id, qty] of Object.entries(dishQuantities)) {
      if (qty <= 0) continue;
      const d = ALL_DISHES.find((item) => item.id === id);
      if (d) {
        lines.push({
          id: d.id,
          kind: 'dish',
          name: d.fullName,
          unitPrice: d.price,
          qty,
          lineTotal: d.price * qty,
          plateImg: d.plateImg,
        });
      }
    }

    for (const [id, qty] of Object.entries(comboQuantities)) {
      if (qty <= 0) continue;
      const c = COMBO_DEALS.find((item) => item.id === id);
      if (c) {
        lines.push({
          id: c.id,
          kind: 'combo',
          name: c.title,
          unitPrice: c.price,
          qty,
          lineTotal: c.price * qty,
        });
      }
    }

    for (const [id, qty] of Object.entries(cocktailQuantities)) {
      if (qty <= 0) continue;
      const k = COCKTAILS.find((item) => item.id === id);
      if (k) {
        lines.push({
          id: k.id,
          kind: 'cocktail',
          name: k.name,
          unitPrice: k.price,
          qty,
          lineTotal: k.price * qty,
        });
      }
    }

    const count = lines.reduce((acc, l) => acc + l.qty, 0);
    const total = lines.reduce((acc, l) => acc + l.lineTotal, 0);
    return { preOrderLines: lines, totalItems: count, totalAmount: total };
  }, [dishQuantities, comboQuantities, cocktailQuantities]);

  const value = useMemo<TableOrderContextValue>(
    () => ({
      dishQuantities,
      comboQuantities,
      cocktailQuantities,
      placedDishIds,
      preOrderLines,
      totalItems,
      totalAmount,
      addDish,
      decrementDish,
      addCombo,
      decrementCombo,
      addCocktail,
      decrementCocktail,
      clearTable,
      restoreTableSnapshot,
      toasts,
      showToast,
      dismissToast,
      activeTableCategory,
      setActiveTableCategory,
      requestedMenuChapter,
      jumpToMenuChapter,
      clearRequestedMenuChapter,
      scrollToSection,
      selectedZone,
      setSelectedZone,
      selectedTableId,
      setSelectedTableId,
      seat3DModalOpen,
      setSeat3DModalOpen,
      confirmedReservation,
      saveReservation,
      clearReservation,
    }),
    [
      dishQuantities,
      comboQuantities,
      cocktailQuantities,
      placedDishIds,
      preOrderLines,
      totalItems,
      totalAmount,
      addDish,
      decrementDish,
      addCombo,
      decrementCombo,
      addCocktail,
      decrementCocktail,
      clearTable,
      restoreTableSnapshot,
      toasts,
      showToast,
      dismissToast,
      activeTableCategory,
      requestedMenuChapter,
      jumpToMenuChapter,
      clearRequestedMenuChapter,
      scrollToSection,
      selectedZone,
      selectedTableId,
      seat3DModalOpen,
      confirmedReservation,
      saveReservation,
      clearReservation,
    ]
  );

  return <TableOrderContext.Provider value={value}>{children}</TableOrderContext.Provider>;
}

export function useTableOrder() {
  const ctx = useContext(TableOrderContext);
  if (!ctx) {
    throw new Error('useTableOrder must be used within TableOrderProvider');
  }
  return ctx;
}

export function getZoneName(zoneId: SeatZoneId): string {
  return SEAT_ZONES.find((z) => z.id === zoneId)?.name ?? 'Sunset Deck';
}
