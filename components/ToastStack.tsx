'use client';

import React from 'react';
import { Check, Info, RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTableOrder } from '@/context/TableOrderContext';

export function ToastStack() {
  const { toasts, dismissToast } = useTableOrder();

  return (
    <div
      className="fixed inset-x-3 sm:inset-x-auto sm:right-5 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[95] flex flex-col items-center sm:items-end gap-2 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            className="pointer-events-auto w-full max-w-[368px] rounded-2xl bg-[#1D0B09]/96 backdrop-blur-md border border-[#FFD026]/40 text-white shadow-[0_16px_40px_rgba(16,4,2,0.52)] pl-3.5 pr-1.5 py-1.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2.5 min-w-0 py-1.5">
              <span
                className={`w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 ${
                  toast.tone === 'success'
                    ? 'bg-[#FFD026] text-[#1A0805]'
                    : 'bg-[#B50D2C] text-white'
                }`}
                aria-hidden="true"
              >
                {toast.tone === 'success' ? (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                ) : (
                  <Info className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="text-xs sm:text-[13px] font-semibold text-[#F5EFE4] leading-snug break-words">
                {toast.message}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    dismissToast(toast.id);
                  }}
                  className="min-h-[44px] px-3 rounded-xl bg-[#FFD026] hover:bg-[#FFE054] text-[#1A0805] font-wide text-[10px] font-extrabold tracking-[0.12em] uppercase inline-flex items-center gap-1 transition-transform active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{toast.actionLabel}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="w-11 h-11 rounded-xl text-[#F5EFE4]/75 hover:text-white hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
