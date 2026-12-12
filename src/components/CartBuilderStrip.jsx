import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { playPop, playWhoosh } from '../utils/sound';

const QUICK_MINI_BUYS = [
  { name: 'Iced Coffee', priceInr: 350, emoji: '☕' },
  { name: 'Phone Case', priceInr: 499, emoji: '📱' },
  { name: 'Oversized Tee', priceInr: 899, emoji: '👕' },
  { name: 'Late-Night Burger', priceInr: 450, emoji: '🍔' },
];

export function CartBuilderStrip({
  currency,
  inrPerUsd,
  accent,
  onApplyCart,
  externalExpanded,
  hideTrigger = false,
  onCartCountChange,
}) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const expanded = typeof externalExpanded === 'boolean' ? externalExpanded : internalExpanded;
  const [cartItems, setCartItems] = useState([]);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const sym = currency === 'INR' ? '₹' : '$';
  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const syncToHero = (nextItems) => {
    if (nextItems.length === 0) return;
    const totalInr = nextItems.reduce((sum, item) => sum + item.priceInr, 0);
    const label =
      nextItems.length === 1
        ? nextItems[0].name
        : `${nextItems.length}-Item Cart (${nextItems
            .slice(0, 2)
            .map((i) => i.name)
            .join(' + ')}${nextItems.length > 2 ? '…' : ''})`;
    onApplyCart(label, totalInr);
  };

  const handleAddQuick = (preset) => {
    playPop();
    const next = [...cartItems, { id: `c-${Date.now()}-${Math.random()}`, ...preset }];
    setCartItems(next);
    onCartCountChange?.(next.length, next.reduce((s, i) => s + i.priceInr, 0));
    syncToHero(next);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const num = parseFloat(newPrice);
    if (!newName.trim() || !Number.isFinite(num) || num <= 0) return;
    playPop();
    const priceInr = Math.round(currency === 'INR' ? num : num * inrPerUsd);
    const next = [
      ...cartItems,
      { id: `c-${Date.now()}`, name: newName.trim().slice(0, 28), priceInr, emoji: '🛍️' },
    ];
    setCartItems(next);
    setNewName('');
    setNewPrice('');
    onCartCountChange?.(next.length, next.reduce((s, i) => s + i.priceInr, 0));
    syncToHero(next);
  };

  const handleRemove = (id) => {
    playPop();
    const next = cartItems.filter((i) => i.id !== id);
    setCartItems(next);
    onCartCountChange?.(next.length, next.reduce((s, i) => s + i.priceInr, 0));
    if (next.length > 0) syncToHero(next);
  };

  const totalInr = cartItems.reduce((s, i) => s + i.priceInr, 0);

  return (
    <section className={hideTrigger ? (expanded ? 'mb-3 text-left' : '') : 'mt-4'}>
      <div
        className={
          hideTrigger && !expanded
            ? ''
            : 'rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm overflow-hidden'
        }
      >
        {!hideTrigger && (
          <button
            type="button"
            onClick={() => {
              playWhoosh();
              setInternalExpanded((v) => !v);
            }}
            className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-zinc-50 transition-colors"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#18181B]">
              <ShoppingCart className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>
                🛒 Stack Multiple &ldquo;Harmless&rdquo; Buys (Snowball Cart)
                {cartItems.length > 0 && (
                  <span
                    style={{ backgroundColor: accent }}
                    className="ml-2 px-2 py-0.5 rounded-full border border-[#18181B] text-[11px] font-black"
                  >
                    {cartItems.length} items • {formatMoney(totalInr)}
                  </span>
                )}
              </span>
            </div>
            {expanded ? (
              <ChevronUp className="w-4 h-4 stroke-[2.5] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 stroke-[2.5] shrink-0" />
            )}
          </button>
        )}

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className={`${hideTrigger ? '' : 'border-t-2 border-[#18181B] '}bg-[#FAFAFA] px-4 py-3 space-y-3 overflow-hidden`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-black text-zinc-500 mr-1">Quick Add:</span>
                {QUICK_MINI_BUYS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleAddQuick(preset)}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-amber-50 border-2 border-[#18181B] text-[11px] font-extrabold cursor-pointer shadow-brutal-sm"
                  >
                    + {preset.emoji} {preset.name} ({formatMoney(preset.priceInr)})
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddCustom} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Small item (e.g. Lip Balm)"
                  maxLength={28}
                  required
                  className="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-white text-xs font-bold focus:outline-none"
                />
                <div className="flex items-center px-3 py-1.5 rounded-xl border-2 border-[#18181B] bg-white w-full sm:w-28">
                  <span className="font-black text-xs mr-1">{sym}</span>
                  <input
                    type="number"
                    min="1"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="499"
                    required
                    className="w-full bg-transparent text-xs font-black focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: accent }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add</span>
                </button>
              </form>

              {cartItems.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {cartItems.map((item) => (
                      <div
                        key={item.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border-2 border-[#18181B] text-xs font-extrabold"
                      >
                        <span>{item.emoji}</span>
                        <span>{item.name}</span>
                        <span className="font-mono text-zinc-600">{formatMoney(item.priceInr)}</span>
                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-rose-500 hover:text-rose-700 cursor-pointer ml-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs font-black text-[#18181B]">
                    Snowball Total: <span className="underline">{formatMoney(totalInr)}</span>{' '}
                    <span className="text-zinc-500 font-bold">(synced to calculator above!)</span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
