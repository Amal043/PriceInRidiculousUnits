import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Trash2 } from 'lucide-react';
import { playPop } from '../utils/sound';
import { RollingNumber } from './RollingNumber';

const MAX_CLUSTER_ICONS = 15;

export function ConversionCard({
  unit,
  count,
  itemName,
  accent,
  badgeBg,
  index,
  currency,
  inrPerUsd,
  onOpenPit,
  onDeleteCustom,
}) {
  const wholeCount = Math.floor(count);
  const visibleIcons = Math.min(MAX_CLUSTER_ICONS, Math.max(0, wholeCount));
  const extraCount = Math.max(0, wholeCount - MAX_CLUSTER_ICONS);
  const roundedForRoast = count < 10 ? Number(count.toFixed(1)) : Math.round(count);

  const unitCostDisplay =
    currency === 'INR'
      ? `₹${unit.priceInr.toLocaleString('en-IN')}`
      : `$${(unit.priceInr / inrPerUsd).toFixed(2)}`;

  const roastText = unit.isCustom
    ? unit.customRoast ||
      `You could literally get ${roundedForRoast.toLocaleString('en-IN')} ${unit.title} instead of ${itemName || 'this'}.`
    : unit.roast(roundedForRoast, itemName);

  const [copiedRoast, setCopiedRoast] = useState(false);

  const handleCopyRoast = async () => {
    playPop();
    const shareText = `My ${itemName?.trim() || 'impulse'} = ${roundedForRoast.toLocaleString('en-IN')} ${unit.title} ${unit.emoji}\n"${roastText}" — WorthIt?`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedRoast(true);
      setTimeout(() => setCopiedRoast(false), 1500);
    } catch {
      // Ignore
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 26, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.94 }}
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 24,
        delay: Math.min(0.35, index * 0.055),
      }}
      whileHover={{
        y: -4,
        rotate: index % 2 === 0 ? -0.6 : 0.6,
        boxShadow: '6px 6px 0px #18181B',
      }}
      className="relative flex flex-col justify-between bg-white border-2 border-[#18181B] rounded-2xl p-5 shadow-brutal transition-colors select-none"
    >
      {/* Top Row: Floating Emoji + Unit Price Pill + Custom Badge/Delete */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: index * 0.2,
            }}
            style={{ backgroundColor: badgeBg }}
            className="w-14 h-14 rounded-xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center text-3xl shrink-0"
          >
            {unit.emoji}
          </motion.div>

          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {unit.isCustom && (
              <span
                style={{ backgroundColor: accent }}
                className="px-2 py-0.5 rounded-full text-[10px] font-extrabold border-2 border-[#18181B] text-[#18181B]"
              >
                CUSTOM
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full text-xs font-bold border-2 border-[#18181B] bg-[#FAFAFA] text-[#18181B]">
              1 = {unitCostDisplay}
            </span>
            <button
              type="button"
              onClick={handleCopyRoast}
              title="Copy roast to clipboard"
              aria-label={`Copy ${unit.title} roast`}
              className={`h-7 px-2 rounded-full border-2 border-[#18181B] flex items-center gap-1 text-[10px] font-black transition-colors cursor-pointer ${
                copiedRoast ? 'bg-emerald-300 text-[#18181B]' : 'bg-white hover:bg-amber-50 text-[#18181B]'
              }`}
            >
              {copiedRoast ? (
                <>
                  <Check className="w-3 h-3 stroke-[2.5]" />
                  <span>Copied!</span>
                </>
              ) : (
                <Copy className="w-3 h-3 stroke-[2.5]" />
              )}
            </button>
            {unit.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustom(unit.id)}
                title="Delete custom unit"
                aria-label={`Delete ${unit.title}`}
                className="w-7 h-7 rounded-full border-2 border-[#18181B] bg-white hover:bg-rose-100 text-[#18181B] flex items-center justify-center transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Rolling Counter + Unit Title */}
        <div className="mt-1">
          <div className="text-4xl sm:text-[42px] font-extrabold tracking-tight leading-none text-[#18181B]">
            <RollingNumber value={count} />
          </div>
          <h3 className="mt-1.5 text-lg font-bold text-[#18181B] leading-snug">
            {unit.title}
          </h3>
        </div>

        {/* Mode-specific Roast */}
        <p className="mt-2.5 text-sm font-medium text-zinc-700 leading-relaxed">
          {roastText}
        </p>
      </div>

      {/* Bottom: Mini Icon Cluster + Drop Pile Physics Button */}
      <div className="mt-4 pt-3.5 border-t-2 border-dashed border-zinc-200 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 min-h-[28px]">
          {wholeCount === 0 ? (
            <span className="text-xs font-semibold text-zinc-500 italic">
              Not even 1 full unit yet — keep typing!
            </span>
          ) : (
            <>
              {Array.from({ length: visibleIcons }).map((_, i) => (
                <motion.span
                  key={`${unit.id}-icon-${i}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 480,
                    damping: 20,
                    delay: Math.min(0.45, i * 0.025),
                  }}
                  className="text-base leading-none"
                >
                  {unit.emoji}
                </motion.span>
              ))}

              {extraCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20, delay: 0.35 }}
                  style={{ backgroundColor: accent }}
                  className="ml-1 px-2 py-0.5 rounded-full border-2 border-[#18181B] text-[11px] font-extrabold text-[#18181B]"
                >
                  +{extraCount.toLocaleString('en-IN')} more
                </motion.span>
              )}
            </>
          )}
        </div>

        <motion.button
          type="button"
          onClick={() => onOpenPit(unit, count)}
          whileHover={{ y: -1, boxShadow: '3px 3px 0px #18181B' }}
          whileTap={{ x: 1, y: 1, boxShadow: '1px 1px 0px #18181B' }}
          className="w-full py-1.5 px-3 rounded-xl bg-[#FAFAFA] hover:bg-zinc-100 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold text-[#18181B] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <span>Play &amp; Save 🎮</span>
        </motion.button>
      </div>
    </motion.article>
  );
}
