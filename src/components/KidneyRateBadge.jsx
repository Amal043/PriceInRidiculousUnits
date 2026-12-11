import React from 'react';
import { motion } from 'framer-motion';

const ONE_KIDNEY_INR = 1000000; // ₹10,00,000

export function KidneyRateBadge({ priceInInr }) {
  const kidneyPercent = (priceInInr / ONE_KIDNEY_INR) * 100;
  const kidneysCount = priceInInr / ONE_KIDNEY_INR;

  const pctDisplay =
    kidneyPercent < 1
      ? kidneyPercent.toFixed(2)
      : kidneyPercent < 10
        ? kidneyPercent.toFixed(2)
        : kidneyPercent.toFixed(1);

  let label = '';
  if (kidneyPercent < 1) {
    label = `🫘 Cost: ${pctDisplay}% of 1 Kidney (Both organs safe... for now)`;
  } else if (kidneyPercent < 10) {
    label = `🫘 Cost: ${pctDisplay}% of 1 Kidney (Mild organ anxiety detected)`;
  } else if (kidneyPercent < 50) {
    label = `🚨 Cost: ${pctDisplay}% of 1 Kidney (Approaching Official iPhone Kidney Territory)`;
  } else if (kidneyPercent < 100) {
    label = `⚠️ Cost: ${pctDisplay}% of 1 Kidney (Hospital bed pre-booked)`;
  } else {
    label = `💀 Cost: ${kidneysCount.toFixed(1)} Kidneys Required (You literally don't have enough organs for this)`;
  }

  const barWidth = Math.min(100, Math.max(2, kidneyPercent));
  const isDanger = kidneyPercent >= 10;

  return (
    <div className="mt-3.5 flex justify-center">
      <div className="inline-flex flex-col sm:flex-row sm:items-center gap-2 bg-white border-2 border-[#18181B] rounded-2xl px-3.5 py-2 shadow-brutal-sm max-w-full">
        <span className="text-[11px] sm:text-xs font-extrabold text-[#18181B] text-center sm:text-left">
          {label}
        </span>
        <div className="w-full sm:w-20 h-2.5 rounded-full bg-zinc-100 border border-[#18181B] overflow-hidden shrink-0">
          <motion.div
            initial={false}
            animate={{
              width: `${barWidth}%`,
              backgroundColor: isDanger ? '#EF4444' : '#22C55E',
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
}
