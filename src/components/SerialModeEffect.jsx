import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function SerialModeEffect({ activeDrama }) {
  return (
    <AnimatePresence>
      {activeDrama && (
        <div
          key={activeDrama.id}
          className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden"
        >
          {/* 3-Beat White/Gold Lightning Flash Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.72, 0, 0.82, 0, 0.9, 0],
            }}
            transition={{ duration: 1.35, times: [0, 0.08, 0.28, 0.42, 0.62, 0.76, 1] }}
            className="absolute inset-0 bg-gradient-to-br from-amber-200 via-white to-yellow-300"
          />

          {/* Bold Neo-Brutalist Caption Stamp */}
          <motion.div
            initial={{ scale: 0.4, rotate: -14, opacity: 0 }}
            animate={{
              scale: [0.6, 1.18, 0.96, 1.22, 1.05, 1.25, 0.9],
              rotate: [-10, 6, -8, 5, -4, 3, 0],
              opacity: [0, 1, 1, 1, 1, 1, 0],
            }}
            transition={{ duration: 1.4 }}
            className="relative px-6 py-4 rounded-2xl bg-[#FACC15] text-[#18181B] border-4 border-[#18181B] shadow-brutal-lg text-center mx-4"
          >
            <div className="text-xl sm:text-3xl font-black tracking-tight uppercase">
              {activeDrama.caption}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
