import React, { useEffect, useRef } from 'react';
import { Sparkles, Undo2, Shuffle, X } from 'lucide-react';

export interface SurpriseToastData {
  id: number;
  themeName: string;
  bgName: string;
  logoName: string;
  colors: string[];
}

interface SurpriseEffectsProps {
  toast: SurpriseToastData | null;
  confettiEnabled: boolean;
  onUndo: () => void;
  onRemixAgain: () => void;
  onDismiss: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vr: number;
  alpha: number;
  shape: 'rect' | 'circle';
}

export const SurpriseEffects: React.FC<SurpriseEffectsProps> = ({
  toast,
  confettiEnabled,
  onUndo,
  onRemixAgain,
  onDismiss,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!toast || !confettiEnabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.scale(dpr, dpr);

    const palette = toast.colors.length > 0 ? toast.colors : ['#22d3ee', '#a855f7', '#34d399', '#f59e0b'];
    const origins = [
      { x: width * 0.65, y: 56 },
      { x: width * 0.35, y: 56 },
    ];

    const particles: Particle[] = [];
    for (let i = 0; i < 48; i++) {
      const origin = origins[i % origins.length];
      const angle = (Math.random() * 140 + 20) * (Math.PI / 180);
      const speed = Math.random() * 7 + 3.5;
      particles.push({
        x: origin.x + (Math.random() - 0.5) * 40,
        y: origin.y,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.75,
        vy: Math.sin(angle) * speed * 0.45 - Math.random() * 5.5,
        size: Math.random() * 6 + 4,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.28,
        alpha: 1,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      });
    }

    let raf = 0;
    const start = performance.now();
    const duration = 1350;

    const tick = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      const fade = Math.max(0, 1 - elapsed / duration);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.vx *= 0.99;
        p.rot += p.vr;
        p.alpha = fade;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.3, p.size * 1.2, p.size * 0.6);
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        raf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, width, height);
    };
  }, [toast, confettiEnabled]);

  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => onDismissRef.current(), 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <>
      {confettiEnabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 w-screen h-screen"
        />
      )}

      <div
        role="status"
        className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-zinc-700/90 bg-zinc-900/95 backdrop-blur-xl p-4 shadow-[0_6px_0_0_rgba(0,0,0,0.45),0_20px_40px_-10px_rgba(0,0,0,0.75)] flex flex-col gap-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 icon-emblem shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-zinc-100 title-3d truncate">
                {toast.themeName}
              </div>
              <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                {toast.bgName} · {toast.logoName}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="p-1 rounded-lg text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer shrink-0"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 cursor-pointer transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={onRemixAgain}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold btn-accent cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Surprise Again
          </button>
        </div>
      </div>
    </>
  );
};
