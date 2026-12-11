import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Dices } from 'lucide-react';
import { playBoing, playDice, playPop, playSwitch, playVictory } from '../utils/sound';

const EDGE_PADDING = 24;
const BTN_EST_WIDTH = 220;
const BTN_EST_HEIGHT = 56;

const STAGE_LABELS = {
  0: 'Surprise Me 🎲',
  1: 'Too slow! 😜',
  2: 'Nice try 🏃‍♂️',
  3: 'Catch me now 🙃',
  4: 'Which one is real? 😈',
  5: 'Loading... 99%',
  6: 'Almost there! ⚡',
  7: 'OKAY I GIVE UP 🏳️',
};

function getSafeRandomPos(prevPos, preferFarCorner = false) {
  if (typeof window === 'undefined') return { x: 100, y: 100 };
  const btnW = Math.min(BTN_EST_WIDTH, window.innerWidth - EDGE_PADDING * 2);
  const maxX = Math.max(EDGE_PADDING, window.innerWidth - btnW - EDGE_PADDING);
  const maxY = Math.max(EDGE_PADDING, window.innerHeight - BTN_EST_HEIGHT - EDGE_PADDING);

  if (preferFarCorner) {
    const corners = [
      { x: EDGE_PADDING, y: EDGE_PADDING + 40 },
      { x: maxX, y: EDGE_PADDING + 40 },
      { x: EDGE_PADDING, y: maxY },
    ];
    return corners[Math.floor(Math.random() * corners.length)];
  }

  let best = {
    x: EDGE_PADDING + Math.random() * (maxX - EDGE_PADDING),
    y: EDGE_PADDING + Math.random() * (maxY - EDGE_PADDING),
  };

  if (prevPos) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = {
        x: EDGE_PADDING + Math.random() * (maxX - EDGE_PADDING),
        y: EDGE_PADDING + Math.random() * (maxY - EDGE_PADDING),
      };
      const dist = Math.hypot(candidate.x - prevPos.x, candidate.y - prevPos.y);
      if (dist > 150) {
        best = candidate;
        break;
      }
    }
  }
  return best;
}

function clampPos(x, y) {
  if (typeof window === 'undefined') return { x, y };
  const maxX = Math.max(EDGE_PADDING, window.innerWidth - 180 - EDGE_PADDING);
  const maxY = Math.max(EDGE_PADDING, window.innerHeight - 52 - EDGE_PADDING);
  return {
    x: Math.max(EDGE_PADDING, Math.min(maxX, x)),
    y: Math.max(EDGE_PADDING, Math.min(maxY, y)),
  };
}

