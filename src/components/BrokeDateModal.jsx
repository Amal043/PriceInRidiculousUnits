import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Minus, Plus, X } from 'lucide-react';
import { playAlarm, playPop, playTick, playVictory } from '../utils/sound';

const LIFE_INCOME_KEY = 'worthit_life_income_v1';

const HABITS = [
  { id: 'chai', emoji: '☕', label: 'Tapri Chai / Coffee', costInr: 50, defaultQty: 2 },
  { id: 'zomato', emoji: '🛵', label: 'Zomato / Swiggy Order', costInr: 250, defaultQty: 1 },
  { id: 'auto', emoji: '🛺', label: 'Auto / Cab Rides', costInr: 120, defaultQty: 1 },
  { id: 'momos', emoji: '🥟', label: 'Evening Momos / Snacks', costInr: 80, defaultQty: 1 },
  { id: 'blinkit', emoji: '🛍️', label: 'Random Blinkit / Impulse', costInr: 150, defaultQty: 0 },
];

function getInitialBudgetInr() {
  try {
    const raw = localStorage.getItem(LIFE_INCOME_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.incomeInr === 'number' && parsed.incomeInr > 0) {
        return Math.round(parsed.incomeInr);
      }
    }
  } catch {
    // Ignore
  }
  return 10000;
}

