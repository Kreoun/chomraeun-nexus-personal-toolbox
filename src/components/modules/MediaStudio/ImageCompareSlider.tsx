import React, { useState, useRef, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface ImageCompareSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeMeta?: string;
  afterMeta?: string;
  className?: string;
}

export const ImageCompareSlider: React.FC<ImageCompareSliderProps> = ({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Original',
  afterLabel = 'After',
  beforeMeta,
  afterMeta,
  className = '',
}) => {
  const [splitPct, setSplitPct] = useState<number>(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(0, Math.min(100, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPct((p) => Math.max(0, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPct((p) => Math.min(100, p + 4));
    } else if (e.key === 'Home') {
      setSplitPct(0);
    } else if (e.key === 'End') {
      setSplitPct(100);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label="Before and after image comparison slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(splitPct)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative w-full overflow-hidden rounded-xl border border-zinc-700/80 bg-zinc-950 select-none touch-none cursor-ew-resize focus:outline-none focus:ring-2 focus:ring-emerald-400/70"
        style={{
          backgroundImage:
            'linear-gradient(45deg, #18181b 25%, transparent 25%), linear-gradient(-45deg, #18181b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #18181b 75%), linear-gradient(-45deg, transparent 75%, #18181b 75%)',
          backgroundSize: '18px 18px',
          backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0px',
        }}
      >
        {/* Base image (After) */}
        <img
          src={afterSrc}
          alt={afterLabel}
          draggable={false}
          className="block w-full max-h-[64vh] object-contain mx-auto pointer-events-none"
        />

        {/* Clipped overlay image (Before) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <img
            src={beforeSrc}
            alt={beforeLabel}
            draggable={false}
            className="block w-full h-full object-contain mx-auto pointer-events-none"
          />
        </div>

        {/* Labels */}
        <div className="absolute top-3 left-3 pointer-events-none px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm border border-white/15 text-[11px] font-semibold text-zinc-100 flex items-center gap-1.5">
          <span>{beforeLabel}</span>
          {beforeMeta && <span className="font-mono font-normal text-zinc-300">{beforeMeta}</span>}
        </div>
        <div className="absolute top-3 right-3 pointer-events-none px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm border border-emerald-400/40 text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
          <span>{afterLabel}</span>
          {afterMeta && <span className="font-mono font-normal text-emerald-100/90">{afterMeta}</span>}
        </div>

        {/* Divider line + handle */}
        <div
          className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.85)] pointer-events-none"
          style={{ left: `${splitPct}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-zinc-950/95 border-2 border-white shadow-xl flex items-center justify-center text-white">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Fine position presets */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400 px-1">
        <span>Drag handle or press Left / Right arrows to compare</span>
        <div className="flex items-center gap-1">
          {[0, 25, 50, 75, 100].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSplitPct(v)}
              className={`px-2 py-0.5 rounded font-mono cursor-pointer transition-colors ${
                Math.round(splitPct) === v
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400'
              }`}
            >
              {v}%
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
