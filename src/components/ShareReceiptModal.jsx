import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Check, Copy, Download, MessageCircle, Share2, Swords, X } from 'lucide-react';
import { computeGuilt } from './GuiltMeter';
import { playPop, playPrint } from '../utils/sound';

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1];

export function ShareReceiptModal({
  itemName,
  numericPrice,
  priceInInr,
  currency,
  mode,
  units,
  currentUser,
  onClose,
}) {
  const [tab, setTab] = useState('receipt'); // 'receipt' | 'story'
  const [isDownloading, setIsDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedChallenge, setCopiedChallenge] = useState(false);

  const receiptRef = useRef(null);
  const storyRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const handleCopyChallenge = async () => {
    playPop();
    try {
      await navigator.clipboard.writeText(challengeUrl);
      setCopiedChallenge(true);
      setTimeout(() => setCopiedChallenge(false), 2000);
    } catch {
      // Ignore
    }
  };

  return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const { score, tier } = useMemo(() => computeGuilt(priceInInr), [priceInInr]);

  const formattedPrice = useMemo(() => {
    const sym = currency === 'INR' ? '₹' : '$';
    return `${sym}${numericPrice.toLocaleString('en-IN')}`;
  }, [currency, numericPrice]);

  const topConversions = useMemo(() => {
    return units.slice(0, 5).map((u) => {
      const raw = priceInInr / u.priceInr;
      const qty = raw < 10 && raw > 0 ? raw.toFixed(1) : Math.round(raw).toLocaleString('en-IN');
      return { ...u, qty };
    });
  }, [units, priceInInr]);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('share', '1');
    url.searchParams.set('price', String(Math.round(numericPrice) || 0));
    url.searchParams.set('mode', mode.id);
    url.searchParams.set('currency', currency);
    if (itemName.trim()) {
      url.searchParams.set('item', itemName.trim().slice(0, 48));
    }
    return url.toString();
  }, [numericPrice, mode.id, currency, itemName]);

  const challengeUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('challenge', '1');
    url.searchParams.set('price', String(Math.round(numericPrice) || 0));
    url.searchParams.set('mode', mode.id);
    url.searchParams.set('currency', currency);
    url.searchParams.set('from', (currentUser?.username || 'A Friend').slice(0, 24));
    if (itemName.trim()) {
      url.searchParams.set('item', itemName.trim().slice(0, 48));
    }
    return url.toString();
  }, [numericPrice, mode.id, currency, itemName, currentUser]);

  const receiptMeta = useMemo(() => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timeStr = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const code = `#WRTH-${now.getFullYear()}-${String(Math.round(priceInInr) % 8999 + 1000)}`;
    return { dateStr, timeStr, code };
  }, [priceInInr]);

  const handleDownloadPng = async () => {
    const targetNode = tab === 'receipt' ? receiptRef.current : storyRef.current;
    if (!targetNode || isDownloading) return;

    setIsDownloading(true);
    try {
      playPrint();
      const dataUrl = await toPng(targetNode, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = tab === 'receipt' ? 'worthit-receipt.png' : 'worthit-story.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export PNG:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleWhatsAppShare = () => {
    playPop();
    const top3Text = topConversions
      .slice(0, 3)
      .map((u) => `${u.emoji} ${u.qty} ${u.title}`)
      .join('\n');
    const label = itemName.trim() || 'this impulse buy';
    const text = `I'm about to spend ${formattedPrice} on ${label}...\n\nIn ${mode.label} currency that's:\n${top3Text}\n\nGuilt Verdict: ${tier.label} (${score}%)\nCheck yours on WorthIt?: ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleTwitterShare = () => {
    playPop();
    const top2Text = topConversions
      .slice(0, 2)
      .map((u) => `${u.qty} ${u.title} ${u.emoji}`)
      .join(' or ');
    const label = itemName.trim() || 'my cart';
    const text = `${formattedPrice} for ${label}?! That's literally ${top2Text}. Guilt Meter: ${score}% (${tier.label})`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleCopyLink = async () => {
    playPop();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleCopyChallenge = async () => {
    playPop();
    try {
      await navigator.clipboard.writeText(challengeUrl);
      setCopiedChallenge(true);
      setTimeout(() => setCopiedChallenge(false), 2000);
    } catch {
      // Ignore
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
        className="w-full max-w-xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: mode.accent }}
          className="px-4 sm:px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">🧾</span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Share Your Bad Decision
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt modal"
            className="w-9 h-9 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* 2-Tab Format Switcher */}
          <div className="flex justify-center">
            <div className="inline-flex p-1.5 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setTab('receipt');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors ${
                  tab === 'receipt'
                    ? 'bg-[#18181B] text-white'
                    : 'text-[#18181B] hover:bg-zinc-100'
                }`}
              >
                🧾 Thermal Receipt
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setTab('story');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors ${
                  tab === 'story'
                    ? 'bg-[#18181B] text-white'
                    : 'text-[#18181B] hover:bg-zinc-100'
                }`}
              >
                📱 Story Card (9:16)
              </button>
            </div>
          </div>

          {/* Preview Stage */}
          <div className="flex justify-center py-2">
            {tab === 'receipt' ? (
              <div
                ref={receiptRef}
                className="w-full max-w-[360px] bg-[#FFFDF7] text-[#18181B] font-mono border-2 border-[#18181B] shadow-brutal relative px-5 py-6"
              >
                {/* Jagged top & bottom paper accent */}
                <div
                  className="h-2 w-full mb-3 opacity-80"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, #18181B 0 6px, transparent 6px 12px)',
                    height: '3px',
                  }}
                />

                <div className="text-center border-b-2 border-dashed border-zinc-400 pb-3">
                  <div className="text-xl font-black tracking-tight">WORTHIT? MART</div>
                  <div className="text-[11px] text-zinc-600 mt-0.5">
                    DEPT. OF QUESTIONABLE CHOICES
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-500 mt-2">
                    <span>{receiptMeta.code}</span>
                    <span>
                      {receiptMeta.dateStr} • {receiptMeta.timeStr}
                    </span>
                  </div>
                </div>

                {/* Item & Price */}
                <div className="py-3 border-b-2 border-dashed border-zinc-400 space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>ITEM:</span>
                    <span className="truncate max-w-[190px]">
                      {(itemName.trim() || 'IMPULSE BUY').toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs font-bold">
                    <span>MODE:</span>
                    <span>
                      {mode.emoji} {mode.label.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-black pt-1">
                    <span>TOTAL DAMAGE:</span>
                    <span>{formattedPrice}</span>
                  </div>
                </div>

                {/* Top 5 Conversions */}
                <div className="py-3 border-b-2 border-dashed border-zinc-400">
                  <div className="text-[10px] font-bold text-zinc-500 mb-2">
                    EQUIVALENT SACRIFICES:
                  </div>
                  <div className="space-y-1.5">
                    {topConversions.map((u) => (
                      <div key={u.id} className="flex items-center justify-between text-xs gap-2">
                        <span className="truncate">
                          {u.emoji} {u.title}
                        </span>
                        <span className="font-black shrink-0">×{u.qty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Guilt Verdict */}
                <div className="py-3 border-b-2 border-dashed border-zinc-400 text-center">
                  <div className="text-[10px] text-zinc-500">GUILT METER VERDICT ({score}%)</div>
                  <div className="text-sm font-black mt-0.5">{tier.label}</div>
                </div>

                {/* Decorative Barcode */}
                <div className="pt-4 flex flex-col items-center">
                  <div className="flex items-stretch justify-center gap-[2px] h-10">
                    {BARCODE_WIDTHS.map((w, idx) => (
                      <div
                        key={idx}
                        style={{ width: `${w}px` }}
                        className="bg-[#18181B] h-full"
                      />
                    ))}
                  </div>
                  <div className="text-[10px] font-bold tracking-widest mt-2 text-center">
                    NO REFUNDS ON BAD DECISIONS
                  </div>
                </div>
              </div>
            ) : (
              /* Instagram Story Card (9:16 Poster) */
              <div
                ref={storyRef}
                style={{ backgroundColor: mode.accent }}
                className="w-full max-w-[310px] aspect-[9/16] border-2 border-[#18181B] shadow-brutal-lg rounded-3xl p-5 flex flex-col justify-between text-[#18181B]"
              >
                {/* Top Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-white border-2 border-[#18181B] text-xs font-extrabold">
                    {mode.emoji} {mode.label}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#18181B] text-white text-xs font-extrabold">
                    {score}% Guilt
                  </span>
                </div>

                {/* Price Hero */}
                <div className="bg-white border-2 border-[#18181B] rounded-2xl p-4 shadow-brutal text-center">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 truncate">
                    {itemName.trim() || 'Impulse Purchase'}
                  </div>
                  <div className="text-4xl font-black tracking-tight mt-1">
                    {formattedPrice}
                  </div>
                  <div
                    style={{ backgroundColor: tier.badgeBg }}
                    className="inline-block mt-2 px-3 py-1 rounded-full border-2 border-[#18181B] text-xs font-extrabold"
                  >
                    {tier.label}
                  </div>
                </div>

                {/* Top 3 Huge Conversions */}
                <div className="space-y-2.5">
                  {topConversions.slice(0, 3).map((u) => (
                    <div
                      key={u.id}
                      className="bg-white border-2 border-[#18181B] rounded-2xl px-3.5 py-2.5 shadow-brutal-sm flex items-center gap-3"
                    >
                      <span className="text-3xl leading-none shrink-0">{u.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-lg font-black leading-none">{u.qty}</div>
                        <div className="text-xs font-bold text-zinc-700 truncate mt-0.5">
                          {u.title}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer Badge */}
                <div className="text-center">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-white border-2 border-[#18181B] text-xs font-extrabold">
                    Made with WorthIt? 💸
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <motion.button
              type="button"
              onClick={handleDownloadPng}
              disabled={isDownloading}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              style={{ backgroundColor: mode.accent }}
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm text-[#18181B] cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>
                {isDownloading
                  ? 'Rendering PNG...'
                  : `Download ${tab === 'receipt' ? 'Receipt' : 'Story'} PNG`}
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleWhatsAppShare}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCFCE7] border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 stroke-[2.5]" />
              <span>Share to WhatsApp</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleTwitterShare}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
            >
              <Share2 className="w-4 h-4 stroke-[2.5]" />
              <span>Share to X / Twitter</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleCopyLink}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5] text-emerald-400" />
                  <span>Copied! ✅</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 stroke-[2.5]" />
                  <span>Copy Roast Link</span>
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              onClick={handleCopyChallenge}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-300 text-[#18181B] border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <Swords className="w-4 h-4 stroke-[2.5]" />
              <span>{copiedChallenge ? 'Challenge Copied! ⚔️' : 'Challenge a Friend ⚔️'}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
