import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function AnalogIstClock({ istSnapshot, accent }) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Cute periodic eye blink every ~3.4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3400);
    return () => clearInterval(interval);
  }, []);

  const sec = istSnapshot.second;
  const min = istSnapshot.minute + sec / 60;
  const hr = (istSnapshot.hour24 % 12) + min / 60;

  const secDeg = sec * 6;
  const minDeg = min * 6;
  const hrDeg = hr * 30;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05, rotate: -2 }}
      title={`Live IST: ${istSnapshot.formatted12} (Asia/Kolkata)`}
      className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal select-none shrink-0"
    >
      {/* Real-Life 3-Hand Analog Clock SVG with Blinking Eyes */}
      <svg
        width="56"
        height="56"
        viewBox="0 0 100 100"
        className="shrink-0"
      >
        {/* Clock Bezel & Face */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill={accent}
          stroke="#18181B"
          strokeWidth="5"
        />
        <circle
          cx="50"
          cy="50"
          r="39"
          fill="#FAFAFA"
          stroke="#18181B"
          strokeWidth="2.5"
        />

        {/* 12 Hour Tick Marks */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 50 + Math.sin(angle) * 32;
          const y1 = 50 - Math.cos(angle) * 32;
          const x2 = 50 + Math.sin(angle) * (i % 3 === 0 ? 37 : 35);
          const y2 = 50 - Math.cos(angle) * (i % 3 === 0 ? 37 : 35);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#18181B"
              strokeWidth={i % 3 === 0 ? '3' : '1.5'}
              strokeLinecap="round"
            />
          );
        })}

        {/* Cute Blinking Eyes inside the Clock Face */}
        <g>
          {/* Left Eye */}
          <ellipse
            cx="37"
            cy="39"
            rx="4.2"
            ry={isBlinking ? 0.7 : 4.8}
            fill="#18181B"
          />
          {!isBlinking && <circle cx="38.2" cy="37.4" r="1.3" fill="#FFFFFF" />}
          {/* Right Eye */}
          <ellipse
            cx="63"
            cy="39"
            rx="4.2"
            ry={isBlinking ? 0.7 : 4.8}
            fill="#18181B"
          />
          {!isBlinking && <circle cx="64.2" cy="37.4" r="1.3" fill="#FFFFFF" />}
        </g>

        {/* Hour Hand */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="28"
          stroke="#18181B"
          strokeWidth="4.5"
          strokeLinecap="round"
          transform={`rotate(${hrDeg} 50 50)`}
        />

        {/* Minute Hand */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="19"
          stroke="#18181B"
          strokeWidth="3.2"
          strokeLinecap="round"
          transform={`rotate(${minDeg} 50 50)`}
        />

        {/* Second Hand */}
        <line
          x1="50"
          y1="58"
          x2="50"
          y2="15"
          stroke="#EF4444"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${secDeg} 50 50)`}
        />

        {/* Center Pin */}
        <circle cx="50" cy="50" r="4" fill="#18181B" stroke="#FAFAFA" strokeWidth="1.2" />
      </svg>

      {/* Crisp IST Readout beside the Analog Dial */}
      <div className="leading-tight pr-1">
        <div className="font-mono text-xs font-black text-[#18181B] tabular-nums">
          {istSnapshot.formatted12}
        </div>
        <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-black text-zinc-600">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>IST LIVE</span>
        </div>
      </div>
    </motion.div>
  );
}
