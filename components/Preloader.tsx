'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from '@/components/BrandMark';

interface PreloaderProps {
  onComplete?: () => void;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [pct, setPct] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const duration = prefersReduced ? 350 : 1750;
    const start = performance.now();
    let rafId = 0;
    const stepPct = (now: number) => {
      const ratio = Math.min(1, (now - start) / (duration * 0.84));
      setPct(Math.round(ratio * 100));
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(stepPct);
      }
    };
    rafId = window.requestAnimationFrame(stepPct);

    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, duration);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  // Pre-blurred single glow sprite rendered across rising embers (per HOW-WE-MADE.md)
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Offscreen pre-blurred ember sprite
    const sprite = document.createElement('canvas');
    sprite.width = 48;
    sprite.height = 48;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(24, 24, 1, 24, 24, 22);
      grad.addColorStop(0, 'rgba(255, 244, 180, 1)');
      grad.addColorStop(0.35, 'rgba(255, 132, 34, 0.85)');
      grad.addColorStop(1, 'rgba(255, 60, 10, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 48, 48);
    }

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 22 : 42;
    const particles: EmberParticle[] = Array.from({ length: count }, () => ({
      x: window.innerWidth * (0.25 + Math.random() * 0.5),
      y: window.innerHeight * (0.35 + Math.random() * 0.65),
      vx: (Math.random() - 0.5) * 0.7,
      vy: -(0.7 + Math.random() * 1.9),
      size: 6 + Math.random() * 14,
      alpha: 0.35 + Math.random() * 0.65,
      life: Math.random() * 80,
      maxLife: 80 + Math.random() * 70,
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const p of particles) {
        p.x += p.vx + Math.sin(p.life * 0.06) * 0.35;
        p.y += p.vy;
        p.life += 1;
        if (p.life > p.maxLife || p.y < -30) {
          p.x = window.innerWidth * (0.3 + Math.random() * 0.4);
          p.y = window.innerHeight * 0.62 + Math.random() * 90;
          p.life = 0;
        }
        const fade = Math.sin((p.life / p.maxLife) * Math.PI);
        ctx.globalAlpha = Math.max(0, fade * p.alpha);
        ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="wok-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => {
            setVisible(false);
            onComplete?.();
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, #3B1209 0%, #1C0704 52%, #0B0302 100%)',
          }}
          aria-label="Loading The Wok"
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            <BrandMark size="lg" showSubtitle />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="absolute bottom-10 inset-x-0 flex flex-col items-center gap-3 px-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-28 h-[2px] bg-white/15 rounded-full overflow-hidden">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full bg-gradient-to-r from-[#FF4D1A] via-[#FFD026] to-[#FFF2A6]"
                />
              </div>
              <span className="font-wide text-[10px] font-bold tracking-[0.16em] text-[#F5EFE4]/75 tabular-nums w-6 text-right">
                {pct}
              </span>
            </div>
            <p className="font-wide text-[10px] sm:text-[11px] tracking-[0.34em] uppercase text-[#F5EFE4]/60">
              FIRING UP THE WOK...
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
