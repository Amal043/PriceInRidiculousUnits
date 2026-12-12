import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, HelpCircle, Sparkles, X } from 'lucide-react';
import { playChime, playPop, playVictory } from '../utils/sound';

const GUIDE_STEPS = [
  {
    id: 0,
    badge: 'STEP 1 • INPUTS & REALITY',
    emoji: '💸',
    title: 'Enter Cost, Stack Carts & Spot Hidden Traps',
    description:
      'Start by typing any item & price, clicking a Quick-Fill Chip, adding your own Custom Impulse (+ Add My Impulse), or pasting an Amazon/Flipkart/Myntra link!',
    items: [
      '🛒 Harmless Cart: Stack multiple small buys to expose the snowball total',
      '⏳ Life Hours & 🕰️ 1995 Time-Travel: See work hours & 1995 gold/petrol prices',
      '🫘 Kidney Rate: Live % of 1 Kidney right under your price',
      '🥚 Secret Keywords: Type iphone, crypto, chai, momos, gym, or gift',
    ],
    tip: 'Switch between ₹ INR / $ USD and 5 Modes (College, Gym, Parent, Bengaluru, Mumbai) anytime!',
  },
  {
    id: 1,
    badge: 'STEP 2 • GUILT, GOALS & LOOT',
    emoji: '🎁',
    title: 'Multi-Factor Guilt, Dream Goals & Daily Loot',
    description:
      'Watch the Impulse Guilt Meter score your purchase using Price Base, % of Monthly Income & Item Category—then climb the 730-Day Login Treasure Map!',
    items: [
      '🎯 Dream Goal Bar: Set a real target (e.g. Goa Trip) & fill it as you save',
      '🗓️ Daily Dilemma: 1-tap daily scenario with bonus savings',
      '🔥 730-Day Treasure Map (Header): Daily IST check-in for XP, T-Shirts & Pajamas!',
      '😇 Angel / 😈 Devil & 🤖 Need-It CAPTCHA inside the Guilt Meter',
    ],
    tip: 'Your bottom-left Wallet Pet tracks your mouse, reacts to prices, and wears unlocked hats!',
  },
  {
    id: 2,
    badge: 'STEP 3 • ARCADE, BATTLES & CALLS',
    emoji: '⚔️',
    title: 'Play Mini-Games, Duel & Share Receipts',
    description:
      'Every conversion card & hero button gives you a fun way to talk yourself out of bad decisions and stack your 🛡️ Total Saved counter!',
    items: [
      '🎮 Play & Save: 15s Fruit-Ninja slash game on every card (dodge 💣 EMI Bombs)',
      '📋 Copy Roast & + Add Custom Unit on the conversion grid',
      '⚔️ Battle Mode: Smart Challenger OR Custom Item A vs. B showdown',
      '📞 Reality Check Call (Mom / Future You) & 🧾 Receipt / Story PNG Export',
    ],
    tip: 'Winning Arcade or Battle unlocks the 💾 Windows 95 Retro skin (🎨 Palette in header)!',
  },
  {
    id: 3,
    badge: 'STEP 4 • TOP-RIGHT FUN TOOLS',
    emoji: '🧰',
    title: 'Unlock All 16 Fun Tools & Chaos Traps',
    description:
      'Open the Top-Right Fun Tools Menu (⋮ on Mobile / ⚡ Fun Tools ▾ on Desktop)! Keep your daily IST login streak to unlock more tools:',
    items: [
      '🌱 Day 1: 🏠 Hostel Squad (4-letter rooms) & 🎡 Friend Roulette unlocked',
      '🧰 Day 3 Streak: Unlocks 📸 Crime Mugshot, 📅 Broke Date & 🚚 Free Delivery Trap',
      '🔓 Day 7 Streak: Unlocks ALL 16 (🎬 Serial Mode, ⚖️ Seesaw, 🫀 Lie Detector, 💔 Breakup, 🤝 24h Vault, 🎯 Payday Sniper, 🆚 Poll & more!)',
      '🏆 Arena & XP Hub (⚡ Lv.X in Header): Levels 1–100, Daily Quests, Global Raid, 1v1 Duels & Referrals',
    ],
    tip: 'Click 🔥 Xd in the header anytime to open your 730-Day Login Treasure Map!',
  },
  {
    id: 4,
    badge: 'STEP 5 • BOSS FIGHT & INDIA FEED',
    emoji: '😈',
    title: 'Beat the 10-Stage Boss & Unlock Live India Feed',
    description:
      'Ready for the ultimate challenge? Catch the runaway Surprise Me button, climb the real Leaderboard, and compete with your City & College!',
    items: [
      '🎲 Surprise Me Boss: 10 stages + ⚡ Daily Mutation (Tiny, 6 Decoys, Turbo, Iron Shield, Spinny)',
      '🏆 Leaderboard: Register/Login to compete in 🏆 All-Time & ⚡ Today’s Mutation (👑 Daily Champ)',
      '🇮🇳 Live India Feed & Broke-O-Meter: Unlock with your City, State & College',
      '🔥 No-Spend Streak, 🚨 Footer Gravity Meltdown & 🤖 WorthIt AI Chatbot',
    ],
    tip: 'Catching the 10-Stage Boss unlocks Secret 💎 Billionaire Mode & crowns Today’s Daily Champ!',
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
        className="w-full max-w-xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center">
              <HelpCircle className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#18181B] leading-none">
                Welcome to WorthIt? — Full Guide
              </h2>
              <p className="text-[11px] font-extrabold text-[#18181B]/75 mt-1">
                Every single feature &amp; mini-game explained in 5 quick steps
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
        <div className="px-4 sm:px-5 pt-3.5 grid grid-cols-5 gap-1.5 shrink-0">
          {GUIDE_STEPS.map((s, idx) => {
            const active = idx === stepIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStep(idx)}
                style={active ? { backgroundColor: accent } : undefined}
                className={`py-1.5 px-1.5 rounded-xl border-2 border-[#18181B] text-[11px] font-black transition-all cursor-pointer flex items-center justify-center gap-1 ${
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
        <div className="p-4 sm:p-5 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-[#18181B] text-[10px] font-black tracking-wider">
                  {current.badge}
                </span>
                <span className="text-2xl">{current.emoji}</span>
              </div>

              <h3 className="text-base sm:text-lg font-black text-[#18181B] leading-snug">
                {current.title}
              </h3>

              <p className="text-xs font-bold text-zinc-700 leading-relaxed">
                {current.description}
              </p>

              <ul className="space-y-1.5">
                {current.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl bg-[#FAFAFA] border border-[#18181B] px-3 py-1.5 text-[11px] sm:text-xs font-extrabold text-[#18181B]"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className="rounded-xl bg-amber-50 border-2 border-[#18181B] px-3 py-2 text-[11px] font-extrabold text-[#18181B]">
                💡 <strong>Pro Tip:</strong> {current.tip}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Footer CTAs */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                playVictory();
                onTryDemo();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-300 hover:bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Try ₹4,500 Sneakers Demo! 👟</span>
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-100 border-2 border-[#18181B] text-xs font-extrabold text-[#18181B] cursor-pointer"
              >
                Skip
              </button>
              <motion.button
                type="button"
                onClick={handleNext}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                style={{ backgroundColor: accent }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
              >
                <span>
                  {stepIdx < GUIDE_STEPS.length - 1 ? 'Next Rule' : 'Start Playing!'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
