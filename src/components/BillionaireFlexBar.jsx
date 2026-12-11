import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Timer } from 'lucide-react';
import { BILLIONAIRE_FLEX } from '../data/units';
import { playSwitch } from '../utils/sound';

function formatEarnTime(seconds) {
  if (seconds <= 0) return '0.00s';
  if (seconds < 0.1) return `${seconds.toFixed(3)}s`;
  if (seconds < 60) return `${seconds.toFixed(2)}s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} min`;
  return `${(seconds / 3600).toFixed(1)} hrs`;
}

function getContextQuip(seconds) {
  if (seconds < 0.1) return 'literally while blinking 👀';
  if (seconds < 2) return 'faster than you can close this tab 💨';
  if (seconds < 60) return 'before his chai even cools down ☕';
  if (seconds < 900) return 'during a single bathroom break 🚽';
  return 'still faster than your salary credit 💸';
}

export function BillionaireFlexBar({ priceInInr, accent }) {
  const [selectedId, setSelectedId] = useState('ambani');
  const activePerson = BILLIONAIRE_FLEX.find((b) => b.id === selectedId) || BILLIONAIRE_FLEX[0];
  const earnSeconds = priceInInr / activePerson.rateInrPerSec;

  const handleSelect = (id) => {
    if (id !== selectedId) {
      playSwitch();
      setSelectedId(id);
    }
  };

  return (
    <section className="mt-5 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 mr-1">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ backgroundColor: accent }}
            className="w-7 h-7 rounded-lg border-2 border-[#18181B] flex items-center justify-center shrink-0"
          >
            <Timer className="w-4 h-4 stroke-[2.5] text-[#18181B]" />
          </motion.div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-600">
            Earn Time:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {BILLIONAIRE_FLEX.map((person) => {
            const isSelected = person.id === activePerson.id;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => handleSelect(person.id)}
                style={isSelected ? { backgroundColor: accent } : undefined}
                className={`px-2.5 py-1 rounded-full border-2 border-[#18181B] text-xs font-extrabold transition-all cursor-pointer ${
                  isSelected ? 'shadow-brutal-sm -translate-y-0.5' : 'bg-[#FAFAFA] hover:bg-zinc-100'
                }`}
              >
                {person.emoji} {person.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#18181B]">
        <span>{activePerson.name} earns this in</span>
        <span
          style={{ backgroundColor: accent }}
          className="px-2.5 py-0.5 rounded-lg border-2 border-[#18181B] font-mono font-black"
        >
          {formatEarnTime(earnSeconds)}
        </span>
        <span className="text-zinc-600 font-bold hidden sm:inline">
          — {getContextQuip(earnSeconds)}
        </span>
      </div>
    </section>
  );
}
