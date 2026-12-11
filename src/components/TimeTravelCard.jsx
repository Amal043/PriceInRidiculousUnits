import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, History } from 'lucide-react';
import { RETRO_1995_UNITS } from '../data/units';
import { RollingNumber } from './RollingNumber';
import { playPop } from '../utils/sound';

export function TimeTravelCard({ priceInInr, itemName, currency, numericPrice }) {
  const [isOpen, setIsOpen] = useState(true);

  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;
  const goldGrams = (priceInInr / 468).toFixed(1);
  const movieTickets = Math.round(priceInInr / 15).toLocaleString('en-IN');

  return (
    <section className="mt-8">
      <div className="flex justify-center">
        <motion.button
          type="button"
          onClick={() => {
            playPop();
            setIsOpen((o) => !o);
          }}
          whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
          whileTap={{ x: 1, y: 1, boxShadow: '1px 1px 0px #18181B' }}
          className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-[#FEF3C7] border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-extrabold text-[#18181B] cursor-pointer"
        >
          <History className="w-4 h-4 stroke-[2.5]" />
          <span>🕰️ What This Bought in 1995</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <ChevronDown className="w-4 h-4 stroke-[2.5]" />
          )}
        </motion.button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-3xl bg-[#FFFBEB] border-2 border-[#18181B] shadow-brutal p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-lg bg-[#18181B] text-[#FEF3C7] font-mono text-xs font-black tracking-widest">
                    EST. 1995
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
                    1995 Inflation Time-Travel Machine
                  </h3>
                </div>
                <span className="text-xs font-bold text-amber-900/75 font-mono">
                  Vintage Rupee Purchasing Power
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {RETRO_1995_UNITS.map((u) => {
                  const count = priceInInr / u.priceInr;
                  return (
                    <div
                      key={u.id}
                      className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-3.5 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-2xl">{u.emoji}</span>
                        <span className="text-[10px] font-mono font-bold text-zinc-500">
                          ₹{u.priceInr.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-2">
                        <div className="text-2xl font-black text-[#18181B]">
                          <RollingNumber value={count} />
                        </div>
                        <div className="text-xs font-bold text-zinc-700 leading-snug mt-0.5">
                          {u.title}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-xs sm:text-sm font-bold text-[#18181B] bg-white border-2 border-[#18181B] rounded-xl px-4 py-2.5 italic">
                &ldquo;In 1995, your {formattedPrice} {itemName.trim() || 'impulse buy'} could&apos;ve
                bought {goldGrams}g of 24K gold or {movieTickets} movie tickets. Think about that.&rdquo;
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
