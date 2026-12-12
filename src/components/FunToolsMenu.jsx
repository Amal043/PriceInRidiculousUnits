import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Lock, MoreVertical, Sparkles, Zap } from 'lucide-react';
import { playBoing, playPop, playShuffle, playSwitch } from '../utils/sound';

export function getUnlockedToolsCount(streakDays, totalTools) {
  if (streakDays >= 7) return totalTools;
  if (streakDays >= 3) return Math.min(5, totalTools);
  return Math.min(2, totalTools);
}

export function FunToolsMenu({
  tools,
  streakDays,
  accent,
  onOpenStreakMap,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState('all'); // 'all' | 'games' | 'pranks'
  const [lockToast, setLockToast] = useState(null);

  const unlockedCount = getUnlockedToolsCount(streakDays, tools.length);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!lockToast) return;
    const t = setTimeout(() => setLockToast(null), 2200);
    return () => clearTimeout(t);
  }, [lockToast]);

  const enrichedTools = tools.map((t, idx) => {
    const requiredDay = idx < 2 ? 1 : idx < 5 ? 3 : 7;
    const isUnlocked = idx < unlockedCount;
    return { ...t, requiredDay, isUnlocked };
  });

  const visibleTools =
    tab === 'all' ? enrichedTools : enrichedTools.filter((t) => t.cat === tab);

  const unlockedList = enrichedTools.filter((t) => t.isUnlocked);

  return (
    <div className="relative">
      {/* Desktop Dropdown Trigger */}
      <motion.button
        type="button"
        onClick={() => {
          playPop();
          setIsOpen((o) => !o);
        }}
        whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
        whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
        style={{ backgroundColor: accent }}
        title="Fun Tools & Chaos Traps Menu"
        className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
      >
        <Zap className="w-3.5 h-3.5 stroke-[2.75]" />
        <span>Fun Tools</span>
        <span className="px-1.5 py-0.2 rounded-full bg-white border border-[#18181B] text-[10px] font-black">
          {unlockedCount}/{tools.length}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 stroke-[2.75] transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </motion.button>

      {/* Mobile Three-Dots Trigger */}
      <motion.button
        type="button"
        onClick={() => {
          playPop();
          setIsOpen((o) => !o);
        }}
        whileTap={{ scale: 0.92 }}
        style={{ backgroundColor: accent }}
        aria-label="Open Fun Tools & Chaos Menu"
        title="Fun Tools & Chaos Traps"
        className="relative inline-flex md:hidden items-center justify-center w-9 h-9 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-[#18181B] cursor-pointer"
      >
        <MoreVertical className="w-4 h-4 stroke-[2.75]" />
        <span className="absolute -bottom-1 -right-1 px-1 rounded-full bg-[#18181B] text-white text-[8px] font-black leading-tight">
          {unlockedCount}
        </span>
      </motion.button>

      {/* Dropdown / Popover Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              className="fixed left-3 right-3 top-16 sm:top-auto sm:left-auto sm:absolute sm:right-0 sm:mt-2 sm:w-96 rounded-3xl bg-[#FAFAFA] border-2 border-[#18181B] shadow-brutal-lg p-3.5 z-50 space-y-3 max-h-[78vh] flex flex-col"
            >
              {/* Header + Spin Random */}
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#18181B] pb-2.5 shrink-0">
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-[#18181B] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Fun Tools &amp; Chaos ({unlockedCount}/{tools.length})</span>
                  </div>
                  <div className="text-[10px] font-bold text-zinc-600 mt-0.5">
                    Day 1: 2 tools • Day 3: 5 tools • Day 7: All {tools.length}!
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (unlockedList.length === 0) return;
                    const pick = unlockedList[Math.floor(Math.random() * unlockedList.length)];
                    playShuffle();
                    setIsOpen(false);
                    pick.action();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#18181B] text-white text-[11px] font-black cursor-pointer shrink-0"
                >
                  🎲 Random
                </button>
              </div>

              {/* Lock Progress Callout */}
              {unlockedCount < tools.length && (
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setIsOpen(false);
                    onOpenStreakMap?.();
                  }}
                  style={{ backgroundColor: accent }}
                  className="w-full px-3 py-1.5 rounded-xl border-2 border-[#18181B] text-[11px] font-black text-[#18181B] flex items-center justify-between gap-2 cursor-pointer shrink-0"
                >
                  <span>
                    🔥 Streak: {streakDays}d —{' '}
                    {streakDays < 3
                      ? `${3 - streakDays}d to unlock 5 tools!`
                      : `${7 - streakDays}d to unlock ALL ${tools.length}!`}
                  </span>
                  <span className="underline">Check In →</span>
                </button>
              )}

              {lockToast && (
                <div className="rounded-xl bg-rose-100 border-2 border-rose-500 px-3 py-1.5 text-[11px] font-black text-rose-700 shrink-0">
                  {lockToast}
                </div>
              )}

              {/* Category Tabs */}
              <div className="inline-flex p-0.5 rounded-xl bg-white border-2 border-[#18181B] gap-0.5 self-start shrink-0">
                {[
                  { id: 'all', label: '🔥 All' },
                  { id: 'games', label: '🎮 Games' },
                  { id: 'pranks', label: '🧪 Chaos & Social' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setTab(t.id);
                    }}
                    style={tab === t.id ? { backgroundColor: accent } : undefined}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
                      tab === t.id ? 'border border-[#18181B]' : 'text-zinc-600'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Tools List */}
              <div className="overflow-y-auto space-y-1.5 pr-0.5">
                {visibleTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (!tool.isUnlocked) {
                        playBoing();
                        setLockToast(
                          `🔒 "${tool.label}" unlocks at Day ${tool.requiredDay} Streak! (You're on Day ${streakDays})`
                        );
                        return;
                      }
                      setIsOpen(false);
                      tool.action();
                    }}
                    className={`w-full px-3 py-2 rounded-xl border-2 border-[#18181B] flex items-center justify-between gap-2 text-left transition-all ${
                      tool.isUnlocked
                        ? 'bg-white hover:bg-amber-50 shadow-brutal-sm cursor-pointer'
                        : 'bg-zinc-100 opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-xs font-black text-[#18181B] truncate">
                      {tool.label}
                    </span>
                    {tool.isUnlocked ? (
                      <span
                        style={{ backgroundColor: accent }}
                        className="px-2 py-0.5 rounded-full border border-[#18181B] text-[9px] font-black shrink-0"
                      >
                        OPEN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#18181B] text-[9px] font-black text-zinc-600 shrink-0">
                        <Lock className="w-2.5 h-2.5" /> Day {tool.requiredDay}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
