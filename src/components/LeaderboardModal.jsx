import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Trophy, UserPlus, LogIn, X } from 'lucide-react';
import { getTodayBossMutation } from '../utils/dailyMutation';
import {
  fetchDailyLeaderboard,
  fetchLeaderboard,
  loginUser,
  logoutUser,
  registerUser,
  submitScore,
} from '../utils/leaderboard';
import { playPop, playSwitch, playVictory } from '../utils/sound';

const AVATAR_CHOICES = ['😎', '⚡', '🥟', '☕', '💪', '🩴', '🤡', '🦊', '🚀', '💸'];

export function LeaderboardModal({
  accent,
  currentUser,
  pendingScore, // { timeSeconds, badge } or null
  onUserChange,
  onClearPendingScore,
  onClose,
}) {
  const todayMutation = getTodayBossMutation();
  const [boardTab, setBoardTab] = useState('all'); // 'all' | 'daily'
  const [authTab, setAuthTab] = useState('register'); // 'register' | 'login'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('😎');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [board, setBoard] = useState([]);
  const [dailyBoard, setDailyBoard] = useState([]);
  const [isLoadingBoard, setIsLoadingBoard] = useState(true);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Load leaderboard & submit pending score if already logged in
  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoadingBoard(true);
      if (currentUser && pendingScore) {
        const updated = await submitScore(
          currentUser,
          pendingScore.timeSeconds,
          pendingScore.badge,
          {
            mutationId: pendingScore.mutationId || todayMutation.id,
            mutationDate: pendingScore.mutationDate || todayMutation.dateKey,
          }
        );
        const daily = await fetchDailyLeaderboard(todayMutation.dateKey);
        if (active) {
          setBoard(updated);
          setDailyBoard(daily);
          setIsLoadingBoard(false);
          onClearPendingScore?.();
        }
      } else {
        const [list, daily] = await Promise.all([
          fetchLeaderboard(),
          fetchDailyLeaderboard(todayMutation.dateKey),
        ]);
        if (active) {
          setBoard(list);
          setDailyBoard(daily);
          setIsLoadingBoard(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [currentUser, pendingScore, onClearPendingScore]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');

    let pendingRef = null;
    try {
      pendingRef = localStorage.getItem('worthit_pending_ref_v1');
    } catch {
      // Ignore
    }

    const res =
      authTab === 'register'
        ? await registerUser({ username, password, avatar, referredBy: pendingRef })
        : await loginUser({ username, password });

    if (res.error) {
      setError(res.error);
      setIsSubmitting(false);
      return;
    }

    playVictory();
    onUserChange(res.user);

    if (pendingScore) {
      const updated = await submitScore(res.user, pendingScore.timeSeconds, pendingScore.badge, {
        mutationId: pendingScore.mutationId || todayMutation.id,
        mutationDate: pendingScore.mutationDate || todayMutation.dateKey,
      });
      const daily = await fetchDailyLeaderboard(todayMutation.dateKey);
      setBoard(updated);
      setDailyBoard(daily);
      onClearPendingScore?.();
    } else {
      const [list, daily] = await Promise.all([
        fetchLeaderboard(),
        fetchDailyLeaderboard(todayMutation.dateKey),
      ]);
      setBoard(list);
      setDailyBoard(daily);
    }
    setIsSubmitting(false);
  };

  const handleLogout = () => {
    playPop();
    logoutUser();
    onUserChange(null);
  };

  const userRankIdx = currentUser
    ? board.findIndex((r) => r.id === currentUser.id || r.username === currentUser.username)
    : -1;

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
        className="w-full max-w-lg bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              {currentUser ? 'Speedrun Leaderboard' : 'Join the Speedrun Board'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {currentUser && (
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold hover:bg-rose-50"
              >
                <LogOut className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Log Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close leaderboard"
              className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto">
          {!currentUser ? (
            /* Login / Register Gate */
            <div className="space-y-4">
              {pendingScore && (
                <div
                  style={{ backgroundColor: accent }}
                  className="rounded-2xl border-2 border-[#18181B] p-3.5 text-center shadow-brutal-sm"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider">
                    Your Run Ready to Submit
                  </div>
                  <div className="text-2xl font-black mt-0.5">
                    ⏱️ {pendingScore.timeSeconds.toFixed(2)}s
                  </div>
                  <div className="text-xs font-bold mt-0.5">{pendingScore.badge}</div>
                </div>
              )}

              {/* Tabs */}
              <div className="flex p-1 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setAuthTab('register');
                    setError('');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                    authTab === 'register' ? 'bg-[#18181B] text-white' : 'text-[#18181B]'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setAuthTab('login');
                    setError('');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                    authTab === 'login' ? 'bg-[#18181B] text-white' : 'text-[#18181B]'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                {authTab === 'register' && (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
                      Pick Avatar
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {AVATAR_CHOICES.map((av) => (
                        <button
                          key={av}
                          type="button"
                          onClick={() => {
                            playPop();
                            setAvatar(av);
                          }}
                          style={avatar === av ? { backgroundColor: accent } : undefined}
                          className={`w-9 h-9 rounded-xl border-2 border-[#18181B] text-lg flex items-center justify-center ${
                            avatar === av ? 'shadow-brutal-sm -translate-y-0.5' : 'bg-white'
                          }`}
                        >
                          {av}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g. ImpulseKing"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="At least 4 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="text-xs font-extrabold text-rose-600 bg-rose-50 border-2 border-rose-500 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                  style={{ backgroundColor: accent }}
                  className="w-full py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm text-[#18181B] disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Connecting...'
                    : authTab === 'register'
                      ? 'Register & Submit Time 🏆'
                      : 'Login & View Board 🏆'}
                </motion.button>
              </form>
            </div>
          ) : (
            /* Leaderboard Table */
            <div className="space-y-3">
              {/* All-Time vs Today's Mutation Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setBoardTab('all');
                    }}
                    style={boardTab === 'all' ? { backgroundColor: accent } : undefined}
                    className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                      boardTab === 'all' ? 'border-2 border-[#18181B]' : 'text-zinc-500'
                    }`}
                  >
                    🏆 All-Time
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setBoardTab('daily');
                    }}
                    style={boardTab === 'daily' ? { backgroundColor: accent } : undefined}
                    className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                      boardTab === 'daily' ? 'border-2 border-[#18181B]' : 'text-zinc-500'
                    }`}
                  >
                    ⚡ Today&apos;s Mutation
                  </button>
                </div>

                <span className="text-[11px] font-extrabold text-zinc-600">
                  {todayMutation.emoji} {todayMutation.title}
                </span>
              </div>

              {(() => {
                const activeList = boardTab === 'daily' ? dailyBoard : board;
                const activeRankIdx = currentUser
                  ? activeList.findIndex(
                      (r) => r.id === currentUser.id || r.username === currentUser.username
                    )
                  : -1;

                if (isLoadingBoard) {
                  return (
                    <div className="py-8 text-center text-sm font-extrabold text-zinc-600 animate-pulse">
                      Loading Leaderboard...
                    </div>
                  );
                }

                if (activeList.length === 0) {
                  return (
                    <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-6 text-center space-y-2">
                      <div className="text-4xl">
                        {boardTab === 'daily' ? todayMutation.emoji : '🏁'}
                      </div>
                      <div className="text-base font-black text-[#18181B]">
                        {boardTab === 'daily'
                          ? `No ${todayMutation.title} Times Today!`
                          : 'No Speedrun Times Yet!'}
                      </div>
                      <p className="text-xs font-bold text-zinc-600">
                        Catch the 10-stage &ldquo;Surprise Me 🎲&rdquo; boss to claim{' '}
                        {boardTab === 'daily' ? "today's Daily Champion crown" : 'the #1 spot'}.
                      </p>
                    </div>
                  );
                }

                return (
                  <>
                    {activeRankIdx >= 0 && (
                      <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm px-4 py-2.5 flex items-center justify-between gap-2">
                        <div className="text-xs sm:text-sm font-extrabold">
                          Your Rank: <span className="text-base">#{activeRankIdx + 1}</span>
                        </div>
                        <div className="text-xs font-bold text-zinc-600">
                          {activeRankIdx === 0
                            ? boardTab === 'daily'
                              ? "👑 Today's Daily Champion!"
                              : '👑 You are #1! Undisputed Boss!'
                            : `Beat #${activeRankIdx} (${activeList[activeRankIdx - 1].bestTime.toFixed(2)}s) to climb!`}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      {activeList.map((row, idx) => {
                        const isMe =
                          currentUser &&
                          (row.id === currentUser.id || row.username === currentUser.username);
                        const medal =
                          idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

                        return (
                          <div
                            key={`${row.id}-${row.username}`}
                            style={isMe ? { backgroundColor: accent } : undefined}
                            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border-2 border-[#18181B] ${
                              isMe ? 'shadow-brutal-sm' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-7 text-center font-black text-sm shrink-0">
                                {medal}
                              </span>
                              <span className="text-xl shrink-0">{row.avatar}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-extrabold text-sm truncate">
                                    {row.username}
                                  </span>
                                  {idx === 0 && boardTab === 'daily' && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-amber-300 border border-[#18181B] text-[9px] font-black">
                                      👑 DAILY CHAMP
                                    </span>
                                  )}
                                  {isMe && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-[#18181B] text-white text-[10px] font-extrabold">
                                      YOU
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-bold text-zinc-600 truncate">
                                  {row.badge}
                                </div>
                              </div>
                            </div>

                            <div className="font-mono font-black text-sm sm:text-base shrink-0">
                              {row.bestTime.toFixed(2)}s
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
