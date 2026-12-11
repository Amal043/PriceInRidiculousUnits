import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Shield, Sparkles, X, Zap } from 'lucide-react';
import {
  WALLET_HATS,
  canClaimTodayLoot,
  claimDailyLootBox,
  equipWalletHat,
} from '../utils/dailyLoot';
import { playChime, playCoin, playPop, playVictory } from '../utils/sound';

export function DailyLootModal({ lootState, onLootStateChange, accent, onClose }) {
  const [opening, setOpening] = useState(false);
  const [reward, setReward] = useState(null);

  const canClaim = canClaimTodayLoot(lootState);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleOpenChest = () => {
    if (!canClaim || opening) return;
    setOpening(true);
    playChime();
    setTimeout(() => {
      const result = claimDailyLootBox();
      setOpening(false);
      if (result.reward) {
        playVictory();
        playCoin();
        setReward(result.reward);
      }
      onLootStateChange(result.state);
    }, 650);
  };

  const handleEquipHat = (hatId) => {
    playPop();
    const nextId = lootState.equippedHat === hatId ? null : hatId;
    onLootStateChange(equipWalletHat(nextId));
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
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Daily Mystery Loot Box (7-Day Ladder)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Daily Loot"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Active Perks Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border-2 border-[#18181B] text-xs font-black">
              <Shield className="w-3.5 h-3.5 stroke-[2.5] text-sky-600" />
              <span>Streak Shields: {lootState.streakShields}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 border-[#18181B] text-xs font-black ${
                lootState.arcadeBoostActive ? 'bg-amber-300' : 'bg-white text-zinc-500'
              }`}
            >
              <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>2× Arcade Boost: {lootState.arcadeBoostActive ? 'ACTIVE' : 'None'}</span>
            </span>
          </div>

          {/* 7-Day Streak Ladder */}
          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const claimed = day <= lootState.ladderDay;
              const isNext = canClaim && day === (lootState.ladderDay >= 7 ? 1 : lootState.ladderDay + 1);
              return (
                <div
                  key={day}
                  style={claimed ? { backgroundColor: accent } : undefined}
                  className={`rounded-xl border-2 border-[#18181B] p-1.5 text-center ${
                    claimed
                      ? 'shadow-brutal-sm'
                      : isNext
                        ? 'bg-amber-100 animate-pulse'
                        : 'bg-white opacity-60'
                  }`}
                >
                  <div className="text-[10px] font-black">D{day}</div>
                  <div className="text-base mt-0.5">{claimed ? '✅' : day === 7 ? '👑' : '🎁'}</div>
                </div>
              );
            })}
          </div>

          {/* Chest Interactive Area */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-5 text-center space-y-3">
            <AnimatePresence mode="wait">
              {reward ? (
                <motion.div
                  key="reward"
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="space-y-2"
                >
                  <div className="text-5xl">{reward.emoji}</div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-200 border border-[#18181B] text-[10px] font-black uppercase">
                    <Sparkles className="w-3 h-3" /> Unlocked Today
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-[#18181B]">{reward.title}</h4>
                  <p className="text-xs font-bold text-zinc-600">{reward.desc}</p>
                </motion.div>
              ) : (
                <motion.div key="chest" className="space-y-3">
                  <motion.div
                    animate={
                      opening
                        ? { rotate: [-10, 10, -12, 12, 0], scale: [1, 1.18, 1] }
                        : canClaim
                          ? { y: [0, -6, 0] }
                          : { y: 0 }
                    }
                    transition={{ duration: opening ? 0.55 : 1.8, repeat: opening ? 1 : Infinity }}
                    className="text-6xl select-none"
                  >
                    {canClaim ? '🧰' : '📭'}
                  </motion.div>
                  {canClaim ? (
                    <motion.button
                      type="button"
                      onClick={handleOpenChest}
                      disabled={opening}
                      whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                      whileTap={{ scale: 0.96 }}
                      style={{ backgroundColor: accent }}
                      className="px-6 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-sm font-black text-[#18181B] cursor-pointer"
                    >
                      {opening ? 'Cracking Chest...' : 'Crack Today’s Mystery Chest! 🎁'}
                    </motion.button>
                  ) : (
                    <p className="text-xs font-extrabold text-zinc-500">
                      Today&apos;s loot claimed! Come back tomorrow to climb to Day{' '}
                      {lootState.ladderDay >= 7 ? 1 : lootState.ladderDay + 1}.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Wallet Pet Hat Wardrobe */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] p-3.5 space-y-2">
            <div className="text-xs font-black uppercase tracking-wider text-zinc-600">
              🎩 Wallet Pet Accessories ({lootState.unlockedHats.length}/{WALLET_HATS.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WALLET_HATS.map((hat) => {
                const owned = lootState.unlockedHats.includes(hat.id);
                const equipped = lootState.equippedHat === hat.id;
                return (
                  <button
                    key={hat.id}
                    type="button"
                    disabled={!owned}
                    onClick={() => handleEquipHat(hat.id)}
                    style={equipped ? { backgroundColor: accent } : undefined}
                    className={`rounded-xl border-2 border-[#18181B] p-2 text-center transition-colors ${
                      owned
                        ? equipped
                          ? 'shadow-brutal-sm cursor-pointer'
                          : 'bg-[#FAFAFA] hover:bg-amber-50 cursor-pointer'
                        : 'bg-zinc-100 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="text-2xl">{owned ? hat.emoji : '🔒'}</div>
                    <div className="text-[11px] font-black mt-0.5 truncate">{hat.name}</div>
                    <div className="text-[9px] font-bold text-zinc-600">
                      {equipped ? 'Equipped' : owned ? 'Tap to Wear' : 'Locked'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
