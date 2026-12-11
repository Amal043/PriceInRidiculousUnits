import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Lock, Palette, Unlock } from 'lucide-react';
import { SKINS } from '../utils/themes';
import { playPop, playSwitch } from '../utils/sound';

export function SkinSwitcher({
  activeSkin,
  unlockedSkins,
  accent,
  onSelectSkin,
  onUnlockAll,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handlePick = (skinId, isUnlocked) => {
    if (!isUnlocked) return;
    playSwitch();
    onSelectSkin(skinId);
    setIsOpen(false);
  };

  const allUnlocked = SKINS.every((s) => unlockedSkins.includes(s.id));

  return (
    <div className="relative">
      <motion.button
        type="button"
        onClick={() => {
          playPop();
          setIsOpen((o) => !o);
        }}
        whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
        whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
        aria-label="Switch UI skin"
        title="UI Skins"
        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center cursor-pointer text-[#18181B]"
      >
        <Palette className="w-4 h-4 stroke-[2.5]" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              className="fixed left-3 right-3 top-20 sm:top-auto sm:left-auto sm:absolute sm:right-0 sm:mt-2 sm:w-72 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-lg p-3.5 z-50 space-y-2.5"
            >
              <div className="flex items-center justify-between border-b-2 border-zinc-200 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#18181B]">
                  Retro UI Skins
                </span>
                <span className="text-[11px] font-bold text-zinc-500">
                  {unlockedSkins.length}/{SKINS.length} Unlocked
                </span>
              </div>

              <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-0.5">
                {SKINS.map((skin) => {
                  const isUnlocked = unlockedSkins.includes(skin.id);
                  const isActive = activeSkin === skin.id;
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => handlePick(skin.id, isUnlocked)}
                      style={isActive ? { backgroundColor: accent } : undefined}
                      className={`w-full text-left p-2.5 rounded-xl border-2 border-[#18181B] transition-all flex items-start justify-between gap-2 ${
                        isUnlocked
                          ? 'cursor-pointer hover:bg-zinc-50 shadow-brutal-sm'
                          : 'bg-zinc-100 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#18181B]">
                          <span>{skin.emoji}</span>
                          <span>{skin.name}</span>
                        </div>
                        <p className="text-[11px] font-semibold text-zinc-600 mt-0.5 leading-snug">
                          {isUnlocked ? skin.description : `🔒 ${skin.unlockHint}`}
                        </p>
                      </div>
                      <span className="shrink-0 mt-0.5">
                        {isActive ? (
                          <Check className="w-4 h-4 stroke-[3] text-[#18181B]" />
                        ) : !isUnlocked ? (
                          <Lock className="w-3.5 h-3.5 text-zinc-500" />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              {!allUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    playSwitch();
                    onUnlockAll();
                  }}
                  className="w-full pt-1 text-center text-[11px] font-extrabold text-zinc-500 hover:text-[#18181B] inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Unlock className="w-3 h-3" />
                  <span>Skip &amp; Unlock All 🔓</span>
                </button>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
