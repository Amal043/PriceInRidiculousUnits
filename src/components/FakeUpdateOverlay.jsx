import React, { useEffect, useState } from 'react';
import { playVictory } from '../utils/sound';

export function FakeUpdateOverlay({ onComplete, onAbort }) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onAbort();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onAbort]);

  useEffect(() => {
    // 6 seconds total from 0% to 100%
    const interval = setInterval(() => {
      setPct((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 2);
      });
    }, 120);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (pct === 100) {
      const doneTimer = setTimeout(() => {
        playVictory();
        onComplete();
      }, 250);
      return () => clearTimeout(doneTimer);
    }
  }, [pct, onComplete]);

  const statusText =
    pct <= 35
      ? 'Installing Common Sense Update (KB-2026)... Do not close this tab.'
      : pct <= 75
        ? 'Scanning bank account for surviving rupees...'
        : 'Deleting terrible impulse purchase from memory...';

  return (
    <div className="fixed inset-0 z-[9998] bg-[#0078D7] text-white font-sans flex flex-col items-center justify-center p-6 select-none">
      <div className="max-w-md w-full flex flex-col items-center text-center space-y-6">
        {/* Crisp CSS Spinning Ring Loader */}
        <div className="w-14 h-14 rounded-full border-4 border-white/30 border-t-white animate-spin" />

        <div className="space-y-2">
          <div className="text-2xl sm:text-3xl font-light tracking-tight">
            {pct}% complete
          </div>
          <p className="text-sm sm:text-base font-normal text-white/90 min-h-[48px]">
            {statusText}
          </p>
        </div>

        <p className="text-xs text-white/70">
          Your browser will be emotionally restored shortly.
        </p>
      </div>

      {/* Subtle Esc Hint */}
      <button
        type="button"
        onClick={onAbort}
        className="fixed bottom-4 left-4 text-[11px] text-white/55 hover:text-white cursor-pointer"
      >
        Press Esc to abort
      </button>
    </div>
  );
}
