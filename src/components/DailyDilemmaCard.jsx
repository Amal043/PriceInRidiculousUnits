import React, { useEffect, useState } from 'react';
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
  {
    prompt: 'You got an email: "Upgrade to Noise-Cancelling Headphones Pro (Only ₹18,999 with No-Cost EMI)"',
    savedBonusInr: 18999,
    options: [
      {
        id: 'resist',
        label: 'My ₹999 earphones still work fine 🎧',
        outcome: 'Elite discipline! ₹18,999 stays in your account.',
        isResist: true,
      },
      {
        id: 'emi',
        label: 'EMIs are still real money — skip! 🧠',
        outcome: 'Zero EMI trap! Future You just sighed in relief.',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Buy on 9-month EMI 💳',
        outcome: 'Congratulations on paying rent for headphones.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'Rain starts pouring at 5 PM and Blinkit has "Monsoon Cravings: Hot Pakoras & Cold Coffee — ₹380".',
    savedBonusInr: 350,
    options: [
      {
        id: 'resist',
        label: 'Make ₹15 adrak chai at home ☕',
        outcome: 'Cozy AND rich! Saved ₹350 + ₹35 rain surge fee.',
        isResist: true,
      },
      {
        id: 'wait',
        label: 'Eat biscuits & wait out the craving 🍪',
        outcome: 'Rain stopped, craving stopped, ₹350 saved.',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Pay ₹35 rain surge + ₹380 order 🌧️',
        outcome: 'You literally paid extra because clouds existed.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'An Instagram reel shows a "Life-Changing ₹2,499 Desk Lamp" you did not know existed 10 seconds ago.',
    savedBonusInr: 2499,
    options: [
      {
        id: 'resist',
        label: 'Scroll past — tube light works great 💡',
        outcome: 'Algorithm defeated! ₹2,499 saved from reel hypnosis.',
        isResist: true,
      },
      {
        id: 'bookmark',
        label: 'Save reel, never actually buy 📌',
        outcome: '99% of saved reels are forgotten in 24 hours. Smart!',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Click "Shop Now" in bio 🤡',
        outcome: 'Instagram Ads: 1, Your Bank Balance: 0.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'A friend invites you to a ₹650 artisanal matcha cafe just to "work for 2 hours".',
    savedBonusInr: 620,
    options: [
      {
        id: 'resist',
        label: 'Meet at library / home with ₹20 coffee 📚',
        outcome: 'Zero aesthetic tax! Saved ₹620 for actual goals.',
        isResist: true,
      },
      {
        id: 'chai',
        label: 'Tapri meetup + walk instead ☕',
        outcome: 'Better conversations, ₹620 richer!',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Order matcha + avocado toast 🥑',
        outcome: 'Great Instagram story, tragic UPI statement.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'Your favourite clothing brand drops a "Limited Edition Hoodie" for ₹4,999 ("Only 3 left!").',
    savedBonusInr: 4999,
    options: [
      {
        id: 'resist',
        label: 'I already own 4 hoodies in my cupboard 🧥',
        outcome: 'Wardrobe reality check passed! ₹4,999 saved.',
        isResist: true,
      },
      {
        id: 'wait',
        label: 'Wait 72 hours before deciding ⏳',
        outcome: 'Patience wins! Saved ₹4,999 from FOMO marketing.',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Buy before "Only 3 left" sells out 🔥',
        outcome: 'Spoiler: they restock it next Tuesday.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'Weekend boredom hits: "Maybe I should subscribe to 3 more OTT/gaming passes (₹1,200/mo)?"',
    savedBonusInr: 1200,
    options: [
      {
        id: 'resist',
        label: 'Cancel unused subscriptions instead ✂️',
        outcome: 'Reverse impulse! Saved ₹1,200/month cleanly.',
        isResist: true,
      },
      {
        id: 'free',
        label: 'Play free games / YouTube tonight 🎮',
        outcome: 'Zero recurring damage! ₹1,200 protected.',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Enable auto-pay on all 3 💳',
        outcome: 'Auto-debit will haunt you every 1st of the month.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'You are 2 km from home. Cab app quotes ₹260 ("Peak Demand") while shared auto is ₹25.',
    savedBonusInr: 235,
    options: [
      {
        id: 'resist',
        label: 'Hop in shared auto / walk 🛺',
        outcome: 'Street smart! Saved ₹235 in 10 minutes.',
        isResist: true,
      },
      {
        id: 'wait',
        label: 'Wait 5 mins for surge to drop ⏱️',
        outcome: 'Surge vanished and your ₹235 stayed safe!',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Book Prime Sedan for 2 km 🚕',
        outcome: '₹130 per kilometer. Truly royal.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'Mid-week exam/work stress: "Retail therapy! Let me buy ₹3,500 sneakers to feel better."',
    savedBonusInr: 3500,
    options: [
      {
        id: 'resist',
        label: 'Go for a walk & listen to music 🚶',
        outcome: 'Free dopamine! ₹3,500 saved from stress-shopping.',
        isResist: true,
      },
      {
        id: 'nap',
        label: 'Take a 30-min power nap 😴',
        outcome: 'Woke up rested AND ₹3,500 richer!',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Checkout to cure stress 👟',
        outcome: 'Temporary high, permanent bank alert.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'Amazon says: "Frequently Bought Together — Add ₹1,450 screen guard + RGB stand?"',
    savedBonusInr: 1450,
    options: [
      {
        id: 'resist',
        label: 'Uncheck all extras immediately ❌',
        outcome: 'Upsell blocked! ₹1,450 stays in your pocket.',
        isResist: true,
      },
      {
        id: 'local',
        label: 'Buy ₹150 guard from local shop later 🏪',
        outcome: 'Saved ₹1,300 with basic common sense!',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Add all 3 to cart 🛒',
        outcome: 'You came for 1 item and left with a museum.',
        isResist: false,
      },
    ],
  },
  {
    prompt: 'At the mall food court, someone offers a "₹899 Jumbo Combo" when you just wanted a ₹180 wrap.',
    savedBonusInr: 719,
    options: [
      {
        id: 'resist',
        label: 'Stick to the ₹180 wrap only 🌯',
        outcome: 'Combo trap dodged! Saved ₹719 cleanly.',
        isResist: true,
      },
      {
        id: 'water',
        label: 'Skip the ₹180 soda too 💧',
        outcome: 'Hydrated AND ₹719 richer!',
        isResist: true,
      },
      {
        id: 'cave',
        label: 'Upgrade to Jumbo Combo + dessert 🍦',
        outcome: 'Food coma + ₹899 lighter.',
        isResist: false,
      },
    ],
  },
];

function getTodayKey() {
  return getIstDateKey();
}

function getTodayScenario(dayStr = getTodayKey()) {
  const [y, m, d] = dayStr.split('-').map((n) => parseInt(n, 10));
  if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) {
    const dayIndex = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    return SCENARIOS[((dayIndex % SCENARIOS.length) + SCENARIOS.length) % SCENARIOS.length];
  }
  return SCENARIOS[0];
}

function loadTodayPick(dayKey = getTodayKey()) {
  try {
    const raw = localStorage.getItem(DAILY_DILEMMA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.date === dayKey) return parsed.optionId;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function DailyDilemmaCard({ accent, currency, inrPerUsd, onSaveMoney }) {
  const [dayKey, setDayKey] = useState(() => getTodayKey());
  const scenario = getTodayScenario(dayKey);
  const [pickedId, setPickedId] = useState(() => loadTodayPick(dayKey));

  useEffect(() => {
    const interval = setInterval(() => {
      const nextKey = getTodayKey();
      if (nextKey !== dayKey) {
        setDayKey(nextKey);
        setPickedId(loadTodayPick(nextKey));
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [dayKey]);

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
              <span>Daily Dilemma • {dayKey}</span>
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