export function RunawaySurpriseButton({ accent, onBossCatch, onNormalSurprise }) {
  const [stage, setStage] = useState(0);
  const [chaosMode, setChaosMode] = useState(true);
  const [hasBeatenOnce, setHasBeatenOnce] = useState(false);

  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [decoys, setDecoys] = useState([]);
  const [decoyRoast, setDecoyRoast] = useState(null);
  const [gotchaToast, setGotchaToast] = useState(null);
  const [liveMs, setLiveMs] = useState(0);

  const btnRef = useRef(null);
  const startTimeRef = useRef(0);
  const penaltyMsRef = useRef(0);
  const lastDodgeTimeRef = useRef(0);
  const teleportTimeoutRef = useRef(null);

  // Live speedrun timer display while fighting the boss
  useEffect(() => {
    if (!chaosMode || stage === 0) {
      setLiveMs(0);
      return;
    }
    const interval = setInterval(() => {
      setLiveMs(performance.now() - startTimeRef.current + penaltyMsRef.current);
    }, 45);
    return () => clearInterval(interval);
  }, [chaosMode, stage]);

  // Auto-dismiss decoy roast toast
  useEffect(() => {
    if (!decoyRoast) return;
    const t = setTimeout(() => setDecoyRoast(null), 1300);
    return () => clearTimeout(t);
  }, [decoyRoast]);

  // Auto-dismiss Gotcha toast
  useEffect(() => {
    if (!gotchaToast) return;
    const t = setTimeout(() => setGotchaToast(null), 1100);
    return () => clearTimeout(t);
  }, [gotchaToast]);

  useEffect(() => {
    return () => {
      if (teleportTimeoutRef.current) clearTimeout(teleportTimeoutRef.current);
    };
  }, []);

  const advanceStage = () => {
    if (!chaosMode || stage >= 7) return;
    const now = performance.now();
    if (now - lastDodgeTimeRef.current < 180) return;
    lastDodgeTimeRef.current = now;

    if (stage === 0) {
      startTimeRef.current = now;
      penaltyMsRef.current = 0;
    }

    const nextStage = stage + 1;
    const currentOrigin =
      stage === 0 && typeof window !== 'undefined'
        ? { x: window.innerWidth - BTN_EST_WIDTH - 28, y: window.innerHeight - 80 }
        : pos;

    // If leaving stage 5 ("Loading... 99%"), show "Gotcha! 😂"
    if (stage === 5) {
      setGotchaToast({ id: Date.now(), x: currentOrigin.x, y: currentOrigin.y });
    }

    const nextPos = getSafeRandomPos(currentOrigin, nextStage === 1);
    setPos(nextPos);
    setStage(nextStage);
    playSwitch();

    if (nextStage === 4) {
      // Stage 4: Decoy Swarm (3 fake decoys)
      const d1 = clampPos(nextPos.x - 150, nextPos.y - 74);
      const d2 = clampPos(nextPos.x + 130, nextPos.y + 68);
      const d3 = clampPos(nextPos.x - 110, nextPos.y + 76);
      setDecoys([
        { id: 'decoy-1', label: 'Click Me! 🎲', x: d1.x, y: d1.y },
        { id: 'decoy-2', label: 'Real One 🎁', x: d2.x, y: d2.y },
        { id: 'decoy-3', label: 'Free Money 💸', x: d3.x, y: d3.y },
      ]);
    } else if (nextStage === 5) {
      setDecoys([]);
    } else if (nextStage === 6) {
      // Stage 6: Double Teleport within 400ms
      if (teleportTimeoutRef.current) clearTimeout(teleportTimeoutRef.current);
      teleportTimeoutRef.current = setTimeout(() => {
        playSwitch();
        setPos((prev) => getSafeRandomPos(prev));
      }, 220);
    }
  };

  // Stage 2 Proximity Radar: detect cursor within 90px before touching
  useEffect(() => {
    if (!chaosMode || stage !== 2) return;

    const handleMouseMove = (e) => {
      if (!btnRef.current) return;
      const rect = btnRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < 90) {
        advanceStage();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [chaosMode, stage, pos]);

  const handleRealClick = () => {
    if (chaosMode && stage < 7) {
      advanceStage();
      return;
    }

    if (chaosMode && stage >= 7) {
      const totalMs = performance.now() - startTimeRef.current + penaltyMsRef.current;
      const elapsedSec = Number((totalMs / 1000).toFixed(2));
      const penaltySec = Number((penaltyMsRef.current / 1000).toFixed(2));
      playVictory();
      setDecoys([]);
      setStage(0);
      setHasBeatenOnce(true);
      setChaosMode(false);
      onBossCatch({ elapsedSec, penaltySec });
      return;
    }

    playDice();
    onNormalSurprise();
  };

  const handleDecoyClick = (decoy) => {
    playBoing();
    penaltyMsRef.current += 500; // +0.50s time penalty
    setDecoys((prev) => prev.filter((d) => d.id !== decoy.id));
    setDecoyRoast({
      id: Date.now(),
      text: 'Haha, fake button! +0.50s',
      x: decoy.x,
      y: decoy.y,
    });
  };

  const toggleChaosMode = () => {
    playPop();
    setStage(0);
    setDecoys([]);
    setChaosMode((prev) => !prev);
  };

  const isFloatingHome = !chaosMode || stage === 0;
  const isFlippedShrink = chaosMode && stage === 3;
  const isFakeDisabled = chaosMode && stage === 5;
  const isExhausted = chaosMode && stage === 7;

  return (
    <>
      {/* Live Speedrun Timer HUD during Boss Fight (positioned above WalletMascot) */}
      <AnimatePresence>
        {chaosMode && stage > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-24 left-4 sm:bottom-28 sm:left-7 z-40 px-3.5 py-2 rounded-2xl bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal font-mono text-xs sm:text-sm font-extrabold flex items-center gap-2.5"
          >
            <span>⏱️ {(liveMs / 1000).toFixed(2)}s</span>
            <span className="text-zinc-400">|</span>
            <span style={{ color: accent }}>Stage {stage}/7</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decoy Roast Toast */}
      <AnimatePresence>
        {decoyRoast && (
          <motion.div
            key={decoyRoast.id}
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: -16, scale: 1 }}
            exit={{ opacity: 0, y: -32, scale: 0.85 }}
            style={{ left: decoyRoast.x, top: decoyRoast.y }}
            className="fixed z-50 px-3 py-1.5 rounded-full bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold pointer-events-none"
          >
            {decoyRoast.text} 🤡
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gotcha Toast when Stage 5 teleports */}
      <AnimatePresence>
        {gotchaToast && (
          <motion.div
            key={gotchaToast.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, y: -14, scale: 1 }}
            exit={{ opacity: 0, y: -28 }}
            style={{ left: gotchaToast.x, top: gotchaToast.y }}
            className="fixed z-50 px-3 py-1.5 rounded-full bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold pointer-events-none"
          >
            Gotcha! 😂
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fake Decoy Buttons (Stage 4) */}
      <AnimatePresence>
        {decoys.map((decoy) => (
          <motion.button
            key={decoy.id}
            type="button"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 1.4, opacity: 0, rotate: 18 }}
            transition={{ type: 'spring', stiffness: 450, damping: 20 }}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleDecoyClick(decoy)}
            style={{ left: decoy.x, top: decoy.y, backgroundColor: accent }}
            className="fixed z-40 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border-2 border-[#18181B] shadow-brutal font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
          >
            {decoy.label}
          </motion.button>
        ))}
      </AnimatePresence>

      {/* Chaos Mode / Normal Mode Toggle Pill */}
      {hasBeatenOnce && isFloatingHome && (
        <motion.button
          type="button"
          onClick={toggleChaosMode}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="fixed bottom-16 right-4 sm:bottom-20 sm:right-7 z-40 px-3 py-1 rounded-full bg-white border-2 border-[#18181B] shadow-brutal-sm text-[11px] font-extrabold text-[#18181B] cursor-pointer"
        >
          {chaosMode ? 'Chaos Mode: ON 😈' : 'Enable Chaos Mode 😈'}
        </motion.button>
      )}

      {/* Real Boss Fight Button */}
      <motion.button
        ref={btnRef}
        type="button"
        onMouseEnter={() => {
          if (chaosMode && stage < 7) advanceStage();
        }}
        onClick={handleRealClick}
        animate={
          isFloatingHome
            ? {
                backgroundColor: accent,
                scale: 1,
                rotate: 0,
                x: 0,
                y: 0,
              }
            : isExhausted
              ? {
                  backgroundColor: '#FB7185',
                  scale: 0.92,
                  rotate: 0,
                  x: [0, -4, 4, -3, 3, 0],
                  y: 0,
                }
              : isFlippedShrink
                ? {
                    backgroundColor: accent,
                    scale: 0.8,
                    rotate: 180,
                  }
                : isFakeDisabled
                  ? {
                      backgroundColor: '#D4D4D8',
                      scale: 0.95,
                      rotate: 0,
                    }
                  : {
                      backgroundColor: accent,
                      scale: 1,
                      rotate: 0,
                    }
        }
        transition={
          isExhausted
            ? {
                x: { duration: 0.32, repeat: Infinity },
                backgroundColor: { duration: 0.2 },
              }
            : { type: 'spring', stiffness: 440, damping: 22 }
        }
        whileTap={{ scale: 0.92 }}
        style={
          isFloatingHome
            ? undefined
            : {
                left: pos.x,
                top: pos.y,
              }
        }
        className={`fixed z-40 inline-flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-full border-2 border-[#18181B] shadow-brutal font-extrabold text-xs sm:text-base cursor-pointer select-none ${
          isFakeDisabled ? 'text-zinc-600' : 'text-[#18181B]'
        } ${isFloatingHome ? 'bottom-4 right-4 sm:bottom-7 sm:right-7' : ''}`}
      >
        <Dices className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5] shrink-0" />
        <span className="whitespace-nowrap">
          {chaosMode ? STAGE_LABELS[stage] : STAGE_LABELS[0]}
        </span>
      </motion.button>
    </>
  );
}
