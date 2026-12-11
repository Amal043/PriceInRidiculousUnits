import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { RollingNumber } from './RollingNumber';
import { playPop, playSwitch } from '../utils/sound';

const LIFE_INCOME_KEY = 'worthit_life_income_v1';
const HOURS_PER_MONTH = 160;

export function LifeCostConverter({ priceInInr, currency, inrPerUsd, accent }) {
  const [isOpen, setIsOpen] = useState(false);
  const [savedState, setSavedState] = useState(() => {
    try {
      const raw = localStorage.getItem(LIFE_INCOME_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.incomeInr === 'number') {
          return {
            role: parsed.role === 'working' ? 'working' : 'student',
            incomeInr: parsed.incomeInr,
          };
        }
      }
    } catch {
      // Ignore
    }
    return { role: 'student', incomeInr: 10000 };
  });

  useEffect(() => {
    try {
      localStorage.setItem(LIFE_INCOME_KEY, JSON.stringify(savedState));
    } catch {
      // Ignore
    }
  }, [savedState]);

  const handleRoleSwitch = (nextRole) => {
    if (nextRole === savedState.role) return;
    playSwitch();
    setSavedState((prev) => ({
      role: nextRole,
      incomeInr:
        prev.incomeInr === 10000 && nextRole === 'working'
          ? 50000
          : prev.incomeInr === 50000 && nextRole === 'student'
            ? 10000
            : prev.incomeInr,
    }));
  };

  const displayedIncome =
    currency === 'INR'
      ? Math.round(savedState.incomeInr)
      : Math.max(1, Math.round(savedState.incomeInr / inrPerUsd));

  const handleIncomeChange = (e) => {
    const val = Math.max(0, parseFloat(e.target.value) || 0);
    const nextInr = currency === 'INR' ? val : val * inrPerUsd;
    setSavedState((prev) => ({ ...prev, incomeInr: nextInr }));
  };

  const safeIncomeInr = Math.max(1, savedState.incomeInr);
  const hourlyRateInr = safeIncomeInr / HOURS_PER_MONTH;
  const hoursCost = priceInInr / hourlyRateInr;
  const daysCost = hoursCost / 8;
  const wipeoutPct = Math.min(999, Math.round((priceInInr / safeIncomeInr) * 100));
  const barWidthPct = Math.min(100, Math.max(3, wipeoutPct));

  const currencySymbol = currency === 'INR' ? '₹' : '$';

  return (
    <section className="mt-5 flex flex-col items-center">
      {/* Collapsed / Toggle Pill */}
      <motion.button
        type="button"
        onClick={() => {
          playPop();
          setIsOpen((o) => !o);
        }}
        whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
        whileTap={{ x: 1, y: 1, boxShadow: '1px 1px 0px #18181B' }}
        className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-extrabold text-[#18181B] cursor-pointer"
      >
        <Clock className="w-4 h-4 stroke-[2.5]" />
        <span>⏳ How many hours of your life does this cost? (Click to calculate)</span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 stroke-[2.5]" />
        ) : (
          <ChevronDown className="w-4 h-4 stroke-[2.5]" />
        )}
      </motion.button>

      {/* Expandable Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="w-full overflow-hidden"
          >
            <div className="mt-4 rounded-3xl bg-white border-2 border-[#18181B] shadow-brutal p-4 sm:p-6 space-y-4">
              {/* Top Controls: Role Toggle + Income Input */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex p-1 rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] gap-1">
                  <button
                    type="button"
                    onClick={() => handleRoleSwitch('student')}
                    style={savedState.role === 'student' ? { backgroundColor: accent } : undefined}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                      savedState.role === 'student'
                        ? 'border-2 border-[#18181B] shadow-brutal-sm text-[#18181B]'
                        : 'text-zinc-600'
                    }`}
                  >
                    🎓 Student (Pocket Money)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleSwitch('working')}
                    style={savedState.role === 'working' ? { backgroundColor: accent } : undefined}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                      savedState.role === 'working'
                        ? 'border-2 border-[#18181B] shadow-brutal-sm text-[#18181B]'
                        : 'text-zinc-600'
                    }`}
                  >
                    💼 Working (Salary)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-600">
                    Monthly:
                  </span>
                  <div className="flex items-center px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-[#FAFAFA] shadow-brutal-sm w-36">
                    <span className="font-extrabold text-sm mr-1.5">{currencySymbol}</span>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={savedState.incomeInr > 0 ? displayedIncome : ''}
                      onChange={handleIncomeChange}
                      placeholder={savedState.role === 'student' ? '10000' : '50000'}
                      aria-label="Monthly income or pocket money"
                      className="w-full bg-transparent font-extrabold text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Brutal Readout */}
              <div
                style={{ backgroundColor: accent }}
                className="rounded-2xl border-2 border-[#18181B] shadow-brutal-sm p-4 text-[#18181B]"
              >
                <div className="text-lg sm:text-2xl font-black leading-snug">
                  This costs{' '}
                  <span className="inline-block px-2 py-0.5 rounded-lg bg-white border-2 border-[#18181B] mx-1">
                    <RollingNumber value={Number(hoursCost.toFixed(1))} /> hrs
                  </span>{' '}
                  {savedState.role === 'student'
                    ? 'of surviving boring 8 AM lectures'
                    : `of saying "as per my last email"`}
                </div>
                <div className="mt-1.5 text-xs sm:text-sm font-extrabold text-[#18181B]/80">
                  That is roughly{' '}
                  <span className="underline decoration-2">
                    {daysCost < 10 ? daysCost.toFixed(1) : Math.round(daysCost)} days
                  </span>{' '}
                  {savedState.role === 'student'
                    ? 'of hostel mess food.'
                    : 'of staring at spreadsheets.'}
                </div>
              </div>

              {/* Monthly Budget Wipeout Bar */}
              <div>
                <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold mb-1.5">
                  <span>Monthly Budget Wipeout</span>
                  <span className={wipeoutPct >= 50 ? 'text-rose-600' : 'text-[#18181B]'}>
                    {wipeoutPct}% of your month gone in 1 click 💀
                  </span>
                </div>
                <div className="h-5 w-full rounded-xl bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{
                      width: `${barWidthPct}%`,
                      backgroundColor: wipeoutPct >= 75 ? '#EF4444' : wipeoutPct >= 35 ? '#FB923C' : '#22C55E',
                    }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className="h-full border-r-2 border-[#18181B]"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
