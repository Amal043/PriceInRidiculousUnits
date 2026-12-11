import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { WALLET_HATS } from '../utils/dailyLoot';
import { playPop, playSqueak } from '../utils/sound';

const SARCASTIC_LINES = [
  "Please don't open Myntra today.",
  "I'm literally running on fumes bro.",
  'You promised we would save this month...',
  'Stop looking at me, look at your UPI history.',
  'One more impulse buy and I am filing for bankruptcy.',
  'Bro, even my stitching is stressed right now.',
];

function getMood(priceInInr) {
  if (priceInInr >= 50000) return 'fainted';
  if (priceInInr >= 10000) return 'panicked';
  if (priceInInr >= 500) return 'worried';
  return 'happy';
}

export function WalletMascot({ priceInInr, accent, celebrateToken, equippedHat }) {
  const activeHat = WALLET_HATS.find((h) => h.id === equippedHat);
  const [minimized, setMinimized] = useState(false);
  const [speech, setSpeech] = useState(null);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const walletRef = useRef(null);
  const prevCelebrateRef = useRef(celebrateToken);

  const mood = getMood(priceInInr);

  // Trigger 2-second celebration jump + mini-confetti when Total Saved increases
  useEffect(() => {
    if (celebrateToken > prevCelebrateRef.current) {
      prevCelebrateRef.current = celebrateToken;
      setIsCelebrating(true);
      setSpeech('WOOHOO! Money saved! 🎉');
      const t = setTimeout(() => setIsCelebrating(false), 2000);
      return () => clearTimeout(t);
    }
  }, [celebrateToken]);

  // Auto-dismiss speech bubble after 3 seconds
  useEffect(() => {
    if (!speech) return;
    const t = setTimeout(() => setSpeech(null), 3000);
    return () => clearTimeout(t);
  }, [speech]);

  // Cursor-tracking googly eyes
  useEffect(() => {
    if (minimized) return;
    const handleMove = (e) => {
      if (!walletRef.current) return;
      const rect = walletRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(4.2, Math.hypot(dx, dy) / 35);
      setPupil({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
      });
    };
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [minimized]);

  const handleWalletClick = () => {
    playSqueak();
    const randomLine = SARCASTIC_LINES[Math.floor(Math.random() * SARCASTIC_LINES.length)];
    setSpeech(randomLine);
  };

  if (minimized) {
    return (
      <motion.button
        type="button"
        onClick={() => {
          playPop();
          setMinimized(false);
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.94 }}
        style={{ backgroundColor: accent }}
        aria-label="Restore Wallet Pet"
        title="Show Wallet Pet"
        className="fixed bottom-4 left-4 sm:bottom-7 sm:left-7 z-30 w-11 h-11 rounded-full border-2 border-[#18181B] shadow-brutal flex items-center justify-center text-xl cursor-pointer"
      >
        👛
      </motion.button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-7 sm:left-7 z-30 select-none">
      {/* Speech Bubble */}
      <AnimatePresence>
        {speech && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            onClick={() => setSpeech(null)}
            className="mb-2.5 max-w-[210px] px-3 py-2 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold text-[#18181B] cursor-pointer relative"
          >
            {speech}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Celebration Mini-Confetti */}
      <AnimatePresence>
        {isCelebrating && (
          <div className="pointer-events-none absolute -top-6 left-6">
            {['🎉', '💚', '✨', '🪙'].map((em, i) => (
              <motion.span
                key={i}
                initial={{ y: 0, x: 0, opacity: 1, scale: 0.5 }}
                animate={{
                  y: -45 - i * 8,
                  x: (i - 1.5) * 22,
                  opacity: 0,
                  scale: 1.2,
                }}
                transition={{ duration: 1.1 }}
                className="absolute text-lg"
              >
                {em}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>

      <div className="relative group inline-block scale-90 sm:scale-100 origin-bottom-left">
        {/* Minimize Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            playPop();
            setMinimized(true);
          }}
          aria-label="Minimize Wallet Pet"
          className="absolute -top-2 -right-2 z-20 w-5 h-5 rounded-full bg-white border-2 border-[#18181B] flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-rose-100 cursor-pointer"
        >
          <X className="w-3 h-3 stroke-[3]" />
        </button>

        {/* Floating Soul when Fainted */}
        <AnimatePresence>
          {mood === 'fainted' && !isCelebrating && (
            <motion.span
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0.4, 1, 0.4], y: [-4, -18, -4] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="pointer-events-none absolute -top-7 right-1 text-xl"
            >
              👻
            </motion.span>
          )}
        </AnimatePresence>

        {/* Animated Sweat Drop when Panicked */}
        <AnimatePresence>
          {mood === 'panicked' && !isCelebrating && (
            <motion.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: [0, 1, 0], y: [-2, 10, 14] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="pointer-events-none absolute -top-2 -right-1 text-sm"
            >
              💧
            </motion.span>
          )}
        </AnimatePresence>

        {/* Wallet SVG Mascot */}
        <motion.button
          ref={walletRef}
          type="button"
          onClick={handleWalletClick}
          animate={
            isCelebrating
              ? { y: [0, -18, 0, -12, 0], rotate: [0, -8, 8, 0] }
              : mood === 'fainted'
                ? { rotate: -18, y: 4 }
                : mood === 'panicked'
                  ? { x: [0, -2, 2, -2, 2, 0], rotate: 0 }
                  : mood === 'worried'
                    ? { rotate: [-2, 2, -2], y: 0 }
                    : { y: [0, -4, 0], rotate: 0 }
          }
          transition={
            isCelebrating
              ? { duration: 0.8, repeat: 2 }
              : mood === 'panicked'
                ? { duration: 0.3, repeat: Infinity }
                : mood === 'worried'
                  ? { duration: 1.8, repeat: Infinity }
                  : mood === 'happy'
                    ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    : { type: 'spring', stiffness: 260, damping: 20 }
          }
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          aria-label="Interactive Wallet Pet"
          className="cursor-pointer focus:outline-none block relative"
        >
          {activeHat && (
            <span
              title={activeHat.name}
              className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 text-2xl drop-shadow-[2px_2px_0px_#18181B] z-10"
            >
              {activeHat.emoji}
            </span>
          )}
          <svg
            width="78"
            height="68"
            viewBox="0 0 84 74"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[3px_3px_0px_#18181B]"
          >
            {/* Cash peeking out */}
            <rect
              x="16"
              y="4"
              width="48"
              height="18"
              rx="4"
              fill="#4ADE80"
              stroke="#18181B"
              strokeWidth="3"
            />
            <text x="34" y="16" fontSize="10" fontWeight="900" fill="#18181B">
              ₹
            </text>

            {/* Wallet Body */}
            <rect
              x="4"
              y="14"
              width="72"
              height="54"
              rx="14"
              fill={mood === 'fainted' ? '#FDA4AF' : accent}
              stroke="#18181B"
              strokeWidth="3.5"
            />

            {/* Wallet Clasp Flap */}
            <rect
              x="56"
              y="32"
              width="24"
              height="18"
              rx="6"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="3"
            />
            <circle cx="66" cy="41" r="3" fill="#18181B" />

            {/* Eyes */}
            {mood === 'fainted' && !isCelebrating ? (
              <g stroke="#18181B" strokeWidth="2.8" strokeLinecap="round">
                <line x1="20" y1="28" x2="28" y2="36" />
                <line x1="28" y1="28" x2="20" y2="36" />
                <line x1="40" y1="28" x2="48" y2="36" />
                <line x1="48" y1="28" x2="40" y2="36" />
              </g>
            ) : (
              <g>
                {/* Left Eye */}
                <circle
                  cx="24"
                  cy="33"
                  r={mood === 'panicked' ? 8.5 : 7}
                  fill="#FFFFFF"
                  stroke="#18181B"
                  strokeWidth="2.5"
                />
                <circle
                  cx={24 + pupil.x}
                  cy={33 + pupil.y}
                  r="3.2"
                  fill="#18181B"
                />

                {/* Right Eye */}
                <circle
                  cx="44"
                  cy="33"
                  r={mood === 'panicked' ? 8.5 : 7}
                  fill="#FFFFFF"
                  stroke="#18181B"
                  strokeWidth="2.5"
                />
                <circle
                  cx={44 + pupil.x}
                  cy={33 + pupil.y}
                  r="3.2"
                  fill="#18181B"
                />

                {/* Worried Eyebrows */}
                {(mood === 'worried' || mood === 'panicked') && !isCelebrating && (
                  <g stroke="#18181B" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="24" x2="27" y2="21" />
                    <line x1="50" y1="24" x2="41" y2="21" />
                  </g>
                )}
              </g>
            )}

            {/* Mouth */}
            {isCelebrating || mood === 'happy' ? (
              <path
                d="M 25 48 Q 34 57 43 48"
                stroke="#18181B"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            ) : mood === 'worried' ? (
              <path
                d="M 26 51 Q 34 46 42 51"
                stroke="#18181B"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            ) : (
              <ellipse
                cx="34"
                cy="51"
                rx="5"
                ry="4"
                fill="#18181B"
              />
            )}
          </svg>
        </motion.button>
      </div>
    </div>
  );
}
