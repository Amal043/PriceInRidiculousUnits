import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { playPop } from '../utils/sound';

function getShaadiStatus(priceInInr, itemName, formattedPrice) {
  const item = itemName.trim() || 'Impulse';
  if (priceInInr <= 500) {
    return {
      key: 'eligible',
      bg: '#DCFCE7',
      textColor: '#18181B',
      pulse: false,
      text: '💍 Bio Status: Eligible & Responsible (+5 Rishta Points)',
    };
  }
  if (priceInInr <= 2500) {
    return {
      key: 'mild',
      bg: '#FEF08A',
      textColor: '#18181B',
      pulse: false,
      text: `💍 Bio Status: Mildly Reckless (-4% Rishta Value — "Buys ${item} without asking")`,
    };
  }
  if (priceInInr <= 15000) {
    return {
      key: 'redflag',
      bg: '#FFEDD5',
      textColor: '#18181B',
      pulse: false,
      text: `💍 Bio Status: Red Flag Detected (-22% Rishta Value — "Blew ${formattedPrice} on ${item}")`,
    };
  }
  if (priceInInr <= 60000) {
    return {
      key: 'unmatchable',
      bg: '#FECACA',
      textColor: '#18181B',
      pulse: false,
      text: '💍 Bio Status: Unmatchable (-65% Rishta Value — "Relatives have stopped forwarding biodatas")',
    };
  }
  return {
    key: 'single',
    bg: '#DC2626',
    textColor: '#FFFFFF',
    pulse: true,
    text: "💍 Bio Status: Permanently Single (Even Sharma ji's family blocked you)",
  };
}

export function ShaadiBioStrip({ priceInInr, itemName, currency, numericPrice }) {
  const [copied, setCopied] = useState(false);

  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;
  const status = getShaadiStatus(priceInInr, itemName, formattedPrice);

  const handleCopy = async () => {
    playPop();
    try {
      await navigator.clipboard.writeText(status.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <motion.section
      animate={{
        backgroundColor: status.bg,
        color: status.textColor,
      }}
      transition={{ duration: 0.25 }}
      className={`mt-5 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 ${
        status.pulse ? 'animate-pulse' : ''
      }`}
    >
      <motion.p
        key={status.key}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs sm:text-sm font-extrabold leading-snug"
      >
        {status.text}
      </motion.p>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white text-[#18181B] border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer hover:bg-zinc-100 shrink-0"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 stroke-[2.5] text-emerald-600" />
            <span>Copied to clipboard!</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>📋 Copy Bio</span>
          </>
        )}
      </button>
    </motion.section>
  );
}