export function BrokeDateModal({ currency, inrPerUsd, accent, onClose }) {
  const [budgetInr, setBudgetInr] = useState(() => getInitialBudgetInr());
  const [counts, setCounts] = useState(() =>
    Object.fromEntries(HABITS.map((h) => [h.id, h.defaultQty]))
  );

  const [isSimulating, setIsSimulating] = useState(false);
  const [currentDay, setCurrentDay] = useState(0); // 0..30
  const [remainingInr, setRemainingInr] = useState(budgetInr);
  const [brokeDay, setBrokeDay] = useState(null); // number | null
  const [survivedAll, setSurvivedAll] = useState(false);
  const [shake, setShake] = useState(false);

  const simTimerRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, [onClose]);

  const dailyBurnInr = HABITS.reduce((sum, h) => sum + (counts[h.id] || 0) * h.costInr, 0);

  const sym = currency === 'INR' ? '₹' : '$';
  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(Math.max(0, inr) / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(Math.max(0, inr)).toLocaleString('en-IN')}`;
  };

  const displayedBudget =
    currency === 'INR' ? Math.round(budgetInr) : Math.round(budgetInr / inrPerUsd);

  const handleBudgetChange = (e) => {
    const val = Math.max(0, parseFloat(e.target.value) || 0);
    const nextInr = currency === 'INR' ? val : val * inrPerUsd;
    setBudgetInr(nextInr);
    if (!isSimulating) {
      setRemainingInr(nextInr);
      setCurrentDay(0);
      setBrokeDay(null);
      setSurvivedAll(false);
    }
  };

  const adjustHabit = (id, delta) => {
    if (isSimulating) return;
    playPop();
    setCounts((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(10, (prev[id] || 0) + delta)),
    }));
  };

  const handleSimulate = () => {
    if (simTimerRef.current) clearInterval(simTimerRef.current);

    setIsSimulating(true);
    setCurrentDay(0);
    setRemainingInr(budgetInr);
    setBrokeDay(null);
    setSurvivedAll(false);
    setShake(false);

    let day = 0;
    let bal = budgetInr;

    simTimerRef.current = setInterval(() => {
      day += 1;
      bal -= dailyBurnInr;
      setCurrentDay(day);
      setRemainingInr(Math.max(0, bal));

      if (bal <= 0) {
        clearInterval(simTimerRef.current);
        simTimerRef.current = null;
        setIsSimulating(false);
        setBrokeDay(day);
        setShake(true);
        playAlarm();
        setTimeout(() => setShake(false), 500);
        return;
      }

      playTick();

      if (day >= 30) {
        clearInterval(simTimerRef.current);
        simTimerRef.current = null;
        setIsSimulating(false);
        setSurvivedAll(true);
        playVictory();
      }
    }, 65);
  };

  const balancePct = budgetInr > 0 ? Math.max(0, Math.min(100, (remainingInr / budgetInr) * 100)) : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={
          shake
            ? { scale: 1, y: 0, opacity: 1, x: [0, -6, 6, -4, 4, 0] }
            : { scale: 1, y: 0, opacity: 1, x: 0 }
        }
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Which Date Will I Go Broke?
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Broke Date Simulator"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Top Inputs + Habit Steppers */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 space-y-2.5">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                  Monthly Budget ({currency})
                </label>
                <div className="flex items-center px-3 py-2 rounded-xl border-2 border-[#18181B] bg-white shadow-brutal-sm">
                  <span className="font-extrabold mr-1.5">{sym}</span>
                  <input
                    type="number"
                    min="1"
                    value={displayedBudget}
                    disabled={isSimulating}
                    onChange={handleBudgetChange}
                    className="w-full bg-transparent font-extrabold text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-white border-2 border-[#18181B] p-2.5 text-xs font-bold flex items-center justify-between">
                <span className="text-zinc-600">Daily Burn Rate:</span>
                <span className="font-black text-rose-600">{formatMoney(dailyBurnInr)}/day</span>
              </div>

              <motion.button
                type="button"
                onClick={handleSimulate}
                disabled={isSimulating}
                whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                style={{ backgroundColor: accent }}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-sm text-[#18181B] cursor-pointer disabled:opacity-60"
              >
                {isSimulating ? 'Simulating...' : 'Simulate My Month 📅'}
              </motion.button>
            </div>

            {/* Daily Habit Steppers */}
            <div className="md:col-span-7 space-y-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                Daily Habits
              </div>
              {HABITS.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white border-2 border-[#18181B]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold truncate">
                      {h.emoji} {h.label}
                    </div>
                    <div className="text-[10px] font-bold text-zinc-500">
                      {formatMoney(h.costInr)} each
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isSimulating}
                      onClick={() => adjustHabit(h.id, -1)}
                      className="w-6 h-6 rounded-lg bg-[#FAFAFA] border-2 border-[#18181B] flex items-center justify-center hover:bg-zinc-100"
                    >
                      <Minus className="w-3 h-3 stroke-[2.5]" />
                    </button>
                    <span className="w-5 text-center font-mono font-black text-xs">
                      {counts[h.id] || 0}
                    </span>
                    <button
                      type="button"
                      disabled={isSimulating}
                      onClick={() => adjustHabit(h.id, 1)}
                      className="w-6 h-6 rounded-lg bg-[#FAFAFA] border-2 border-[#18181B] flex items-center justify-center hover:bg-zinc-100"
                    >
                      <Plus className="w-3 h-3 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Remaining Balance Bar */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] p-3">
            <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
              <span>Remaining Balance (Day {currentDay}/30)</span>
              <span className={remainingInr <= 0 ? 'text-rose-600' : 'text-emerald-600'}>
                {formatMoney(remainingInr)}
              </span>
            </div>
            <div className="h-4 w-full rounded-lg bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
              <motion.div
                initial={false}
                animate={{
                  width: `${balancePct}%`,
                  backgroundColor: balancePct > 40 ? '#22C55E' : balancePct > 15 ? '#FACC15' : '#EF4444',
                }}
                transition={{ duration: 0.08 }}
                className="h-full border-r-2 border-[#18181B]"
              />
            </div>
          </div>

          {/* 30-Day 7-Column Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 30 }).map((_, idx) => {
              const dayNum = idx + 1;
              const isVisited = dayNum <= currentDay;
              const isBrokeHere = brokeDay === dayNum;

              return (
                <div
                  key={dayNum}
                  style={
                    isBrokeHere
                      ? { backgroundColor: '#EF4444', color: '#FFFFFF' }
                      : isVisited
                        ? { backgroundColor: accent }
                        : undefined
                  }
                  className={`relative h-10 sm:h-11 rounded-xl border-2 border-[#18181B] flex flex-col items-center justify-center font-mono text-xs font-black transition-colors ${
                    !isVisited ? 'bg-white text-zinc-400' : 'text-[#18181B]'
                  }`}
                >
                  <span>{dayNum}</span>
                  {isBrokeHere && (
                    <span className="text-[8px] sm:text-[9px] font-black leading-none tracking-tight">
                      💀 BROKE
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Result Verdict */}
          <AnimatePresence>
            {(brokeDay !== null || survivedAll) && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`rounded-2xl border-2 border-[#18181B] shadow-brutal-sm p-3.5 text-center text-xs sm:text-sm font-extrabold ${
                  brokeDay !== null ? 'bg-rose-100 text-[#18181B]' : 'bg-emerald-200 text-[#18181B]'
                }`}
              >
                {brokeDay !== null
                  ? `💀 You will go broke on Day ${brokeDay} (only ${brokeDay - 1} days survived). Hope you like Parle-G and tap water for the rest of the month.`
                  : `🏆 Financial Legend! You survived all 30 days with ${formatMoney(remainingInr)} left over.`}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
