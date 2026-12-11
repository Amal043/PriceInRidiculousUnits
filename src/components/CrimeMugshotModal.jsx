import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Download, Upload, X } from 'lucide-react';
import { playPop, playPrint } from '../utils/sound';

const MUGSHOT_EMOJIS = ['😎', '🤡', '😈', '😭', '🤠', '🥸', '🦊', '👽'];

const CRIMES = [
  {
    id: 'delusion',
    label: 'First-Degree Delusion',
    sentence: '30 Days of Hostel Mess Food & Zero Zomato',
  },
  {
    id: '3am',
    label: '3 AM Cart Felony',
    sentence: 'Mandatory Wi-Fi Curfew After 11:30 PM',
  },
  {
    id: 'sale',
    label: 'Sale-Tag Gullibility',
    sentence: 'Banned From Clicking "50% OFF" Banners for 6 Months',
  },
  {
    id: 'emi',
    label: 'EMI Recklessness',
    sentence: '200 Hours of Staring at Your Bank Passbook',
  },
];

export function CrimeMugshotModal({
  currentUser,
  itemName,
  numericPrice,
  priceInInr,
  currency,
  topUnit,
  accent,
  onClose,
}) {
  const [suspectName, setSuspectName] = useState(
    currentUser?.username || 'Anonymous Spender'
  );
  const [avatarEmoji, setAvatarEmoji] = useState(currentUser?.avatar || '🤡');
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [crimeItem, setCrimeItem] = useState(itemName.trim() || 'Mystery Impulse');
  const [crimeId, setCrimeId] = useState('delusion');
  const [isDownloading, setIsDownloading] = useState(false);

  const mugshotRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const activeCrime = CRIMES.find((c) => c.id === crimeId) || CRIMES[0];
  const sym = currency === 'INR' ? '₹' : '$';
  const formattedPrice = `${sym}${Math.round(numericPrice).toLocaleString('en-IN')}`;

  const topEquivalent = useMemo(() => {
    if (!topUnit) return `${Math.round(priceInInr / 15)} Tapri Chais`;
    const qty = Math.round(priceInInr / topUnit.priceInr);
    return `${qty.toLocaleString('en-IN')} ${topUnit.title}`;
  }, [topUnit, priceInInr]);

  const caseNumber = useMemo(
    () => `CASE #WRTH-${Math.max(101, Math.round(priceInInr) % 899 + 100)}`,
    [priceInInr]
  );

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!validTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        playPop();
        setUploadedPhoto(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = async () => {
    if (!mugshotRef.current || isDownloading) return;
    setIsDownloading(true);
    try {
      playPop();
      playPrint();
      const dataUrl = await toPng(mugshotRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = 'worthit-mugshot.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export mugshot:', err);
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
        className="w-full max-w-2xl bg-[#FAFAFA] border-2 border-[#18181B] rounded-3xl shadow-brutal-lg overflow-hidden my-auto max-h-[94vh] flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">📸</span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              Impulse Crime Mugshot Generator
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mugshot Generator"
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left Controls */}
          <div className="md:col-span-5 space-y-3">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                Suspect Name
              </label>
              <input
                type="text"
                value={suspectName}
                onChange={(e) => setSuspectName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] bg-white font-bold text-xs sm:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                Worst Impulse Item
              </label>
              <input
                type="text"
                value={crimeItem}
                onChange={(e) => setCrimeItem(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] bg-white font-bold text-xs sm:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                Crime Category
              </label>
              <select
                value={crimeId}
                onChange={(e) => {
                  playPop();
                  setCrimeId(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] bg-white font-bold text-xs sm:text-sm focus:outline-none"
              >
                {CRIMES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1.5">
                Mugshot Avatar / Photo
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {MUGSHOT_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      playPop();
                      setUploadedPhoto(null);
                      setAvatarEmoji(em);
                    }}
                    style={!uploadedPhoto && avatarEmoji === em ? { backgroundColor: accent } : undefined}
                    className={`w-8 h-8 rounded-lg border-2 border-[#18181B] text-base flex items-center justify-center cursor-pointer ${
                      !uploadedPhoto && avatarEmoji === em ? 'shadow-brutal-sm' : 'bg-white'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-zinc-100 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{uploadedPhoto ? 'Change Photo' : 'Upload Suspect Photo'}</span>
              </button>
            </div>
          </div>

          {/* Right: Live Police Lineup Mugshot Card */}
          <div className="md:col-span-7 flex flex-col items-center space-y-3">
            <div
              ref={mugshotRef}
              className="w-full max-w-[350px] bg-[#E4E4E7] border-2 border-[#18181B] rounded-2xl shadow-brutal-lg overflow-hidden relative p-4"
            >
              {/* Police Lineup Height Lines */}
              <div className="relative bg-[#F4F4F5] border-2 border-[#18181B] rounded-xl p-4 pt-3 pb-2 overflow-hidden">
                {[`6'2"`, `6'0"`, `5'10"`, `5'8"`, `5'6"`].map((h, i) => (
                  <div
                    key={h}
                    className="flex items-center gap-2 border-b border-zinc-400/70 py-1.5 text-[9px] font-mono font-bold text-zinc-500"
                  >
                    <span>{h}</span>
                  </div>
                ))}

                {/* Suspect Avatar/Photo centered over height lines */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {uploadedPhoto ? (
                    <img
                      src={uploadedPhoto}
                      alt="Suspect"
                      className="w-24 h-24 object-cover rounded-2xl border-2 border-[#18181B] shadow-brutal"
                    />
                  ) : (
                    <div
                      style={{ backgroundColor: accent }}
                      className="w-24 h-24 rounded-2xl border-2 border-[#18181B] shadow-brutal flex items-center justify-center text-6xl"
                    >
                      {avatarEmoji}
                    </div>
                  )}
                </div>

                {/* Slammed Red Guilty Stamp */}
                <div className="absolute top-3 right-2 -rotate-12 px-2.5 py-1 rounded-lg bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-sm text-[10px] font-black tracking-wider uppercase">
                  GUILTY OF IMPULSE
                </div>
              </div>

              {/* Black & White Chalkboard Placard */}
              <div className="mt-3 bg-[#18181B] text-white border-2 border-[#18181B] rounded-xl p-3.5 font-mono space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-zinc-400 border-b border-zinc-700 pb-1">
                  <span>WORTHIT? PD</span>
                  <span>{caseNumber}</span>
                </div>

                <div className="text-sm font-black tracking-wide truncate">
                  SUSPECT: {(suspectName || 'ANONYMOUS').toUpperCase()}
                </div>
                <div className="text-xs font-bold text-amber-300">
                  CHARGE: {activeCrime.label.toUpperCase()}
                </div>
                <div className="text-xs text-zinc-200">
                  DAMAGES: <span className="font-black text-rose-400">{formattedPrice}</span> (
                  {crimeItem || 'Impulse'})
                </div>
                <div className="text-[11px] text-zinc-400">
                  EQUIVALENT: {topEquivalent}
                </div>
                <div className="pt-1 border-t border-zinc-700 text-[11px] text-emerald-300 font-bold leading-snug">
                  SENTENCE: {activeCrime.sentence}
                </div>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              style={{ backgroundColor: accent }}
              className="w-full max-w-[350px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm text-[#18181B] cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>{isDownloading ? 'Rendering...' : 'Download Mugshot PNG 📸'}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
