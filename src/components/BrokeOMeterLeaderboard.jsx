import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Trophy } from 'lucide-react';
import {
  fetchBrokeOMeter,
  getSavedUserLocation,
  saveUserLocation,
} from '../utils/communityApi';
import { playPop, playSwitch } from '../utils/sound';

export function BrokeOMeterLeaderboard({ accent, currency, inrPerUsd, refreshToken }) {
  const [tab, setTab] = useState('city'); // 'city' | 'college'
  const [rankings, setRankings] = useState([]);
  const [isDemo, setIsDemo] = useState(false);

  const [location, setLocation] = useState(() => getSavedUserLocation());
  const [editingLoc, setEditingLoc] = useState(false);
  const [cityInput, setCityInput] = useState(location.city || '');
  const [collegeInput, setCollegeInput] = useState(location.college || '');

  useEffect(() => {
    let active = true;
    fetchBrokeOMeter(tab).then(({ rankings: list, isDemo: demo }) => {
      if (active) {
        setRankings(list);
        setIsDemo(demo);
      }
    });
    return () => {
      active = false;
    };
  }, [tab, refreshToken]);

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const handleSaveLocation = (e) => {
    e.preventDefault();
    playPop();
    const next = {
      city: cityInput.trim() || 'India',
      college: collegeInput.trim(),
    };
    saveUserLocation(next);
    setLocation(next);
    setEditingLoc(false);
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

        <div className="flex flex-wrap items-center gap-2">
          {isDemo && (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 border-2 border-[#18181B] text-[10px] font-extrabold">
              Local Demo Mode
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              playPop();
              setEditingLoc((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAFAFA] hover:bg-zinc-100 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>
              {location.city}
              {location.college ? ` • ${location.college}` : ''}
            </span>
          </button>
        </div>
      </div>

      {/* Inline City / College Editor */}
      {editingLoc && (
        <form
          onSubmit={handleSaveLocation}
          className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-3 flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Your City (e.g. Pune)"
            className="flex-1 min-w-[130px] px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-white text-xs font-bold focus:outline-none"
          />
          <input
            type="text"
            value={collegeInput}
            onChange={(e) => setCollegeInput(e.target.value)}
            placeholder="Your College (e.g. COEP Pune)"
            className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-white text-xs font-bold focus:outline-none"
          />
          <button
            type="submit"
            style={{ backgroundColor: accent }}
            className="px-4 py-1.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer"
          >
            Save Location
          </button>
        </form>
      )}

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

      {/* Top 10 Ranked Bars */}
      {rankings.length === 0 ? (
        <div className="py-6 text-center text-xs font-bold text-zinc-500">
          No resisted impulses logged for this category yet—post one above!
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
    </section>
  );
}
