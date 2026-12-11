'use client';

import React, { useEffect, useRef } from 'react';

interface KitchenAtmosphereCanvasProps {
  mode: 'fire' | 'steam';
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  phase: number;
}

/**
 * Lightweight HTML5 2D Canvas atmospheric overlay (rising embers/flame shimmer OR soft bamboo steam).
 * Automatically pauses when off-screen via IntersectionObserver and respects prefers-reduced-motion.
 */
export function KitchenAtmosphereCanvas({ mode, className = '' }: KitchenAtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let visible = false;
    let rafId = 0;
    let width = 1;
    let height = 1;

    // Pre-blurred sprite so we never run expensive canvas shadowBlur per particle
    const sprite = document.createElement('canvas');
    sprite.width = 96;
    sprite.height = 96;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(48, 48, 2, 48, 48, 46);
      if (mode === 'fire') {
        grad.addColorStop(0, 'rgba(255, 245, 195, 1)');
        grad.addColorStop(0.32, 'rgba(255, 138, 36, 0.85)');
        grad.addColorStop(0.7, 'rgba(235, 58, 16, 0.25)');
        grad.addColorStop(1, 'rgba(235, 58, 16, 0)');
      } else {
        grad.addColorStop(0, 'rgba(255, 250, 242, 0.42)');
        grad.addColorStop(0.45, 'rgba(246, 236, 222, 0.18)');
        grad.addColorStop(1, 'rgba(246, 236, 222, 0)');
      }
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 96, 96);
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = window.innerWidth < 768;
    const count = mode === 'fire' ? (isMobile ? 20 : 38) : isMobile ? 14 : 24;

    const spawn = (randomY: boolean): Particle => {
      if (mode === 'fire') {
        return {
          x: width * (0.12 + Math.random() * 0.72),
          y: randomY ? Math.random() * height : height * (0.72 + Math.random() * 0.3),
          vx: (Math.random() - 0.5) * 0.7,
          vy: -(0.9 + Math.random() * 2.0),
          size: 8 + Math.random() * 20,
          alpha: 0.45 + Math.random() * 0.5,
          life: randomY ? Math.random() * 80 : 0,
          maxLife: 70 + Math.random() * 80,
          phase: Math.random() * Math.PI * 2,
        };
      }
      return {
        x: width * (0.2 + Math.random() * 0.6),
        y: randomY ? Math.random() * height : height * (0.68 + Math.random() * 0.28),
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(0.38 + Math.random() * 0.75),
        size: 75 + Math.random() * 135,
        alpha: 0.38 + Math.random() * 0.36,
        life: randomY ? Math.random() * 140 : 0,
        maxLife: 130 + Math.random() * 110,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => spawn(true));

    const tick = () => {
      if (!visible) return;
      ctx.clearRect(0, 0, width, height);

      if (mode === 'fire') {
        ctx.globalCompositeOperation = 'lighter';
      } else {
        ctx.globalCompositeOperation = 'source-over';
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx + Math.sin(p.life * 0.045 + p.phase) * (mode === 'fire' ? 0.55 : 0.3);
        p.y += p.vy;
        if (mode === 'steam') {
          p.size += 0.35;
        }
        if (p.life >= p.maxLife || p.y < -p.size) {
          particles[i] = spawn(false);
          continue;
        }
        const envelope = Math.sin((p.life / p.maxLife) * Math.PI);
        ctx.globalAlpha = Math.max(0, envelope * p.alpha);
        ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          window.cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(tick);
        } else {
          window.cancelAnimationFrame(rafId);
        }
      },
      { rootMargin: '120px' }
    );

    observer.observe(canvas);
    window.addEventListener('resize', resize);

    return () => {
      visible = false;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none w-full h-full ${className}`}
      aria-hidden="true"
    />
  );
}
