import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, Swords, X } from 'lucide-react';
import { BATTLE_CHALLENGERS } from '../data/units';
import { playBoing, playSwitch, playVictory } from '../utils/sound';

function getTierKey(priceInInr) {
  if (priceInInr < 1000) return 'under_1000';
  if (priceInInr < 5000) return '1000_5000';
  if (priceInInr < 20000) return '5000_20000';
  if (priceInInr < 60000) return '20000_60000';
  return '60000_plus';
}

export function BattleModeModal({
  itemName,
  numericPrice,
  priceInInr,
  currency,
  accent,
  onSaveMoney,
  onClose,
}) {
  const tierKey = getTierKey(priceInInr);
  const challengers = BATTLE_CHALLENGERS[tierKey] || BATTLE_CHALLENGERS['1000_5000'];

  const [battleMode, setBattleMode] = useState('smart'); // 'smart' | 'custom'
  const [customBName, setCustomBName] = useState('Concert Ticket');
  const [customBPrice, setCustomBPrice] = useState(
    String(Math.max(10, Math.round(numericPrice * 0.75)))
  );
  const [challengerIdx, setChallengerIdx] = useState(0);
  const [verdict, setVerdict] = useState(null); // null | 'bought' | 'saved'
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const formattedPrice = useMemo(() => {
    const sym = currency === 'INR' ? '₹' : '$';
    return `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;
  }, [currency, numericPrice]);

  const currentChallenger = challengers[challengerIdx % challengers.length];

  const handleNextChallenger = () => {
    playSwitch();
    setVerdict(null);
    setChallengerIdx((i) => (i + 1) % challengers.length);
  };

  const handleStillBuying = () => {
    playBoing();
    setVerdict('bought');
  };

  const handleConvinced = () => {
    if (verdict === 'saved') return;
    playVictory();
    setVerdict('saved');
    setConfetti(true);
    setTimeout(() => setConfetti(false), 1100);
    onSaveMoney(priceInInr);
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
        className="relative w-full max-w-2xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto"
      >
        {/* Mini Emoji Confetti Burst */}
        <AnimatePresence>
          {confetti && (
            <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
              {['🏆', '💸', '🛡️', '🎉', '✨', '💚'].map((em, i) => {
                const angle = (i / 6) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                    animate={{
                      scale: [0, 1.5, 0.8],
                      x: Math.cos(angle) * 140,
                      y: Math.sin(angle) * 120,
                      opacity: [1, 1, 0],
                    }}
                    transition={{ duration: 0.9 }}
                    className="absolute text-3xl"
                  >
                    {em}
                  </motion.span>
                );
              })}
            </div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <Swords className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              This vs. That — Battle Arena
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close battle modal"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* VS Arena */}
        <div className="p-4 sm:p-6 space-y-5">
          {/* Mode Toggle: Smart Challenger vs Custom A vs B */}
          <div className="flex justify-center">
            <div className="inline-flex p-1 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm gap-1">
              <button
                type="button"
                onClick={() => {
                  playSwitch();
                  setBattleMode('smart');
                  setVerdict(null);
                }}
                style={battleMode === 'smart' ? { backgroundColor: accent } : undefined}
                className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                  battleMode === 'smart' ? 'border-2 border-[#18181B]' : 'text-zinc-500'
                }`}
              >
                🎲 Smart Challenger
              </button>
              <button
                type="button"
                onClick={() => {
                  playSwitch();
                  setBattleMode('custom');
                  setVerdict(null);
                }}
                style={battleMode === 'custom' ? { backgroundColor: accent } : undefined}
                className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                  battleMode === 'custom' ? 'border-2 border-[#18181B]' : 'text-zinc-500'
                }`}
              >
                ⚖️ Custom A vs. B
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-stretch">
            {/* Left Corner: Your Impulse */}
            <div className="md:col-span-5 relative bg-white border-2 border-[#18181B] rounded-2xl shadow-brutal p-4 flex flex-col justify-between text-center">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-100 border-2 border-[#18181B] text-[10px] font-black uppercase">
                  Your Impulse
                </span>
                <div className="text-4xl mt-3">🛍️</div>
                <h4 className="text-lg font-black text-[#18181B] mt-2 break-words">
                  {itemName.trim() || 'Mystery Impulse'}
                </h4>
                <div className="text-2xl font-black text-rose-600 mt-1">
                  {formattedPrice}
                </div>
              </div>
              <p className="mt-3 text-xs font-bold text-zinc-500 italic">
                &ldquo;Temporary Dopamine&rdquo;
              </p>

              {/* Red Stamp */}
              <AnimatePresence>
                {verdict === 'bought' && (
                  <motion.div
                    initial={{ scale: 2.2, opacity: 0, rotate: -22 }}
                    animate={{ scale: 1, opacity: 1, rotate: -12 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center p-2"
                  >
                    <div className="px-3 py-1.5 rounded-xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal text-xs sm:text-sm font-black uppercase tracking-wider">
                      FINANCIAL DAMAGE ACCEPTED 🤡
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Center: VS Badge */}
            <div className="md:col-span-1 flex items-center justify-center py-1">
              <motion.div
                animate={{ scale: [1, 1.12, 1], rotate: [0, -4, 4, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ backgroundColor: accent }}
                className="w-12 h-12 rounded-full border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center font-black text-sm text-[#18181B]"
              >
                VS ⚡
              </motion.div>
            </div>

            {/* Right Corner: The Challenger */}
            <AnimatePresence mode="wait">
              <motion.div
                key={battleMode === 'custom' ? 'custom-b' : `${tierKey}-${challengerIdx}`}
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: -90, opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ backgroundColor: accent }}
                className="md:col-span-5 relative border-2 border-[#18181B] rounded-2xl shadow-brutal p-4 flex flex-col justify-between text-center"
              >
                {battleMode === 'custom' ? (
                  <div className="space-y-2.5 text-left">
                    <div className="text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border-2 border-[#18181B] text-[10px] font-black uppercase">
                        Item B (Custom Rival)
                      </span>
                    </div>
                    <input
                      type="text"
                      value={customBName}
                      onChange={(e) => setCustomBName(e.target.value)}
                      placeholder="Second temptation..."
                      maxLength={40}
                      className="w-full px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-white text-xs sm:text-sm font-black focus:outline-none"
                    />
                    <div className="flex items-center px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-white">
                      <span className="font-black text-sm mr-1">
                        {currency === 'INR' ? '₹' : '$'}
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={customBPrice}
                        onChange={(e) => setCustomBPrice(e.target.value)}
                        className="w-full bg-transparent text-sm font-black focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] font-extrabold text-[#18181B] text-center bg-white/70 rounded-xl p-2 border border-[#18181B]">
                      {(() => {
                        const bNum = parseFloat(customBPrice) || 0;
                        const diff = Math.round(numericPrice - bNum);
                        const sym = currency === 'INR' ? '₹' : '$';
                        if (diff > 0) {
                          return `🏆 "${customBName || 'Item B'}" is ${sym}${diff.toLocaleString('en-IN')} cheaper!`;
                        }
                        if (diff < 0) {
                          return `⚠️ "${customBName || 'Item B'}" costs ${sym}${Math.abs(diff).toLocaleString('en-IN')} MORE!`;
                        }
                        return '🤝 Exact tie! Skip both and keep the cash.';
                      })()}
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border-2 border-[#18181B] text-[10px] font-black uppercase">
                        Same Price Challenger
                      </span>
                      <div className="text-4xl mt-3">{currentChallenger.emoji}</div>
                      <h4 className="text-base sm:text-lg font-black text-[#18181B] mt-2 leading-snug">
                        {currentChallenger.title}
                      </h4>
                    </div>
                    <p className="mt-3 text-xs font-extrabold text-[#18181B]/80">
                      {currentChallenger.subtitle}
                    </p>
                  </>
                )}

                {/* Green Stamp */}
                <AnimatePresence>
                  {verdict === 'saved' && (
                    <motion.div
                      initial={{ scale: 2.2, opacity: 0, rotate: 18 }}
                      animate={{ scale: 1, opacity: 1, rotate: -8 }}
                      className="pointer-events-none absolute inset-0 flex items-center justify-center p-2"
                    >
                      <div className="px-3 py-1.5 rounded-xl bg-emerald-400 text-[#18181B] border-2 border-[#18181B] shadow-brutal text-xs sm:text-sm font-black uppercase tracking-wider">
                        MONEY SAVED! 🏆
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {battleMode === 'smart' && (
              <motion.button
                type="button"
                onClick={handleNextChallenger}
                whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 stroke-[2.5]" />
                <span>Next Challenger 🔄</span>
              </motion.button>
            )}

            <motion.button
              type="button"
              onClick={handleStillBuying}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-200 border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
            >
              <span>Still Buying It 🤡</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleConvinced}
              disabled={verdict === 'saved'}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer disabled:opacity-70"
            >
              <span>You Convinced Me 🫡</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
