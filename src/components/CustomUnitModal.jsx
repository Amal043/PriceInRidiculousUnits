import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { playPop } from '../utils/sound';

const QUICK_EMOJIS = ['🍕', '🧋', '🎮', '✈️', '🎬', '🍫', '🚗', '🎸', '🐶', '👟', '💸', '🥟'];

export function CustomUnitModal({ currency, inrPerUsd, accent, onAdd, onClose }) {
  const [emoji, setEmoji] = useState('🍕');
  const [title, setTitle] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [roast, setRoast] = useState('');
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
    const cleanTitle = title.trim();
    const numericVal = parseFloat(priceInput);
    if (!cleanTitle) {
      setError('Give your ridiculous unit a name!');
      return;
    }
    if (!numericVal || numericVal <= 0) {
      setError('Price per unit must be greater than 0.');
      return;
    }

    const priceInr = currency === 'INR' ? numericVal : numericVal * inrPerUsd;
    playPop();

    onAdd({
      id: `custom-${Date.now()}`,
      emoji: emoji.trim() || '✨',
      title: cleanTitle,
      priceInr,
      customRoast: roast.trim(),
      isCustom: true,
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
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between"
        >
          <h3 className="text-lg font-extrabold text-[#18181B]">
            Create Your Own Ridiculous Unit
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Emoji Selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-2">
              Pick an Emoji
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_EMOJIS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    playPop();
                    setEmoji(item);
                  }}
                  style={emoji === item ? { backgroundColor: accent } : undefined}
                  className={`w-10 h-10 rounded-xl border-2 border-[#18181B] text-xl flex items-center justify-center transition-transform active:scale-95 ${
                    emoji === item ? 'shadow-brutal-sm -translate-y-0.5' : 'bg-white hover:bg-zinc-100'
                  }`}
                >
                  {item}
                </button>
              ))}
              <input
                type="text"
                maxLength={4}
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                aria-label="Custom emoji"
                className="w-12 h-10 text-center text-xl rounded-xl border-2 border-[#18181B] bg-white font-bold focus:outline-none"
                title="Or type any emoji"
              />
            </div>
          </div>

          {/* Unit Name */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
              Unit Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g. Iced Matcha Lattes"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none focus:shadow-brutal-sm"
            />
          </div>

          {/* Price per Unit */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
              Price per Unit ({currency})
            </label>
            <div className="flex items-center px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white focus-within:shadow-brutal-sm">
              <span className="font-extrabold text-base mr-2">{currencySymbol}</span>
              <input
                type="number"
                min="0.01"
                step="any"
                value={priceInput}
                onChange={(e) => {
                  setPriceInput(e.target.value);
                  setError('');
                }}
                placeholder={currency === 'INR' ? '320' : '4'}
                className="w-full bg-transparent font-bold text-sm focus:outline-none"
              />
            </div>
          </div>

          {/* Optional Roast Line */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
              Custom Roast (Optional)
            </label>
            <input
              type="text"
              value={roast}
              onChange={(e) => setRoast(e.target.value)}
              placeholder="e.g. Literally green grass water, yet you still want it."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none focus:shadow-brutal-sm"
            />
          </div>

          {error && (
            <p className="text-xs font-extrabold text-rose-600 bg-rose-50 border-2 border-rose-500 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm hover:bg-zinc-100"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              style={{ backgroundColor: accent }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm text-[#18181B]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Unit</span>
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
