import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

export function IstClockBadge({ istSnapshot, accent, isDangerZoneActive }) {
  const isEvenSecond = istSnapshot.second % 2 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        backgroundColor: isDangerZoneActive ? '#FB7185' : accent,
      }}
      title="Live Indian Standard Time (IST • Asia/Kolkata)"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-full border-2 border-[#18181B] shadow-brutal-sm font-mono text-[11px] sm:text-xs font-black select-none ${
        isDangerZoneActive ? 'text-white' : 'text-[#18181B]'
      }`}
    >
      <motion.span
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="inline-flex items-center justify-center shrink-0"
      >
        <Clock className="w-3.5 h-3.5 stroke-[2.75]" />
      </motion.span>
      <span className="tabular-nums tracking-tight whitespace-nowrap">
        {istSnapshot.formatted12}
      </span>
      <span
        className={`px-1.5 py-0.2 rounded-full text-[9px] font-black border border-[#18181B] ${
          isDangerZoneActive ? 'bg-[#18181B] text-amber-300' : 'bg-white text-[#18181B]'
        }`}
      >
        IST
      </span>
      <span
        className={`w-1.5 h-1.5 rounded-full transition-opacity duration-200 ${
          isDangerZoneActive ? 'bg-amber-300' : 'bg-emerald-600'
        } ${isEvenSecond ? 'opacity-100' : 'opacity-30'}`}
      />
    </motion.div>
  );
}
