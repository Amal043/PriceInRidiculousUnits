import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import {
  ArrowRightLeft,
  Camera,
  Download,
  LogIn,
  LogOut,
  Pencil,
  Share2,
  Trash2,
  Trophy,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { getTodayBossMutation } from '../utils/dailyMutation';
import {
  fetchArcadeLeaderboard,
  fetchDailyLeaderboard,
  fetchLeaderboard,
  loginUser,
  logoutUser,
  processProfileImageFile,
  registerUser,
  submitScore,
  updateUserProfile,
} from '../utils/leaderboard';
import { playCoin, playPop, playPrint, playSwitch, playVictory } from '../utils/sound';
import { ACHIEVEMENT_BADGES } from '../utils/streak';
import { computeLevelFromTotalXp, getHighestMilestone } from '../utils/xpSystem';

const AVATAR_CHOICES = ['😎', '⚡', '🥟', '☕', '💪', '🩴', '🤡', '🦊', '🚀', '💸'];

export function LeaderboardModal({
  accent,
  currentUser,
  pendingScore, // { timeSeconds, badge, mutationId, mutationDate } or null
  initialTab = null, // 'profile' | 'leaderboard'
  initialBoardMode = 'speedrun', // 'speedrun' | 'arcade'
  arcadeStats = null,
  xpProfile,
  streakState,
  totalSavedInr = 0,
  currency = 'INR',
  onCurrencyToggle,
  inrPerUsd = 84,
  userLocation,
  onUserChange,
  onClearPendingScore,
  onClose,
}) {
  const todayMutation = getTodayBossMutation();
  const [mainTab, setMainTab] = useState(
    initialTab || (pendingScore ? 'leaderboard' : 'profile')
  ); // 'profile' | 'leaderboard'
  const [boardCategory, setBoardCategory] = useState(initialBoardMode); // 'speedrun' | 'arcade'
  const [boardTab, setBoardTab] = useState('all'); // 'all' | 'daily'
  const [authTab, setAuthTab] = useState('register'); // 'register' | 'login'
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState('😎');
  const [profilePic, setProfilePic] = useState(null);
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [board, setBoard] = useState([]);
  const [dailyBoard, setDailyBoard] = useState([]);
  const [arcadeBoard, setArcadeBoard] = useState([]);
  const [isLoadingBoard, setIsLoadingBoard] = useState(true);

  const [editingProfile, setEditingProfile] = useState(false);
  const [editBio, setEditBio] = useState(currentUser?.bio || '');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatar || '😎');
  const [editPic, setEditPic] = useState(currentUser?.profilePic || null);
  const [downloadingPng, setDownloadingPng] = useState(false);

  const profileCardRef = useRef(null);
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoadingBoard(true);
      if (currentUser && pendingScore) {
        const [updated, daily, arcade] = await Promise.all([
          submitScore(currentUser, pendingScore.timeSeconds, pendingScore.badge, {
            mutationId: pendingScore.mutationId || todayMutation.id,
            mutationDate: pendingScore.mutationDate || todayMutation.dateKey,
          }),
          fetchDailyLeaderboard(todayMutation.dateKey),
          fetchArcadeLeaderboard(),
        ]);
        if (active) {
          setBoard(updated);
          setDailyBoard(daily);
          setArcadeBoard(arcade);
          setIsLoadingBoard(false);
          onClearPendingScore?.();
        }
      } else {
        const [list, daily, arcade] = await Promise.all([
          fetchLeaderboard(),
          fetchDailyLeaderboard(todayMutation.dateKey),
          fetchArcadeLeaderboard(),
        ]);
        if (active) {
          setBoard(list);
          setDailyBoard(daily);
          setArcadeBoard(arcade);
          setIsLoadingBoard(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [currentUser, pendingScore, onClearPendingScore, todayMutation.dateKey, todayMutation.id]);

  const handleImageUpload = async (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await processProfileImageFile(file);
      playPop();
      if (isEdit) setEditPic(dataUrl);
      else setProfilePic(dataUrl);
    } catch (err) {
      setError(err.message || 'Could not process image.');
    }
    e.target.value = '';
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');

    let pendingRef = null;
    try {
      pendingRef = localStorage.getItem('worthit_pending_ref_v1');
    } catch {
      // Ignore
    }

    const res =
      authTab === 'register'
        ? await registerUser({
            fullName,
            username,
            email,
            password,
            avatar,
            profilePic,
            bio,
            referredBy: pendingRef,
          })
        : await loginUser({ username, password });

    if (res.error) {
      setError(res.error);
      setIsSubmitting(false);
      return;
    }

    playVictory();
    onUserChange(res.user);
    setEditAvatar(res.user.avatar || '😎');
    setEditPic(res.user.profilePic || null);
    setEditBio(res.user.bio || '');

    if (pendingScore) {
      const updated = await submitScore(res.user, pendingScore.timeSeconds, pendingScore.badge, {
        mutationId: pendingScore.mutationId || todayMutation.id,
        mutationDate: pendingScore.mutationDate || todayMutation.dateKey,
      });
      const daily = await fetchDailyLeaderboard(todayMutation.dateKey);
      setBoard(updated);
      setDailyBoard(daily);
      onClearPendingScore?.();
      setMainTab('leaderboard');
    } else {
      const [list, daily] = await Promise.all([
        fetchLeaderboard(),
        fetchDailyLeaderboard(todayMutation.dateKey),
      ]);
      setBoard(list);
      setDailyBoard(daily);
      setMainTab('profile');
    }
    setIsSubmitting(false);
  };

  const handleSaveProfileEdits = async (e) => {
    e.preventDefault();
    playVictory();
    const res = await updateUserProfile({
      avatar: editAvatar,
      profilePic: editPic,
      bio: editBio.trim().slice(0, 120),
    });
    if (res.user) {
      onUserChange(res.user);
      setEditingProfile(false);
    }
  };

  const handleLogout = () => {
    playPop();
    logoutUser();
    onUserChange(null);
  };

  const formatMoney = (inr) => {
    if (currency === 'USD') {
      return `$${Math.round(inr / inrPerUsd).toLocaleString('en-IN')}`;
    }
    return `₹${Math.round(inr).toLocaleString('en-IN')}`;
  };

  const levelInfo = computeLevelFromTotalXp(xpProfile?.totalXp || 0);
  const milestone = getHighestMilestone(levelInfo.level);

  const handleDownloadProfilePng = async () => {
    if (!profileCardRef.current || downloadingPng) return;
    setDownloadingPng(true);
    playPrint();
    try {
      const dataUrl = await toPng(profileCardRef.current, {
        pixelRatio: 2,
        backgroundColor: '#FAFAFA',
      });
      const link = document.createElement('a');
      link.download = `worthit-profile-${(currentUser?.username || 'saver').toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
      playCoin();
    } catch {
      // Ignore
    }
    setDownloadingPng(false);
  };

  const handleShareProfileWhatsApp = () => {
    if (!currentUser) return;
    playPop();
    const shareUrl = `${window.location.origin}/?ref=${encodeURIComponent(currentUser.username)}`;
    const msg =
      `🪪 *My WorthIt? Saver Profile*\n` +
      `${currentUser.avatar} *${currentUser.username}* — Lv.${levelInfo.level} (${milestone.title})\n` +
      `🔥 Streak: ${streakState?.streakDays || 0} Days\n` +
      `🛡️ Total Saved: ${formatMoney(totalSavedInr)}\n` +
      `⚔️ Duels: ${xpProfile?.duelWins || 0}W – ${xpProfile?.duelLosses || 0}L\n\n` +
      `Check your impulse willpower here:\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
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
          style={{ backgroundColor: accent }}
          className="px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 stroke-[2.5] text-[#18181B]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#18181B]">
              {currentUser ? `${currentUser.username}'s Profile` : 'Create WorthIt? Profile'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {currentUser && (
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Profile Modal"
              className="w-8 h-8 rounded-xl bg-white border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Logged-in 2-Tab Navigation: My Profile | Leaderboard */}
        {currentUser && (
          <div className="px-4 pt-3 pb-2 border-b-2 border-[#18181B] bg-white flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSwitch();
                setMainTab('profile');
              }}
              style={mainTab === 'profile' ? { backgroundColor: accent } : undefined}
              className={`flex-1 py-1.5 rounded-xl text-xs sm:text-sm font-black border-2 inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                mainTab === 'profile'
                  ? 'border-[#18181B] shadow-brutal-sm text-[#18181B]'
                  : 'border-transparent text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <User className="w-4 h-4" />
              <span>My Profile</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSwitch();
                setMainTab('leaderboard');
              }}
              style={mainTab === 'leaderboard' ? { backgroundColor: accent } : undefined}
              className={`flex-1 py-1.5 rounded-xl text-xs sm:text-sm font-black border-2 inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                mainTab === 'leaderboard'
                  ? 'border-[#18181B] shadow-brutal-sm text-[#18181B]'
                  : 'border-transparent text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Leaderboard</span>
            </button>
          </div>
        )}

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Currency Preference Toggle inside Profile */}
          {onCurrencyToggle && (!currentUser || mainTab === 'profile') && (
            <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-black text-[#18181B]">Display Currency</div>
                <div className="text-[11px] font-bold text-zinc-500">
                  Converts all prices &amp; stats sitewide (Default: ₹ INR)
                </div>
              </div>
              <button
                type="button"
                onClick={onCurrencyToggle}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FAFAFA] border-2 border-[#18181B] shadow-brutal-sm font-black text-xs cursor-pointer"
              >
                <span
                  className={`px-2 py-0.5 rounded-full transition-colors ${
                    currency === 'INR' ? 'bg-[#18181B] text-white' : 'text-zinc-500'
                  }`}
                >
                  ₹ INR
                </span>
                <ArrowRightLeft className="w-3.5 h-3.5 text-zinc-500" />
                <span
                  className={`px-2 py-0.5 rounded-full transition-colors ${
                    currency === 'USD' ? 'bg-[#18181B] text-white' : 'text-zinc-500'
                  }`}
                >
                  $ USD
                </span>
              </button>
            </div>
          )}

          {!currentUser ? (
            /* Auth Gate (Register with Custom Profile Pic & Avatar, or Login) */
            <div className="space-y-4">
              {pendingScore && (
                <div
                  style={{ backgroundColor: accent }}
                  className="rounded-2xl border-2 border-[#18181B] shadow-brutal-sm p-3 text-center font-extrabold text-sm"
                >
                  🏆 You clocked <span className="underline">{pendingScore.timeSeconds.toFixed(2)}s</span>!
                  Create your Profile to claim your rank.
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white border-2 border-[#18181B]">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setAuthTab('register');
                    setError('');
                  }}
                  style={authTab === 'register' ? { backgroundColor: accent } : undefined}
                  className={`py-2 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                    authTab === 'register' ? 'border-2 border-[#18181B] shadow-brutal-sm' : 'text-zinc-500'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setAuthTab('login');
                    setError('');
                  }}
                  style={authTab === 'login' ? { backgroundColor: accent } : undefined}
                  className={`py-2 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                    authTab === 'login' ? 'border-2 border-[#18181B] shadow-brutal-sm' : 'text-zinc-500'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authTab === 'register' && (
                  <div className="rounded-2xl bg-white border-2 border-[#18181B] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: accent }}
                          className="w-16 h-16 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center overflow-hidden text-3xl shrink-0"
                        >
                          {profilePic ? (
                            <img
                              src={profilePic}
                              alt="Custom profile"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            avatar
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-black text-[#18181B]">
                            Avatar / Custom Photo
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={(e) => handleImageUpload(e, false)}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FAFAFA] hover:bg-amber-50 border-2 border-[#18181B] text-[11px] font-black cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>{profilePic ? 'Change Photo' : 'Upload Photo'}</span>
                            </button>
                            {profilePic && (
                              <button
                                type="button"
                                onClick={() => setProfilePic(null)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-rose-100 border-2 border-[#18181B] text-[11px] font-black text-rose-700 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                        Or Pick Avatar Badge
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {AVATAR_CHOICES.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => {
                              playPop();
                              setAvatar(em);
                            }}
                            style={avatar === em && !profilePic ? { backgroundColor: accent } : undefined}
                            className={`w-9 h-9 rounded-xl border-2 border-[#18181B] text-lg flex items-center justify-center cursor-pointer ${
                              avatar === em && !profilePic ? 'shadow-brutal-sm scale-105' : 'bg-[#FAFAFA]'
                            }`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {authTab === 'register' && (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setError('');
                      }}
                      placeholder="e.g. Amal Srivastava"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                    {authTab === 'register' ? 'Username *' : 'Username or Recovery Email'}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError('');
                    }}
                    placeholder={
                      authTab === 'register' ? 'e.g. ImpulseKing' : 'Username or your@email.com'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none"
                  />
                </div>

                {authTab === 'register' && (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                      Recovery Email (Optional — keeps your account safe if lost)
                    </label>
                    <input
                      type="email"
                      maxLength={100}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                      }}
                      placeholder="e.g. you@gmail.com (optional)"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] bg-white font-bold text-sm focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                    Password *
                  </label>
                  <div className="flex items-center rounded-xl border-2 border-[#18181B] bg-white pr-2">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      placeholder="At least 4 characters"
                      className="w-full px-3.5 py-2.5 bg-transparent font-bold text-sm focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="px-2 py-1 text-[11px] font-black text-zinc-600 hover:text-[#18181B] cursor-pointer shrink-0"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {authTab === 'login' && (
                  <p className="text-[11px] font-bold text-zinc-600">
                    💡 Forgot your username? You can sign in using the optional recovery email you linked at signup.
                  </p>
                )}

                {authTab === 'register' && (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 mb-1">
                      Profile Bio / Motto (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="e.g. Saving for Goa trip, resisting 24/7"
                      className="w-full px-3.5 py-2 rounded-xl border-2 border-[#18181B] bg-white font-bold text-xs focus:outline-none"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-xs font-extrabold text-rose-600 bg-rose-50 border-2 border-rose-500 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                  style={{ backgroundColor: accent }}
                  className="w-full py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-sm text-[#18181B] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting
                    ? 'Connecting...'
                    : authTab === 'register'
                      ? 'Create My Profile 🚀'
                      : 'Login to Profile 🔓'}
                </motion.button>
              </form>
            </div>
          ) : mainTab === 'profile' ? (
            /* MY PROFILE TAB (Shareable Card + Edit + PNG Download + WhatsApp Share) */
            <div className="space-y-4">
              {/* Shareable Profile Card */}
              <div
                ref={profileCardRef}
                className="rounded-3xl bg-white border-2 border-[#18181B] shadow-brutal p-4 sm:p-5 space-y-4"
              >
                {/* Top Identity */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      style={{ backgroundColor: accent }}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center overflow-hidden text-4xl shrink-0"
                    >
                      {currentUser.profilePic ? (
                        <img
                          src={currentUser.profilePic}
                          alt={currentUser.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        currentUser.avatar || '😎'
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-lg sm:text-xl font-black text-[#18181B] truncate">
                          {currentUser.username}
                        </h4>
                        <span
                          style={{ backgroundColor: accent }}
                          className="px-2 py-0.5 rounded-full border border-[#18181B] text-[10px] font-black"
                        >
                          {milestone.badge} Lv.{levelInfo.level}
                        </span>
                      </div>
                      <div className="text-xs font-extrabold text-zinc-600 mt-0.5">
                        {currentUser.fullName ? `${currentUser.fullName} • ` : ''}
                        {milestone.title}
                        {userLocation?.city ? ` • 📍 ${userLocation.city}` : ''}
                      </div>
                      {currentUser.maskedEmail && (
                        <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
                          🛡️ Recovery linked: {currentUser.maskedEmail}
                        </div>
                      )}
                      {currentUser.bio && (
                        <p className="text-xs font-bold text-zinc-700 italic mt-1 break-words">
                          &ldquo;{currentUser.bio}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* XP Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-black">
                    <span>⚡ {xpProfile?.totalXp?.toLocaleString('en-IN') || 0} Total XP</span>
                    <span className="text-zinc-500">
                      {levelInfo.isMaxLevel
                        ? 'MAX LV.100'
                        : `${levelInfo.xpIntoLevel}/${levelInfo.xpForNext} XP to Lv.${levelInfo.level + 1}`}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-zinc-100 border-2 border-[#18181B] overflow-hidden">
                    <div
                      style={{
                        width: `${Math.max(5, levelInfo.progressPct)}%`,
                        backgroundColor: accent,
                      }}
                      className="h-full border-r-2 border-[#18181B]"
                    />
                  </div>
                </div>

                {/* Key Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-2.5 text-center">
                    <div className="text-[10px] font-black text-zinc-500 uppercase">Saved</div>
                    <div className="text-sm font-black text-emerald-700 mt-0.5">
                      {formatMoney(totalSavedInr)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-2.5 text-center">
                    <div className="text-[10px] font-black text-zinc-500 uppercase">Streak</div>
                    <div className="text-sm font-black text-[#18181B] mt-0.5">
                      🔥 {streakState?.streakDays || 0}d
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-2.5 text-center">
                    <div className="text-[10px] font-black text-zinc-500 uppercase">Duels</div>
                    <div className="text-sm font-black text-[#18181B] mt-0.5">
                      ⚔️ {xpProfile?.duelWins || 0}W-{xpProfile?.duelLosses || 0}L
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-2.5 text-center">
                    <div className="text-[10px] font-black text-zinc-500 uppercase">Resists</div>
                    <div className="text-sm font-black text-[#18181B] mt-0.5">
                      🫡 {streakState?.totalResists || 0}
                    </div>
                  </div>
                </div>

                {/* Play & Save Gaming Strip */}
                <div className="rounded-2xl bg-[#FAFAFA] border-2 border-[#18181B] p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span>
                    🎮 Play &amp; Save Total:{' '}
                    <span className="text-emerald-700 font-black">
                      {formatMoney(arcadeStats?.totalArcadeSavedInr || 0)}
                    </span>
                  </span>
                  <span className="text-zinc-600">
                    Best: {formatMoney(arcadeStats?.bestRoundSavedInr || 0)} • x
                    {arcadeStats?.bestCombo || 1} Combo • {arcadeStats?.gamesPlayed || 0} Games
                  </span>
                </div>

                {/* Badges Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t-2 border-dashed border-zinc-200">
                  <div className="flex flex-wrap gap-1.5">
                    {ACHIEVEMENT_BADGES.filter((b) => streakState?.badges?.includes(b.id)).map(
                      (b) => (
                        <span
                          key={b.id}
                          style={{ backgroundColor: accent }}
                          className="px-2 py-0.5 rounded-full border border-[#18181B] text-[10px] font-black"
                        >
                          {b.emoji} {b.title}
                        </span>
                      )
                    )}
                    {(!streakState?.badges || streakState.badges.length === 0) && (
                      <span className="text-[11px] font-bold text-zinc-500">
                        Resist impulses to unlock profile badges!
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-black text-zinc-400">WorthIt? ID</span>
                </div>
              </div>

              {/* Action Buttons: Download PNG, Share WhatsApp, Edit Profile */}
              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  disabled={downloadingPng}
                  onClick={handleDownloadProfilePng}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  style={{ backgroundColor: accent }}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>{downloadingPng ? 'Exporting...' : 'Download PNG'}</span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={handleShareProfileWhatsApp}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-400 border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
                >
                  <Share2 className="w-4 h-4 stroke-[2.5]" />
                  <span>Share WhatsApp</span>
                </motion.button>

                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setEditAvatar(currentUser.avatar || '😎');
                    setEditPic(currentUser.profilePic || null);
                    setEditBio(currentUser.bio || '');
                    setEditingProfile((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              </div>

              {/* Edit Profile Form */}
              {editingProfile && (
                <form
                  onSubmit={handleSaveProfileEdits}
                  className="rounded-2xl bg-white border-2 border-[#18181B] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={editFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => handleImageUpload(e, true)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => editFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAFAFA] border-2 border-[#18181B] text-xs font-black cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Upload Custom Photo</span>
                    </button>
                    {editPic && (
                      <button
                        type="button"
                        onClick={() => setEditPic(null)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-100 border-2 border-[#18181B] text-xs font-black text-rose-700 cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_CHOICES.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => {
                          playPop();
                          setEditAvatar(em);
                        }}
                        style={editAvatar === em ? { backgroundColor: accent } : undefined}
                        className={`w-8 h-8 rounded-lg border-2 border-[#18181B] text-base flex items-center justify-center cursor-pointer ${
                          editAvatar === em ? 'shadow-brutal-sm' : 'bg-[#FAFAFA]'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    maxLength={120}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Your anti-impulse motto..."
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] bg-[#FAFAFA] text-xs font-bold focus:outline-none"
                  />

                  <button
                    type="submit"
                    style={{ backgroundColor: accent }}
                    className="w-full py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer"
                  >
                    Save Profile Changes ✅
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* LEADERBOARD TAB */
            <div className="space-y-3">
              {/* Leaderboard Section Switcher: Speedrun Boss vs Fruit-Crush Savers */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm">
                <button
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setBoardCategory('speedrun');
                  }}
                  style={boardCategory === 'speedrun' ? { backgroundColor: accent } : undefined}
                  className={`py-1.5 px-2 rounded-xl text-xs font-black cursor-pointer ${
                    boardCategory === 'speedrun'
                      ? 'border-2 border-[#18181B] text-[#18181B]'
                      : 'text-zinc-500 hover:bg-zinc-100'
                  }`}
                >
                  ⏱️ Speedrun Boss
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setBoardCategory('arcade');
                  }}
                  style={boardCategory === 'arcade' ? { backgroundColor: accent } : undefined}
                  className={`py-1.5 px-2 rounded-xl text-xs font-black cursor-pointer ${
                    boardCategory === 'arcade'
                      ? 'border-2 border-[#18181B] text-[#18181B]'
                      : 'text-zinc-500 hover:bg-zinc-100'
                  }`}
                >
                  🎮 Play &amp; Save Savers
                </button>
              </div>

              {boardCategory === 'arcade' ? (
                /* FRUIT-CRUSH ARCADE LEADERBOARD */
                (() => {
                  const arcadeRankIdx = currentUser
                    ? arcadeBoard.findIndex(
                        (r) => r.id === currentUser.id || r.username === currentUser.username
                      )
                    : -1;

                  if (isLoadingBoard) {
                    return (
                      <div className="py-8 text-center text-sm font-extrabold text-zinc-600 animate-pulse">
                        Loading Play &amp; Save Savers...
                      </div>
                    );
                  }

                  if (arcadeBoard.length === 0) {
                    return (
                      <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-6 text-center space-y-2">
                        <div className="text-4xl">🎮</div>
                        <div className="text-base font-black text-[#18181B]">
                          No Play &amp; Save Scores Yet!
                        </div>
                        <p className="text-xs font-bold text-zinc-600">
                          Click &ldquo;Play &amp; Save 🎮&rdquo; on any unit card, slash flying
                          impulses for 15s, and claim the #1 Play &amp; Save spot!
                        </p>
                      </div>
                    );
                  }

                  return (
                    <>
                      {arcadeRankIdx >= 0 && (
                        <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs sm:text-sm font-extrabold">
                            Your Arcade Rank: <span className="text-base">#{arcadeRankIdx + 1}</span>
                          </div>
                          <div className="text-xs font-bold text-zinc-600">
                            {arcadeRankIdx === 0
                              ? '👑 #1 Play & Save Champion!'
                              : `Save ${formatMoney(
                                  Math.max(
                                    0,
                                    (arcadeBoard[arcadeRankIdx - 1].totalArcadeSavedInr || 0) -
                                      (arcadeBoard[arcadeRankIdx].totalArcadeSavedInr || 0)
                                  )
                                )} more to pass #${arcadeRankIdx}!`}
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        {arcadeBoard.map((row, idx) => {
                          const isMe =
                            currentUser &&
                            (row.id === currentUser.id || row.username === currentUser.username);
                          const medal =
                            idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

                          return (
                            <div
                              key={`${row.id}-${row.username}-arcade`}
                              style={isMe ? { backgroundColor: accent } : undefined}
                              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border-2 border-[#18181B] ${
                                isMe ? 'shadow-brutal-sm' : 'bg-white'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-7 text-center font-black text-sm shrink-0">
                                  {medal}
                                </span>
                                <span className="text-xl shrink-0">{row.avatar || '🎮'}</span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-extrabold text-sm truncate">
                                      {row.username}
                                    </span>
                                    {isMe && (
                                      <span className="px-1.5 py-0.5 rounded-full bg-[#18181B] text-white text-[10px] font-extrabold">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] font-bold text-zinc-600 truncate">
                                    Best: {formatMoney(row.bestRoundSavedInr || 0)} • x
                                    {row.bestCombo || 1} Combo • {row.gamesPlayed || 1} games
                                  </div>
                                </div>
                              </div>

                              <div className="font-mono font-black text-sm sm:text-base text-emerald-700 shrink-0">
                                {formatMoney(row.totalArcadeSavedInr || 0)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex p-1 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          playSwitch();
                          setBoardTab('all');
                        }}
                        style={boardTab === 'all' ? { backgroundColor: accent } : undefined}
                        className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                          boardTab === 'all' ? 'border-2 border-[#18181B]' : 'text-zinc-500'
                        }`}
                      >
                        🏆 All-Time
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSwitch();
                          setBoardTab('daily');
                        }}
                        style={boardTab === 'daily' ? { backgroundColor: accent } : undefined}
                        className={`px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                          boardTab === 'daily' ? 'border-2 border-[#18181B]' : 'text-zinc-500'
                        }`}
                      >
                        ⚡ Today&apos;s Mutation
                      </button>
                    </div>

                    <span className="text-[11px] font-extrabold text-zinc-600">
                      {todayMutation.emoji} {todayMutation.title}
                    </span>
                  </div>

                  {(() => {
                    const activeList = boardTab === 'daily' ? dailyBoard : board;
                    const activeRankIdx = currentUser
                      ? activeList.findIndex(
                          (r) => r.id === currentUser.id || r.username === currentUser.username
                        )
                      : -1;

                    if (isLoadingBoard) {
                      return (
                        <div className="py-8 text-center text-sm font-extrabold text-zinc-600 animate-pulse">
                          Loading Leaderboard...
                        </div>
                      );
                    }

                    if (activeList.length === 0) {
                      return (
                        <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm p-6 text-center space-y-2">
                          <div className="text-4xl">
                            {boardTab === 'daily' ? todayMutation.emoji : '🏁'}
                          </div>
                          <div className="text-base font-black text-[#18181B]">
                            {boardTab === 'daily'
                              ? `No ${todayMutation.title} Times Today!`
                              : 'No Speedrun Times Yet!'}
                          </div>
                          <p className="text-xs font-bold text-zinc-600">
                            Catch the 10-stage &ldquo;Surprise Me 🎲&rdquo; boss to claim{' '}
                            {boardTab === 'daily' ? "today's Daily Champion crown" : 'the #1 spot'}.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <>
                        {activeRankIdx >= 0 && (
                          <div className="rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-sm px-4 py-2.5 flex items-center justify-between gap-2">
                            <div className="text-xs sm:text-sm font-extrabold">
                              Your Rank: <span className="text-base">#{activeRankIdx + 1}</span>
                            </div>
                            <div className="text-xs font-bold text-zinc-600">
                              {activeRankIdx === 0
                                ? boardTab === 'daily'
                                  ? "👑 Today's Daily Champion!"
                                  : '👑 You are #1! Undisputed Boss!'
                                : `Beat #${activeRankIdx} (${activeList[activeRankIdx - 1].bestTime.toFixed(2)}s) to climb!`}
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          {activeList.map((row, idx) => {
                            const isMe =
                              currentUser &&
                              (row.id === currentUser.id || row.username === currentUser.username);
                            const medal =
                              idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

                            return (
                              <div
                                key={`${row.id}-${row.username}`}
                                style={isMe ? { backgroundColor: accent } : undefined}
                                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border-2 border-[#18181B] ${
                                  isMe ? 'shadow-brutal-sm' : 'bg-white'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-7 text-center font-black text-sm shrink-0">
                                    {medal}
                                  </span>
                                  <span className="text-xl shrink-0">{row.avatar}</span>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-extrabold text-sm truncate">
                                        {row.username}
                                      </span>
                                      {idx === 0 && boardTab === 'daily' && (
                                        <span className="px-1.5 py-0.5 rounded-full bg-amber-300 border border-[#18181B] text-[9px] font-black">
                                          👑 DAILY CHAMP
                                        </span>
                                      )}
                                      {isMe && (
                                        <span className="px-1.5 py-0.5 rounded-full bg-[#18181B] text-white text-[10px] font-extrabold">
                                          YOU
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] font-bold text-zinc-600 truncate">
                                      {row.badge}
                                    </div>
                                  </div>
                                </div>

                                <div className="font-mono font-black text-sm sm:text-base shrink-0">
                                  {row.bestTime.toFixed(2)}s
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
