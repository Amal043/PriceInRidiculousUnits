import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldCheck, Trash2, Unlock, X } from 'lucide-react';
import { playCoin, playPop, playVictory, playWhoosh } from '../utils/sound';

export const COOLING_VAULT_KEY = 'worthit_cooling_vault_v1';
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export function getCoolingVaultItems() {
  try {
    const raw = localStorage.getItem(COOLING_VAULT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return [];
}

function saveCoolingVaultItems(items) {
  try {
    localStorage.setItem(COOLING_VAULT_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

function formatCountdown(msRemaining) {
  if (msRemaining <= 0) return '00:00:00';
  const totalSec = Math.floor(msRemaining / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function CoolingVaultModal({
  itemName,
  priceInInr,
  currency,
  inrPerUsd,
  accent,
  onSaveMoney,
  onVaultCountChange,
  onClose,
}) {
  const [items, setItems] = useState(() => getCoolingVaultItems());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const updateVault = (nextItems) => {
    setItems(nextItems);
    saveCoolingVaultItems(nextItems);
    onVaultCountChange?.(nextItems.length);
  };

  const handleLockCurrent = () => {
    if (priceInInr <= 0) return;
    playWhoosh();
    const newEntry = {
      id: `vault-${Date.now()}`,
      item: itemName.trim() || 'Impulse Purchase',
      priceInInr: Math.round(priceInInr),
      lockedAt: Date.now(),
      unlockAt: Date.now() + TWENTY_FOUR_HOURS_MS,
    };
    updateVault([newEntry, ...items]);
  };

  const handleCancelAndClaimBonus = (entry) => {
    playVictory();
    playCoin();
    const bonusAmount = entry.priceInInr * 2; // 2x bonus for beating the vault!
    onSaveMoney(bonusAmount);
    updateVault(items.filter((i) => i.id !== entry.id));
  };

  const handleDiscard = (id) => {
    playPop();
    updateVault(items.filter((i) => i.id !== id));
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
            <Lock className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              24-Hour Cooling-Off Vault
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Cooling Vault"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-2.5">
            <p className="text-xs font-bold text-zinc-600 leading-relaxed">
              Impulse rule: Lock a tempting item in the Vault for <strong>24 hours</strong>. If you
              cancel your desire before it unlocks, you earn a{' '}
              <strong className="text-emerald-600">2× Total Saved Bonus</strong>!
            </p>

            {priceInInr > 0 ? (
              <motion.button
                type="button"
                onClick={handleLockCurrent}
                whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                whileTap={{ scale: 0.96 }}
                style={{ backgroundColor: accent }}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm text-[#18181B] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4 stroke-[2.5]" />
                <span>
                  Lock &ldquo;{itemName.trim() || 'Impulse'}&rdquo; ({formatMoney(priceInInr)}) for
                  24h
                </span>
              </motion.button>
            ) : (
              <div className="text-xs font-extrabold text-zinc-500 text-center py-1">
                Enter a price in the main box above to lock a new item!
              </div>
            )}
          </div>

          {/* Locked Items List */}
          {items.length === 0 ? (
            <div className="rounded-2xl bg-white border-2 border-dashed border-[#18181B] p-6 text-center space-y-1">
              <div className="text-3xl">🤝</div>
              <div className="text-sm font-black text-[#18181B]">Your Vault Is Empty</div>
              <p className="text-xs font-bold text-zinc-500">
                Lock a tempting purchase above to start your 24-hour cooling-off timer.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((entry) => {
                const remaining = Math.max(0, entry.unlockAt - nowMs);
                const isUnlocked = remaining <= 0;

                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-black text-sm text-[#18181B] truncate">
                          {entry.item}
                        </div>
                        <div className="text-xs font-extrabold text-zinc-500">
                          Locked Value: {formatMoney(entry.priceInInr)}
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full border-2 border-[#18181B] font-mono text-xs font-black shrink-0 inline-flex items-center gap-1 ${
                          isUnlocked ? 'bg-amber-200' : 'bg-[#FAFAFA]'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <Unlock className="w-3 h-3" />
                            <span>UNLOCKED</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" />
                            <span>{formatCountdown(remaining)}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCancelAndClaimBonus(entry)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                        <span>
                          Cancel Desire &amp; Claim 2× ({formatMoney(entry.priceInInr * 2)}) 🏆
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDiscard(entry.id)}
                        title="Remove from vault"
                        className="p-2 rounded-xl bg-white hover:bg-rose-100 border-2 border-[#18181B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
