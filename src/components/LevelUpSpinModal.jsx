import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { playCoin, playSuccessChord, playTick, playVictory } from '../utils/sound';

const SPIN_PRIZES = [
  { id: 'xp300', emoji: '⚡', label: '+300 Bonus XP', type: 'xp', amount: 300 },
  { id: 'shield', emoji: '🛡️', label: '+1 Streak Shield', type: 'shield', amount: 1 },
  { id: 'xp600', emoji: '💎', label: '+600 Bonus XP', type: 'xp', amount: 600 },
  { id: 'saved500', emoji: '💰', label: '+₹500 Goal Boost', type: 'saved', amount: 500 },
];

export function LevelUpSpinModal({ level, accent, onClaimPrize, onClose }) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSpin = () => {
    if (spinning || wonPrize) return;
    setSpinning(true);
    const pickIdx = Math.floor(Math.random() * SPIN_PRIZES.length);
    const targetAngle = 1440 + pickIdx * 90 + 45;
    setRotation(targetAngle);

    let ticks = 0;
    const tickTimer = setInterval(() => {
      ticks += 1;
      playTick();
      if (ticks >= 12) clearInterval(tickTimer);
    }, 110);

    setTimeout(() => {
      clearInterval(tickTimer);
      setSpinning(false);
      const prize = SPIN_PRIZES[pickIdx];
      setWonPrize(prize);
      playVictory();
      playCoin();
      playSuccessChord();
      onClaimPrize(prize);
    }, 1600);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[75] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.88, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden"
      >
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between"
        >
          <div className="flex items-center gap-2 font-black text-base text-[#18181B]">
            <Sparkles className="w-5 h-5 stroke-[2.5]" />
            <span>LEVEL UP! You Reached Lv.{level} 🎉</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-5 text-center space-y-4">
          <p className="text-xs font-bold text-zinc-600">
            Spin the Level-Up Bonus Wheel to claim your reward!
          </p>

          <div className="relative mx-auto w-44 h-44 flex items-center justify-center">
            <div className="absolute -top-2 z-20 text-xl">🔻</div>
            <motion.div
              animate={{ rotate: rotation }}
              transition={{ duration: 1.55, ease: [0.16, 1, 0.3, 1] }}
              className="w-40 h-40 rounded-full border-4 border-[#18181B] shadow-brutal grid grid-cols-2 grid-rows-2 overflow-hidden bg-white"
            >
              {SPIN_PRIZES.map((p, i) => (
                <div
                  key={p.id}
                  style={i % 2 === 0 ? { backgroundColor: accent } : undefined}
                  className="flex flex-col items-center justify-center border border-[#18181B] p-1 text-center"
                >
                  <span className="text-2xl">{p.emoji}</span>
                  <span className="text-[9px] font-black leading-tight">{p.label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {wonPrize ? (
            <div className="rounded-2xl bg-emerald-200 border-2 border-[#18181B] p-3 space-y-1">
              <div className="text-2xl">{wonPrize.emoji}</div>
              <div className="text-sm font-black text-[#18181B]">Won: {wonPrize.label}!</div>
            </div>
          ) : (
            <motion.button
              type="button"
              disabled={spinning}
              onClick={handleSpin}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              style={{ backgroundColor: accent }}
              className="w-full py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-sm font-black text-[#18181B] cursor-pointer"
            >
              {spinning ? 'Spinning...' : 'Spin Level-Up Bonus 🎰'}
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
