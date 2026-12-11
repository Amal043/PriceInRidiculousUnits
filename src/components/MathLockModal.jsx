import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, RotateCcw, X } from 'lucide-react';
import { playAlarm, playPop, playVictory } from '../utils/sound';

function generateQuestions(formattedPrice) {
  const q1Pool = [
    { prompt: '4 + 5 = ?', answer: 9, time: 5 },
    { prompt: '7 + 6 = ?', answer: 13, time: 5 },
    { prompt: '9 + 8 = ?', answer: 17, time: 5 },
  ];
  const q2Pool = [
    { prompt: '17 × 6 = ?', answer: 102, time: 5 },
    { prompt: '14 × 8 = ?', answer: 112, time: 5 },
    { prompt: '19 × 7 = ?', answer: 133, time: 5 },
  ];
  const q1 = q1Pool[Math.floor(Math.random() * q1Pool.length)];
  const q2 = q2Pool[Math.floor(Math.random() * q2Pool.length)];
  const q3 = {
    prompt: `Calculate the exact compound interest of ${formattedPrice} at 12.47% compounded hourly over 14.5 years, divided by the square root of 3 plates of steamed momos (to 6 decimal places):`,
    answer: null, // Unsolvable troll
    time: 4,
  };
  return [q1, q2, q3];
}

export function MathLockModal({
  numericPrice,
  priceInInr,
  currency,
  accent,
  onSaveMoney,
  onClose,
}) {
  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;

  const [questions, setQuestions] = useState(() => generateQuestions(formattedPrice));
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(questions[0].time);
  const [inputVal, setInputVal] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (failed) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          playAlarm();
          setFailed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [qIndex, failed]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (failed) return;
    const currentQ = questions[qIndex];
    const parsed = parseFloat(inputVal.trim());

    if (currentQ.answer !== null && parsed === currentQ.answer) {
      playPop();
      const nextIdx = qIndex + 1;
      setQIndex(nextIdx);
      setTimeLeft(questions[nextIdx].time);
      setInputVal('');
    } else {
      playAlarm();
      setFailed(true);
    }
  };

  const handleRetry = () => {
    playPop();
    const fresh = generateQuestions(formattedPrice);
    setQuestions(fresh);
    setQIndex(0);
    setTimeLeft(fresh[0].time);
    setInputVal('');
    setFailed(false);
  };

  const handleAcceptDefeat = () => {
    playVictory();
    if (priceInInr > 0) onSaveMoney(priceInInr);
    onClose();
  };

  const currentQ = questions[qIndex];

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
          failed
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
            <Calculator className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Alarmy-Style Math Lock
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Math Lock"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!failed ? (
            <>
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="px-2.5 py-1 rounded-full bg-white border-2 border-[#18181B]">
                  Question {qIndex + 1} / 3
                </span>
                <span
                  className={`px-3 py-1 rounded-full border-2 border-[#18181B] font-mono ${
                    timeLeft <= 2 ? 'bg-rose-500 text-white animate-pulse' : 'bg-white'
                  }`}
                >
                  ⏱️ {timeLeft}s
                </span>
              </div>

              <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-4 text-center">
                <p
                  className={`font-black text-[#18181B] ${
                    qIndex === 2 ? 'text-xs sm:text-sm leading-relaxed text-left' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {currentQ.prompt}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  type="number"
                  step="any"
                  autoFocus
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="Type answer..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-mono font-black text-base focus:outline-none"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: accent }}
                  className="px-5 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-sm text-[#18181B] cursor-pointer"
                >
                  Submit
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-4 text-center">
              <div className="rounded-2xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal p-4 -rotate-1">
                <div className="text-sm sm:text-base font-black leading-snug">
                  ❌ ACCESS DENIED: Can&apos;t even do basic math and you&apos;re trying to manage
                  money?
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                  <span>Retry 🔄</span>
                </button>

                <button
                  type="button"
                  onClick={handleAcceptDefeat}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm cursor-pointer"
                >
                  <span>Accept Defeat &amp; Save Money ✅</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
