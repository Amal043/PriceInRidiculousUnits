import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const EXPRESSIONS = ['😱', '⚡', '💔', '📺', '😭', '🚨'];

export function SerialModeEffect({ activeDrama }) {
  return (
    <AnimatePresence>
      {activeDrama && (
        <div
          key={activeDrama.id}
          className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden"
        >
          {/* 3-Beat Dramatic Lightning & Crimson Vignette */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.78, 0, 0.85, 0, 0.92, 0],
            }}
            transition={{ duration: 1.5, times: [0, 0.08, 0.28, 0.42, 0.62, 0.76, 1] }}
            className="absolute inset-0 bg-gradient-to-br from-amber-200 via-white to-rose-300"
          />

          {/* Flying Dramatic Reaction Emojis */}
          {EXPRESSIONS.map((em, idx) => {
            const angle = (idx / EXPRESSIONS.length) * Math.PI * 2;
            return (
              <motion.span
                key={em}
                initial={{ scale: 0, x: 0, y: 0, opacity: 0 }}
                animate={{
                  scale: [0.4, 1.8, 1.2],
                  x: Math.cos(angle) * 165,
                  y: Math.sin(angle) * 135,
                  rotate: [0, -18, 18, 0],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{ duration: 1.45, ease: 'easeOut' }}
                className="absolute text-4xl sm:text-5xl drop-shadow-[3px_3px_0px_#18181B]"
              >
                {em}
              </motion.span>
            );
          })}

          {/* Bold Neo-Brutalist Serial Plot-Twist Stamp */}
          <motion.div
            initial={{ scale: 0.4, rotate: -14, opacity: 0 }}
            animate={{
              scale: [0.6, 1.2, 0.94, 1.24, 1.02, 1.28, 0.9],
              rotate: [-12, 8, -9, 6, -5, 4, 0],
              opacity: [0, 1, 1, 1, 1, 1, 0],
            }}
            transition={{ duration: 1.5 }}
            className="relative px-6 py-4 rounded-2xl bg-[#FACC15] text-[#18181B] border-4 border-[#18181B] shadow-brutal-lg text-center mx-4 max-w-md"
          >
            <div className="text-3xl sm:text-4xl mb-1">
              {activeDrama.emoji || '😱⚡'}
            </div>
            <div className="text-xl sm:text-3xl font-black tracking-tight uppercase leading-tight">
              {activeDrama.caption}
            </div>
            {activeDrama.subtext && (
              <div className="mt-1.5 text-xs sm:text-sm font-extrabold text-[#18181B]/85">
                {activeDrama.subtext}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
