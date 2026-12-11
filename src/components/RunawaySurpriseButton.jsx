import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Dices } from 'lucide-react';
import { getTodayBossMutation } from '../utils/dailyMutation';
import { playBoing, playDice, playPop, playSwitch, playVictory } from '../utils/sound';

const EDGE_PADDING = 24;
const BTN_EST_WIDTH = 230;
const BTN_EST_HEIGHT = 56;

const STAGE_LABELS = {
  0: 'Surprise Me 🎲',
  1: 'Too slow! 😜',
  2: 'Nice try 🏃‍♂️',
  3: 'Catch me now 🙃',
  4: 'Which one is real? 😈',
  5: 'Loading... 99%',
  6: 'Going ghost 👻',
  7: 'Oops, slipped! 🍌',
  8: 'Catch the blur! ⚡',
  10: 'OKAY I GIVE UP! CLICK ME 🏳️',
};

function getSafeRandomPos(prevPos, mode = 'random') {
  if (typeof window === 'undefined') return { x: 100, y: 100 };
  const btnW = Math.min(BTN_EST_WIDTH, window.innerWidth - EDGE_PADDING * 2);
  const maxX = Math.max(EDGE_PADDING, window.innerWidth - btnW - EDGE_PADDING);
  const maxY = Math.max(EDGE_PADDING, window.innerHeight - BTN_EST_HEIGHT - EDGE_PADDING);

  if (mode === 'corner') {
    const corners = [
      { x: EDGE_PADDING, y: EDGE_PADDING + 45 },
      { x: maxX, y: EDGE_PADDING + 45 },
      { x: EDGE_PADDING, y: maxY - 20 },
    ];
    return corners[Math.floor(Math.random() * corners.length)];
  }

  if (mode === 'bottom') {
    return {
      x: EDGE_PADDING + Math.random() * Math.max(10, maxX - EDGE_PADDING),
      y: maxY - 12,
    };
  }

  if (mode === 'short' && prevPos) {
    const angle = Math.random() * Math.PI * 2;
    const rawX = prevPos.x + Math.cos(angle) * 115;
    const rawY = prevPos.y + Math.sin(angle) * 115;
    return {
      x: Math.max(EDGE_PADDING, Math.min(maxX, rawX)),
      y: Math.max(EDGE_PADDING + 20, Math.min(maxY, rawY)),
    };
  }

  let best = {
    x: EDGE_PADDING + Math.random() * Math.max(10, maxX - EDGE_PADDING),
    y: EDGE_PADDING + Math.random() * Math.max(10, maxY - EDGE_PADDING),
  };

  if (prevPos) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = {
        x: EDGE_PADDING + Math.random() * Math.max(10, maxX - EDGE_PADDING),
        y: EDGE_PADDING + Math.random() * Math.max(10, maxY - EDGE_PADDING),
      };
      const dist = Math.hypot(candidate.x - prevPos.x, candidate.y - prevPos.y);
      if (dist > 155) {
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
  const todayMutation = getTodayBossMutation();
  const [stage, setStage] = useState(0);
  const [shieldHp, setShieldHp] = useState(todayMutation.shieldHp);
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
  const timersRef = useRef([]);

  // Live speedrun timer HUD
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

  useEffect(() => {
    if (!decoyRoast) return;
    const t = setTimeout(() => setDecoyRoast(null), 1300);
    return () => clearTimeout(t);
  }, [decoyRoast]);

  useEffect(() => {
    if (!gotchaToast) return;
    const t = setTimeout(() => setGotchaToast(null), 1100);
    return () => clearTimeout(t);
  }, [gotchaToast]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const advanceStage = () => {
    if (!chaosMode || stage >= 9) return;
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

    if (stage === 5) {
      setGotchaToast({ id: Date.now(), x: currentOrigin.x, y: currentOrigin.y });
    }

    const posMode =
      nextStage === 1 ? 'corner' : nextStage === 7 ? 'bottom' : 'random';
    const nextPos = getSafeRandomPos(currentOrigin, posMode);
    setPos(nextPos);
    setStage(nextStage);
    playSwitch();

    if (nextStage === 4) {
      // Decoy Swarm (4 normally, 6 on DECOY_X2 mutation)
      const d1 = clampPos(nextPos.x - 150, nextPos.y - 74);
      const d2 = clampPos(nextPos.x + 130, nextPos.y + 68);
      const d3 = clampPos(nextPos.x - 110, nextPos.y + 76);
      const d4 = clampPos(nextPos.x + 125, nextPos.y - 68);
      const baseDecoys = [
        { id: 'decoy-1', label: 'Click Me! 🎲', x: d1.x, y: d1.y },
        { id: 'decoy-2', label: 'Real One 🎁', x: d2.x, y: d2.y },
        { id: 'decoy-3', label: 'Free Money 💸', x: d3.x, y: d3.y },
        { id: 'decoy-4', label: '100% Legit 🔥', x: d4.x, y: d4.y },
      ];
      if (todayMutation.decoyCount > 4) {
        const d5 = clampPos(nextPos.x, nextPos.y - 110);
        const d6 = clampPos(nextPos.x, nextPos.y + 110);
        baseDecoys.push(
          { id: 'decoy-5', label: 'Tap Fast! ⚡', x: d5.x, y: d5.y },
          { id: 'decoy-6', label: 'Trust Me 🤡', x: d6.x, y: d6.y }
        );
      }
      setDecoys(baseDecoys);
    } else if (nextStage === 5) {
      setDecoys([]);
    } else if (nextStage === 8) {
      // Triple Orbital Teleport
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [
        setTimeout(() => {
          playSwitch();
          setPos((prev) => getSafeRandomPos(prev));
        }, 180),
        setTimeout(() => {
          playSwitch();
          setPos((prev) => getSafeRandomPos(prev));
        }, 380),
      ];
    } else if (nextStage === 9) {
      setShieldHp(todayMutation.shieldHp);
    }
  };

  // Stage 2 & Stage 6 Proximity Radar (scales with Daily Mutation)
  useEffect(() => {
    if (!chaosMode || (stage !== 2 && stage !== 6)) return;

    const radius = stage === 2 ? todayMutation.radarRadius : Math.max(100, todayMutation.radarRadius - 10);
    const handleMouseMove = (e) => {
      if (!btnRef.current) return;
      const rect = btnRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < radius) {
        advanceStage();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [chaosMode, stage, pos]);

  const handleRealClick = () => {
    if (chaosMode && stage < 9) {
      advanceStage();
      return;
    }

    // Stage 9: Mini-Shield Boss (3 rapid taps needed!)
    if (chaosMode && stage === 9) {
      if (shieldHp > 1) {
        playBoing();
        setShieldHp((hp) => hp - 1);
        setPos((prev) => getSafeRandomPos(prev, 'short'));
        return;
      }
      // Shield broken -> Stage 10 Exhausted!
      playSwitch();
      setStage(10);
      return;
    }

    // Stage 10: Caught!
    if (chaosMode && stage >= 10) {
      const totalMs = performance.now() - startTimeRef.current + penaltyMsRef.current;
      const elapsedSec = Number((totalMs / 1000).toFixed(2));
      const penaltySec = Number((penaltyMsRef.current / 1000).toFixed(2));
      playVictory();
      setDecoys([]);
      setStage(0);
      setShieldHp(todayMutation.shieldHp);
      setHasBeatenOnce(true);
      setChaosMode(false);
      onBossCatch({
        elapsedSec,
        penaltySec,
        mutationId: todayMutation.id,
        mutationDate: todayMutation.dateKey,
      });
      return;
    }

    playDice();
    onNormalSurprise();
  };

  const handleDecoyClick = (decoy) => {
    playBoing();
    penaltyMsRef.current += 500;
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
    setShieldHp(todayMutation.shieldHp);
    setDecoys([]);
    setChaosMode((prev) => !prev);
  };

  const isFloatingHome = !chaosMode || stage === 0;
  const isFlippedShrink = chaosMode && stage === 3;
  const isFakeDisabled = chaosMode && stage === 5;
  const isGhost = chaosMode && stage === 6;
  const isShieldBoss = chaosMode && stage === 9;
  const isExhausted = chaosMode && stage === 10;

  const buttonLabel = !chaosMode
    ? STAGE_LABELS[0]
    : isShieldBoss
      ? `🛡️ Boss Shield: ${shieldHp} HP`
      : STAGE_LABELS[stage];

  return (
    <>
      {/* Live Speedrun Timer HUD (above WalletMascot) */}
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
            <span style={{ color: accent }}>Stage {stage}/10</span>
            <span className="hidden sm:inline text-zinc-400">|</span>
            <span className="hidden sm:inline text-[11px] text-amber-300">
              {todayMutation.emoji} {todayMutation.title}
            </span>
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

      {/* Gotcha Toast */}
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

      {/* 4-Decoy Swarm (Stage 4) */}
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

      {/* Daily Mutation Tag above Floating Home Button */}
      {chaosMode && isFloatingHome && !hasBeatenOnce && (
        <div
          title={todayMutation.desc}
          className="fixed bottom-16 right-4 sm:bottom-20 sm:right-7 z-40 px-2.5 py-0.5 rounded-full bg-[#18181B] text-amber-300 border-2 border-[#18181B] shadow-brutal-sm text-[10px] font-black pointer-events-none"
        >
          ⚡ Today: {todayMutation.emoji} {todayMutation.title}
        </div>
      )}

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

      {/* Real 10-Stage Boss Fight Button */}
      <motion.button
        ref={btnRef}
        type="button"
        onMouseEnter={() => {
          if (chaosMode && stage >= 1 && stage < 9) advanceStage();
        }}
        onClick={handleRealClick}
        animate={
          isFloatingHome
            ? { backgroundColor: accent, scale: 1, rotate: 0, opacity: 1, x: 0, y: 0 }
            : isExhausted
              ? {
                  backgroundColor: '#FB7185',
                  scale: 0.92,
                  rotate: 0,
                  opacity: 1,
                  x: [0, -4, 4, -3, 3, 0],
                  y: 0,
                }
              : isShieldBoss
                ? { backgroundColor: '#A855F7', scale: 1.05 * todayMutation.scaleFactor, rotate: 0, opacity: 1 }
                : isGhost
                  ? { backgroundColor: accent, scale: 0.95 * todayMutation.scaleFactor, rotate: 0, opacity: 0.28 }
                  : isFlippedShrink
                    ? { backgroundColor: accent, scale: 0.78 * todayMutation.scaleFactor, rotate: 180, opacity: 1 }
                    : isFakeDisabled
                      ? { backgroundColor: '#D4D4D8', scale: 0.95 * todayMutation.scaleFactor, rotate: 0, opacity: 1 }
                      : {
                          backgroundColor: accent,
                          scale: todayMutation.scaleFactor,
                          rotate: todayMutation.spinny ? [0, -14, 14, 0] : 0,
                          opacity: 1,
                        }
        }
        transition={
          isExhausted
            ? { x: { duration: 0.3, repeat: Infinity }, backgroundColor: { duration: 0.2 } }
            : { type: 'spring', stiffness: 460, damping: 22 }
        }
        whileTap={{ scale: 0.92 }}
        style={isFloatingHome ? undefined : { left: pos.x, top: pos.y }}
        className={`fixed z-40 inline-flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-full border-2 border-[#18181B] shadow-brutal font-extrabold text-xs sm:text-base cursor-pointer select-none ${
          isFakeDisabled ? 'text-zinc-600' : isShieldBoss ? 'text-white' : 'text-[#18181B]'
        } ${isFloatingHome ? 'bottom-4 right-4 sm:bottom-7 sm:right-7' : ''}`}
      >
        <Dices className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5] shrink-0" />
        <span className="whitespace-nowrap">{buttonLabel}</span>
      </motion.button>
    </>
  );
}
