import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Unlock, X } from 'lucide-react';
import { saveUserLocation } from '../utils/communityApi';
import { playPop, playVictory } from '../utils/sound';

export function LocationUnlockModal({ initialLocation, accent, onUnlock, onClose }) {
  const [city, setCity] = useState(initialLocation?.city || '');
  const [state, setState] = useState(initialLocation?.state || '');
  const [college, setCollege] = useState(initialLocation?.college || '');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanCity = city.trim();
    const cleanState = state.trim();
    const cleanCollege = college.trim();

    if (!cleanCity || !cleanState) {
      setError('Please enter both your City and State to unlock!');
      return;
    }

    playVictory();
    const saved = {
      city: cleanCity,
      state: cleanState,
      college: cleanCollege,
    };
    saveUserLocation(saved);
    onUnlock(saved);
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
        className="w-full max-w-md bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto"
      >
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Unlock Live Feed &amp; Broke-O-Meter
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              playPop();
              onClose();
            }}
            aria-label="Close Location Modal"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5">
          <div className="rounded-xl bg-amber-50 border-2 border-[#18181B] px-3 py-2 text-[11px] font-bold text-zinc-700">
            📍 Tell us where you&apos;re resisting impulses from so we can credit your{' '}
            <strong>City, State &amp; College</strong> on the live leaderboard!
          </div>

          {error && (
            <div className="rounded-xl bg-rose-100 border-2 border-rose-500 px-3 py-2 text-xs font-extrabold text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
              City *
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Pune, Bengaluru, Delhi"
              maxLength={40}
              required
              className="w-full px-3.5 py-2 rounded-xl border-2 border-[#18181B] bg-white shadow-brutal-sm text-sm font-bold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
              State *
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Maharashtra, Karnataka, Delhi"
              maxLength={40}
              required
              className="w-full px-3.5 py-2 rounded-xl border-2 border-[#18181B] bg-white shadow-brutal-sm text-sm font-bold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
              College / Workplace (Optional)
            </label>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. COEP Pune, IIT Bombay, WFH"
              maxLength={60}
              className="w-full px-3.5 py-2 rounded-xl border-2 border-[#18181B] bg-white shadow-brutal-sm text-sm font-bold focus:outline-none"
            />
          </div>

          <motion.button
            type="submit"
            whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
            whileTap={{ scale: 0.97 }}
            style={{ backgroundColor: accent }}
            className="w-full py-2.5 px-4 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-sm text-[#18181B] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Unlock className="w-4 h-4 stroke-[2.5]" />
            <span>Unlock Live Feed &amp; Leaderboard</span>
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}
