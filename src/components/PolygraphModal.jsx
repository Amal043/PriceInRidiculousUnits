import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, Fingerprint, RotateCcw, X } from 'lucide-react';
import { playAlarm, playTick, playVictory } from '../utils/sound';

const SCAN_DURATION_MS = 3000;

export function PolygraphModal({
  itemName,
  numericPrice,
  priceInInr,
  currency,
  accent,
  onSaveMoney,
  onClose,
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'scanning' | 'busted'
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef(null);
  const scanStartRef = useRef(0);
  const rafRef = useRef(0);
  const tickTimerRef = useRef(null);
  const pointsRef = useRef([]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(rafRef.current);
      if (tickTimerRef.current) clearInterval(tickTimerRef.current);
    };
  }, [onClose]);

  // Live ECG / Heartbeat Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const mid = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Grid lines
      ctx.strokeStyle = 'rgba(0, 255, 65, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Compute next ECG sample
      let y = mid;
      if (status === 'scanning') {
        const elapsed = performance.now() - scanStartRef.current;
        const pct = Math.min(100, (elapsed / SCAN_DURATION_MS) * 100);
        setProgress(pct);

        phase += pct > 65 ? 0.42 : 0.22;
        const spikeAmp = pct > 70 ? 44 : 18 + (pct / 100) * 16;
        const beat = Math.sin(phase) * (Math.random() * 0.5 + 0.75);
        y = mid + beat * spikeAmp;

        if (elapsed >= SCAN_DURATION_MS) {
          if (tickTimerRef.current) clearInterval(tickTimerRef.current);
          playAlarm();
          setStatus('busted');
        }
      } else if (status === 'busted') {
        phase += 0.5;
        y = mid + (Math.random() - 0.5) * 76;
      } else {
        phase += 0.08;
        y = mid + Math.sin(phase) * 4;
      }

      pointsRef.current.push(y);
      if (pointsRef.current.length > Math.floor(w / 3)) {
        pointsRef.current.shift();
      }

      ctx.strokeStyle = status === 'busted' ? '#FB7185' : '#00FF41';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      pointsRef.current.forEach((py, i) => {
        const px = i * 3;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [status]);

  const startScan = () => {
    if (status === 'busted') return;
    scanStartRef.current = performance.now();
    setProgress(0);
    setStatus('scanning');
    if (tickTimerRef.current) clearInterval(tickTimerRef.current);
    tickTimerRef.current = setInterval(() => playTick(), 240);
  };

  const stopScan = () => {
    if (status !== 'scanning') return;
    if (tickTimerRef.current) clearInterval(tickTimerRef.current);
    setStatus('idle');
    setProgress(0);
  };

  const handleReset = () => {
    setStatus('idle');
    setProgress(0);
    pointsRef.current = [];
  };

  const handleSave = () => {
    playVictory();
    if (priceInInr > 0) onSaveMoney(priceInInr);
    onClose();
  };

  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;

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
          status === 'busted'
            ? { scale: 1, y: 0, opacity: 1, x: [0, -6, 6, -4, 4, 0] }
            : { scale: 1, y: 0, opacity: 1, x: 0 }
        }
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Polygraph Lie Detector
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Polygraph"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-center">
          <p className="text-xs sm:text-sm font-extrabold text-[#18181B]">
            Hold the scanner for 3 seconds and repeat:
            <br />
            <span className="italic text-zinc-600">
              &ldquo;I genuinely need this {itemName.trim() || 'item'} ({formattedPrice}).&rdquo;
            </span>
          </p>

          {/* Live ECG Monitor */}
          <div className="rounded-2xl bg-[#090D16] border-2 border-[#18181B] p-2 shadow-brutal-sm overflow-hidden">
            <canvas
              ref={canvasRef}
              width={360}
              height={110}
              className="w-full h-[110px] block rounded-xl"
            />
          </div>

          {/* Result Banner or Hold Button */}
          <AnimatePresence mode="wait">
            {status === 'busted' ? (
              <motion.div
                key="busted"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-3"
              >
                <div className="rounded-2xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal p-3.5 -rotate-1">
                  <div className="text-sm sm:text-base font-black">
                    🚨 LIE DETECTED: DOPAMINE SPIKE CONFIRMED!
                  </div>
                  <div className="text-xs font-bold opacity-90 mt-1">
                    Heart rate jumped 142 BPM at the mention of &ldquo;Add to Cart&rdquo;.
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retest</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black text-[#18181B] cursor-pointer"
                  >
                    Fine, Cancel It &amp; Save {formattedPrice} 🏳️
                  </button>
                </div>
              </motion.div>
            ) : (
              <div key="scanner" className="space-y-2.5">
                <motion.button
                  type="button"
                  onPointerDown={startScan}
                  onPointerUp={stopScan}
                  onPointerLeave={stopScan}
                  onPointerCancel={stopScan}
                  whileTap={{ scale: 0.96 }}
                  style={{ backgroundColor: status === 'scanning' ? '#FACC15' : accent }}
                  className="w-full py-4 rounded-2xl border-2 border-[#18181B] shadow-brutal flex flex-col items-center justify-center gap-1.5 cursor-pointer touch-none select-none"
                >
                  <Fingerprint
                    className={`w-9 h-9 stroke-[2.5] ${
                      status === 'scanning' ? 'animate-pulse text-rose-600' : 'text-[#18181B]'
                    }`}
                  />
                  <span className="text-sm font-black text-[#18181B]">
                    {status === 'scanning'
                      ? `SCANNING PULSE... ${Math.round(progress)}%`
                      : 'HOLD FINGER / MOUSE HERE'}
                  </span>
                </motion.button>

                <div className="h-2.5 w-full rounded-full bg-zinc-200 border border-[#18181B] overflow-hidden">
                  <div
                    style={{ width: `${progress}%`, backgroundColor: accent }}
                    className="h-full transition-all duration-75"
                  />
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
