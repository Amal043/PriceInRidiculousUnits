import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import { playAlarm, playPop, playVictory } from '../utils/sound';

const ROUND_SECONDS = 15;

export function PhysicsPitModal({
  unit,
  accent,
  currency = 'INR',
  inrPerUsd = 84,
  onSaveMoney,
  onRoundComplete,
  onOpenArcadeLeaderboard,
  onClose,
}) {
  const canvasRef = useRef(null);
  const reportedRef = useRef(false);

  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [savedInr, setSavedInr] = useState(0);
  const [cancelledCount, setCancelledCount] = useState(0);
  const [combo, setCombo] = useState(1);
  const [bestCombo, setBestCombo] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [hazardFlash, setHazardFlash] = useState(false);
  const [roundSeed, setRoundSeed] = useState(0);

  const gameRef = useRef({
    entities: [],
    particles: [],
    floatingTexts: [],
    trail: [],
    isPointerDown: false,
    comboStreak: 0,
    comboMultiplier: 1,
    bestCombo: 1,
    savedInr: 0,
    cancelledCount: 0,
    timeLeft: ROUND_SECONDS,
    gameOver: false,
    lastSpawn: 0,
    nextId: 1,
  });

  // Escape key closes modal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const formatMoney = useCallback(
    (inrAmount) => {
      if (currency === 'USD') {
        const usd = inrAmount / inrPerUsd;
        return `$${usd < 10 ? usd.toFixed(1) : Math.round(usd).toLocaleString('en-IN')}`;
      }
      return `₹${Math.round(inrAmount).toLocaleString('en-IN')}`;
    },
    [currency, inrPerUsd]
  );

  const finishRound = useCallback(() => {
    const g = gameRef.current;
    if (reportedRef.current) return;
    reportedRef.current = true;
    g.gameOver = true;
    setGameOver(true);
    playVictory();
    if (g.savedInr > 0 && onSaveMoney) {
      onSaveMoney(g.savedInr);
    }
    if (onRoundComplete) {
      onRoundComplete({
        savedInr: g.savedInr,
        cancelledCount: g.cancelledCount,
        bestCombo: g.bestCombo,
        unit,
      });
    }
  }, [onSaveMoney, onRoundComplete, unit]);

  // Reset & start round
  const startNewRound = useCallback(() => {
    reportedRef.current = false;
    gameRef.current = {
      entities: [],
      particles: [],
      floatingTexts: [],
      trail: [],
      isPointerDown: false,
      comboStreak: 0,
      comboMultiplier: 1,
      bestCombo: 1,
      savedInr: 0,
      cancelledCount: 0,
      timeLeft: ROUND_SECONDS,
      gameOver: false,
      lastSpawn: 0,
      nextId: 1,
    };
    setTimeLeft(ROUND_SECONDS);
    setSavedInr(0);
    setCancelledCount(0);
    setCombo(1);
    setBestCombo(1);
    setGameOver(false);
    setHazardFlash(false);
    setRoundSeed((s) => s + 1);
  }, []);

  // 1-second countdown timer
  useEffect(() => {
    if (gameOver) return;
    const timer = setInterval(() => {
      const g = gameRef.current;
      if (g.gameOver) return;
      g.timeLeft = Math.max(0, g.timeLeft - 1);
      setTimeLeft(g.timeLeft);
      if (g.timeLeft <= 0) {
        finishRound();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [gameOver, roundSeed, finishRound]);

  // Main 60fps Canvas Arcade Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: rect.width, height: rect.height };
    };

    let dims = resize();
    const onResize = () => {
      dims = resize();
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const gravity = 0.28;

    const spawnWave = (width, height) => {
      const g = gameRef.current;
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const isHazard = Math.random() < 0.22;
        const hazardEmoji = Math.random() < 0.5 ? '💣' : '💳';
        const x = 44 + Math.random() * Math.max(60, width - 88);
        const vx = (width / 2 - x) * 0.012 + (Math.random() - 0.5) * 3.2;
        const vy = -(10.2 + Math.random() * 3.4);

        g.entities.push({
          id: g.nextId++,
          x,
          y: height + 28,
          vx,
          vy,
          radius: isHazard ? 26 : 28,
          angle: (Math.random() - 0.5) * 0.5,
          angVel: (Math.random() - 0.5) * 0.08,
          emoji: isHazard ? hazardEmoji : unit.emoji,
          isHazard,
          slashed: false,
        });
      }
    };

    const tick = (now) => {
      const ctx = canvas.getContext('2d');
      const { width, height } = dims;
      const g = gameRef.current;

      if (!g.gameOver && now - g.lastSpawn > 780) {
        g.lastSpawn = now;
        spawnWave(width, height);
      }

      // Update entities
      for (let i = g.entities.length - 1; i >= 0; i--) {
        const e = g.entities[i];
        e.vy += gravity;
        e.x += e.vx;
        e.y += e.vy;
        e.angle += e.angVel;

        if (e.x < e.radius) {
          e.x = e.radius;
          e.vx = Math.abs(e.vx);
        } else if (e.x > width - e.radius) {
          e.x = width - e.radius;
          e.vx = -Math.abs(e.vx);
        }

        if (e.y > height + 65 || e.slashed) {
          g.entities.splice(i, 1);
        }
      }

      // Update particles
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.vy += 0.22;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.032;
        if (p.life <= 0) g.particles.splice(i, 1);
      }

      // Update floating "+₹50" texts
      for (let i = g.floatingTexts.length - 1; i >= 0; i--) {
        const ft = g.floatingTexts[i];
        ft.y -= 1.4;
        ft.life -= 0.025;
        if (ft.life <= 0) g.floatingTexts.splice(i, 1);
      }

      // Fade slash trail
      for (let i = g.trail.length - 1; i >= 0; i--) {
        g.trail[i].life -= 0.08;
        if (g.trail[i].life <= 0) g.trail.splice(i, 1);
      }

      // Render background grid
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 40; gy < height; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Draw flying entities
      for (const e of g.entities) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.angle);

        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fillStyle = e.isHazard ? '#FECACA' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = e.isHazard ? '#DC2626' : '#18181B';
        ctx.stroke();

        ctx.font = '28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.emoji, 0, 2);
        ctx.restore();
      }

      // Draw Neo-Brutalist particles
      for (const p of g.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.strokeRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }

      // Draw glowing slash trail
      if (g.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < g.trail.length; i++) {
          const p0 = g.trail[i - 1];
          const p1 = g.trail[i];
          ctx.strokeStyle = accent;
          ctx.globalAlpha = Math.max(0, p1.life);
          ctx.lineWidth = 6 * p1.life + 2;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw floating score texts
      for (const ft of g.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.font = '800 16px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 3;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [unit.emoji, accent, roundSeed]);

  const checkSlashAt = (x, y) => {
    const g = gameRef.current;
    if (g.gameOver) return;

    for (const e of g.entities) {
      if (e.slashed) continue;
      const dist = Math.hypot(x - e.x, y - e.y);
      if (dist <= e.radius + 14) {
        e.slashed = true;

        if (e.isHazard) {
          // Hazard hit!
          playAlarm();
          g.comboStreak = 0;
          g.comboMultiplier = 1;
          g.timeLeft = Math.max(0, g.timeLeft - 2);
          setCombo(1);
          setTimeLeft(g.timeLeft);
          setHazardFlash(true);
          setTimeout(() => setHazardFlash(false), 380);

          g.floatingTexts.push({
            x: e.x,
            y: e.y,
            text: '-2s TRAP!',
            color: '#EF4444',
            life: 1,
          });

          for (let k = 0; k < 10; k++) {
            g.particles.push({
              x: e.x,
              y: e.y,
              vx: (Math.random() - 0.5) * 9,
              vy: (Math.random() - 0.5) * 9,
              size: 7,
              color: '#EF4444',
              life: 1,
            });
          }

          if (g.timeLeft <= 0) {
            finishRound();
          }
        } else {
          // Unit cancelled!
          playPop();
          g.comboStreak += 1;
          const nextMult =
            g.comboStreak >= 12 ? 5 : g.comboStreak >= 7 ? 3 : g.comboStreak >= 3 ? 2 : 1;
          g.comboMultiplier = nextMult;
          if (nextMult > g.bestCombo) {
            g.bestCombo = nextMult;
            setBestCombo(nextMult);
          }

          const isClutch = g.timeLeft <= 3;
          const gainedInr = Math.round(unit.priceInr * nextMult * (isClutch ? 1.5 : 1));
          g.savedInr += gainedInr;
          g.cancelledCount += 1;

          setCombo(nextMult);
          setSavedInr(g.savedInr);
          setCancelledCount(g.cancelledCount);

          g.floatingTexts.push({
            x: e.x,
            y: e.y,
            text: `+${formatMoney(gainedInr)}`,
            color: '#22C55E',
            life: 1,
          });

          for (let k = 0; k < 9; k++) {
            g.particles.push({
              x: e.x,
              y: e.y,
              vx: (Math.random() - 0.5) * 8,
              vy: (Math.random() - 0.5) * 8,
              size: 6 + Math.random() * 4,
              color: accent,
              life: 1,
            });
          }
        }
      }
    }
  };

  const getPointerPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e) => {
    const pos = getPointerPos(e);
    gameRef.current.isPointerDown = true;
    gameRef.current.trail.push({ x: pos.x, y: pos.y, life: 1 });
    checkSlashAt(pos.x, pos.y);
  };

  const handlePointerMove = (e) => {
    if (!gameRef.current.isPointerDown) return;
    const pos = getPointerPos(e);
    gameRef.current.trail.push({ x: pos.x, y: pos.y, life: 1 });
    checkSlashAt(pos.x, pos.y);
  };

  const handlePointerUp = () => {
    gameRef.current.isPointerDown = false;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={
          hazardFlash
            ? { scale: 1, y: 0, opacity: 1, x: [0, -7, 7, -5, 5, 0] }
            : { scale: 1, y: 0, opacity: 1, x: 0 }
        }
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3 border-b-2 border-[#18181B] flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl">{unit.emoji}</span>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-[#18181B] truncate">
                Cancel the Impulse! — {unit.title}
              </h3>
              <p className="text-xs font-bold text-[#18181B]/75">
                Swipe or tap {unit.emoji} to save money. Avoid 💣 &amp; 💳!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close arcade modal"
            className="w-9 h-9 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100 shrink-0"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Chunky Neo-Brutalist HUD Bar */}
        <div className="px-4 pt-3.5 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm px-3 py-2 text-center">
            <div className="text-[10px] font-extrabold uppercase text-zinc-500">Time Left</div>
            <div
              className={`text-lg sm:text-xl font-black font-mono ${
                timeLeft <= 4 ? 'text-rose-600 animate-pulse' : 'text-[#18181B]'
              }`}
            >
              {timeLeft}s
            </div>
          </div>

          <div className="rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm px-3 py-2 text-center">
            <div className="text-[10px] font-extrabold uppercase text-zinc-500">Money Saved</div>
            <div className="text-lg sm:text-xl font-black text-emerald-600 truncate">
              {formatMoney(savedInr)}
            </div>
          </div>

          <div
            style={{ backgroundColor: combo > 1 ? accent : '#FFFFFF' }}
            className="rounded-xl border-2 border-[#18181B] shadow-brutal-sm px-3 py-2 text-center transition-colors"
          >
            <div className="text-[10px] font-extrabold uppercase text-zinc-600">Combo</div>
            <div className="text-lg sm:text-xl font-black text-[#18181B]">x{combo}</div>
          </div>
        </div>

        {/* Arcade Canvas */}
        <div className="p-4">
          <div
            className={`relative w-full h-[320px] sm:h-[360px] rounded-2xl border-2 border-[#18181B] shadow-inner overflow-hidden touch-none transition-colors ${
              hazardFlash ? 'bg-rose-200' : 'bg-white'
            }`}
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full cursor-crosshair block"
            />

            {/* End-of-Round Scorecard Overlay */}
            <AnimatePresence>
              {gameOver && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-white/92 backdrop-blur-xs flex items-center justify-center p-4"
                >
                  <div className="w-full max-w-sm bg-[#FAFAFA] border-2 border-[#18181B] rounded-2xl shadow-brutal-lg p-5 text-center space-y-3">
                    <div className="text-4xl">🏆</div>
                    <h4 className="text-lg sm:text-xl font-black text-[#18181B] leading-snug">
                      You cancelled {cancelledCount} {unit.title} and saved {formatMoney(savedInr)}!
                    </h4>
                    <div className="inline-block px-3 py-1 rounded-full border-2 border-[#18181B] bg-white text-xs font-extrabold">
                      Best Combo: x{bestCombo}
                    </div>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                      <motion.button
                        type="button"
                        onClick={() => {
                          playPop();
                          startNewRound();
                        }}
                        whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                        whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                        style={{ backgroundColor: accent }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm text-[#18181B]"
                      >
                        <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                        <span>Play Again 🔁</span>
                      </motion.button>
                      {onOpenArcadeLeaderboard && (
                        <motion.button
                          type="button"
                          onClick={() => {
                            playPop();
                            onClose();
                            onOpenArcadeLeaderboard();
                          }}
                          whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                          whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF08A] border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B]"
                        >
                          <span>🏆 Play &amp; Save Board</span>
                        </motion.button>
                      )}
                      <motion.button
                        type="button"
                        onClick={onClose}
                        whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                        whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                        className="px-4 py-2 rounded-xl bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm"
                      >
                        Close
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
