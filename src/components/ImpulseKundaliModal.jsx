import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { playPop, playTick, playVictory } from '../utils/sound';

const RASHIS = [
  '♈ Mesh (Aries)',
  '♉ Vrishabh (Taurus)',
  '♊ Mithun (Gemini)',
  '♋ Kark (Cancer)',
  '♌ Singh (Leo)',
  '♍ Kanya (Virgo)',
  '♎ Tula (Libra)',
  '♏ Vrishchik (Scorpio)',
  '♐ Dhanu (Sagittarius)',
  '♑ Makar (Capricorn)',
  '♒ Kumbh (Aquarius)',
  '♓ Meen (Pisces)',
];

const DOSHAS = [
  '🚨 MANGAL DOSH IN SHOPPING CART',
  '⚠️ SHANI SADE SATI ON YOUR UPI',
  '💀 RAHU-KETU IN YOUR BANK BALANCE',
];

export function ImpulseKundaliModal({
  itemName,
  numericPrice,
  priceInInr,
  currency,
  accent,
  onSaveMoney,
  onClose,
}) {
  const [rashi, setRashi] = useState(RASHIS[0]);
  const [isMatching, setIsMatching] = useState(false);
  const [result, setResult] = useState(null);
  const timersRef = useRef([]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      timersRef.current.forEach(clearTimeout);
    };
  }, [onClose]);

  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;
  const cleanItem = itemName.trim() || 'this Impulse Buy';

  const handleMatch = () => {
    if (isMatching) return;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setIsMatching(true);
    setResult(null);

    for (let i = 0; i < 6; i++) {
      timersRef.current.push(setTimeout(() => playTick(), i * 180));
    }

    timersRef.current.push(
      setTimeout(() => {
        const gunas = priceInInr > 2000 ? '3.5' : '11.0';
        const dosha = DOSHAS[Math.floor(Math.random() * DOSHAS.length)];
        const prophecy =
          priceInInr > 2000
            ? `Your stars (${rashi}) warn that ${formattedPrice} ${cleanItem} will bring 48 hours of dopamine followed by 28 days of eating Parle-G.`
            : `Even at ${formattedPrice}, ${rashi} shows weak planetary support for ${cleanItem}. Mercury is in retrograde near your wallet.`;

        playPop();
        setIsMatching(false);
        setResult({ gunas, dosha, prophecy });
      }, 1200)
    );
  };

  const handleWhatsAppShare = () => {
    if (!result) return;
    playPop();
    const text = `🪐 Impulse Kundali Report!\n\nRashi: ${rashi}\nTarget: ${cleanItem} (${formattedPrice})\nScore: ${result.gunas} / 36 Gunas Matched\n${result.dosha}\n\n"${result.prophecy}"`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleListenToStars = () => {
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
        className="w-full max-w-lg bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">🪐</span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Impulse Kundali — 36-Guna Matchmaker
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Impulse Kundali"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Inputs */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-3">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                Your Zodiac Sign / Rashi
              </label>
              <select
                value={rashi}
                onChange={(e) => {
                  playPop();
                  setRashi(e.target.value);
                  setResult(null);
                }}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] bg-[#FAFAFA] font-bold text-xs sm:text-sm focus:outline-none"
              >
                {RASHIS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between text-xs font-bold bg-[#FAFAFA] border-2 border-[#18181B] rounded-xl px-3 py-2">
              <span className="truncate max-w-[210px]">Target: {cleanItem}</span>
              <span className="font-black">{formattedPrice}</span>
            </div>

            <motion.button
              type="button"
              onClick={handleMatch}
              disabled={isMatching}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 1, y: 1, boxShadow: '1px 1px 0px #18181B' }}
              style={{ backgroundColor: accent }}
              className="w-full py-2.5 px-4 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-sm text-[#18181B] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 stroke-[2.5]" />
              <span>{isMatching ? 'Consulting Planets...' : 'Match Our Kundali 🪐'}</span>
            </motion.button>
          </div>

          {/* Mystic Spinning Wheel */}
          <AnimatePresence>
            {isMatching && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                className="py-6 flex flex-col items-center justify-center gap-3"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                  style={{ backgroundColor: accent }}
                  className="w-20 h-20 rounded-full border-4 border-dashed border-[#18181B] flex items-center justify-center text-4xl shadow-brutal"
                >
                  🪐
                </motion.div>
                <p className="text-xs font-extrabold text-zinc-600 animate-pulse">
                  Calculating Guna Milan &amp; Bank Balance Alignment...
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Kundali Verdict Card */}
          <AnimatePresence>
            {result && !isMatching && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl bg-[#FFFBEB] border-2 border-[#18181B] shadow-brutal p-4 space-y-3 text-center"
              >
                <div className="inline-block px-3 py-1 rounded-full bg-white border-2 border-[#18181B] text-xs font-black">
                  {result.gunas} / 36 Gunas Matched
                </div>

                <div className="px-3 py-1.5 rounded-xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black tracking-wide -rotate-1">
                  {result.dosha}
                </div>

                <p className="text-xs sm:text-sm font-bold text-[#18181B] leading-relaxed bg-white border-2 border-[#18181B] rounded-xl p-3">
                  &ldquo;{result.prophecy}&rdquo;
                </p>

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DCFCE7] border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 stroke-[2.5]" />
                    <span>Share Kundali to WhatsApp 💬</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleListenToStars}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer"
                  >
                    <span>Listen to the Stars &amp; Save Money 🏳️</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
