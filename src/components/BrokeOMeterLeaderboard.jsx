import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, MapPin, Trophy, Unlock } from 'lucide-react';
import { fetchBrokeOMeter } from '../utils/communityApi';
import { playPop, playSwitch } from '../utils/sound';

export function BrokeOMeterLeaderboard({
  accent,
  currency,
  inrPerUsd,
  refreshToken,
  userLocation,
  isLocationUnlocked,
  onRequestUnlock,
}) {
  const [tab, setTab] = useState('city'); // 'city' | 'college'
  const [rankings, setRankings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLocationUnlocked) return;
    let active = true;
    fetchBrokeOMeter(tab).then(({ rankings: list, error: err }) => {
      if (active) {
        setRankings(list);
        setError(err || '');
      }
    });
    return () => {
      active = false;
    };
  }, [tab, refreshToken, isLocationUnlocked]);

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const maxSaved = rankings.length > 0 ? Math.max(1, rankings[0].totalSaved) : 1;

  return (
    <section className="mt-8 rounded-3xl bg-white border-2 border-[#18181B] shadow-brutal p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            style={{ backgroundColor: accent }}
            className="w-9 h-9 rounded-xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center shrink-0"
          >
            <Trophy className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#18181B]">
              Broke-O-Meter Leaderboard
            </h3>
            <p className="text-xs font-bold text-zinc-500">
              Top 10 Cities &amp; Colleges resisting impulse buys
            </p>
          </div>
        </div>

        {isLocationUnlocked && (
          <button
            type="button"
            onClick={() => {
              playPop();
              onRequestUnlock?.();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAFAFA] hover:bg-zinc-100 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>
              {userLocation.city}, {userLocation.state}
              {userLocation.college ? ` • ${userLocation.college}` : ''}
            </span>
          </button>
        )}
      </div>

      {!isLocationUnlocked ? (
        <div className="rounded-2xl bg-[#FAFAFA] border-2 border-dashed border-[#18181B] p-6 sm:p-8 text-center space-y-3">
          <div
            style={{ backgroundColor: accent }}
            className="w-12 h-12 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center mx-auto"
          >
            <Lock className="w-6 h-6 stroke-[2.5] text-[#18181B]" />
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-black text-[#18181B]">
              Broke-O-Meter Leaderboard is Locked
            </h4>
            <p className="text-xs sm:text-sm font-bold text-zinc-600 max-w-md mx-auto">
              Unlock with your <strong>City, State &amp; College</strong> to compare real savings
              rankings across India!
            </p>
          </div>
          <motion.button
            type="button"
            onClick={() => {
              playPop();
              onRequestUnlock?.();
            }}
            whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
            whileTap={{ scale: 0.96 }}
            style={{ backgroundColor: accent }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black text-[#18181B] cursor-pointer"
          >
            <Unlock className="w-4 h-4 stroke-[2.5]" />
            <span>Unlock with My Location 📍</span>
          </motion.button>
        </div>
      ) : (
        <>
          {/* Chunky Neo-Brutalist Toggle Tabs */}
          <div className="inline-flex p-1 rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] gap-1">
            <button
              type="button"
              onClick={() => {
                playSwitch();
                setTab('city');
              }}
              style={tab === 'city' ? { backgroundColor: accent } : undefined}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                tab === 'city' ? 'border-2 border-[#18181B] shadow-brutal-sm' : 'text-zinc-600'
              }`}
            >
              🏙️ City vs. City
            </button>
            <button
              type="button"
              onClick={() => {
                playSwitch();
                setTab('college');
              }}
              style={tab === 'college' ? { backgroundColor: accent } : undefined}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                tab === 'college' ? 'border-2 border-[#18181B] shadow-brutal-sm' : 'text-zinc-600'
              }`}
            >
              🎓 College vs. College
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-amber-50 border-2 border-[#18181B] px-3 py-2 text-xs font-extrabold text-[#18181B]">
              ⚠️ {error}
            </div>
          )}

          {/* Top 10 Ranked Bars */}
          {rankings.length === 0 ? (
            <div className="py-6 text-center text-xs font-bold text-zinc-500">
              No resisted impulses logged for this category yet—post one in the Live Feed above!
            </div>
          ) : (
            <div className="space-y-2.5">
              {rankings.map((row, idx) => {
                const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                const widthPct = Math.max(8, Math.round((row.totalSaved / maxSaved) * 100));

                return (
                  <div key={row.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>
                        <span className="mr-1.5">{medal}</span>
                        {row.name}{' '}
                        <span className="text-zinc-500 font-bold">
                          ({row.resistsCount} {row.resistsCount === 1 ? 'resist' : 'resists'})
                        </span>
                      </span>
                      <span className="font-mono font-black">{formatMoney(row.totalSaved)} saved</span>
                    </div>
                    <div className="h-3.5 w-full rounded-lg bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPct}%` }}
                        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                        style={{ backgroundColor: accent }}
                        className="h-full border-r-2 border-[#18181B]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
