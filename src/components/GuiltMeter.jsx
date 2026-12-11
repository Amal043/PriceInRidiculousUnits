import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, RefreshCw } from 'lucide-react';
import { playAlarm, playPop } from '../utils/sound';

const TIERS = [
  {
    id: 'harmless',
    label: 'Harmless Treat 😌',
    barColor: '#22C55E',
    badgeBg: '#DCFCE7',
    roasts: {
      college: 'Chill, even your broke hostel roommate approves this one.',
      gym: 'Zero impact on the protein budget. Proceed with gains.',
      parent: 'Okay fine, even Dad will not calculate the FD interest on this.',
      bengaluru: 'Less than a single Koramangala cold brew. Ship it.',
      mumbai: 'Cheaper than a SoBo cafe water bottle. All good.',
      billionaire: 'Pocket lint for a future oligarch.',
    },
  },
  {
    id: 'mild',
    label: 'Mild Regret Incoming 👀',
    barColor: '#FACC15',
    badgeBg: '#FEF08A',
    roasts: {
      college: 'That is officially a week of tapri chai & maggi gone.',
      gym: 'Could have been a fresh tub of creatine, bro. Think twice.',
      parent: 'Mom is already asking "Zaroorat kya thi iski?"',
      bengaluru: 'Bro, that is 4 Indiranagar craft beers gone.',
      mumbai: 'You just traded 100 Vada Pavs for this.',
      billionaire: 'Barely a tip for the yacht valet.',
    },
  },
  {
    id: 'crying',
    label: 'Wallet Is Crying 😭',
    barColor: '#FB923C',
    badgeBg: '#FFEDD5',
    roasts: {
      college: 'Your UPI balance is about to enter survival mode until next month.',
      gym: 'Skipping chicken breast for this? Anabolic tragedy.',
      parent: '"Ghar pe isse achha bana lete!" — incoming 20-minute lecture.',
      bengaluru: 'One Silk Board Uber surge is already painful enough, bro.',
      mumbai: 'That is literally a full year of First-Class Local passes.',
      billionaire: 'Cute. Still cheaper than one minute of private jet fuel.',
    },
  },
  {
    id: 'damage',
    label: 'Financial Damage 🚨',
    barColor: '#FB7185',
    badgeBg: '#FFE4E6',
    roasts: {
      college: 'Bro, that is literally a whole semester of mess fees.',
      gym: 'You just sacrificed a full year of desi gym + whey.',
      parent: 'Dad just opened his Excel sheet to audit your life choices.',
      bengaluru: 'Even your ESOPs are crying right now.',
      mumbai: 'Bro, that is 150 trips across the Bandra-Worli Sea-Link.',
      billionaire: 'Now we are talking! Treat yourself like royalty.',
    },
  },
  {
    id: 'kidney',
    label: 'EMI & Kidney Alert 💀',
    barColor: '#EF4444',
    badgeBg: '#FECACA',
    roasts: {
      college: 'Hope you enjoy eating air and plain hostel dal until 2028.',
      gym: 'Not even 10 scoops of pre-workout can wake you up from this EMI.',
      parent: 'Beta, itne mein toh pure saal ka ration aa jata.',
      bengaluru: 'Time to pivot your startup idea to "How to pay rent".',
      mumbai: 'Even Marine Drive waves cannot wash away this EMI.',
      billionaire: 'A true billionaire never looks at the price tag anyway.',
    },
  },
];

const ANGEL_EXCUSES = [
  (item, priceInr) => [
    `You will use ${item || 'this'} twice and let it collect dust.`,
    `Invest ₹${Math.round(priceInr).toLocaleString('en-IN')} in an index fund and thank yourself in 2035.`,
    'Wait 48 hours—if you still want it after sleeping on it, maybe.',
  ],
  (item) => [
    `Future you is begging you to close this tab instead of buying ${item || 'this'}.`,
    'Does this spark long-term joy, or just 15 minutes of unboxing dopamine?',
    'Your bank account balance called; it wants a restraining order.',
  ],
  (item) => [
    `Think of how many peaceful nights you get without worrying about ${item || 'this'} EMI.`,
    'You already own something at home that does 90% of the same job.',
    'Close the app, drink a glass of water, and walk away a champion.',
  ],
];

const DEVIL_EXCUSES = [
  (item) => [
    `Technically ${item || 'it'} is free if you don't check your bank app.`,
    'You worked hard this week (you showed up).',
    "Money comes back, this exact vibe doesn't.",
  ],
  (item) => [
    `Imagine how cool you'll look with ${item || 'this'} for at least 3 days.`,
    'Inflation means it will only get more expensive tomorrow—buy now!',
    'It is basically an investment in your mental health.',
  ],
  (item) => [
    `Divide the cost of ${item || 'this'} by 365 days—practically ₹0 a day!`,
    'You only live once, and your cart is literally glowing.',
    'Click Buy Now before common sense catches up to you.',
  ],
];

