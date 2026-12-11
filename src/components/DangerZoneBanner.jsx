import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, ShieldAlert } from 'lucide-react';

export function DangerZoneBanner({ isActive, priceInInr, istTimeLabel, onDisableTest }) {
  const [lockSeconds, setLockSeconds] = useState(10);

  useEffect(() => {
    if (!isActive || priceInInr <= 0) {
      setLockSeconds(10);
      return;
    }
    setLockSeconds(10);
    const timer = setInterval(() => {
      setLockSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive, priceInInr]);

  if (!isActive) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="mt-5 rounded-2xl bg-rose-600 text-white border-2 border-[#18181B] shadow-brutal px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-[#18181B] text-amber-300 border-2 border-white flex items-center justify-center shrink-0 animate-pulse">
          <Moon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-black tracking-tight flex items-center gap-1.5 flex-wrap">
            <span>🌙 2 AM IMPULSE DANGER ZONE</span>
            <span className="px-2 py-0.5 rounded-full bg-[#18181B] text-amber-300 text-[10px]">
              +12 GUILT ACTIVE
            </span>
            {istTimeLabel && (
              <span className="px-2 py-0.5 rounded-full bg-white text-[#18181B] text-[10px] font-mono">
                {istTimeLabel} IST
              </span>
            )}
          </div>
          <p className="text-[11px] sm:text-xs font-bold text-rose-100">
            Nothing good is ever bought after midnight. Breathe &amp; reconsider!
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {lockSeconds > 0 && priceInInr > 0 ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#18181B] text-white border border-white/40 font-mono text-xs font-black">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />
            <span>Breathe: {lockSeconds}s</span>
          </span>
        ) : (
          <span className="px-3 py-1.5 rounded-xl bg-emerald-400 text-[#18181B] border-2 border-[#18181B] text-xs font-black">
            Think Clearly 🧘
          </span>
        )}

        {onDisableTest && (
          <button
            type="button"
            onClick={onDisableTest}
            className="px-2.5 py-1.5 rounded-xl bg-white text-[#18181B] border-2 border-[#18181B] text-[11px] font-extrabold cursor-pointer"
          >
            Exit
          </button>
        )}
      </div>
    </motion.section>
  );
}
