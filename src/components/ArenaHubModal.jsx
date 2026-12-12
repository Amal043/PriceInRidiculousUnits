import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Crown, Flame, Share2, Swords, Trophy, Users, X, Zap } from 'lucide-react';
import {
  completeFriendDuel,
  createFriendDuel,
  fetchFriendDuel,
  fetchReferralStats,
  fetchWeeklyRaid,
} from '../utils/arenaApi';
import { playCoin, playPop, playSwitch, playVictory, playZap } from '../utils/sound';
import {
  DAILY_QUEST_DEFS,
  MILESTONE_REWARDS,
  REFERRAL_TIERS,
  computeLevelFromTotalXp,
  getHighestMilestone,
  getUnlockedMilestones,
  isXpHappyHourIst,
  loadRivalryRecords,
  recordRivalryMatch,
} from '../utils/xpSystem';

const ROAST_STICKERS = [
  'Pay Up in Momos 🥟',
  'Skill Issue 🤡',
  'Too Slow 🐢',
  'Wallet Diff 💸',
];

export function ArenaHubModal({
  initialTab = 'level',
  incomingDuelId = null,
  xpProfile,
  questState,
  currentUser,
  accent,
  onEquipTitle,
  onOpenLevelSpin,
  onAwardXp,
  onOpenAuth,
  onClose,
}) {
  const [tab, setTab] = useState(incomingDuelId ? 'duel' : initialTab);
  const [raid, setRaid] = useState(null);
  const [raidError, setRaidError] = useState('');
  const [referralStats, setReferralStats] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // 1v1 Duel Mini-Blitz state
  const [duelPhase, setDuelPhase] = useState('idle'); // 'idle' | 'playing' | 'created' | 'settled'
  const [duelSeed, setDuelSeed] = useState(() => Math.floor(Math.random() * 900000) + 100000);
  const [duelTimeLeft, setDuelTimeLeft] = useState(12);
  const [duelScore, setDuelScore] = useState(0);
  const [duelTargetPos, setDuelTargetPos] = useState({ x: 50, y: 50 });
  const [selectedSticker, setSelectedSticker] = useState(ROAST_STICKERS[0]);
  const [activeDuel, setActiveDuel] = useState(null);
  const [duelError, setDuelError] = useState('');
  const [copiedDuel, setCopiedDuel] = useState(false);
  const [rivalries, setRivalries] = useState(() => loadRivalryRecords());
  const duelTimerRef = useRef(null);

  const levelInfo = computeLevelFromTotalXp(xpProfile.totalXp);
  const happyHour = isXpHappyHourIst();
  const unlockedMilestones = getUnlockedMilestones(levelInfo.level);
  const highestMilestone = getHighestMilestone(levelInfo.level);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (duelTimerRef.current) clearInterval(duelTimerRef.current);
    };
  }, [onClose]);

  useEffect(() => {
    fetchWeeklyRaid().then(({ raid: r, error }) => {
      if (r) setRaid(r);
      if (error) setRaidError(error);
    });
    if (currentUser?.username) {
      fetchReferralStats(currentUser.username).then((stats) => {
        if (stats) setReferralStats(stats);
      });
    }
  }, [currentUser]);

  useEffect(() => {
    if (!incomingDuelId) return;
    fetchFriendDuel(incomingDuelId).then(({ duel, error }) => {
      if (error) setDuelError(error);
      else if (duel) {
        setActiveDuel(duel);
        setDuelSeed(duel.seed);
        if (duel.challengerScore !== null) setDuelPhase('settled');
      }
    });
  }, [incomingDuelId]);

  const startDuelBlitz = () => {
    playZap();
    setDuelError('');
    setDuelScore(0);
    setDuelTimeLeft(12);
    setDuelPhase('playing');
    if (!incomingDuelId) {
      setDuelSeed(Math.floor(Math.random() * 900000) + 100000);
    }
    setDuelTargetPos({ x: 20 + Math.random() * 60, y: 20 + Math.random() * 60 });

    if (duelTimerRef.current) clearInterval(duelTimerRef.current);
    let t = 12;
    duelTimerRef.current = setInterval(() => {
      t -= 1;
      setDuelTimeLeft(t);
      if (t <= 0) {
        clearInterval(duelTimerRef.current);
        finishDuelBlitz();
      }
    }, 1000);
  };

  const latestScoreRef = useRef(0);
  useEffect(() => {
    latestScoreRef.current = duelScore;
  }, [duelScore]);

  const finishDuelBlitz = async () => {
    const finalScore = latestScoreRef.current;
    const myName = currentUser?.username || 'Player';

    if (incomingDuelId && activeDuel && activeDuel.challengerScore === null) {
      const { duel, error } = await completeFriendDuel({
        duelId: activeDuel.duelId,
        challengerName: myName,
        challengerScore: finalScore,
      });
      if (duel) {
        setActiveDuel(duel);
        setDuelPhase('settled');
        const didWin = duel.winnerName === myName;
        setRivalries(recordRivalryMatch(duel.creatorName, didWin));
        if (didWin) {
          playVictory();
          onAwardXp(200, 'duel_or_feed');
        } else {
          playPop();
          onAwardXp(60, 'duel_or_feed');
        }
      } else {
        setDuelError(error || 'Could not settle duel.');
        setDuelPhase('idle');
      }
    } else {
      const { duel, error } = await createFriendDuel({
        creatorName: myName,
        creatorScore: finalScore,
        seed: duelSeed,
        roastSticker: selectedSticker,
      });
      if (duel) {
        setActiveDuel(duel);
        setDuelPhase('created');
        playVictory();
        onAwardXp(100, 'duel_or_feed');
      } else {
        setDuelError(error || 'Could not create duel link (connect MongoDB).');
        setDuelPhase('idle');
      }
    }
  };

  const handleTapCoin = () => {
    playCoin();
    const bonus = duelTimeLeft <= 3 ? 150 : 100; // Clutch Save final 3s!
    setDuelScore((s) => s + bonus);
    // Deterministic seeded-ish hop
    const nextX = ((duelScore * 37 + duelTimeLeft * 53 + duelSeed) % 70) + 15;
    const nextY = ((duelScore * 29 + duelTimeLeft * 41 + duelSeed) % 65) + 18;
    setDuelTargetPos({ x: nextX, y: nextY });
  };

  const refUrl =
    typeof window !== 'undefined' && currentUser?.username
      ? `${window.location.origin}/?ref=${encodeURIComponent(currentUser.username)}`
      : '';

  const duelUrl =
    typeof window !== 'undefined' && activeDuel?.duelId
      ? `${window.location.origin}/?duel=${encodeURIComponent(activeDuel.duelId)}`
      : '';

  const realReferrals = referralStats?.referralCount ?? xpProfile.referralCount ?? 0;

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
        className="w-full max-w-2xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-black text-[#18181B]">
              WorthIt? Arena &amp; XP Hub
            </h3>
            {happyHour && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white border border-[#18181B] text-[10px] font-black animate-pulse">
                🔥 2× XP HAPPY HOUR
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Arena Hub"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* 4-Tab Bar */}
        <div className="px-4 pt-3 pb-2 border-b-2 border-[#18181B] bg-white flex flex-wrap gap-1.5 shrink-0">
          {[
            { id: 'level', label: `📊 Lv.${levelInfo.level} & Perks` },
            { id: 'quests', label: '⚡ Quests & Raid' },
            { id: 'duel', label: '⚔️ 1v1 Duels' },
            { id: 'referrals', label: '🔗 Referrals' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playSwitch();
                setTab(t.id);
              }}
              style={tab === t.id ? { backgroundColor: accent } : undefined}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-colors cursor-pointer ${
                tab === t.id
                  ? 'border-[#18181B] shadow-brutal-sm text-[#18181B]'
                  : 'border-transparent text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {tab === 'level' && (
            <div className="space-y-4">
              {/* Level 1-100 Progress Card */}
              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-black uppercase text-zinc-500">
                      Current Willpower Rank
                    </span>
                    <h4 className="text-lg font-black text-[#18181B] flex items-center gap-1.5">
                      <span>{highestMilestone.badge}</span>
                      <span>
                        Level {levelInfo.level}/100 — {highestMilestone.title}
                      </span>
                    </h4>
                  </div>
                  <span className="font-mono text-xs font-black px-3 py-1 rounded-full bg-[#FAFAFA] border-2 border-[#18181B]">
                    {xpProfile.totalXp.toLocaleString('en-IN')} Total XP
                  </span>
                </div>

                <div className="h-4 w-full rounded-full bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, levelInfo.progressPct)}%` }}
                    style={{ backgroundColor: accent }}
                    className="h-full border-r-2 border-[#18181B]"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold text-zinc-600">
                  <span>
                    {levelInfo.isMaxLevel
                      ? 'MAX LEVEL 100 REACHED!'
                      : `${levelInfo.xpIntoLevel.toLocaleString('en-IN')} / ${levelInfo.xpForNext.toLocaleString('en-IN')} XP to Level ${levelInfo.level + 1}`}
                  </span>
                  <span>2× XP Happy Hour: 8–10 PM IST</span>
                </div>

                {xpProfile.pendingLevelSpins > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      onOpenLevelSpin();
                    }}
                    style={{ backgroundColor: accent }}
                    className="w-full py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer animate-pulse"
                  >
                    🎰 You have {xpProfile.pendingLevelSpins} unclaimed Level-Up Spin! Claim Now
                  </button>
                )}
              </div>

              {/* Milestone Unlocks */}
              <div className="space-y-2">
                <h5 className="text-xs font-black uppercase tracking-wider text-zinc-600">
                  🏅 Level Milestone Unlocks (Lv 1 → 100)
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MILESTONE_REWARDS.map((m) => {
                    const unlocked = unlockedMilestones.some((u) => u.id === m.id);
                    const equipped = xpProfile.equippedTitleId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          playPop();
                          onEquipTitle(m.id);
                        }}
                        style={equipped ? { backgroundColor: accent } : undefined}
                        className={`p-3 rounded-2xl border-2 border-[#18181B] text-left transition-all ${
                          unlocked
                            ? equipped
                              ? 'shadow-brutal-sm cursor-pointer'
                              : 'bg-white hover:bg-amber-50 cursor-pointer'
                            : 'bg-zinc-100 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-black">
                          <span>
                            {m.badge} Lv.{m.level}: {m.title}
                          </span>
                          <span className="text-[10px]">
                            {equipped ? 'EQUIPPED' : unlocked ? 'Tap to Equip' : '🔒'}
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-zinc-600 mt-0.5">{m.perk}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'quests' && (
            <div className="space-y-4">
              {/* Daily 3-Quest Bounty Board */}
              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-[#18181B] flex items-center gap-1.5">
                    <Zap className="w-4 h-4 stroke-[2.5]" />
                    <span>Daily 3-Quest Bounty Board</span>
                  </h4>
                  <span className="text-[11px] font-extrabold text-zinc-500">
                    {questState.completed.length}/{DAILY_QUEST_DEFS.length} Done (Resets 12 AM IST)
                  </span>
                </div>

                <div className="space-y-2">
                  {DAILY_QUEST_DEFS.map((q) => {
                    const done = questState.completed.includes(q.id);
                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl border-2 border-[#18181B] px-3 py-2 flex items-center justify-between gap-2 text-xs font-extrabold ${
                          done ? 'bg-emerald-200' : 'bg-[#FAFAFA]'
                        }`}
                      >
                        <span>
                          {q.emoji} {q.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-[#18181B] text-[10px] font-black shrink-0">
                          {done ? '✅ Claimed' : `+${q.xp} XP`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Global Sale Monster Boss Raid */}
              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-[#18181B] flex items-center gap-1.5">
                    <Flame className="w-4 h-4 stroke-[2.5] text-rose-500" />
                    <span>Weekly Global Boss Raid</span>
                  </h4>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 border border-[#18181B]">
                    Resets Monday IST
                  </span>
                </div>

                {raid ? (
                  <>
                    <div className="text-xs font-extrabold text-zinc-700">
                      👾 <strong>{raid.monsterName}</strong> — every ₹ you resist chips its HP!
                    </div>
                    {(() => {
                      const remaining = Math.max(0, raid.totalHp - raid.damageDealt);
                      const hpPct = Math.max(0, Math.round((remaining / raid.totalHp) * 100));
                      return (
                        <>
                          <div className="h-4 w-full rounded-full bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
                            <div
                              style={{ width: `${hpPct}%` }}
                              className="h-full bg-rose-500 border-r-2 border-[#18181B] transition-all"
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between text-[11px] font-bold text-zinc-600">
                            <span>
                              HP Left: ₹{remaining.toLocaleString('en-IN')} / ₹
                              {raid.totalHp.toLocaleString('en-IN')}
                            </span>
                            <span>{raid.contributorsCount || 0} real hits dealt</span>
                          </div>
                        </>
                      );
                    })()}
                  </>
                ) : (
                  <p className="text-xs font-bold text-zinc-500">
                    {raidError || 'Loading live MongoDB Boss Raid...'}
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'duel' && (
            <div className="space-y-4">
              {duelError && (
                <div className="rounded-xl bg-rose-100 border-2 border-rose-500 px-3 py-2 text-xs font-extrabold text-rose-700">
                  {duelError}
                </div>
              )}

              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black flex items-center gap-1.5">
                    <Swords className="w-4 h-4 stroke-[2.5]" />
                    <span>
                      {incomingDuelId && activeDuel
                        ? `Duel vs. ${activeDuel.creatorName}`
                        : '1v1 Seeded Speed-Save Duel'}
                    </span>
                  </h4>
                  {duelPhase === 'playing' && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full border-2 border-[#18181B] font-mono text-xs font-black ${
                        duelTimeLeft <= 3 ? 'bg-rose-500 text-white animate-pulse' : 'bg-amber-200'
                      }`}
                    >
                      ⏱️ {duelTimeLeft}s {duelTimeLeft <= 3 ? 'CLUTCH 1.5×!' : ''}
                    </span>
                  )}
                </div>

                {duelPhase === 'idle' && (
                  <div className="space-y-3">
                    {!incomingDuelId && (
                      <div>
                        <label className="block text-[11px] font-black uppercase text-zinc-500 mb-1">
                          Pick Your Winner Roast Sticker
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {ROAST_STICKERS.map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => {
                                playPop();
                                setSelectedSticker(s);
                              }}
                              style={selectedSticker === s ? { backgroundColor: accent } : undefined}
                              className={`px-2.5 py-1 rounded-full border-2 border-[#18181B] text-[11px] font-extrabold cursor-pointer ${
                                selectedSticker === s ? 'shadow-brutal-sm' : 'bg-[#FAFAFA]'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={startDuelBlitz}
                      style={{ backgroundColor: accent }}
                      className="w-full py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black text-[#18181B] cursor-pointer"
                    >
                      {incomingDuelId
                        ? `Accept Duel & Beat ${activeDuel?.creatorScore ?? ''} pts! ⚔️`
                        : 'Start 12s Blitz & Create Duel Link ⚔️'}
                    </button>
                  </div>
                )}

                {duelPhase === 'playing' && (
                  <div className="space-y-2">
                    <div className="text-xs font-black text-center">
                      Tap the 💰 Coins fast! Score: <span className="text-base">{duelScore}</span>
                    </div>
                    <div className="relative h-44 w-full rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] overflow-hidden">
                      <motion.button
                        type="button"
                        onClick={handleTapCoin}
                        animate={{ scale: [1, 1.12, 1] }}
                        transition={{ duration: 0.4, repeat: Infinity }}
                        style={{
                          left: `${duelTargetPos.x}%`,
                          top: `${duelTargetPos.y}%`,
                          transform: 'translate(-50%, -50%)',
                          backgroundColor: accent,
                        }}
                        className="absolute w-12 h-12 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-2xl flex items-center justify-center cursor-pointer"
                      >
                        💰
                      </motion.button>
                    </div>
                  </div>
                )}

                {duelPhase === 'created' && activeDuel && (
                  <div className="rounded-xl bg-emerald-100 border-2 border-[#18181B] p-3 space-y-2 text-center">
                    <div className="text-sm font-black">
                      Scored {activeDuel.creatorScore} pts! Send this link to your friend:
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          playPop();
                          await navigator.clipboard.writeText(duelUrl);
                          setCopiedDuel(true);
                          setTimeout(() => setCopiedDuel(false), 1800);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border-2 border-[#18181B] text-xs font-black cursor-pointer"
                      >
                        {copiedDuel ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedDuel ? 'Copied!' : 'Copy Duel Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const txt = `⚔️ I scored ${activeDuel.creatorScore} pts on WorthIt 1v1 Duel! Beat me or "${activeDuel.roastSticker}":\n${duelUrl}`;
                          window.open(
                            `https://wa.me/?text=${encodeURIComponent(txt)}`,
                            '_blank',
                            'noopener,noreferrer'
                          );
                        }}
                        style={{ backgroundColor: accent }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 border-[#18181B] text-xs font-black cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Challenge on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                )}

                {duelPhase === 'settled' && activeDuel && (
                  <div className="rounded-xl bg-amber-100 border-2 border-[#18181B] p-3 text-center space-y-1.5">
                    <div className="text-sm font-black">
                      🏆 Winner: {activeDuel.winnerName}{' '}
                      {activeDuel.winnerName !== 'Tie' && (
                        <span className="ml-1 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">
                          {activeDuel.roastSticker}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold">
                      {activeDuel.creatorName}: {activeDuel.creatorScore} pts vs{' '}
                      {activeDuel.challengerName}: {activeDuel.challengerScore} pts
                    </div>
                  </div>
                )}
              </div>

              {/* Head-to-Head Rivalry Tracker */}
              <div className="rounded-2xl bg-white border-2 border-[#18181B] p-3.5 space-y-2">
                <div className="text-xs font-black uppercase text-zinc-600">
                  🎖️ Head-to-Head Rivalry Tracker
                </div>
                {Object.keys(rivalries).length === 0 ? (
                  <p className="text-xs font-bold text-zinc-500">
                    Complete a 1v1 Duel with a friend to start tracking your win/loss rivalry!
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {Object.entries(rivalries).map(([opp, rec]) => (
                      <div
                        key={opp}
                        className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#FAFAFA] border border-[#18181B] text-xs font-extrabold"
                      >
                        <span>vs. {opp}</span>
                        <span>
                          {rec.wins}W – {rec.losses}L
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'referrals' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black flex items-center gap-1.5">
                    <Users className="w-4 h-4 stroke-[2.5]" />
                    <span>Campus &amp; Friend Referral War</span>
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 border border-[#18181B] text-xs font-black">
                    {realReferrals} Real Invites
                  </span>
                </div>

                {!currentUser ? (
                  <div className="space-y-2 text-center py-2">
                    <p className="text-xs font-bold text-zinc-600">
                      Register/Login to get your personal <code>?ref=</code> invite link and earn
                      +500 XP per friend!
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAuth();
                      }}
                      style={{ backgroundColor: accent }}
                      className="px-4 py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
                    >
                      Register / Login to Get Link 🔗
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="px-3 py-2 rounded-xl bg-[#FAFAFA] border-2 border-[#18181B] font-mono text-[11px] font-bold break-all">
                      {refUrl}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          playPop();
                          await navigator.clipboard.writeText(refUrl);
                          setCopiedRef(true);
                          setTimeout(() => setCopiedRef(false), 1800);
                        }}
                        style={{ backgroundColor: accent }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer"
                      >
                        {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedRef ? 'Copied!' : 'Copy Invite Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const txt = `💸 Test your impulse willpower on WorthIt! Join with my link so I get +500 XP:\n${refUrl}`;
                          window.open(
                            `https://wa.me/?text=${encodeURIComponent(txt)}`,
                            '_blank',
                            'noopener,noreferrer'
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Referral Tier Perks */}
              <div className="space-y-2">
                <h5 className="text-xs font-black uppercase tracking-wider text-zinc-600">
                  👑 Referral Tier Perks
                </h5>
                <div className="space-y-1.5">
                  {REFERRAL_TIERS.map((tier) => {
                    const unlocked = realReferrals >= tier.count;
                    return (
                      <div
                        key={tier.count}
                        style={unlocked ? { backgroundColor: accent } : undefined}
                        className={`rounded-xl border-2 border-[#18181B] px-3 py-2 flex items-center justify-between text-xs font-extrabold ${
                          unlocked ? 'shadow-brutal-sm' : 'bg-white opacity-70'
                        }`}
                      >
                        <span>
                          {unlocked ? '✅' : '🔒'} {tier.label}
                        </span>
                        <span className="text-[11px] font-bold">{tier.reward}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