const ESSENTIAL_KEYWORDS = [
  'book', 'course', 'laptop', 'medicine', 'grocer', 'rent', 'bill', 'fees',
  'tuition', 'health', 'doctor', 'milk', 'ration', 'ticket', 'train', 'bus',
];
const IMPULSE_KEYWORDS = [
  'sneaker', 'shoe', 'watch', 'gaming', 'console', 'ps5', 'bag', 'perfume',
  'party', 'pub', 'zomato', 'swiggy', 'makeup', 'headphone', 'earbud', 'airpod',
  'iphone', 'macbook', 'hoodie', 'concert', 'coffee',
];

function getSavedMonthlyIncomeInr() {
  try {
    const raw = localStorage.getItem('worthit_life_income_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      const val = Number(parsed?.incomeInr ?? parsed);
      if (Number.isFinite(val) && val > 0) return val;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function computeGuilt(priceInInr, { itemName = '', isDangerZone = false } = {}) {
  if (priceInInr <= 0) {
    return { score: 0, tier: TIERS[0], factors: [] };
  }

  // 1. Base logarithmic/bracketed price score (0–85)
  let baseScore = 0;
  if (priceInInr < 500) {
    baseScore = (priceInInr / 500) * 18;
  } else if (priceInInr < 2500) {
    baseScore = 18 + ((priceInInr - 500) / 2000) * 20;
  } else if (priceInInr < 10000) {
    baseScore = 38 + ((priceInInr - 2500) / 7500) * 20;
  } else if (priceInInr < 50000) {
    baseScore = 58 + ((priceInInr - 10000) / 40000) * 20;
  } else {
    baseScore = Math.min(90, 78 + ((priceInInr - 50000) / 80000) * 12);
  }

  const factors = [`💵 Price Base: ${Math.round(baseScore)} pts`];

  // 2. Real Monthly Income / Budget Ratio modifier (-5 to +20)
  const monthlyIncome = getSavedMonthlyIncomeInr();
  let incomeDelta = 0;
  if (monthlyIncome) {
    const pctOfMonth = (priceInInr / monthlyIncome) * 100;
    if (pctOfMonth >= 50) incomeDelta = 20;
    else if (pctOfMonth >= 25) incomeDelta = 12;
    else if (pctOfMonth >= 10) incomeDelta = 5;
    else if (pctOfMonth < 3) incomeDelta = -5;
    factors.push(
      `📊 ${pctOfMonth < 1 ? pctOfMonth.toFixed(1) : Math.round(pctOfMonth)}% of Month (${
        incomeDelta >= 0 ? `+${incomeDelta}` : incomeDelta
      })`
    );
  }

  // 3. Item Category Intent modifier (-10 to +10)
  const lower = String(itemName || '').toLowerCase();
  let categoryDelta = 0;
  if (ESSENTIAL_KEYWORDS.some((kw) => lower.includes(kw))) {
    categoryDelta = -10;
    factors.push('📚 Essential (-10)');
  } else if (IMPULSE_KEYWORDS.some((kw) => lower.includes(kw))) {
    categoryDelta = 10;
    factors.push('🛍️ High-Impulse (+10)');
  }

  // 4. Late-Night 2 AM Danger Zone (+12)
  let nightDelta = 0;
  if (isDangerZone) {
    nightDelta = 12;
    factors.push('🌙 2 AM Tax (+12)');
  }

  const score = Math.max(0, Math.min(100, Math.round(baseScore + incomeDelta + categoryDelta + nightDelta)));
  const tier =
    score <= 20
      ? TIERS[0]
      : score <= 45
        ? TIERS[1]
        : score <= 70
          ? TIERS[2]
          : score <= 90
            ? TIERS[3]
            : TIERS[4];

  return { score, tier, factors };
}

export function GuiltMeter({
  priceInInr,
  modeId,
  itemName,
  isDangerZone = false,
  guiltOverride = null,
  onOpenCaptcha,
}) {
  const computed = computeGuilt(priceInInr, { itemName, isDangerZone });
  const score = guiltOverride ? guiltOverride.score : computed.score;
  const barColor = guiltOverride ? guiltOverride.barColor : computed.tier.barColor;
  const badgeBg = guiltOverride ? guiltOverride.badgeBg : computed.tier.badgeBg;
  const badgeLabel = guiltOverride ? guiltOverride.label : computed.tier.label;
  const roast = guiltOverride
    ? guiltOverride.verdict
    : computed.tier.roasts[modeId] || computed.tier.roasts.college;

  const isDanger = score >= 91;
  const wasDangerRef = useRef(false);

  const [advisorMode, setAdvisorMode] = useState(null); // null | 'angel' | 'devil'
  const [excuseIdx, setExcuseIdx] = useState(0);

  useEffect(() => {
    if (isDanger && !wasDangerRef.current) {
      playAlarm();
    }
    wasDangerRef.current = isDanger;
  }, [isDanger]);

  const handleToggleAdvisor = (nextMode) => {
    playPop();
    setAdvisorMode((prev) => (prev === nextMode ? null : nextMode));
  };

  const handleRefreshExcuse = () => {
    playPop();
    setExcuseIdx((i) => (i + 1) % 3);
  };

  const currentBullets =
    advisorMode === 'angel'
      ? ANGEL_EXCUSES[excuseIdx](itemName, priceInInr)
      : advisorMode === 'devil'
        ? DEVIL_EXCUSES[excuseIdx](itemName, priceInInr)
        : [];

  return (
    <motion.section
      animate={isDanger ? { x: [0, -3, 3, -2, 2, 0] } : { x: 0 }}
      transition={
        isDanger
          ? { duration: 0.45, repeat: Infinity, repeatDelay: 2.5 }
          : { duration: 0.2 }
      }
      className="mt-7 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div
            style={{ backgroundColor: barColor }}
            className="w-9 h-9 rounded-xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center shrink-0"
          >
            <Flame className="w-5 h-5 text-[#18181B] stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-[#18181B]">
                Impulse Guilt Meter
              </h2>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full border-2 border-[#18181B] bg-[#FAFAFA]">
                {score}%
              </span>
            </div>
            <p className="text-xs font-semibold text-zinc-500">
              {itemName ? `Assessing "${itemName}" damage...` : 'Assessing your cart damage...'}
            </p>
          </div>
        </div>

        <motion.span
          key={badgeLabel}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          style={{ backgroundColor: badgeBg }}
          className="px-3.5 py-1.5 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-extrabold text-[#18181B]"
        >
          {badgeLabel}
        </motion.span>
      </div>

      {/* Segmented Progress Bar with Diagonal Hazard Stripes */}
      <div className="relative h-7 w-full rounded-xl bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
        <motion.div
          initial={false}
          animate={{ width: `${Math.max(4, score)}%`, backgroundColor: barColor }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="h-full border-r-2 border-[#18181B] relative"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, rgba(24,24,27,0.12), rgba(24,24,27,0.12) 8px, transparent 8px, transparent 16px)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 grid grid-cols-5">
          <div className="border-r-2 border-[#18181B]/25" />
          <div className="border-r-2 border-[#18181B]/25" />
          <div className="border-r-2 border-[#18181B]/25" />
          <div className="border-r-2 border-[#18181B]/25" />
          <div />
        </div>
      </div>

      {/* Factor Breakdown Pills */}
      {!guiltOverride && computed.factors.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {computed.factors.map((f) => (
            <span
              key={f}
              className="px-2 py-0.5 rounded-full bg-[#FAFAFA] border border-[#18181B] text-[10px] font-extrabold text-zinc-700"
            >
              {f}
            </span>
          ))}
        </div>
      )}

      {/* Mode-Specific Verdict Roast */}
      <p className="mt-3 text-xs sm:text-sm font-bold text-[#18181B] bg-[#FAFAFA] border-2 border-[#18181B] rounded-xl px-3.5 py-2">
        {roast}
      </p>

      {/* Devil vs. Angel Advice Toggle */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <motion.button
          type="button"
          onClick={() => handleToggleAdvisor('angel')}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#18181B] text-xs font-extrabold cursor-pointer transition-colors ${
            advisorMode === 'angel'
              ? 'bg-[#BAE6FD] shadow-brutal-sm'
              : 'bg-[#E0F2FE]/70 hover:bg-[#BAE6FD]/70'
          }`}
        >
          <span>😇 Talk Me Out of It</span>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => handleToggleAdvisor('devil')}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#18181B] text-xs font-extrabold cursor-pointer transition-colors ${
            advisorMode === 'devil'
              ? 'bg-[#FDA4AF] shadow-brutal-sm'
              : 'bg-[#FFE4E6]/80 hover:bg-[#FDA4AF]/70'
          }`}
        >
          <span>😈 Enable My Bad Decisions</span>
        </motion.button>

        {onOpenCaptcha && (
          <motion.button
            type="button"
            onClick={() => {
              playPop();
              onOpenCaptcha();
            }}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#18181B] bg-[#FAFAFA] hover:bg-zinc-100 text-xs font-extrabold cursor-pointer transition-colors"
          >
            <span>🤖 Prove You Need It</span>
          </motion.button>
        )}
      </div>

      {/* Expandable Speech Bubble */}
      <AnimatePresence mode="wait">
        {advisorMode && (
          <motion.div
            key={advisorMode}
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="overflow-hidden"
          >
            <div
              className={`mt-3 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm p-3.5 sm:p-4 ${
                advisorMode === 'angel' ? 'bg-[#ECFEFF]' : 'bg-[#FFF1F2]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#18181B]">
                  {advisorMode === 'angel' ? '😇 Shoulder Angel Says:' : '😈 Shoulder Devil Says:'}
                </span>
                <button
                  type="button"
                  onClick={handleRefreshExcuse}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border-2 border-[#18181B] text-[11px] font-extrabold hover:bg-zinc-100 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3 stroke-[2.5]" />
                  <span>Refresh Excuse 🔄</span>
                </button>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm font-bold text-[#18181B] list-disc pl-5">
                {currentBullets.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
