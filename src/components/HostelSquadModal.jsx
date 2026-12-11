import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Home, MessageCircle, Plus, Users, X } from 'lucide-react';
import {
  createHostelSquad,
  fetchHostelSquad,
  joinHostelSquad,
  logSquadResist,
} from '../utils/communityApi';
import { playPop, playVictory } from '../utils/sound';

const ACTIVE_SQUAD_CODE_KEY = 'worthit_active_squad_code_v1';
const SQUAD_MEMBER_NAME_KEY = 'worthit_squad_member_name_v1';

export function HostelSquadModal({
  priceInInr,
  currency,
  inrPerUsd,
  accent,
  currentUser,
  onSaveMoney,
  onClose,
}) {
  const [tab, setTab] = useState('join'); // 'create' | 'join'
  const [squadName, setSquadName] = useState('');
  const [memberName, setMemberName] = useState(() => {
    try {
      return localStorage.getItem(SQUAD_MEMBER_NAME_KEY) || currentUser?.username || '';
    } catch {
      return currentUser?.username || '';
    }
  });
  const [joinCode, setJoinCode] = useState('');
  const [activeSquad, setActiveSquad] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Restore saved active squad on open
  useEffect(() => {
    try {
      const savedCode = localStorage.getItem(ACTIVE_SQUAD_CODE_KEY);
      if (savedCode) {
        fetchHostelSquad(savedCode).then((res) => {
          if (res.squad) {
            setActiveSquad(res.squad);
            setIsDemo(Boolean(res.isDemo));
          }
        });
      }
    } catch {
      // Ignore
    }
  }, []);

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const persistActive = (code, mName) => {
    try {
      localStorage.setItem(ACTIVE_SQUAD_CODE_KEY, code);
      if (mName) localStorage.setItem(SQUAD_MEMBER_NAME_KEY, mName);
    } catch {
      // Ignore
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    playPop();

    const cleanMember = memberName.trim() || 'Roommate';
    const res = await createHostelSquad({
      squadName: squadName.trim() || 'Hostel Legends',
      memberName: cleanMember,
    });
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    persistActive(res.squad.code, cleanMember);
    setActiveSquad(res.squad);
    setIsDemo(Boolean(res.isDemo));
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    playPop();

    const cleanMember = memberName.trim() || 'Roommate';
    const res = await joinHostelSquad({
      code: joinCode,
      memberName: cleanMember,
    });
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    persistActive(res.squad.code, cleanMember);
    setActiveSquad(res.squad);
    setIsDemo(Boolean(res.isDemo));
  };

  const handleLogResist = async () => {
    if (!activeSquad || priceInInr <= 0 || loading) return;
    setLoading(true);
    const cleanMember = memberName.trim() || activeSquad.members[0]?.name || 'Roommate';
    const res = await logSquadResist({
      code: activeSquad.code,
      memberName: cleanMember,
      amountInINR: priceInInr,
    });
    setLoading(false);
    if (res.squad) {
      playVictory();
      setActiveSquad(res.squad);
      onSaveMoney(priceInInr);
    }
  };

  const handleCopyCode = async () => {
    if (!activeSquad) return;
    playPop();
    try {
      await navigator.clipboard.writeText(activeSquad.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleShareWhatsApp = () => {
    if (!activeSquad) return;
    playPop();
    const text = `🏠 Join my WorthIt? Hostel Squad "${activeSquad.squadName}"!\n\nUse Room Code: ${activeSquad.code}\nLet's see who resists more impulse buys! 💸`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleLeaveSquad = () => {
    playPop();
    try {
      localStorage.removeItem(ACTIVE_SQUAD_CODE_KEY);
    } catch {
      // Ignore
    }
    setActiveSquad(null);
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
            <Home className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Hostel Squad — Private Rooms
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Hostel Squad"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {!activeSquad ? (
            <>
              <div className="flex p-1 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setTab('join');
                    setError('');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
                    tab === 'join' ? 'bg-[#18181B] text-white' : 'text-[#18181B]'
                  }`}
                >
                  Join with 4-Letter Code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setTab('create');
                    setError('');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
                    tab === 'create' ? 'bg-[#18181B] text-white' : 'text-[#18181B]'
                  }`}
                >
                  Create Squad
                </button>
              </div>

              <form onSubmit={tab === 'create' ? handleCreate : handleJoin} className="space-y-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="e.g. Rohan"
                    className="w-full px-3.5 py-2 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none"
                  />
                </div>

                {tab === 'create' ? (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                      Squad Name
                    </label>
                    <input
                      type="text"
                      value={squadName}
                      onChange={(e) => setSquadName(e.target.value)}
                      placeholder="e.g. Wing-B Legends"
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                      4-Letter Room Code
                    </label>
                    <input
                      type="text"
                      maxLength={5}
                      value={joinCode}
                      onChange={(e) => {
                        setJoinCode(e.target.value.toUpperCase());
                        setError('');
                      }}
                      placeholder="e.g. CHAI"
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-[#18181B] bg-white font-mono font-black text-base tracking-widest uppercase focus:outline-none"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-xs font-extrabold text-rose-600 bg-rose-50 border-2 border-rose-500 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: accent }}
                  className="w-full py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-sm text-[#18181B] cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? 'Connecting...'
                    : tab === 'create'
                      ? 'Create Private Squad 🏠'
                      : 'Join Squad 🚪'}
                </button>
              </form>
            </>
          ) : (
            /* Active Squad Leaderboard */
            <div className="space-y-3.5">
              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-zinc-500 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>{activeSquad.squadName}</span>
                    {isDemo && (
                      <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-100 text-[9px]">
                        Demo
                      </span>
                    )}
                  </div>
                  <div className="text-xl font-mono font-black tracking-widest mt-0.5">
                    CODE: {activeSquad.code}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAFAFA] border-2 border-[#18181B] text-xs font-extrabold cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#DCFCE7] border-2 border-[#18181B] text-xs font-extrabold cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>

              {priceInInr > 0 && (
                <motion.button
                  type="button"
                  onClick={handleLogResist}
                  disabled={loading}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  style={{ backgroundColor: accent }}
                  className="w-full py-2.5 px-4 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm text-[#18181B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Log My Current Hero Resist ({formatMoney(priceInInr)})</span>
                </motion.button>
              )}

              <div className="space-y-2">
                {activeSquad.members.map((m, idx) => {
                  const isFirst = idx === 0;
                  const isLast = activeSquad.members.length > 1 && idx === activeSquad.members.length - 1;
                  return (
                    <div
                      key={m.name}
                      style={isFirst ? { backgroundColor: accent } : undefined}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl border-2 border-[#18181B] ${
                        isFirst ? 'shadow-brutal-sm' : 'bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-sm">{m.name}</span>
                          {isFirst && (
                            <span className="px-2 py-0.5 rounded-full bg-white border border-[#18181B] text-[10px] font-black">
                              👑 Squad Saver
                            </span>
                          )}
                          {isLast && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 border border-[#18181B] text-[10px] font-black text-rose-700">
                              🤡 Certified Impulse Spender
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-zinc-600">
                          {m.resistsCount} {m.resistsCount === 1 ? 'resist' : 'resists'}
                        </div>
                      </div>
                      <div className="font-mono font-black text-sm shrink-0">
                        {formatMoney(m.totalSaved)}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="text-right">
                <button
                  type="button"
                  onClick={handleLeaveSquad}
                  className="text-xs font-extrabold text-zinc-500 hover:text-rose-600 underline cursor-pointer"
                >
                  Switch / Leave Squad
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
