import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ShieldAlert, Terminal, X } from 'lucide-react';
import { playPop } from '../utils/sound';

const HACKER_POPUPS = [
  {
    code: 'FIREWALL_ALERT',
    level: 'danger',
    title: 'INTRUSION DETECTED',
    msg: (item, price) =>
      `Suspicious ${price} checkout packet for "${item}" intercepted on port 443.`,
  },
  {
    code: 'KERNEL_WARN',
    level: 'warn',
    title: 'UPI_DAEMON_0x9A',
    msg: () => 'Memory leak detected in Monthly Savings. Recommend immediate tab termination.',
  },
  {
    code: 'TRACE_ROUTE',
    level: 'ok',
    title: 'PACKET_SNIFFER',
    msg: (item) => `Tracing "${item}"... 92% probability of regret within 14 days.`,
  },
  {
    code: 'ROOT_DANGER',
    level: 'danger',
    title: 'BREACH_PROTOCOL',
    msg: () => 'WARNING: Impulse trojan attempting to bypass CommonSense.sys!',
  },
];

export function HackerSkinFX({ activeSkin, priceInInr, itemName, currency, inrPerUsd }) {
  const [popup, setPopup] = useState(null);

  const formattedPrice =
    currency === 'USD'
      ? `$${Math.round(priceInInr / inrPerUsd).toLocaleString('en-IN')}`
      : `₹${Math.round(priceInInr).toLocaleString('en-IN')}`;

  useEffect(() => {
    if (activeSkin !== 'hacker') {
      setPopup(null);
      return;
    }

    const spawnPopup = () => {
      const pick = HACKER_POPUPS[Math.floor(Math.random() * HACKER_POPUPS.length)];
      setPopup({
        id: Date.now(),
        code: pick.code,
        level: pick.level,
        title: pick.title,
        text: pick.msg(itemName.trim() || 'mystery_payload', formattedPrice),
      });
    };

    const initialTimer = setTimeout(spawnPopup, 1400);
    const interval = setInterval(spawnPopup, 15000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [activeSkin, formattedPrice, itemName]);

  useEffect(() => {
    if (!popup) return;
    const hideTimer = setTimeout(() => setPopup(null), 5000);
    return () => clearTimeout(hideTimer);
  }, [popup]);

  if (activeSkin !== 'hacker') return null;

  const isCritical = priceInInr >= 10000;

  return (
    <>
      {/* Subtle Top-Left / Bottom-Center Danger Telemetry Pill */}
      <div className="pointer-events-none fixed top-14 right-3 z-30 hidden md:flex items-center gap-2 px-3 py-1 rounded bg-[#07110b]/90 border border-emerald-400/70 text-[10px] font-mono text-emerald-300 shadow-[0_0_12px_rgba(34,197,94,0.28)]">
        <Terminal className="w-3 h-3 text-emerald-400" />
        <span>root@worthit:~#</span>
        <span className={isCritical ? 'text-rose-400 font-bold animate-pulse' : 'text-amber-300'}>
          {isCritical ? 'THREAT: CRITICAL' : 'SYS: MONITORING'}
        </span>
      </div>

      {/* Random Shaky Hacker Popup */}
      <AnimatePresence>
        {popup && (
          <motion.div
            key={popup.id}
            initial={{ opacity: 0, x: 40, scale: 0.92 }}
            animate={{
              opacity: 1,
              x: [0, -3, 3, -2, 0],
              scale: 1,
            }}
            exit={{ opacity: 0, x: 40, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="fixed top-20 right-3 sm:right-5 z-[60] w-[calc(100%-1.5rem)] max-w-xs pointer-events-auto"
          >
            <div
              className={`rounded-lg border-2 p-3 font-mono text-xs shadow-[0_0_20px_rgba(244,63,94,0.35)] ${
                popup.level === 'danger'
                  ? 'bg-[#14070b] border-rose-500 text-rose-200'
                  : popup.level === 'warn'
                    ? 'bg-[#131006] border-amber-400 text-amber-100'
                    : 'bg-[#06130c] border-emerald-400 text-emerald-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 font-black text-[11px]">
                  {popup.level === 'danger' ? (
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span>[{popup.code}]</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setPopup(null);
                  }}
                  aria-label="Dismiss hacker alert"
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="font-bold text-[11px] opacity-90 mb-0.5">{popup.title}</div>
              <p className="text-[11px] leading-snug opacity-85">{popup.text}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
