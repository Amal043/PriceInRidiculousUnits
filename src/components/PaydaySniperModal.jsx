import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Crosshair, ShieldCheck, X } from 'lucide-react';
import { playAlarm, playCoin, playVictory } from '../utils/sound';

const BANK_BALANCE_KEY = 'worthit_bank_balance_v1';

export function PaydaySniperModal({
  itemName,
  priceInInr,
  currency,
  inrPerUsd,
  accent,
  onSaveMoney,
  onClose,
}) {
  const [balanceInput, setBalanceInput] = useState(() => {
    try {
      const saved = localStorage.getItem(BANK_BALANCE_KEY);
      if (saved) {
        const valInr = parseFloat(saved);
        if (Number.isFinite(valInr) && valInr >= 0) {
          return currency === 'USD'
            ? String(Math.round(valInr / inrPerUsd))
            : String(Math.round(valInr));
        }
      }
    } catch {
      // Ignore
    }
    return '';
  });
  const [daysLeft, setDaysLeft] = useState(15);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const sym = currency === 'INR' ? '₹' : '$';
  const formatMoney = (inr) => {
    if (currency === 'USD') {
      const usd = inr / inrPerUsd;
      return `$${Math.abs(usd) < 10 ? usd.toFixed(1) : Math.round(usd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const handleBalanceChange = (e) => {
    const raw = e.target.value;
    setBalanceInput(raw);
    const num = parseFloat(raw);
    if (Number.isFinite(num) && num >= 0) {
      const inrVal = currency === 'INR' ? num : num * inrPerUsd;
      try {
        localStorage.setItem(BANK_BALANCE_KEY, String(Math.round(inrVal)));
      } catch {
        // Ignore
      }
    }
  };

  const hasBalance = balanceInput.trim() !== '' && !Number.isNaN(parseFloat(balanceInput));
  const numericBalance = Math.max(0, parseFloat(balanceInput) || 0);
  const balanceInInr = currency === 'INR' ? numericBalance : numericBalance * inrPerUsd;

  const remainingAfterInr = balanceInInr - priceInInr;
  const safeDays = Math.max(1, daysLeft);
  const dailyBudgetInr = remainingAfterInr / safeDays;
  const isOverdraft = hasBalance && remainingAfterInr < 0;

  useEffect(() => {
    if (isOverdraft) {
      playAlarm();
    }
  }, [isOverdraft]);

  const getSurvivalVerdict = () => {
    if (dailyBudgetInr < 50) return 'Tap water & Parle-G diet for the rest of the month 💀';
    if (dailyBudgetInr < 150) return 'Hostel Maggi & shared auto survival mode 🍜';
    if (dailyBudgetInr < 400) return 'Tapri Chai & samosa budget is barely intact ☕';
    return 'You will survive until payday, somehow 😌';
  };

  const handleProtectBalance = () => {
    playVictory();
    if (priceInInr > 0) onSaveMoney(priceInInr);
    onClose();
  };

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
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <Crosshair className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Payday Survival Budget Sniper
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Payday Sniper"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="rounded-xl bg-amber-50 border-2 border-[#18181B] px-3 py-2 text-[11px] font-bold text-zinc-700">
            💡 <strong>How to use:</strong> Enter your real bank balance &amp; days left until payday to see how badly this impulse shrinks your daily survival budget.
          </div>

          {/* Current Account Balance Input */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
              Your Current Bank / UPI Balance ({currency})
            </label>
            <div className="flex items-center px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white shadow-brutal-sm">
              <span className="font-extrabold text-lg mr-2">{sym}</span>
              <input
                type="number"
                min="0"
                step="any"
                autoFocus
                value={balanceInput}
                onChange={handleBalanceChange}
                placeholder="Enter your current balance"
                className="w-full bg-transparent font-black text-base focus:outline-none"
              />
            </div>
          </div>

          {/* Days Until Next Payday */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold text-zinc-600 mb-1">
              <span>DAYS UNTIL NEXT SALARY / POCKET MONEY</span>
              <span className="font-mono text-[#18181B] text-sm">{daysLeft} days</span>
            </div>
            <input
              type="range"
              min="1"
              max="31"
              value={daysLeft}
              onChange={(e) => setDaysLeft(Number(e.target.value))}
              className="w-full accent-[#18181B] cursor-pointer"
            />
          </div>

          {/* Live Calculation Readout */}
          {!hasBalance ? (
            <div className="rounded-2xl bg-white border-2 border-dashed border-[#18181B] p-5 text-center text-xs font-bold text-zinc-600">
              Enter your current account balance above to see how much you&apos;ll have left per day
              if you buy <strong>{itemName.trim() || 'this item'}</strong> (
              {formatMoney(priceInInr)}).
            </div>
          ) : isOverdraft ? (
            <div className="rounded-2xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal p-4 text-center space-y-1.5">
              <div className="text-base font-black">🚨 INSUFFICIENT FUNDS!</div>
              <p className="text-xs font-bold">
                Buying {itemName.trim() || 'this'} puts you short by{' '}
                <span className="underline font-black">
                  {formatMoney(Math.abs(remainingAfterInr))}
                </span>
                ! Put it back immediately.
              </p>
            </div>
          ) : (
            <div
              style={{ backgroundColor: accent }}
              className="rounded-2xl border-2 border-[#18181B] shadow-brutal p-4 space-y-2 text-[#18181B]"
            >
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span>Balance Left After Purchase:</span>
                <span className="font-mono font-black text-sm">
                  {formatMoney(remainingAfterInr)}
                </span>
              </div>

              <div className="rounded-xl bg-white border-2 border-[#18181B] p-3 text-center">
                <div className="text-[11px] font-extrabold uppercase text-zinc-500">
                  Your New Daily Survival Budget
                </div>
                <div className="text-3xl font-black text-[#18181B] mt-0.5">
                  {formatMoney(dailyBudgetInr)}
                  <span className="text-sm font-bold text-zinc-500"> / day</span>
                </div>
                <div className="text-xs font-bold text-zinc-700 mt-1">{getSurvivalVerdict()}</div>
              </div>
            </div>
          )}

          {priceInInr > 0 && (
            <motion.button
              type="button"
              onClick={handleProtectBalance}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ scale: 0.96 }}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm text-[#18181B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
              <span>Protect My Balance &amp; Save {formatMoney(priceInInr)} 🛡️</span>
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
