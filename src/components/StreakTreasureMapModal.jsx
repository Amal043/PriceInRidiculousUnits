import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Compass, Flame, Lock, Map, Sparkles, X } from 'lucide-react';
import { playChime, playCoin, playPop, playSuccessChord, playVictory } from '../utils/sound';
import {
  ACHIEVEMENT_BADGES,
  MAX_STREAK_DAYS,
  STREAK_ROADMAP,
  canClaimDailyStreak,
  claimDailyLoginStreak,
} from '../utils/streak';

function MerchArtwork({ type, accent }) {
  if (type === 'tshirt') {
    return (
      <svg viewBox="0 0 260 220" className="w-56 h-48 mx-auto drop-shadow-[5px_5px_0px_#18181B]">
        <defs>
          <linearGradient id="teeBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#27272A" />
            <stop offset="55%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
        </defs>

        {/* Inner Back Neck & Size Tag */}
        <path d="M100 26 Q130 44 160 26 L154 34 Q130 48 106 34 Z" fill="#3F3F46" stroke="#18181B" strokeWidth="2" />
        <rect x="122" y="30" width="16" height="10" rx="2" fill={accent} stroke="#18181B" strokeWidth="1.2" />
        <text x="130" y="37.5" textAnchor="middle" fontSize="6" fontWeight="900" fill="#18181B">
          L
        </text>

        {/* Main T-Shirt Silhouette */}
        <path
          d="M96 24 L62 34 L18 68 L42 104 L68 88 L68 196 Q130 202 192 196 L192 88 L218 104 L242 68 L198 34 L164 24 Q130 48 96 24 Z"
          fill="url(#teeBodyGrad)"
          stroke="#18181B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Ribbed Crewneck Collar */}
        <path
          d="M96 24 Q130 52 164 24"
          fill="none"
          stroke="#52525B"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M98 25 Q130 50 162 25"
          fill="none"
          stroke={accent}
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />

        {/* Shoulder & Sleeve Seam Lines */}
        <path d="M64 36 L68 88" stroke="#3F3F46" strokeWidth="2" strokeDasharray="3 3" />
        <path d="M196 36 L192 88" stroke="#3F3F46" strokeWidth="2" strokeDasharray="3 3" />
        {/* Sleeve Cuff Stitching */}
        <path d="M23 73 L45 100" stroke="#52525B" strokeWidth="2" strokeDasharray="3 2" />
        <path d="M237 73 L215 100" stroke="#52525B" strokeWidth="2" strokeDasharray="3 2" />

        {/* Subtle Fabric Drape Folds */}
        <path d="M84 140 Q92 168 86 192" stroke="#3F3F46" strokeWidth="1.8" fill="none" opacity="0.6" />
        <path d="M174 134 Q168 164 173 191" stroke="#3F3F46" strokeWidth="1.8" fill="none" opacity="0.6" />

        {/* Chest Graphic Emblem */}
        <rect
          x="88"
          y="72"
          width="84"
          height="64"
          rx="10"
          fill={accent}
          stroke="#FAFAFA"
          strokeWidth="2.5"
        />
        <rect x="93" y="77" width="74" height="54" rx="7" fill="none" stroke="#18181B" strokeWidth="1.5" />
        <text x="130" y="96" textAnchor="middle" fontSize="13" fontWeight="900" fill="#18181B">
          WORTHIT?
        </text>
        <text x="130" y="110" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#18181B">
          ZERO REGRET CLUB
        </text>
        <rect x="103" y="116" width="54" height="11" rx="5" fill="#18181B" />
        <text x="130" y="124" textAnchor="middle" fontSize="6.5" fontWeight="900" fill={accent}>
          DAY 50 SURVIVOR ⚡
        </text>

        {/* Bottom Hem Double Stitch + Woven Tag */}
        <path d="M70 189 Q130 194 190 189" stroke="#52525B" strokeWidth="1.8" strokeDasharray="4 2" fill="none" />
        <rect x="166" y="182" width="18" height="12" rx="2" fill={accent} stroke="#18181B" strokeWidth="1.5" />
        <text x="175" y="190.5" textAnchor="middle" fontSize="6" fontWeight="900" fill="#18181B">
          W?
        </text>
      </svg>
    );
  }

  if (type === 'pajama') {
    return (
      <svg viewBox="0 0 280 220" className="w-60 h-48 mx-auto drop-shadow-[5px_5px_0px_#18181B]">
        {/* === LEFT: COLLARED BUTTON-DOWN PAJAMA SHIRT === */}
        {/* Shirt Body */}
        <path
          d="M46 28 L14 52 L26 96 L42 88 L42 152 Q76 156 110 152 L110 88 L126 96 L138 52 L106 28 Z"
          fill={accent}
          stroke="#18181B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Notched Lapel Collar */}
        <polygon points="56,28 76,56 44,50" fill="#FAFAFA" stroke="#18181B" strokeWidth="2.2" />
        <polygon points="96,28 76,56 108,50" fill="#FAFAFA" stroke="#18181B" strokeWidth="2.2" />
        {/* Center Placket + 4 Real Buttons */}
        <line x1="76" y1="54" x2="76" y2="152" stroke="#18181B" strokeWidth="2.5" />
        {[68, 88, 108, 128].map((by) => (
          <g key={by}>
            <circle cx="76" cy={by} r="3.2" fill="#FAFAFA" stroke="#18181B" strokeWidth="1.5" />
            <circle cx="76" cy={by} r="0.8" fill="#18181B" />
          </g>
        ))}
        {/* Chest Patch Pocket with Piping + Monogram */}
        <path d="M48 70 L66 70 L66 90 Q57 94 48 90 Z" fill="#FAFAFA" stroke="#18181B" strokeWidth="2" />
        <text x="57" y="83" textAnchor="middle" fontSize="8" fontWeight="900" fill="#18181B">
          W?
        </text>
        {/* Sleeve Cuff Piping */}
        <line x1="19" y1="88" x2="36" y2="80" stroke="#FAFAFA" strokeWidth="3" />
        <line x1="133" y1="88" x2="116" y2="80" stroke="#FAFAFA" strokeWidth="3" />

        {/* === RIGHT: DRAWSTRING LOUNGE PAJAMA PANTS === */}
        <path
          d="M164 36 L246 36 L258 196 L220 196 L205 104 L190 196 L152 196 Z"
          fill="#FAFAFA"
          stroke="#18181B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Elastic Waistband */}
        <rect x="164" y="36" width="82" height="16" rx="3" fill="#18181B" />
        {/* Gathered Waistband Lines */}
        {[174, 184, 224, 234].map((wx) => (
          <line key={wx} x1={wx} y1="38" x2={wx} y2="50" stroke="#52525B" strokeWidth="1.5" />
        ))}
        {/* Drawstring Ties */}
        <path d="M202 48 Q195 68 198 78" stroke={accent} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M208 48 Q215 68 212 78" stroke={accent} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* Side Slash Pockets */}
        <path d="M164 58 Q174 70 162 84" stroke="#18181B" strokeWidth="2" fill="none" />
        <path d="M246 58 Q236 70 248 84" stroke="#18181B" strokeWidth="2" fill="none" />
        {/* Contrast Vertical Piping */}
        <line x1="168" y1="54" x2="158" y2="190" stroke={accent} strokeWidth="4" />
        <line x1="242" y1="54" x2="252" y2="190" stroke={accent} strokeWidth="4" />
        {/* Ankle Cuffs */}
        <rect x="153" y="186" width="36" height="10" fill={accent} stroke="#18181B" strokeWidth="2" />
        <rect x="221" y="186" width="36" height="10" fill={accent} stroke="#18181B" strokeWidth="2" />

        <text x="205" y="24" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#18181B">
          100-DAY LOUNGE PAJAMA SET
        </text>
      </svg>
    );
  }

  return null;
}

