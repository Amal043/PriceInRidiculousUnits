import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { playBoing, playPop, playVictory } from '../utils/sound';

const ESSENTIAL_POOL = [
  { emoji: '💧', label: 'Water', isEssential: true },
  { emoji: '🏠', label: 'Rent', isEssential: true },
  { emoji: '🛌', label: 'Sleep', isEssential: true },
  { emoji: '🥟', label: 'Momos', isEssential: true },
  { emoji: '📚', label: 'Wi-Fi', isEssential: true },
  { emoji: '🍚', label: 'Dal Chawal', isEssential: true },
];

const TRAP_POOL = [
  { emoji: '🔥', label: 'Flash Sale', isEssential: false },
  { emoji: '💳', label: '0% EMI', isEssential: false },
  { emoji: '☕', label: '₹450 Coffee', isEssential: false },
  { emoji: '🛍️', label: '2 AM Cart', isEssential: false },
  { emoji: '🎧', label: 'Extra Gear', isEssential: false },
];

function buildShuffledGrid(itemName) {
  const essentials = [...ESSENTIAL_POOL].sort(() => Math.random() - 0.5).slice(0, 5);
  const traps = [
    { emoji: '🎯', label: itemName.trim() || 'Impulse Buy', isEssential: false },
    ...[...TRAP_POOL].sort(() => Math.random() - 0.5).slice(0, 3),
  ];
  return [...essentials, ...traps]
    .sort(() => Math.random() - 0.5)
    .map((tile, idx) => ({ ...tile, id: `${Date.now()}-${idx}` }));
}

export function NeedItCaptchaModal({
  itemName,
  priceInInr,
  accent,
  onSaveMoney,
  onClose,
}) {
  const [step, setStep] = useState('checkbox'); // 'checkbox' | 'grid'
  const [checkingSpin, setCheckingSpin] = useState(false);
  const [tiles, setTiles] = useState(() => buildShuffledGrid(itemName));
  const [selectedIds, setSelectedIds] = useState([]);
  const [verifying, setVerifying] = useState(false);
  const [failMessage, setFailMessage] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCheckboxClick = () => {
    if (checkingSpin || step === 'grid') return;
    playPop();
    setCheckingSpin(true);
    setTimeout(() => {
      setCheckingSpin(false);
      setStep('grid');
    }, 500);
  };

  const toggleTile = (id) => {
    playPop();
    setFailMessage(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleVerify = () => {
    if (verifying) return;
    setVerifying(true);
    setFailMessage(null);

    setTimeout(() => {
      setVerifying(false);
      playBoing();

      const selectedTiles = tiles.filter((t) => selectedIds.includes(t.id));
      const allEssentialSelected = tiles
        .filter((t) => t.isEssential)
        .every((t) => selectedIds.includes(t.id));
      const pickedTrap = selectedTiles.some((t) => !t.isEssential);

      if (!pickedTrap && allEssentialSelected && selectedTiles.length > 0) {
        setFailMessage('❌ Suspiciously Responsible. Try again after 2 AM.');
      } else {
        setFailMessage('❌ Verification Failed: 99.4% Impulsive Human Detected.');
      }
    }, 600);
  };

  const handleShuffleGrid = () => {
    playPop();
    setTiles(buildShuffledGrid(itemName));
    setSelectedIds([]);
    setFailMessage(null);
  };

  const handleGiveUpAndSave = () => {
    playVictory();
    if (priceInInr > 0) {
      onSaveMoney(priceInInr);
    }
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
        className="w-full max-w-md bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Prove You Need It
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CAPTCHA"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {step === 'checkbox' ? (
            /* Step 1: Classic Checkbox Parody */
            <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal p-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCheckboxClick}
                className="flex items-center gap-3 text-left cursor-pointer"
              >
                <span className="w-7 h-7 rounded-md border-2 border-[#18181B] bg-[#FAFAFA] flex items-center justify-center shrink-0">
                  {checkingSpin && (
                    <span className="w-4 h-4 border-2 border-[#18181B] border-t-transparent rounded-full animate-spin" />
                  )}
                </span>
                <span className="text-sm font-extrabold text-[#18181B]">
                  I genuinely need this {itemName.trim() || 'item'}
                </span>
              </button>

              <div className="text-right shrink-0">
                <div className="text-lg">🤖</div>
                <div className="text-[9px] font-bold text-zinc-500 leading-tight">
                  WorthIt-CAPTCHA
                  <br />
                  Regret - Terms
                </div>
              </div>
            </div>
          ) : (
            /* Step 2 & 3: 3x3 Interactive Grid */
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#3B82F6] text-white border-2 border-[#18181B] shadow-brutal-sm p-3.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-90">
                  Security Check
                </div>
                <div className="text-sm sm:text-base font-black leading-snug">
                  Select all squares containing things you ACTUALLY need
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {tiles.map((tile) => {
                  const isSelected = selectedIds.includes(tile.id);
                  return (
                    <motion.button
                      key={tile.id}
                      type="button"
                      onClick={() => toggleTile(tile.id)}
                      whileTap={{ scale: 0.94 }}
                      className={`relative h-24 rounded-xl border-2 flex flex-col items-center justify-center p-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-50 border-[#2563EB] shadow-brutal-sm'
                          : 'bg-white border-[#18181B] hover:bg-zinc-50'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                      <span className="text-2xl sm:text-3xl">{tile.emoji}</span>
                      <span className="mt-1 text-[11px] font-extrabold text-[#18181B] leading-tight text-center truncate w-full">
                        {tile.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Rigged Verification Result */}
              <AnimatePresence>
                {failMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-sm px-3.5 py-2.5 text-xs sm:text-sm font-black text-center"
                  >
                    {failMessage}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleShuffleGrid}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer hover:bg-zinc-100"
                >
                  <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Try Another Grid 🔄</span>
                </button>

                <motion.button
                  type="button"
                  onClick={handleVerify}
                  disabled={verifying}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  className="px-5 py-2 rounded-xl bg-[#2563EB] text-white border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60"
                >
                  {verifying ? 'CHECKING...' : 'VERIFY'}
                </motion.button>
              </div>

              {failMessage && (
                <motion.button
                  type="button"
                  onClick={handleGiveUpAndSave}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  className="w-full py-2.5 rounded-xl bg-emerald-400 text-[#18181B] border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm cursor-pointer"
                >
                  Fine, I Don&apos;t Need It 🏳️ (Save Money!)
                </motion.button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
