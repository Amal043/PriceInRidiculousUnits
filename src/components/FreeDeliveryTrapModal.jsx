import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, RotateCcw, Truck, X } from 'lucide-react';
import { playBoing, playPop } from '../utils/sound';

const JUNK_ITEMS = [
  'Extra Spicy Dip 🌶️',
  'Overpriced Cold Coffee 🧋',
  'Tiny Chocolate Bar 🍫',
  'Artisanal Oregano Sachet 🌿',
  'Mystery Mini Brownie 🧁',
];

const HIDDEN_FEES = [
  { label: 'Platform Fee', amountInr: 18 },
  { label: "Rain Surge Fee (It's Sunny Outside)", amountInr: 35 },
  { label: 'Handling & Packaging Fee', amountInr: 25 },
  { label: 'Late-Night Convenience Tax', amountInr: 49 },
  { label: 'Emotional Damage GST', amountInr: 99 },
];

export function FreeDeliveryTrapModal({
  itemName,
  priceInInr,
  currency,
  inrPerUsd,
  accent,
  onClose,
}) {
  const basePriceInr = priceInInr > 0 ? Math.round(priceInInr) : 499;
  const [step, setStep] = useState(0); // 0..5

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      const usd = inr / inrPerUsd;
      return `$${usd < 10 ? usd.toFixed(2) : Math.round(usd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const addedJunk = JUNK_ITEMS.slice(0, step);
  const addedFees = HIDDEN_FEES.slice(0, step);

  const junkTotalInr = step * 300;
  const feesTotalInr = addedFees.reduce((sum, f) => sum + f.amountInr, 0);
  const deliveryFeeInr = step >= 5 ? 0 : 40;
  const extraSpentInr = junkTotalInr + feesTotalInr;
  const grandTotalInr = basePriceInr + deliveryFeeInr + extraSpentInr;

  const progressPct = Math.min(100, (step / 5) * 100);

  const handleAddJunk = () => {
    if (step >= 5) return;
    if (step === 4) {
      playBoing();
    } else {
      playPop();
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleReset = () => {
    playPop();
    setStep(0);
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
        className="w-full max-w-lg bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              &ldquo;Free Delivery&rdquo; Math Trap
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Free Delivery Trap"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Tempting Free Delivery Progress Bar */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>
                {step >= 5
                  ? '🎉 FREE DELIVERY UNLOCKED! (Total scam achieved)'
                  : `Add ${formatMoney(300)} more to unlock FREE DELIVERY! 🚚`}
              </span>
              <span className="font-mono">{step}/5</span>
            </div>

            <div className="h-4 w-full rounded-xl bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${Math.max(8, progressPct)}%` }}
                transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                className="h-full bg-emerald-400 border-r-2 border-[#18181B]"
              />
            </div>

            {step < 5 && (
              <motion.button
                type="button"
                onClick={handleAddJunk}
                whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                whileTap={{ x: 1, y: 1, boxShadow: '1px 1px 0px #18181B' }}
                style={{ backgroundColor: accent }}
                className="w-full py-2.5 px-3 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm text-[#18181B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>
                  + Add Random Junk ({formatMoney(300)}) to Save {formatMoney(40)}
                </span>
              </motion.button>
            )}
          </div>

          {/* Snowball Cart Breakdown */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] p-4 space-y-2 text-xs sm:text-sm font-bold">
            <div className="flex justify-between">
              <span className="truncate max-w-[220px]">
                🛍️ {itemName.trim() || 'Main Impulse Item'}
              </span>
              <span className="font-mono font-black">{formatMoney(basePriceInr)}</span>
            </div>

            <div className="flex justify-between text-zinc-600">
              <span>🚚 Delivery Fee</span>
              <span className={`font-mono ${deliveryFeeInr === 0 ? 'line-through text-emerald-600' : ''}`}>
                {deliveryFeeInr === 0 ? `${formatMoney(40)} FREE!` : formatMoney(deliveryFeeInr)}
              </span>
            </div>

            {addedJunk.map((junk, idx) => (
              <motion.div
                key={`junk-${idx}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex justify-between text-amber-700"
              >
                <span>+ {junk}</span>
                <span className="font-mono">{formatMoney(300)}</span>
              </motion.div>
            ))}

            {addedFees.map((fee, idx) => (
              <motion.div
                key={`fee-${idx}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex justify-between text-rose-600 text-xs"
              >
                <span>+ {fee.label}</span>
                <span className="font-mono">{formatMoney(fee.amountInr)}</span>
              </motion.div>
            ))}

            <div className="pt-2 border-t-2 border-dashed border-zinc-300 flex justify-between text-base font-black">
              <span>GRAND TOTAL:</span>
              <span className="font-mono">{formatMoney(grandTotalInr)}</span>
            </div>
          </div>

          {/* Reality Check Banner */}
          <div className="rounded-2xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-sm p-3.5 text-center text-xs sm:text-sm font-black">
            {step === 0
              ? `Right now you're paying ${formatMoney(40)} delivery. Don't fall for the trap!`
              : `Congrats! You saved ${formatMoney(40)} on delivery by spending ${formatMoney(extraSpentInr)} extra 🤡`}
          </div>

          {/* Reset Cart Button */}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-zinc-100 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Reset Cart 🔄</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