export function StreakTreasureMapModal({
  streakState,
  onStreakChange,
  onAwardXp,
  accent,
  onClose,
}) {
  const [selectedMerch, setSelectedMerch] = useState('tshirt');
  const [justClaimedInfo, setJustClaimedInfo] = useState(null);
  const canClaimToday = canClaimDailyStreak(streakState);

  useEffect(() => {
    playChime();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleClaimToday = () => {
    if (!canClaimToday) return;
    const res = claimDailyLoginStreak();
    if (res.claimedToday) {
      playVictory();
      playCoin();
      playSuccessChord();
      onStreakChange(res.state);
      if (res.totalXpAwarded > 0) {
        onAwardXp?.(res.totalXpAwarded);
      }
      setJustClaimedInfo({
        day: res.state.streakDays,
        xp: res.totalXpAwarded,
        milestones: res.newlyUnlockedMilestones,
      });
    }
  };

  const nextMilestone =
    STREAK_ROADMAP.find((m) => m.days > streakState.streakDays) ||
    STREAK_ROADMAP[STREAK_ROADMAP.length - 1];

  const overallPct = Math.min(100, Math.round((streakState.streakDays / MAX_STREAK_DAYS) * 100));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <Map className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#18181B] leading-none">
                730-Day (2-Year) Login Treasure Map
              </h3>
              <p className="text-[11px] font-extrabold text-[#18181B]/75 mt-1">
                Scroll down the trail — check in daily (IST) to light up XP, T-Shirts &amp; Pajamas!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Treasure Map"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Top Check-In Banner */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <motion.div
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  style={{ backgroundColor: accent }}
                  className="w-11 h-11 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center text-2xl shrink-0"
                >
                  🔥
                </motion.div>
                <div>
                  <div className="text-lg font-black text-[#18181B]">
                    {streakState.streakDays} / {MAX_STREAK_DAYS} Days
                  </div>
                  <div className="text-[11px] font-bold text-zinc-600">
                    Next Treasure: <strong>Day {nextMilestone.days}</strong> ({nextMilestone.title})
                  </div>
                </div>
              </div>

              {canClaimToday ? (
                <motion.button
                  type="button"
                  onClick={handleClaimToday}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  whileTap={{ scale: 0.96 }}
                  style={{ backgroundColor: accent }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black text-[#18181B] cursor-pointer animate-pulse"
                >
                  <Flame className="w-4 h-4 stroke-[2.5]" />
                  <span>Claim Day {streakState.streakDays + 1} Check-In!</span>
                </motion.button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-200 border-2 border-[#18181B] text-xs font-black text-[#18181B]">
                  <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                  <span>Checked In Today (IST)</span>
                </span>
              )}
            </div>

            <div className="h-3 w-full rounded-full bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(streakState.streakDays > 0 ? 3 : 0, overallPct)}%` }}
                style={{ backgroundColor: accent }}
                className="h-full border-r-2 border-[#18181B]"
              />
            </div>

            <AnimatePresence>
              {justClaimedInfo && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl bg-emerald-100 border-2 border-[#18181B] px-3 py-2 text-xs font-black text-emerald-900"
                >
                  🎉 Day {justClaimedInfo.day} Claimed! +{justClaimedInfo.xp.toLocaleString('en-IN')} XP
                  added!
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Authentic Parchment Treasure Map with Scroll-Lit Milestones */}
          <div
            className="rounded-3xl border-2 border-[#5C3A21] shadow-brutal p-4 sm:p-5 relative overflow-hidden"
            style={{
              backgroundColor: '#F6E7C1',
              backgroundImage:
                'radial-gradient(circle at 20% 15%, rgba(255,252,240,0.65), transparent 55%), radial-gradient(circle at 85% 85%, rgba(180,130,70,0.22), transparent 55%)',
            }}
          >
            {/* Compass Rose Watermark */}
            <div className="pointer-events-none absolute top-3 right-3 opacity-20 text-[#5C3A21] flex flex-col items-center">
              <Compass className="w-12 h-12 stroke-[1.75]" />
              <span className="text-[9px] font-black tracking-widest">N • E • S • W</span>
            </div>

            <div className="text-xs font-black uppercase tracking-wider text-[#5C3A21] mb-4 flex flex-wrap items-center justify-between gap-2 relative z-10">
              <span>🗺️ 2-Year Treasure Trail (365 × 2 Days)</span>
              <span className="px-2 py-0.5 rounded-full bg-[#FBF4DC] border border-[#5C3A21] text-[10px]">
                Scroll down to light up milestones ✨
              </span>
            </div>

            <div className="relative space-y-5 z-10">
              {STREAK_ROADMAP.map((node, idx) => {
                const unlocked = streakState.streakDays >= node.days;
                const isNext = node.days === nextMilestone.days && !unlocked;
                const alignRight = idx % 2 === 1;

                return (
                  <div key={node.days} className="relative">
                    {/* Winding Dotted SVG Trail Connector */}
                    {idx < STREAK_ROADMAP.length - 1 && (
                      <svg
                        viewBox="0 0 200 32"
                        className="hidden sm:block w-48 h-8 mx-auto -my-2 pointer-events-none"
                      >
                        <path
                          d={alignRight ? 'M150 2 Q100 16 50 30' : 'M50 2 Q100 16 150 30'}
                          fill="none"
                          stroke={unlocked ? '#16A34A' : '#8B5A2B'}
                          strokeWidth="3.5"
                          strokeDasharray="6 6"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}

                    {/* Scroll-Triggered Light-Up Node */}
                    <motion.div
                      initial={{ opacity: 0.4, scale: 0.94, y: 16 }}
                      whileInView={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        boxShadow: unlocked
                          ? '0 0 22px rgba(250, 204, 21, 0.75), 4px 4px 0px #5C3A21'
                          : isNext
                            ? '0 0 18px rgba(244, 63, 94, 0.45), 4px 4px 0px #5C3A21'
                            : '4px 4px 0px #5C3A21',
                      }}
                      viewport={{ once: false, amount: 0.35 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      onClick={() => {
                        if (node.merchType === 'tshirt' || node.merchType === 'pajama') {
                          playPop();
                          setSelectedMerch(node.merchType);
                        }
                      }}
                      style={
                        unlocked
                          ? { backgroundColor: accent }
                          : isNext
                            ? { backgroundColor: '#FEF3C7' }
                            : { backgroundColor: '#FBF4DC' }
                      }
                      className={`sm:w-[78%] ${
                        alignRight ? 'sm:ml-auto' : 'sm:mr-auto'
                      } rounded-2xl border-2 border-[#5C3A21] p-3.5 flex items-center justify-between gap-3 transition-colors ${
                        node.merchType === 'tshirt' || node.merchType === 'pajama'
                          ? 'cursor-pointer hover:-translate-y-0.5'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#5C3A21] flex items-center justify-center text-2xl shrink-0 shadow-sm">
                          {node.emoji}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full bg-[#5C3A21] text-[#FBF4DC] text-[10px] font-black">
                              DAY {node.days}
                            </span>
                            <span className="text-xs sm:text-sm font-black text-[#2C1810]">
                              {node.title}
                            </span>
                            {isNext && (
                              <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black animate-pulse">
                                X TARGET
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-bold text-[#5C3A21] mt-0.5">{node.desc}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 space-y-1">
                        <div className="px-2.5 py-1 rounded-xl bg-white border border-[#5C3A21] text-[10px] font-black text-[#2C1810]">
                          {node.reward}
                        </div>
                        <div className="flex justify-end">
                          {unlocked ? (
                            <span className="text-[10px] font-black text-emerald-800 inline-flex items-center gap-0.5">
                              <Sparkles className="w-3 h-3" /> Lit Up!
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-[#6B4423] inline-flex items-center gap-0.5">
                              <Lock className="w-3 h-3" /> {node.days - streakState.streakDays}d left
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t-2 border-dashed border-[#8B5A2B]/40 text-center text-[11px] font-black text-[#5C3A21]">
              ❌ X MARKS THE 730-DAY GRAND VAULT — DON&apos;T BREAK YOUR STREAK!
            </div>
          </div>

          {/* Custom Designed WorthIt? Merch Preview (Day 50 T-Shirt & Day 100 Pajama) */}
          <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#18181B]">
                ✨ Exclusive Milestone Merch Design Preview
              </span>
              <div className="inline-flex p-0.5 rounded-xl bg-[#FAFAFA] border-2 border-[#18181B] gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setSelectedMerch('tshirt');
                  }}
                  style={selectedMerch === 'tshirt' ? { backgroundColor: accent } : undefined}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
                    selectedMerch === 'tshirt' ? 'border border-[#18181B]' : 'text-zinc-600'
                  }`}
                >
                  👕 Day 50 T-Shirt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setSelectedMerch('pajama');
                  }}
                  style={selectedMerch === 'pajama' ? { backgroundColor: accent } : undefined}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
                    selectedMerch === 'pajama' ? 'border border-[#18181B]' : 'text-zinc-600'
                  }`}
                >
                  🩳 Day 100 Pajama Set
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAFAFA] border-2 border-dashed border-[#18181B] p-4 text-center">
              <MerchArtwork type={selectedMerch} accent={accent} />
              <p className="text-xs font-extrabold text-[#18181B] mt-2">
                {selectedMerch === 'tshirt'
                  ? 'Day 50 Reward: Heavyweight WorthIt? "Zero Regret Club" Collector T-Shirt'
                  : 'Day 100 Reward: Official WorthIt? 100-Day Cozy Zero-Regret Pajama Lounge Set'}
              </p>
            </div>
          </div>

          {/* Achievement Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ACHIEVEMENT_BADGES.map((b) => {
              const unlocked = streakState.badges.includes(b.id);
              return (
                <div
                  key={b.id}
                  style={unlocked ? { backgroundColor: accent } : undefined}
                  className={`px-3 py-2 rounded-xl border-2 border-[#18181B] flex items-center gap-2 text-xs ${
                    unlocked ? 'font-extrabold shadow-brutal-sm' : 'bg-white opacity-60 font-bold'
                  }`}
                >
                  <span className="text-lg">{b.emoji}</span>
                  <div className="min-w-0">
                    <div className="truncate">{b.title}</div>
                    <div className="text-[10px] text-zinc-700 truncate">{b.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
