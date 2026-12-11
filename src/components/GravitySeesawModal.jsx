import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Scale, X } from 'lucide-react';
import { playBoing, playSlideDown, playVictory } from '../utils/sound';

export function GravitySeesawModal({
  itemName,
  numericPrice,
  priceInInr,
  currency,
  accent,
  onSaveMoney,
  onClose,
}) {
  const [value, setValue] = useState(0); // 0..98
  const [wallToast, setWallToast] = useState(false);

  const trackRef = useRef(null);
  const isDraggingRef = useRef(false);
  const lastMoveAtRef = useRef(0);
  const valueRef = useRef(0);
  const wallHitCooldownRef = useRef(0);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Gravity loop pulling the knob back to 0% when paused or released
  useEffect(() => {
    let rafId = 0;

    const tick = (now) => {
      const current = valueRef.current;
      const isPausedOrReleased =
        !isDraggingRef.current || now - lastMoveAtRef.current > 130;

      if (current > 0.2 && isPausedOrReleased) {
        const pull = Math.max(0.8, current * 0.085);
        const next = Math.max(0, current - pull);
        valueRef.current = next;
        setValue(next);
        if (current > 12) {
          playSlideDown();
        }
      } else if (current > 0 && current <= 0.2 && isPausedOrReleased) {
        valueRef.current = 0;
        setValue(0);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updateValueFromPointer = (clientX) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    let clamped = Math.max(0, Math.min(100, rawPct));

    // Invisible wall bounce at 95%+
    if (clamped >= 95) {
      clamped = 92; // Bounce off 98% wall
      const now = performance.now();
      if (now - wallHitCooldownRef.current > 900) {
        wallHitCooldownRef.current = now;
        playBoing();
        setWallToast(true);
        setTimeout(() => setWallToast(false), 2200);
      }
    }

    lastMoveAtRef.current = performance.now();
    valueRef.current = clamped;
    setValue(clamped);
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    updateValueFromPointer(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    updateValueFromPointer(e.clientX);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleGiveUp = () => {
    playVictory();
    if (priceInInr > 0) onSaveMoney(priceInInr);
    onClose();
  };

  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;
  const tiltDeg = -(value / 100) * 18; // Tilts downward to -18deg

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              The Gravity Seesaw Need-It Slider
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Seesaw Modal"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6 text-center">
          <p className="text-sm sm:text-base font-extrabold text-[#18181B]">
            Drag the slider to <span className="underline">100%</span> if you genuinely NEED this{' '}
            <span className="font-black">{itemName.trim() || 'item'}</span>.
          </p>

          {/* Seesaw Assembly */}
          <div className="relative pt-8 pb-6 flex flex-col items-center">
            {/* Wall Bounce Toast */}
            <AnimatePresence>
              {wallToast && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute -top-1 z-30 px-3.5 py-1.5 rounded-full bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-black"
                >
                  Nice try. Even physics knows you don&apos;t need this. 🤡
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tilting Track */}
            <motion.div
              ref={trackRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              animate={{ rotate: tiltDeg }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="relative w-full h-11 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal flex items-center px-3 cursor-grab active:cursor-grabbing touch-none select-none"
            >
              {/* Fill bar */}
              <div
                style={{ width: `${value}%`, backgroundColor: accent }}
                className="absolute left-0 top-0 bottom-0 rounded-l-xl border-r-2 border-[#18181B] opacity-75 pointer-events-none"
              />

              {/* Draggable Knob */}
              <div
                style={{ left: `calc(${value}% - 18px)` }}
                className="relative z-10 w-9 h-9 rounded-xl bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center text-xs font-black pointer-events-none"
              >
                {Math.round(value)}%
              </div>
            </motion.div>

            {/* Triangular Fulcrum */}
            <div className="mt-1 flex flex-col items-center">
              <div className="w-0 h-0 border-l-[18px] border-l-transparent border-r-[18px] border-r-transparent border-b-[24px] border-b-[#18181B]" />
              <div className="w-24 h-2 bg-[#18181B] rounded-full" />
            </div>
          </div>

          {/* Escape Button */}
          <motion.button
            type="button"
            onClick={handleGiveUp}
            whileHover={{ y: -2, boxShadow: '5px 5px 0px #18181B' }}
            whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
            className="w-full py-3 px-4 rounded-2xl bg-emerald-400 text-[#18181B] border-2 border-[#18181B] shadow-brutal font-black text-sm sm:text-base cursor-pointer"
          >
            Fine, I Don&apos;t Need It (Save {formattedPrice}) 🫡
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
