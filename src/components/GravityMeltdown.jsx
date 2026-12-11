import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const FLOATING_STICKERS = [
  { emoji: '💸', top: '18%', left: '8%', rotate: -18 },
  { emoji: '📉', top: '26%', right: '10%', rotate: 16 },
  { emoji: '🔥', top: '62%', left: '6%', rotate: 12 },
  { emoji: '💸', top: '70%', right: '8%', rotate: -22 },
  { emoji: '📉', top: '44%', left: '86%', rotate: 24 },
];

export function GravityMeltdown({ isCollapsed, onFix }) {
  return (
    <AnimatePresence>
      {isCollapsed && (
        <>
          {/* Floating Warning Stickers */}
          <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
            {FLOATING_STICKERS.map((s, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, y: -40, rotate: 0 }}
                animate={{
                  scale: 1,
                  y: [0, -10, 0],
                  rotate: s.rotate,
                }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{
                  scale: { type: 'spring', stiffness: 360, damping: 18, delay: i * 0.06 },
                  y: { duration: 2.2, repeat: Infinity, delay: i * 0.2 },
                }}
                style={{ top: s.top, left: s.left, right: s.right }}
                className="absolute text-4xl sm:text-5xl drop-shadow-[3px_3px_0px_#18181B]"
              >
                {s.emoji}
              </motion.div>
            ))}
          </div>

          {/* Fixed Top-Center Recovery Banner */}
          <motion.div
            initial={{ y: -90, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -90, opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg"
          >
            <div className="rounded-2xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-lg px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm font-black tracking-tight">
                💥 GREAT JOB. YOU CRASHED THE ECONOMY.
              </div>
              <motion.button
                type="button"
                onClick={onFix}
                whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                whileTap={{ x: 1, y: 1, boxShadow: '1px 1px 0px #18181B' }}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-[#18181B] border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black cursor-pointer shrink-0"
              >
                Fine, Fix It 🔧
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
