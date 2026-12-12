import React from 'react';

export function EconomyTicker({
  priceInInr,
  totalSavedInr,
  itemName,
  accent,
  istTimeLabel,
  happyHour = false,
  announcements = [],
}) {
  const selfControlDrop =
    priceInInr <= 0 ? '+100.0%' : `-${Math.min(99.9, (priceInInr / 50000) * 100).toFixed(1)}%`;
  const momDisappointment =
    priceInInr <= 0 ? '0.0%' : `+${Math.min(999, Math.round(priceInInr / 150))}%`;
  const savingsTrend =
    totalSavedInr > 0 ? `+₹${Math.round(totalSavedInr).toLocaleString('en-IN')}` : '₹0';
  const emiRisk = priceInInr >= 15000 ? '▲ CRITICAL' : priceInInr >= 3000 ? '▲ ELEVATED' : '▼ LOW';

  const items = [
    {
      label: 'SELF-CONTROL',
      val: selfControlDrop,
      up: priceInInr <= 0,
    },
    {
      label: 'TAPRI CHAI INDEX',
      val: '▲ +12.4%',
      up: true,
    },
    {
      label: "MOM'S DISAPPOINTMENT",
      val: `▲ ${momDisappointment}`,
      up: false,
    },
    {
      label: 'TOTAL RESCUED',
      val: savingsTrend,
      up: totalSavedInr > 0,
    },
    {
      label: 'EMI RISK',
      val: emiRisk,
      up: priceInInr < 3000,
    },
    {
      label: itemName.trim() ? `TARGET: ${itemName.trim().toUpperCase()}` : 'CART STATUS',
      val: priceInInr > 0 ? `₹${Math.round(priceInInr).toLocaleString('en-IN')}` : 'SAFE',
      up: priceInInr <= 0,
    },
  ];

  const renderTrack = (prefix) => (
    <div className="flex items-center gap-6 shrink-0 pr-6">
      <span
        style={{ backgroundColor: accent }}
        className="px-2 py-0.5 rounded text-[10px] font-black text-[#18181B] uppercase tracking-wider"
      >
        WORTHIT EXCHANGE • {istTimeLabel ? `${istTimeLabel} IST` : 'LIVE IST'}
      </span>
      {happyHour && (
        <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider animate-pulse">
          🔥 2× XP HAPPY HOUR (8–10 PM IST)
        </span>
      )}
      {announcements.map((ev, i) => (
        <span key={`${prefix}-ev-${i}`} className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-amber-300">
          <span>📣 {ev.username}: {ev.message}</span>
          <span className="text-zinc-600 ml-2">•</span>
        </span>
      ))}
      {items.map((it, idx) => (
        <span key={`${prefix}-${idx}`} className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold">
          <span className="text-zinc-400">{it.label}</span>
          <span className={it.up ? 'text-emerald-400' : 'text-rose-400'}>{it.val}</span>
          <span className="text-zinc-600 ml-2">•</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="w-full bg-[#18181B] text-white border-b-2 border-[#18181B] overflow-hidden py-1.5 select-none">
      <div className="flex w-max animate-ticker hover:[animation-play-state:paused]">
        {renderTrack('a')}
        {renderTrack('b')}
      </div>
    </div>
  );
}
