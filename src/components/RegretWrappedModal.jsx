import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { BarChart3, Download, Plus, Trash2, X } from 'lucide-react';
import { playPop, playPrint, playVictory } from '../utils/sound';

const CATEGORIES = [
  { id: 'food', label: '🍔 Food / Zomato' },
  { id: 'shopping', label: '🛍️ Shopping / Clothes' },
  { id: 'gadgets', label: '📱 Gadgets / Tech' },
  { id: 'coffee', label: '☕ Coffee / Cafes' },
  { id: 'cabs', label: '🚕 Cabs / Travel' },
];

export function RegretWrappedModal({ currency, inrPerUsd, accent, onClose }) {
  const [rows, setRows] = useState([
    { id: 1, item: '', category: 'food', amount: '' },
    { id: 2, item: '', category: 'shopping', amount: '' },
  ]);
  const [showPoster, setShowPoster] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const posterRef = useRef(null);
  const nextIdRef = useRef(3);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const sym = currency === 'INR' ? '₹' : '$';
  const formatMoney = (val) => `${sym}${Math.round(val).toLocaleString('en-IN')}`;

  const handleAddRow = () => {
    if (rows.length >= 6) return;
    playPop();
    setRows((prev) => [
      ...prev,
      { id: nextIdRef.current++, item: '', category: 'coffee', amount: '' },
    ]);
  };

  const handleRemoveRow = (id) => {
    if (rows.length <= 1) return;
    playPop();
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleChange = (id, field, value) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const validRows = rows.filter((r) => parseFloat(r.amount) > 0);
  const totalDisplay = validRows.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);
  const totalInr = currency === 'INR' ? totalDisplay : totalDisplay * inrPerUsd;

  const categoryTotals = {};
  for (const r of validRows) {
    categoryTotals[r.category] = (categoryTotals[r.category] || 0) + (parseFloat(r.amount) || 0);
  }
  const topCatId = Object.keys(categoryTotals).sort(
    (a, b) => categoryTotals[b] - categoryTotals[a]
  )[0];
  const topCategory =
    CATEGORIES.find((c) => c.id === topCatId)?.label || '💸 Pure Impulse';

  const handleGenerate = (e) => {
    e.preventDefault();
    if (validRows.length === 0) return;
    playVictory();
    setShowPoster(true);
  };

  const handleDownload = async () => {
    if (!posterRef.current || isDownloading) return;
    setIsDownloading(true);
    try {
      playPrint();
      const dataUrl = await toPng(posterRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = 'worthit-regret-wrapped.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export wrapped:', err);
    } finally {
      setIsDownloading(false);
    }
  };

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
        className="w-full max-w-lg bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Monthly Regret Wrapped
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Regret Wrapped"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {!showPoster ? (
            <form onSubmit={handleGenerate} className="space-y-3">
              <p className="text-xs font-bold text-zinc-600">
                Enter your actual recent impulse spends (UPI, Zomato, Amazon) to generate your
                shareable Regret Wrapped card:
              </p>

              <div className="space-y-2">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-2xl bg-white border-2 border-[#18181B] p-2.5 grid grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={row.item}
                      onChange={(e) => handleChange(row.id, 'item', e.target.value)}
                      placeholder="Item (e.g. Zomato)"
                      className="col-span-5 px-2.5 py-1.5 rounded-lg border border-zinc-300 text-xs font-bold focus:outline-none"
                    />
                    <select
                      value={row.category}
                      onChange={(e) => handleChange(row.id, 'category', e.target.value)}
                      className="col-span-4 px-2 py-1.5 rounded-lg border border-zinc-300 text-[11px] font-bold bg-[#FAFAFA] focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="col-span-2 flex items-center border border-zinc-300 rounded-lg px-1.5 py-1.5">
                      <span className="text-xs font-bold mr-0.5">{sym}</span>
                      <input
                        type="number"
                        min="1"
                        value={row.amount}
                        onChange={(e) => handleChange(row.id, 'amount', e.target.value)}
                        placeholder="500"
                        className="w-full text-xs font-bold focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.id)}
                      disabled={rows.length <= 1}
                      className="col-span-1 flex justify-center text-zinc-400 hover:text-rose-500 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {rows.length < 6 && (
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border-2 border-dashed border-[#18181B] text-xs font-extrabold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Spend</span>
                </button>
              )}

              <button
                type="submit"
                disabled={validRows.length === 0}
                style={{ backgroundColor: accent }}
                className="w-full py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-sm text-[#18181B] cursor-pointer disabled:opacity-50"
              >
                Generate My Regret Wrapped 📊
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center space-y-3">
              {/* 9:16 Wrapped Card */}
              <div
                ref={posterRef}
                style={{ backgroundColor: accent }}
                className="w-full max-w-[310px] aspect-[9/16] rounded-3xl border-2 border-[#18181B] shadow-brutal-lg p-5 flex flex-col justify-between text-[#18181B]"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#18181B] text-white text-[11px] font-black">
                    2026 WRAPPED
                  </span>
                  <span className="text-xs font-black">WorthIt? 💸</span>
                </div>

                <div className="bg-white border-2 border-[#18181B] rounded-2xl p-4 shadow-brutal text-center">
                  <div className="text-[11px] font-extrabold uppercase text-zinc-500">
                    Total Impulse Damage
                  </div>
                  <div className="text-4xl font-black mt-1">{formatMoney(totalDisplay)}</div>
                  <div className="text-xs font-bold text-rose-600 mt-1">
                    Across {validRows.length} questionable decisions
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="bg-white border-2 border-[#18181B] rounded-xl p-3 shadow-brutal-sm">
                    <div className="text-[10px] font-extrabold uppercase text-zinc-500">
                      Your #1 Weakness
                    </div>
                    <div className="text-base font-black mt-0.5">{topCategory}</div>
                  </div>

                  <div className="bg-white border-2 border-[#18181B] rounded-xl p-3 shadow-brutal-sm">
                    <div className="text-[10px] font-extrabold uppercase text-zinc-500">
                      What You Actually Sacrificed
                    </div>
                    <div className="text-sm font-black mt-0.5">
                      ☕ {Math.round(totalInr / 15).toLocaleString('en-IN')} Tapri Chais or 🥟{' '}
                      {Math.round(totalInr / 50).toLocaleString('en-IN')} Plates of Momos
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-[#18181B] text-white text-[11px] font-extrabold">
                    &ldquo;Tomorrow I start saving.&rdquo; 🤡
                  </span>
                </div>
              </div>

              <div className="flex gap-2 w-full max-w-[310px]">
                <button
                  type="button"
                  onClick={() => setShowPoster(false)}
                  className="px-4 py-2.5 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  style={{ backgroundColor: accent }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-black cursor-pointer"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>{isDownloading ? 'Saving...' : 'Download PNG 📸'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
