import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Pencil, Target, Trophy, X } from 'lucide-react';
import { playPop, playVictory } from '../utils/sound';

const DREAM_GOAL_KEY = 'worthit_dream_goal_v1';

const GOAL_PRESETS = [
  { emoji: '🏖️', name: 'Goa Trip', targetInr: 15000 },
  { emoji: '💻', name: 'New Laptop', targetInr: 55000 },
  { emoji: '🎧', name: 'Headphones', targetInr: 18000 },
];

function loadGoal() {
  try {
    const raw = localStorage.getItem(DREAM_GOAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.name === 'string' && Number(parsed.targetInr) > 0) {
        return { name: parsed.name, targetInr: Number(parsed.targetInr) };
      }
    }
  } catch {
    // Ignore
  }
  return null;
}

export function DreamGoalBar({ totalSavedInr, currency, inrPerUsd, accent }) {
  const [goal, setGoal] = useState(() => loadGoal());
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(goal?.name || '');
  const [targetInput, setTargetInput] = useState(
    goal?.targetInr
      ? String(currency === 'USD' ? Math.round(goal.targetInr / inrPerUsd) : goal.targetInr)
      : ''
  );

  const sym = currency === 'INR' ? '₹' : '$';
  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const saveGoal = (nextGoal) => {
    setGoal(nextGoal);
    try {
      if (nextGoal) {
        localStorage.setItem(DREAM_GOAL_KEY, JSON.stringify(nextGoal));
      } else {
        localStorage.removeItem(DREAM_GOAL_KEY);
      }
    } catch {
      // Ignore
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = parseFloat(targetInput);
    if (!nameInput.trim() || !Number.isFinite(num) || num <= 0) return;
    const targetInr = Math.round(currency === 'INR' ? num : num * inrPerUsd);
    playVictory();
    saveGoal({ name: nameInput.trim().slice(0, 40), targetInr });
    setEditing(false);
  };

  const pct = goal ? Math.min(100, Math.round((totalSavedInr / goal.targetInr) * 100)) : 0;
  const isFunded = goal && totalSavedInr >= goal.targetInr;

  return (
    <section className="mt-4">
      <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm px-4 py-3 space-y-2.5">
        {!goal && !editing ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#18181B]">
              <Target className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>
                Saving for something real? Set a <strong>Dream Goal</strong> so every resisted
                rupee fills your bar!
              </span>
            </div>
            <motion.button
              type="button"
              onClick={() => {
                playPop();
                setEditing(true);
              }}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              style={{ backgroundColor: accent }}
              className="px-3.5 py-1.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer shrink-0"
            >
              🎯 + Set Dream Goal
            </motion.button>
          </div>
        ) : editing ? (
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-600">
                🎯 Set Your Dream Savings Goal
              </span>
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setEditing(false);
                }}
                className="w-6 h-6 rounded-lg bg-zinc-100 border border-[#18181B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {GOAL_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    playPop();
                    setNameInput(`${p.emoji} ${p.name}`);
                    setTargetInput(
                      String(currency === 'USD' ? Math.round(p.targetInr / inrPerUsd) : p.targetInr)
                    );
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#FAFAFA] hover:bg-zinc-100 border-2 border-[#18181B] text-[11px] font-extrabold cursor-pointer"
                >
                  {p.emoji} {p.name} ({formatMoney(p.targetInr)})
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Goal name (e.g. Goa Trip)"
                maxLength={40}
                required
                className="flex-1 min-w-[150px] px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-[#FAFAFA] text-xs font-bold focus:outline-none"
              />
              <div className="flex items-center px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-[#FAFAFA] w-full sm:w-32">
                <span className="font-black text-xs mr-1">{sym}</span>
                <input
                  type="number"
                  min="1"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  placeholder="15000"
                  required
                  className="w-full bg-transparent text-xs font-black focus:outline-none"
                />
              </div>
              <button
                type="submit"
                style={{ backgroundColor: accent }}
                className="w-full sm:w-auto px-4 py-2 sm:py-1.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
              >
                Save Goal
              </button>
              {goal && (
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    saveGoal(null);
                    setEditing(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-100 border-2 border-[#18181B] text-xs font-extrabold text-rose-700 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
              <div className="flex items-center gap-1.5">
                {isFunded ? (
                  <Trophy className="w-4 h-4 stroke-[2.5] text-emerald-600" />
                ) : (
                  <Target className="w-4 h-4 stroke-[2.5]" />
                )}
                <span>
                  Dream Goal: <strong>{goal.name}</strong>
                </span>
                {isFunded && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-300 border border-[#18181B] text-[10px] font-black">
                    🏆 FUNDED!
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono font-black">
                  {formatMoney(totalSavedInr)} / {formatMoney(goal.targetInr)} ({pct}%)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setNameInput(goal.name);
                    setTargetInput(
                      String(
                        currency === 'USD' ? Math.round(goal.targetInr / inrPerUsd) : goal.targetInr
                      )
                    );
                    setEditing(true);
                  }}
                  title="Edit Dream Goal"
                  className="p-1 rounded-lg bg-[#FAFAFA] hover:bg-zinc-100 border border-[#18181B] cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="h-3.5 w-full rounded-full bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(pct > 0 ? 4 : 0, pct)}%` }}
                transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                style={{ backgroundColor: isFunded ? '#34D399' : accent }}
                className="h-full border-r-2 border-[#18181B]"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
