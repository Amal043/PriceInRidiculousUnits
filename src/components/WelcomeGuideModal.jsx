import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, HelpCircle, Sparkles, X } from 'lucide-react';
import { playChime, playPop, playVictory } from '../utils/sound';

const GUIDE_STEPS = [
  {
    id: 0,
    badge: 'STEP 1 • REALITY CHECK',
    emoji: '💸',
    title: 'Enter Any Impulse Cost (or Paste a Shopping Link)',
    description:
      'Type what you are about to buy—or paste an Amazon, Flipkart, or Myntra link! Switch between 5 hilarious modes (College Student, Gym Bro, Indian Parent, Bengaluru Tech Bro, Mumbai Hustler) to see the true cost in Chais, Momos, Life Hours & Kidneys.',
    tip: 'Secret: Try typing "iphone", "crypto", "chai", or "gym" as the item name!',
  },
  {
    id: 1,
    badge: 'STEP 2 • DARK ARCADE DECK',
    emoji: '⚡',
    title: 'Explore 13+ Fun Tools & Chaos Traps',
    description:
      'Use the glowing RGB Arcade Deck below the input card! Spin Friend Roulette 🎡, generate a Crime Mugshot 📸, test your heart rate on the Lie Detector 🫀, lock desires in the 24h Vault 🤝 (for 2× bonus!), or check your daily survival budget in Payday Sniper 🎯.',
    tip: 'Every tool shows a quick "How to Use" banner inside so you never get lost.',
  },
  {
    id: 2,
    badge: 'STEP 3 • ARCADE & BATTLES',
    emoji: '🎮',
    title: 'Play Mini-Games & Save Real Money',
    description:
      'Click "Play & Save 🎮" on any unit card for a 15-second Fruit-Ninja slash game (avoid 💣 EMI Bombs!), challenge your cart in Battle Mode ⚔️, or answer a Reality Check 📞 call from Mom or Future You.',
    tip: 'Resisting items builds your 🔥 Daily No-Spend Streak & unlocks Retro Skins (Win95 & Hacker)!',
  },
  {
    id: 3,
    badge: 'STEP 4 • BOSS FIGHT & RANKS',
    emoji: '😈',
    title: 'Beat the 10-Stage "Surprise Me 🎲" Boss',
    description:
      'Click "Surprise Me 🎲" in the bottom-right to start a 10-stage chase (with proximity radar, decoys, ghost mode & a 3-HP Boss Shield!). Catch it to set a real Speedrun Leaderboard record, or post your resists to the Live India Feed & Hostel Squads.',
    tip: 'Need help anytime? Ask WorthIt AI 🤖 right above the Surprise Me button!',
  },
];

export function WelcomeGuideModal({ accent, onTryDemo, onClose }) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    playChime();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const current = GUIDE_STEPS[stepIdx];

  const handleSelectStep = (idx) => {
    playPop();
    setStepIdx(idx);
  };

  const handleNext = () => {
    playPop();
    if (stepIdx < GUIDE_STEPS.length - 1) {
      setStepIdx((s) => s + 1);
    } else {
      playVictory();
      onTryDemo();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[75] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-4 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center">
              <HelpCircle className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#18181B] leading-none">
                Welcome to WorthIt? — How to Play
              </h2>
              <p className="text-[11px] font-extrabold text-[#18181B]/75 mt-1">
                4 quick rules to ruin your impulse cart &amp; have fun
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Welcome Guide"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Step Selector Pills */}
        <div className="px-4 sm:px-5 pt-4 grid grid-cols-4 gap-2">
          {GUIDE_STEPS.map((s, idx) => {
            const active = idx === stepIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStep(idx)}
                style={active ? { backgroundColor: accent } : undefined}
                className={`py-2 px-2 rounded-xl border-2 border-[#18181B] text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  active ? 'shadow-brutal-sm -translate-y-0.5' : 'bg-white hover:bg-zinc-100'
                }`}
              >
                <span>{s.emoji}</span>
                <span className="hidden sm:inline">Step {idx + 1}</span>
                <span className="sm:hidden">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Active Step Content */}
        <div className="p-4 sm:p-5 space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ backgroundColor: accent }}
                  className="px-2.5 py-0.5 rounded-full border-2 border-[#18181B] text-[10px] font-black uppercase tracking-wider"
                >
                  {current.badge}
                </span>
                <span className="text-3xl">{current.emoji}</span>
              </div>

              <h3 className="text-lg sm:text-xl font-black text-[#18181B] leading-snug">
                {current.title}
              </h3>

              <p className="text-xs sm:text-sm font-bold text-zinc-700 leading-relaxed">
                {current.description}
              </p>

              <div className="rounded-xl bg-[#FAFAFA] border-2 border-dashed border-[#18181B] px-3 py-2 text-xs font-extrabold text-[#18181B]">
                💡 {current.tip}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <motion.button
              type="button"
              onClick={() => {
                playVictory();
                onTryDemo();
              }}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ scale: 0.96 }}
              style={{ backgroundColor: accent }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm text-[#18181B] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 stroke-[2.5]" />
              <span>Try ₹4,500 Sneakers Demo! 👟</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleNext}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ scale: 0.96 }}
              className="px-4 py-2.5 rounded-xl bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{stepIdx < GUIDE_STEPS.length - 1 ? 'Next Rule' : 'Let Me Play'}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
