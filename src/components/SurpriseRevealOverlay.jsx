import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { playPop, playTick, playVictory } from '../utils/sound';

const REEL_ITEMS = ['👟', '📱', '🎮', '✈️', '⌚', '🎧', '🍕', '💻'];

export function SurpriseRevealOverlay({
  revealType, // 'slot' | 'lootbox' | 'decrypt'
  winningPick,
  currency,
  inrPerUsd,
  accent,
  onFinish,
}) {
  const [phase, setPhase] = useState(0); // 0..3
  const [scrambleText, setScrambleText] = useState('₹??,???');
  const [slotEmojis, setSlotEmojis] = useState(['👟', '🎮', '✈️']);

  const sym = currency === 'INR' ? '₹' : '$';
  const displayVal =
    currency === 'INR'
      ? winningPick.priceInr
      : Math.max(1, Math.round(winningPick.priceInr / inrPerUsd));
  const formattedPrice = `${sym}${displayVal.toLocaleString('en-IN')}`;

  useEffect(() => {
    const timers = [];

    if (revealType === 'slot') {
      const spinInterval = setInterval(() => {
        playTick();
        setSlotEmojis([
          REEL_ITEMS[Math.floor(Math.random() * REEL_ITEMS.length)],
          REEL_ITEMS[Math.floor(Math.random() * REEL_ITEMS.length)],
          REEL_ITEMS[Math.floor(Math.random() * REEL_ITEMS.length)],
        ]);
      }, 90);

      timers.push(
        setTimeout(() => {
          setPhase(1);
          playPop();
        }, 650),
        setTimeout(() => {
          setPhase(2);
          playPop();
        }, 1250),
        setTimeout(() => {
          clearInterval(spinInterval);
          setPhase(3);
          playVictory();
        }, 1850),
        setTimeout(() => onFinish(), 2650)
      );

      return () => {
        clearInterval(spinInterval);
        timers.forEach(clearTimeout);
      };
    }

    if (revealType === 'lootbox') {
      timers.push(
        setTimeout(() => {
          setPhase(1);
          playTick();
        }, 450),
        setTimeout(() => {
          setPhase(2);
          playTick();
        }, 950),
        setTimeout(() => {
          setPhase(3);
          playVictory();
        }, 1500),
        setTimeout(() => onFinish(), 2450)
      );
      return () => timers.forEach(clearTimeout);
    }

    // 'decrypt'
    const chars = '0123456789#$%@&*';
    const scrambler = setInterval(() => {
      playTick();
      const rand = Array.from({ length: 6 })
        .map(() => chars[Math.floor(Math.random() * chars.length)])
        .join('');
      setScrambleText(`${sym}${rand}`);
    }, 75);

    timers.push(
      setTimeout(() => setPhase(1), 600),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => {
        clearInterval(scrambler);
        setPhase(3);
        playVictory();
      }, 1750),
      setTimeout(() => onFinish(), 2550)
    );

    return () => {
      clearInterval(scrambler);
      timers.forEach(clearTimeout);
    };
  }, [revealType, sym, onFinish]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 select-none"
    >
      {revealType === 'slot' && (
        <motion.div
          initial={{ scale: 0.85, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          style={{ backgroundColor: accent }}
          className="w-full max-w-md rounded-3xl border-4 border-[#18181B] shadow-brutal-lg p-6 text-center space-y-4"
        >
          <div className="inline-block px-3.5 py-1 rounded-full bg-[#18181B] text-white text-xs font-black uppercase tracking-widest">
            🎰 IMPULSE JACKPOT REEL
          </div>

          <div className="grid grid-cols-3 gap-2.5 bg-white border-2 border-[#18181B] rounded-2xl p-3 shadow-brutal-sm">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-20 rounded-xl bg-[#FAFAFA] border-2 border-[#18181B] flex items-center justify-center text-4xl"
              >
                {phase > idx ? '🎯' : slotEmojis[idx]}
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border-2 border-[#18181B] p-4 min-h-[84px] flex flex-col justify-center">
            {phase < 3 ? (
              <div className="text-sm font-black text-zinc-500 animate-pulse">
                LOCKING IN YOUR FINANCIAL REGRET...
              </div>
            ) : (
              <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }}>
                <div className="text-sm font-extrabold text-zinc-600">{winningPick.item}</div>
                <div className="text-3xl font-black text-[#18181B] mt-0.5">
                  {formattedPrice}
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}

      {revealType === 'lootbox' && (
        <motion.div
          initial={{ scale: 0.85 }}
          animate={{ scale: 1 }}
          className="w-full max-w-sm rounded-3xl bg-white border-4 border-[#18181B] shadow-brutal-lg p-6 text-center space-y-4"
        >
          <div className="inline-block px-3.5 py-1 rounded-full bg-[#18181B] text-white text-xs font-black uppercase tracking-widest">
            🎁 MYSTERY REGRET CRATE
          </div>

          {phase < 3 ? (
            <motion.div
              animate={{
                rotate: phase === 0 ? [-4, 4] : phase === 1 ? [-10, 10] : [-16, 16],
                scale: [1, 1.12, 1],
              }}
              transition={{ duration: 0.22, repeat: Infinity }}
              className="py-6 text-7xl"
            >
              🎁
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0.3, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              style={{ backgroundColor: accent }}
              className="rounded-2xl border-2 border-[#18181B] p-5 shadow-brutal"
            >
              <div className="text-4xl mb-2">💥</div>
              <div className="text-base font-extrabold">{winningPick.item}</div>
              <div className="text-3xl font-black mt-1">{formattedPrice}</div>
            </motion.div>
          )}

          <p className="text-xs font-extrabold text-zinc-600">
            {phase < 3 ? 'Cracking open your wallet...' : 'LEGENDARY IMPULSE UNLOCKED!'}
          </p>
        </motion.div>
      )}

      {revealType === 'decrypt' && (
        <motion.div
          initial={{ scale: 0.88 }}
          animate={{ scale: 1 }}
          className="w-full max-w-md rounded-3xl bg-[#090D16] text-[#00FF41] border-4 border-[#00FF41] shadow-[0_0_30px_rgba(0,255,65,0.3)] p-6 text-center font-mono space-y-4"
        >
          <div className="text-xs font-bold tracking-widest uppercase">
            &gt; DECRYPTING NEXT BAD DECISION...
          </div>

          <div className="rounded-2xl bg-black border-2 border-[#00FF41] p-5">
            {phase < 3 ? (
              <div className="text-3xl sm:text-4xl font-black tracking-widest">
                {scrambleText}
              </div>
            ) : (
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                <div className="text-xs text-emerald-300 mb-1">ACCESS GRANTED</div>
                <div className="text-lg font-bold text-white">{winningPick.item}</div>
                <div className="text-3xl font-black text-[#00FF41] mt-1">
                  {formattedPrice}
                </div>
              </motion.div>
            )}
          </div>

          <div className="h-2.5 w-full rounded-full bg-zinc-900 border border-[#00FF41] overflow-hidden">
            <motion.div
              initial={{ width: '5%' }}
              animate={{ width: phase === 0 ? '35%' : phase === 1 ? '68%' : '100%' }}
              className="h-full bg-[#00FF41]"
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
