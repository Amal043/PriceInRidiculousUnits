import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Download, HeartCrack, X } from 'lucide-react';
import { playPrint, playVictory } from '../utils/sound';

export function BreakupLetterModal({
  currentUser,
  itemName,
  numericPrice,
  priceInInr,
  currency,
  accent,
  onSaveMoney,
  onClose,
}) {
  const [isDownloading, setIsDownloading] = useState(false);
  const letterRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;
  const cleanItem = itemName.trim() || 'this Mystery Impulse';
  const recipient = currentUser?.username || 'Dear Spender';
  const chais = Math.max(1, Math.round(priceInInr / 15)).toLocaleString('en-IN');

  const handleDownload = async () => {
    if (!letterRef.current || isDownloading) return;
    setIsDownloading(true);
    try {
      playPrint();
      const dataUrl = await toPng(letterRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = 'worthit-breakup-letter.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export letter:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleWinBack = () => {
    playVictory();
    if (priceInInr > 0) onSaveMoney(priceInInr);
    onClose();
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
            <HeartCrack className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Breakup Letter From Your Bank
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Breakup Letter"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Exportable Paper Letter */}
          <div
            ref={letterRef}
            className="rounded-2xl bg-[#FFFDF7] border-2 border-[#18181B] shadow-brutal p-5 sm:p-6 space-y-3 text-[#18181B] relative"
            style={{
              backgroundImage:
                'repeating-linear-gradient(transparent, transparent 27px, rgba(56, 189, 248, 0.22) 28px)',
            }}
          >
            <div className="flex items-center justify-between border-b-2 border-rose-300 pb-2">
              <span className="text-xs font-mono font-black uppercase text-rose-600">
                OFFICIAL NOTICE OF SEPARATION
              </span>
              <span className="text-xl">💔</span>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm font-bold leading-7">
              <p>Dear {recipient},</p>
              <p>
                We need to talk. I tried to stay strong through the 2 AM Zomato orders and the
                random Blinkit carts. But{' '}
                <span className="px-1.5 py-0.5 rounded bg-rose-100 border border-[#18181B] font-black">
                  {formattedPrice} for {cleanItem}
                </span>{' '}
                is the final straw.
              </p>
              <p>
                Do you realize that&apos;s{' '}
                <span className="underline decoration-2">{chais} Tapri Chais</span> you&apos;re
                throwing away just for 48 hours of dopamine?
              </p>
              <p>
                I deserve someone who respects compound interest. I&apos;m leaving you for a Fixed
                Deposit. Don&apos;t call my UPI PIN.
              </p>
              <p className="pt-2 font-black italic text-right">
                — Forever Exhausted,
                <br />
                Your Savings Account 💸
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <motion.button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ scale: 0.96 }}
              style={{ backgroundColor: accent }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm text-[#18181B] cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>{isDownloading ? 'Saving...' : 'Download Letter PNG 📸'}</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleWinBack}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm font-black text-xs sm:text-sm text-[#18181B] cursor-pointer"
            >
              <span>Win Me Back (Save {formattedPrice}) 💌</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
