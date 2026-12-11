import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { playPop } from '../utils/sound';

const IMPULSE_EMOJIS = ['👟', '☕', '📱', '🎧', '🎫', '🎮', '✈️', '⌨️', '🍕', '⌚', '🛍️', '💄'];

export function CustomImpulseModal({ currency, inrPerUsd, accent, onAdd, onClose }) {
  const [emoji, setEmoji] = useState('🛍️');
  const [label, setLabel] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanLabel = label.trim();
    const numericVal = parseFloat(priceInput);

    if (!cleanLabel) {
      setError('Name your impulse purchase!');
      return;
    }
    if (!numericVal || numericVal <= 0) {
      setError('Enter a valid price above 0.');
      return;
    }

    const priceInr = currency === 'INR' ? Math.round(numericVal) : Math.round(numericVal * inrPerUsd);
    playPop();

    onAdd({
      id: `custom-chip-${Date.now()}`,
      emoji: emoji.trim() || '✨',
      label: cleanLabel,
      priceInr,
      isCustomChip: true,
    });
    onClose();
  };

  const currencySymbol = currency === 'INR' ? '₹' : '$';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 16, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden"
      >
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between"
        >
          <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
            Save My Impulse Chip
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-2">
              Pick Emoji
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {IMPULSE_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => {
                    playPop();
                    setEmoji(em);
                  }}
                  style={emoji === em ? { backgroundColor: accent } : undefined}
                  className={`w-9 h-9 rounded-xl border-2 border-[#18181B] text-lg flex items-center justify-center ${
                    emoji === em ? 'shadow-brutal-sm -translate-y-0.5' : 'bg-white hover:bg-zinc-100'
                  }`}
                >
                  {em}
                </button>
              ))}
              <input
                type="text"
                maxLength={4}
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                aria-label="Custom impulse emoji"
                className="w-10 h-9 text-center text-lg rounded-xl border-2 border-[#18181B] bg-white font-bold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
              Item Name
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                setError('');
              }}
              placeholder="e.g. PS5 Controller"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none focus:shadow-brutal-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
              Price ({currency})
            </label>
            <div className="flex items-center px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white focus-within:shadow-brutal-sm">
              <span className="font-extrabold text-base mr-2">{currencySymbol}</span>
              <input
                type="number"
                min="1"
                step="any"
                value={priceInput}
                onChange={(e) => {
                  setPriceInput(e.target.value);
                  setError('');
                }}
                placeholder={currency === 'INR' ? '5990' : '70'}
                className="w-full bg-transparent font-bold text-sm focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-extrabold text-rose-600 bg-rose-50 border-2 border-rose-500 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-1 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              style={{ backgroundColor: accent }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm text-[#18181B]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Save Chip</span>
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
