import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { playPop, playTick, playVictory } from '../utils/sound';

const SLICE_COLORS = [
  '#FACC15',
  '#34D399',
  '#FB7185',
  '#60A5FA',
  '#C084FC',
  '#FB923C',
  '#2DD4BF',
  '#F472B6',
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function FriendRouletteModal({
  initialPrice,
  currency,
  inrPerUsd,
  accent,
  onClose,
}) {
  const [billInput, setBillInput] = useState(() => String(Math.round(initialPrice || 1200)));
  const [friends, setFriends] = useState(['Rohan', 'Priya', 'Kabir', 'Ananya']);
  const [newFriend, setNewFriend] = useState('');
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null); // { name, momos }
  const [confetti, setConfetti] = useState(false);

  const timersRef = useRef([]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      timersRef.current.forEach(clearTimeout);
    };
  }, [onClose]);

  const numericBill = Math.max(0, parseFloat(billInput) || 0);
  const billInInr = currency === 'INR' ? numericBill : numericBill * inrPerUsd;
  const sym = currency === 'INR' ? '₹' : '$';
  const formattedBill = `${sym}${Math.round(numericBill).toLocaleString('en-IN')}`;

  const handleAddFriend = (e) => {
    e.preventDefault();
    const clean = newFriend.trim();
    if (!clean || friends.length >= 8) return;
    playPop();
    setFriends((prev) => [...prev, clean]);
    setNewFriend('');
    setWinner(null);
  };

  const handleRemoveFriend = (idx) => {
    if (friends.length <= 2 || isSpinning) return;
    playPop();
    setFriends((prev) => prev.filter((_, i) => i !== idx));
    setWinner(null);
  };

  const handleUpdateFriend = (idx, val) => {
    setFriends((prev) => prev.map((f, i) => (i === idx ? val : f)));
  };

  const scheduleDeceleratingTicks = (durationMs) => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    // Schedule ~24 ticks that spread out toward the end
    const totalTicks = 24;
    for (let i = 0; i < totalTicks; i++) {
      const progress = i / totalTicks;
      const delay = Math.pow(progress, 1.85) * (durationMs - 180);
      const t = setTimeout(() => {
        playTick();
      }, delay);
      timersRef.current.push(t);
    }
  };

  const handleSpin = () => {
    if (isSpinning || friends.length < 2) return;
    setIsSpinning(true);
    setWinner(null);
    setConfetti(false);

    const extraSpins = (4 + Math.floor(Math.random() * 3)) * 360; // 4-6 full rotations
    const randomOffset = Math.random() * 360;
    const nextRotation = rotation + extraSpins + randomOffset;
    setRotation(nextRotation);

    const durationMs = 4000;
    scheduleDeceleratingTicks(durationMs);

    const endTimer = setTimeout(() => {
      const normalizedAngle = ((nextRotation % 360) + 360) % 360;
      const pointerAngle = (360 - normalizedAngle) % 360;
      const sliceDeg = 360 / friends.length;
      const winIdx = Math.floor(pointerAngle / sliceDeg) % friends.length;
      const winnerName = friends[winIdx]?.trim() || `Friend ${winIdx + 1}`;
      const momoPlates = Math.max(1, Math.round(billInInr / 50));

      playVictory();
      setIsSpinning(false);
      setWinner({ name: winnerName, momos: momoPlates });
      setConfetti(true);
      setTimeout(() => setConfetti(false), 1200);
    }, durationMs);

    timersRef.current.push(endTimer);
  };

  const handleWhatsAppShare = () => {
    if (!winner) return;
    playPop();
    const text = `🎡 Friend Roulette Verdict!\n\n💸 ${winner.name} has to pay ${formattedBill} — that's ${winner.momos.toLocaleString('en-IN')} plates of momos gone forever! 🥟\n\nSettled fairly on WorthIt?`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const sliceAngle = 360 / friends.length;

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
        className="w-full max-w-2xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">🎡</span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Who Pays the Bill? — Friend Roulette
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Friend Roulette"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
          {/* Bill + Friends Setup */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            {/* Left: Bill & Friends List */}
            <div className="md:col-span-5 space-y-3">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                  Total Bill ({currency})
                </label>
                <div className="flex items-center px-3 py-2 rounded-xl border-2 border-[#18181B] bg-white shadow-brutal-sm">
                  <span className="font-extrabold mr-1.5">{sym}</span>
                  <input
                    type="number"
                    min="1"
                    value={billInput}
                    onChange={(e) => setBillInput(e.target.value)}
                    className="w-full bg-transparent font-extrabold text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
                  Friends ({friends.length}/8)
                </label>
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {friends.map((friend, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span
                        style={{ backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] }}
                        className="w-4 h-4 rounded-full border-2 border-[#18181B] shrink-0"
                      />
                      <input
                        type="text"
                        value={friend}
                        disabled={isSpinning}
                        onChange={(e) => handleUpdateFriend(idx, e.target.value)}
                        className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border-2 border-[#18181B] bg-white text-xs font-bold focus:outline-none"
                      />
                      {friends.length > 2 && (
                        <button
                          type="button"
                          disabled={isSpinning}
                          onClick={() => handleRemoveFriend(idx)}
                          aria-label={`Remove ${friend}`}
                          className="p-1 rounded-lg border-2 border-[#18181B] bg-white hover:bg-rose-100 disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {friends.length < 8 && (
                  <form onSubmit={handleAddFriend} className="mt-2 flex gap-1.5">
                    <input
                      type="text"
                      value={newFriend}
                      disabled={isSpinning}
                      onChange={(e) => setNewFriend(e.target.value)}
                      placeholder="Add friend..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border-2 border-[#18181B] bg-white text-xs font-bold focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSpinning || !newFriend.trim()}
                      style={{ backgroundColor: accent }}
                      className="px-2.5 py-1.5 rounded-lg border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right: Animated SVG Wheel */}
            <div className="md:col-span-7 flex flex-col items-center justify-center relative">
              {/* Mini Confetti */}
              <AnimatePresence>
                {confetti && (
                  <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                    {['💸', '🥟', '🎉', '😭', '🔥', '💳'].map((em, i) => {
                      const angle = (i / 6) * Math.PI * 2;
                      return (
                        <motion.span
                          key={i}
                          initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                          animate={{
                            scale: [0, 1.5, 0.8],
                            x: Math.cos(angle) * 110,
                            y: Math.sin(angle) * 110,
                            opacity: [1, 1, 0],
                          }}
                          transition={{ duration: 0.9 }}
                          className="absolute text-2xl"
                        >
                          {em}
                        </motion.span>
                      );
                    })}
                  </div>
                )}
              </AnimatePresence>

              {/* Top Pointer Triangle */}
              <div className="z-20 -mb-3">
                <div
                  className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-[#18181B] drop-shadow-sm"
                />
              </div>

              <div className="relative w-64 h-64 sm:w-72 sm:h-72">
                <motion.svg
                  viewBox="0 0 240 240"
                  animate={{ rotate: rotation }}
                  transition={{ duration: 4, ease: [0.12, 0.85, 0.22, 1] }}
                  className="w-full h-full drop-shadow-[4px_4px_0px_#18181B]"
                >
                  {friends.map((friend, idx) => {
                    const startAngle = idx * sliceAngle;
                    const endAngle = startAngle + sliceAngle;
                    const midAngle = startAngle + sliceAngle / 2;
                    const textPos = polarToCartesian(120, 120, 74, midAngle);

                    return (
                      <g key={idx}>
                        <path
                          d={describeSlice(120, 120, 114, startAngle, endAngle)}
                          fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                          stroke="#18181B"
                          strokeWidth="3"
                        />
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          fill="#18181B"
                          fontSize="12"
                          fontWeight="900"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle - 90}, ${textPos.x}, ${textPos.y})`}
                        >
                          {(friend || `P${idx + 1}`).slice(0, 10)}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="120" cy="120" r="16" fill="#FFFFFF" stroke="#18181B" strokeWidth="3.5" />
                  <circle cx="120" cy="120" r="5" fill="#18181B" />
                </motion.svg>
              </div>

              <motion.button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning}
                whileHover={{ y: -2, boxShadow: '5px 5px 0px #18181B' }}
                whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                style={{ backgroundColor: accent }}
                className="mt-4 px-6 py-2.5 rounded-2xl border-2 border-[#18181B] shadow-brutal font-black text-sm sm:text-base text-[#18181B] cursor-pointer disabled:opacity-60"
              >
                {isSpinning ? 'SPINNING... 🎲' : 'SPIN THE WHEEL 🎡'}
              </motion.button>
            </div>
          </div>

          {/* Roast Result Card */}
          <AnimatePresence>
            {winner && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal p-4 text-center space-y-3"
              >
                <p className="text-base sm:text-lg font-black text-[#18181B]">
                  💸 {winner.name} pays {formattedBill} — that&apos;s{' '}
                  {winner.momos.toLocaleString('en-IN')} plates of momos gone forever!
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <motion.button
                    type="button"
                    onClick={handleWhatsAppShare}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DCFCE7] border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 stroke-[2.5]" />
                    <span>Share Result to WhatsApp 💬</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleSpin}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                    <span>Spin Again 🔁</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
