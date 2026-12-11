import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, PhoneOff } from 'lucide-react';
import { playBoing, playPop, startRingtone, stopRingtone } from '../utils/sound';

const CALLERS = {
  mom: {
    id: 'mom',
    name: 'Mom 🩴',
    subtitle: 'Mobile • Calling...',
    avatar: '👩🏽',
    getLines: (item, priceStr) => [
      `Beta, ${priceStr} for ${item || 'this'}?!`,
      'Ghar pe jo rakhe hain unka kya hua? Paise ped pe ugte hain kya?',
      'Chup chap band kar website aur paani pi ke soja.',
    ],
  },
  future: {
    id: 'future',
    name: 'Future You (2035) 👴',
    subtitle: 'Time-Line • Urgent',
    avatar: '👴🏽',
    getLines: (item, priceStr) => [
      `Bro STOP! I'm calling from 2035.`,
      `You paid ${priceStr} for ${item || 'that'}, used it twice, and now it is holding up a wobbly table.`,
      'Close the cart. We literally only have ₹142 left in our account.',
    ],
  },
};

function formatTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function IncomingCallModal({
  itemName,
  numericPrice,
  currency,
  accent,
  onDecline,
  onClose,
}) {
  const [callerId, setCallerId] = useState(() => (Math.random() < 0.5 ? 'mom' : 'future'));
  const [status, setStatus] = useState('ringing'); // 'ringing' | 'active'
  const [callSeconds, setCallSeconds] = useState(0);
  const [visibleLines, setVisibleLines] = useState(0);

  const caller = CALLERS[callerId];
  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;
  const transcript = useMemo(
    () => caller.getLines(itemName.trim(), formattedPrice),
    [caller, itemName, formattedPrice]
  );

  // Start ringtone while ringing, always clean up on unmount
  useEffect(() => {
    if (status === 'ringing') {
      startRingtone();
    } else {
      stopRingtone();
    }
    return () => stopRingtone();
  }, [status]);

  // Escape closes cleanly
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        stopRingtone();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Live call timer + 3-line timed transcript when accepted
  useEffect(() => {
    if (status !== 'active') return;
    setCallSeconds(0);
    setVisibleLines(1);

    const secTimer = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);

    const t2 = setTimeout(() => setVisibleLines(2), 1800);
    const t3 = setTimeout(() => setVisibleLines(3), 3800);

    return () => {
      clearInterval(secTimer);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [status]);

  const handleAccept = () => {
    playPop();
    stopRingtone();
    setStatus('active');
  };

  const handleDecline = () => {
    stopRingtone();
    playBoing();
    onDecline(callerId);
    onClose();
  };

  const handleEndCall = () => {
    playPop();
    stopRingtone();
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className="w-full max-w-sm bg-[#18181B] text-white border-2 border-[#18181B] rounded-[2rem] shadow-brutal-lg overflow-hidden p-6 flex flex-col items-center text-center"
      >
        {/* Caller Switcher Pill while ringing */}
        {status === 'ringing' && (
          <div className="mb-4 inline-flex p-1 rounded-full bg-zinc-800 border border-zinc-700 gap-1">
            <button
              type="button"
              onClick={() => {
                playPop();
                setCallerId('mom');
              }}
              className={`px-3 py-1 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                callerId === 'mom' ? 'bg-white text-[#18181B]' : 'text-zinc-400'
              }`}
            >
              Mom 🩴
            </button>
            <button
              type="button"
              onClick={() => {
                playPop();
                setCallerId('future');
              }}
              className={`px-3 py-1 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                callerId === 'future' ? 'bg-white text-[#18181B]' : 'text-zinc-400'
              }`}
            >
              Future You 👴
            </button>
          </div>
        )}

        {/* Caller Avatar with Ring Pulse */}
        <motion.div
          animate={
            status === 'ringing'
              ? { scale: [1, 1.08, 1], rotate: [0, -3, 3, 0] }
              : { scale: 1, rotate: 0 }
          }
          transition={
            status === 'ringing'
              ? { duration: 0.9, repeat: Infinity }
              : { duration: 0.2 }
          }
          style={{ backgroundColor: accent }}
          className="w-24 h-24 rounded-full border-4 border-white flex items-center justify-center text-5xl shadow-lg"
        >
          {caller.avatar}
        </motion.div>

        <h3 className="mt-4 text-2xl font-black tracking-tight">{caller.name}</h3>
        <p className="text-xs font-bold text-zinc-400 mt-1">
          {status === 'ringing' ? caller.subtitle : `Connected • ${formatTimer(callSeconds)}`}
        </p>

        {/* Active Call Waveform & Timed Transcript */}
        {status === 'active' && (
          <div className="w-full mt-5 space-y-3">
            {/* Animated Audio Waveform Bars */}
            <div className="flex items-center justify-center gap-1.5 h-7">
              {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                <motion.div
                  key={bar}
                  animate={{ height: [6, 22, 10, 26, 8] }}
                  transition={{
                    duration: 0.75,
                    repeat: Infinity,
                    delay: bar * 0.1,
                  }}
                  style={{ backgroundColor: accent }}
                  className="w-1.5 rounded-full"
                />
              ))}
            </div>

            {/* 3-Line Timed Transcript */}
            <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-3.5 text-left space-y-2 min-h-[120px]">
              {transcript.slice(0, visibleLines).map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs sm:text-sm font-bold text-zinc-100 leading-relaxed"
                >
                  &ldquo;{line}&rdquo;
                </motion.p>
              ))}
            </div>
          </div>
        )}

        {/* Call Action Buttons */}
        <div className="mt-7 w-full flex items-center justify-center gap-6">
          {status === 'ringing' ? (
            <>
              <motion.button
                type="button"
                onClick={handleDecline}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <span className="w-14 h-14 rounded-full bg-rose-500 border-2 border-white flex items-center justify-center shadow-lg">
                  <PhoneOff className="w-6 h-6 text-white" />
                </span>
                <span className="text-xs font-bold text-zinc-300">Decline</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={handleAccept}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <span className="w-14 h-14 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-lg">
                  <Phone className="w-6 h-6 text-white" />
                </span>
                <span className="text-xs font-bold text-zinc-300">Accept</span>
              </motion.button>
            </>
          ) : (
            <motion.button
              type="button"
              onClick={handleEndCall}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-rose-500 border-2 border-white font-extrabold text-sm text-white cursor-pointer"
            >
              <PhoneOff className="w-4 h-4" />
              <span>End Call 📵</span>
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
