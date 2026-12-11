import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2 } from 'lucide-react';
import { getIstDateKey } from '../utils/istTime';
import { playBoing, playPop, playVictory } from '../utils/sound';

const DAILY_DILEMMA_KEY = 'worthit_daily_dilemma_v1';

const SCENARIOS = [
  {
    prompt: 'It is 11:45 PM. Zomato flashes "₹125 OFF on orders above ₹399" — you are not even hungry.',
    savedBonusInr: 420,
    options: [
      {
        id: 'resist',
        label: 'Drink water & sleep 🫡',
        outcome: 'Peak willpower! You dodged ₹420 of midnight regret.',
        isResist: true,
      },
      {
        id: 'maggi',
        label: 'Make ₹14 Maggi at home 🍜',
        outcome: 'Legendary hostel move! Saved ~₹406 + zero delivery tax.',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Order biryani + brownie 🤡',
        outcome: 'Congrats, you paid ₹520 just to feel sleepy and broke.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'A "70% OFF Flash Sale" ends in 4 minutes on sneakers you saw 30 seconds ago.',
    savedBonusInr: 3200,
    options: [
      {
        id: 'resist',
        label: 'Close the tab immediately 🔒',
        outcome: 'Fake urgency defeated! ₹3,200 stays in your UPI.',
        isResist: true,
      },
      {
        id: 'wait',
        label: 'Check if I still want it tomorrow ⏳',
        outcome: 'Smart! 90% of flash-sale cravings vanish by morning.',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Add to cart + express checkout 💸',
        outcome: 'The countdown timer won. Your wallet lost.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'Your cart is ₹310, and Free Delivery unlocks at ₹499 (Delivery fee is ₹40).',
    savedBonusInr: 189,
    options: [
      {
        id: 'resist',
        label: 'Just pay the ₹40 delivery fee 🧠',
        outcome: 'Math genius! You refused to spend ₹189 extra to "save" ₹40.',
        isResist: true,
      },
      {
        id: 'cancel',
        label: 'Cancel the whole order 🫡',
        outcome: 'Maximum defense! ₹350+ saved in one click.',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Add random ₹200 chips & dip 🤡',
        outcome: 'Classic Blinkit trap! Congrats on your expensive dip.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'Salary / pocket money just landed 10 minutes ago. Your friend says "Let’s go out!"',
    savedBonusInr: 1500,
    options: [
      {
        id: 'resist',
        label: 'Move savings out first, then chill 🏦',
        outcome: 'Pro move! Protected ₹1,500 before payday fever kicked in.',
        isResist: true,
      },
      {
        id: 'chai',
        label: 'Suggest Tapri Chai + Momos instead 🥟',
        outcome: 'Same vibes, 10× cheaper! Saved ~₹1,500.',
        isResist: true,
      },
      {
        id: 'cave',
        label: '"Rounds on me tonight!" 🥂',
        outcome: 'Day 1 millionaire, Day 12 Parle-G survivor.',
        isResist: false,
      },
    ],
  },
];

function getTodayKey() {
  return getIstDateKey();
}

function getTodayScenario() {
  const dayStr = getTodayKey();
  let hash = 0;
  for (let i = 0; i < dayStr.length; i++) {
    hash = (hash * 31 + dayStr.charCodeAt(i)) % 100000;
  }
  return SCENARIOS[hash % SCENARIOS.length];
}

function loadTodayPick() {
  try {
    const raw = localStorage.getItem(DAILY_DILEMMA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.date === getTodayKey()) return parsed.optionId;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function DailyDilemmaCard({ accent, currency, inrPerUsd, onSaveMoney }) {
  const scenario = getTodayScenario();
  const [pickedId, setPickedId] = useState(() => loadTodayPick());

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const handlePick = (opt) => {
    if (pickedId) return;
    setPickedId(opt.id);
    try {
      localStorage.setItem(
        DAILY_DILEMMA_KEY,
        JSON.stringify({ date: getTodayKey(), optionId: opt.id })
      );
    } catch {
      // Ignore
    }

    if (opt.isResist) {
      playVictory();
      onSaveMoney?.(scenario.savedBonusInr);
    } else {
      playBoing();
      playPop();
    }
  };

  const pickedOption = scenario.options.find((o) => o.id === pickedId);

  return (
    <section className="mt-4">
      <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5">
            <span
              style={{ backgroundColor: accent }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border-2 border-[#18181B] text-[10px] font-black uppercase"
            >
              <Calendar className="w-3 h-3 stroke-[2.5]" />
              <span>Daily Dilemma</span>
            </span>
            <span className="text-[11px] font-bold text-zinc-500">
              1-Tap Willpower Test (+{formatMoney(scenario.savedBonusInr)} bonus)
            </span>
          </div>
          {pickedOption && (
            <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" /> Answered Today
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm font-extrabold text-[#18181B] leading-snug">
          {scenario.prompt}
        </p>

        <div className="flex flex-wrap gap-2">
          {scenario.options.map((opt) => {
            const isPicked = pickedId === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                disabled={Boolean(pickedId)}
                onClick={() => handlePick(opt)}
                whileHover={!pickedId ? { y: -1 } : undefined}
                whileTap={!pickedId ? { scale: 0.97 } : undefined}
                style={isPicked ? { backgroundColor: opt.isResist ? '#6EE7B7' : '#FDA4AF' } : undefined}
                className={`w-full sm:w-auto text-left sm:text-center px-3 py-2 sm:py-1.5 rounded-xl border-2 border-[#18181B] text-xs font-extrabold transition-colors ${
                  isPicked
                    ? 'shadow-brutal-sm text-[#18181B]'
                    : pickedId
                      ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                      : 'bg-[#FAFAFA] hover:bg-amber-50 text-[#18181B] shadow-brutal-sm cursor-pointer'
                }`}
              >
                {opt.label}
              </motion.button>
            );
          })}
        </div>

        {pickedOption && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl border-2 border-[#18181B] px-3 py-2 text-xs font-extrabold ${
              pickedOption.isResist
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-rose-100 text-rose-900'
            }`}
          >
            {pickedOption.outcome}
          </motion.div>
        )}
      </div>
    </section>
  );
}
