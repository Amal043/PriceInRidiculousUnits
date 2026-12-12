import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRightLeft,
  PhoneCall,
  Plus,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BrokeOMeterLeaderboard } from './components/BrokeOMeterLeaderboard';
import { CartBuilderStrip } from './components/CartBuilderStrip';
import { ConversionCard } from './components/ConversionCard';
import { CoolingVaultModal, getCoolingVaultItems } from './components/CoolingVaultModal';
import { DailyDilemmaCard } from './components/DailyDilemmaCard';
import { DangerZoneBanner } from './components/DangerZoneBanner';
import { DreamGoalBar } from './components/DreamGoalBar';
import { EconomyTicker } from './components/EconomyTicker';
import { GravityMeltdown } from './components/GravityMeltdown';
import { GuiltMeter } from './components/GuiltMeter';
import { IndiaImpulseFeed } from './components/IndiaImpulseFeed';
import { IstClockBadge } from './components/IstClockBadge';
import { KidneyRateBadge } from './components/KidneyRateBadge';
import { LifeCostConverter } from './components/LifeCostConverter';
import { RunawaySurpriseButton } from './components/RunawaySurpriseButton';
import { SerialModeEffect } from './components/SerialModeEffect';
import { SkinSwitcher } from './components/SkinSwitcher';
import { SurpriseRevealOverlay } from './components/SurpriseRevealOverlay';
import { TimeTravelCard } from './components/TimeTravelCard';
import { WalletMascot } from './components/WalletMascot';
import { WorthItChatbot } from './components/WorthItChatbot';

const ArenaHubModal = lazy(() =>
  import('./components/ArenaHubModal').then((m) => ({ default: m.ArenaHubModal }))
);
const BattleModeModal = lazy(() =>
  import('./components/BattleModeModal').then((m) => ({ default: m.BattleModeModal }))
);
const BreakupLetterModal = lazy(() =>
  import('./components/BreakupLetterModal').then((m) => ({ default: m.BreakupLetterModal }))
);
const BrokeDateModal = lazy(() =>
  import('./components/BrokeDateModal').then((m) => ({ default: m.BrokeDateModal }))
);
const CrimeMugshotModal = lazy(() =>
  import('./components/CrimeMugshotModal').then((m) => ({ default: m.CrimeMugshotModal }))
);
const CustomImpulseModal = lazy(() =>
  import('./components/CustomImpulseModal').then((m) => ({ default: m.CustomImpulseModal }))
);
const CustomUnitModal = lazy(() =>
  import('./components/CustomUnitModal').then((m) => ({ default: m.CustomUnitModal }))
);
const DailyLootModal = lazy(() =>
  import('./components/DailyLootModal').then((m) => ({ default: m.DailyLootModal }))
);
const FakeUpdateOverlay = lazy(() =>
  import('./components/FakeUpdateOverlay').then((m) => ({ default: m.FakeUpdateOverlay }))
);
const FreeDeliveryTrapModal = lazy(() =>
  import('./components/FreeDeliveryTrapModal').then((m) => ({ default: m.FreeDeliveryTrapModal }))
);
const FriendRouletteModal = lazy(() =>
  import('./components/FriendRouletteModal').then((m) => ({ default: m.FriendRouletteModal }))
);
const GravitySeesawModal = lazy(() =>
  import('./components/GravitySeesawModal').then((m) => ({ default: m.GravitySeesawModal }))
);
const GroupPollModal = lazy(() =>
  import('./components/GroupPollModal').then((m) => ({ default: m.GroupPollModal }))
);
const HostelSquadModal = lazy(() =>
  import('./components/HostelSquadModal').then((m) => ({ default: m.HostelSquadModal }))
);
const ImpulseKundaliModal = lazy(() =>
  import('./components/ImpulseKundaliModal').then((m) => ({ default: m.ImpulseKundaliModal }))
);
const IncomingCallModal = lazy(() =>
  import('./components/IncomingCallModal').then((m) => ({ default: m.IncomingCallModal }))
);
const LeaderboardModal = lazy(() =>
  import('./components/LeaderboardModal').then((m) => ({ default: m.LeaderboardModal }))
);
const LevelUpSpinModal = lazy(() =>
  import('./components/LevelUpSpinModal').then((m) => ({ default: m.LevelUpSpinModal }))
);
const LocationUnlockModal = lazy(() =>
  import('./components/LocationUnlockModal').then((m) => ({ default: m.LocationUnlockModal }))
);
const MathLockModal = lazy(() =>
  import('./components/MathLockModal').then((m) => ({ default: m.MathLockModal }))
);
const NeedItCaptchaModal = lazy(() =>
  import('./components/NeedItCaptchaModal').then((m) => ({ default: m.NeedItCaptchaModal }))
);
const PaydaySniperModal = lazy(() =>
  import('./components/PaydaySniperModal').then((m) => ({ default: m.PaydaySniperModal }))
);
const PhysicsPitModal = lazy(() =>
  import('./components/PhysicsPitModal').then((m) => ({ default: m.PhysicsPitModal }))
);
const PolygraphModal = lazy(() =>
  import('./components/PolygraphModal').then((m) => ({ default: m.PolygraphModal }))
);
const RegretWrappedModal = lazy(() =>
  import('./components/RegretWrappedModal').then((m) => ({ default: m.RegretWrappedModal }))
);
const ShareReceiptModal = lazy(() =>
  import('./components/ShareReceiptModal').then((m) => ({ default: m.ShareReceiptModal }))
);
const WelcomeGuideModal = lazy(() =>
  import('./components/WelcomeGuideModal').then((m) => ({ default: m.WelcomeGuideModal }))
);
import { INR_PER_USD, MODES, QUICK_CHIPS, SECRET_MODE, SURPRISE_PRESETS } from './data/units';
import {
  fetchArenaAnnouncements,
  hitWeeklyRaid,
  postArenaAnnouncement,
  syncXpToServer,
} from './utils/arenaApi';
import { getSavedUserLocation, hasSavedUserLocation } from './utils/communityApi';
import {
  canClaimTodayLoot,
  consumeArcadeBoost,
  loadDailyLootState,
} from './utils/dailyLoot';
import { getIstSnapshot } from './utils/istTime';
import { getCurrentUser } from './utils/leaderboard';
import { ACHIEVEMENT_BADGES, getStreakState, recordResistAction } from './utils/streak';
import { extractProductFromUrl } from './utils/urlParser';
import {
  PENDING_REF_KEY,
  awardXp,
  completeDailyQuest,
  computeLevelFromTotalXp,
  isXpHappyHourIst,
  loadDailyQuests,
  loadXpProfile,
  saveXpProfile,
} from './utils/xpSystem';
import {
  playAlarm,
  playChime,
  playCoin,
  playErrorBuzz,
  playPop,
  playSerialDrama,
  playShuffle,
  playSuccessChord,
  playSwitch,
  playVictory,
  playWhoosh,
  playZap,
  setSoundMuted,
  stopRingtone,
} from './utils/sound';
import {
  SKINS,
  SKIN_STORAGE_KEY,
  UNLOCKED_SKINS_STORAGE_KEY,
  applySkinToDocument,
  getSavedSkin,
  getUnlockedSkins,
} from './utils/themes';

const CUSTOM_UNITS_STORAGE_KEY = 'worthit_custom_units_v1';
const CUSTOM_IMPULSES_STORAGE_KEY = 'worthit_custom_impulses_v1';
const TOTAL_SAVED_STORAGE_KEY = 'worthit_total_saved_v1';
const SERIAL_MODE_STORAGE_KEY = 'worthit_serial_mode_v1';

const RARE_BADGES = [
  '⚡ Certified Impulse Goblin',
  '🏆 Speedrun Menace',
  '💸 Unstoppable Cart Menace',
  '🔥 Zero Self-Control Legend',
];

const CELEBRATION_EMOJIS = ['🎉', '💸', '🔥', '👟', '💎', '🏆', '⚡', '🥟'];

function getInitialStateFromUrl() {
  if (typeof window === 'undefined') {
    return {
      currency: 'INR',
      price: '',
      item: '',
      mode: 'college',
      chipId: null,
      challengeBanner: null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const pollParam = (params.get('poll') || '').trim().slice(0, 12);
  const duelParam = (params.get('duel') || '').trim().toLowerCase().slice(0, 12);
  const refParam = (params.get('ref') || '').trim().slice(0, 24);
  if (refParam) {
    try {
      localStorage.setItem(PENDING_REF_KEY, refParam);
    } catch {
      // Ignore
    }
  }
  const isSharedOrChallenge =
    params.get('share') === '1' || params.get('challenge') === '1';

  const rawCurrency = params.get('currency');
  const rawMode = params.get('mode');
  const validCurrency = rawCurrency === 'USD' || rawCurrency === 'INR' ? rawCurrency : 'INR';
  const validMode =
    MODES.some((m) => m.id === rawMode) || rawMode === SECRET_MODE.id ? rawMode : 'college';

  if (!isSharedOrChallenge) {
    return {
      currency: 'INR',
      price: '',
      item: '',
      mode: 'college',
      chipId: null,
      challengeBanner: null,
      pollId: pollParam || null,
      duelId: duelParam || null,
    };
  }

  const parsedPrice = parseFloat(params.get('price') || '');
  const safePrice =
    Number.isFinite(parsedPrice) && parsedPrice > 0 && parsedPrice <= 100000000
      ? String(Math.round(parsedPrice))
      : '';
  const safeItem = (params.get('item') || '').trim().slice(0, 60);
  const fromUser = (params.get('from') || 'A Friend').trim().slice(0, 24);
  const sym = validCurrency === 'USD' ? '$' : '₹';

  return {
    currency: validCurrency,
    price: safePrice,
    item: safeItem,
    mode: validMode,
    chipId: null,
    challengeBanner:
      params.get('challenge') === '1' && safePrice
        ? `⚔️ ${fromUser} resisted ${sym}${Number(safePrice).toLocaleString('en-IN')} ${
            safeItem || 'impulse buy'
          } — can you beat their self-control & Surprise Me time?`
        : null,
  };
}

export default function App() {
  const initial = useMemo(() => getInitialStateFromUrl(), []);

  const [currency, setCurrency] = useState(initial.currency);
  const [priceInput, setPriceInput] = useState(initial.price);
  const [itemName, setItemName] = useState(initial.item);
  const [activeModeId, setActiveModeId] = useState(initial.mode);
  const [activeChipId, setActiveChipId] = useState(initial.chipId);
  const [secretUnlocked, setSecretUnlocked] = useState(initial.mode === SECRET_MODE.id);

  const [isMuted, setIsMuted] = useState(false);
  const [pitTarget, setPitTarget] = useState(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showImpulseModal, setShowImpulseModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [showBattleModal, setShowBattleModal] = useState(false);
  const [showSavedPopover, setShowSavedPopover] = useState(false);

  // Persistent Total Money Saved (in INR base)
  const [totalSavedInr, setTotalSavedInr] = useState(() => {
    try {
      const raw = localStorage.getItem(TOTAL_SAVED_STORAGE_KEY);
      return raw ? Math.max(0, parseFloat(raw) || 0) : 0;
    } catch {
      return 0;
    }
  });

  // Leaderboard & Auth state
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [pendingScore, setPendingScore] = useState(null);

  // Slot-machine & Creative Surprise states
  const [isSpinning, setIsSpinning] = useState(false);
  const [victoryCard, setVictoryCard] = useState(null);
  const [bankSms, setBankSms] = useState(null);
  const [emojiRain, setEmojiRain] = useState([]);
  const [confettiBurst, setConfettiBurst] = useState(false);
  const spinIntervalRef = useRef(null);

  // Phase 6: Secret Keyword Easter Egg states
  const [dismissedEggKey, setDismissedEggKey] = useState(null);
  const [cryptoFactor, setCryptoFactor] = useState(1);
  const lastEggRef = useRef(null);

  // Phase 8: Unlockable Retro UI Skins
  const [activeSkin, setActiveSkin] = useState(() => getSavedSkin());
  const [unlockedSkins, setUnlockedSkins] = useState(() => getUnlockedSkins());
  const [skinUnlockToast, setSkinUnlockToast] = useState(null);

  // Phase 9: Wallet Mascot & Incoming Call
  const [walletCelebrateToken, setWalletCelebrateToken] = useState(0);
  const [showCallModal, setShowCallModal] = useState(false);
  const [callDeclineToast, setCallDeclineToast] = useState(null);

  // Phase 10: Fun Tools Modals
  const [showRouletteModal, setShowRouletteModal] = useState(false);
  const [showMugshotModal, setShowMugshotModal] = useState(false);
  const [showBrokeDateModal, setShowBrokeDateModal] = useState(false);

  // Phase 11: Gravity Meltdown, Free Delivery Trap, Fake CAPTCHA
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [meltdownShake, setMeltdownShake] = useState(false);
  const [showDeliveryTrapModal, setShowDeliveryTrapModal] = useState(false);
  const [showCaptchaModal, setShowCaptchaModal] = useState(false);

  // Phase 12: Kundali, Seesaw, Math Lock, Fake OS Update
  const [showKundaliModal, setShowKundaliModal] = useState(false);
  const [showSeesawModal, setShowSeesawModal] = useState(false);
  const [showMathLockModal, setShowMathLockModal] = useState(false);
  const [showFakeUpdate, setShowFakeUpdate] = useState(false);
  const [updateCompleteToast, setUpdateCompleteToast] = useState(false);

  // Phase 13: Indian Daily Soap Serial Mode
  const [serialMode, setSerialMode] = useState(() => {
    try {
      return localStorage.getItem(SERIAL_MODE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [activeDrama, setActiveDrama] = useState(null);
  const prevPriceTierRef = useRef(0);

  // Exciting Surprise Reveal / Reload Animation State
  const [pendingReveal, setPendingReveal] = useState(null); // { type, pick, bossMeta }

  // Phase 14: India Impulse Feed refresh, Hostel Squad Modal & Location Unlock Gate
  const [feedRefreshToken, setFeedRefreshToken] = useState(0);
  const [showSquadModal, setShowSquadModal] = useState(false);
  const [userLocation, setUserLocation] = useState(() => getSavedUserLocation());
  const [showLocationModal, setShowLocationModal] = useState(false);
  const isLocationUnlocked = hasSavedUserLocation(userLocation);

  // Welcome Guide Modal (auto-opens on first visit unless ?poll= or ?challenge= is in URL)
  const [showWelcomeGuide, setShowWelcomeGuide] = useState(() => {
    if (initial.pollId || initial.challengeBanner) return false;
    try {
      return localStorage.getItem('worthit_seen_guide_v1') !== '1';
    } catch {
      return false;
    }
  });
  const [funToolsTab, setFunToolsTab] = useState('all'); // 'all' | 'games' | 'pranks'
  const [lootState, setLootState] = useState(() => loadDailyLootState());
  const [showLootModal, setShowLootModal] = useState(false);
  const canClaimLoot = canClaimTodayLoot(lootState);

  // Arena & XP Hub (Levels 1-100, Quests, Raid, 1v1 Duels, Referrals)
  const [xpProfile, setXpProfile] = useState(() => loadXpProfile());
  const [questState, setQuestState] = useState(() => loadDailyQuests());
  const [showArenaModal, setShowArenaModal] = useState(Boolean(initial.duelId));
  const [incomingDuelId, setIncomingDuelId] = useState(initial.duelId || null);
  const [showLevelSpinModal, setShowLevelSpinModal] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [xpToast, setXpToast] = useState(null);

  // Enhancements: Daily Streak & Badges, Challenge Banner, Link Extractor, Regret Wrapped
  const [streakState, setStreakState] = useState(() => getStreakState());
  const [showStreakPopover, setShowStreakPopover] = useState(false);
  const [challengeBanner, setChallengeBanner] = useState(initial.challengeBanner);
  const [extractedLinkToast, setExtractedLinkToast] = useState(false);
  const [showWrappedModal, setShowWrappedModal] = useState(false);

  // Polygraph, Breakup Letter, 24h Cooling Vault, Payday Sniper
  const [showPolygraphModal, setShowPolygraphModal] = useState(false);
  const [showBreakupModal, setShowBreakupModal] = useState(false);
  const [showVaultModal, setShowVaultModal] = useState(false);
  const [vaultCount, setVaultCount] = useState(() => getCoolingVaultItems().length);
  const [showPaydayModal, setShowPaydayModal] = useState(false);
  const autoBreakupTriggeredRef = useRef(false);

  // Economy Ticker, Live IST Clock, 2 AM Danger Zone, Live Group Poll
  const [istSnapshot, setIstSnapshot] = useState(() => getIstSnapshot());
  const [dangerZoneOverride, setDangerZoneOverride] = useState(null); // null = auto IST (11 PM - 4 AM)
  const [showPollModal, setShowPollModal] = useState(Boolean(initial.pollId));
  const [initialPollId, setInitialPollId] = useState(initial.pollId || null);

  useEffect(() => {
    const timer = setInterval(() => {
      setIstSnapshot(getIstSnapshot());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const isDangerZoneActive =
    dangerZoneOverride !== null ? dangerZoneOverride : istSnapshot.isNightDangerWindow;

  const [customUnits, setCustomUnits] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_UNITS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customImpulses, setCustomImpulses] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_IMPULSES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_UNITS_STORAGE_KEY, JSON.stringify(customUnits));
    } catch {
      // Ignore
    }
  }, [customUnits]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_IMPULSES_STORAGE_KEY, JSON.stringify(customImpulses));
    } catch {
      // Ignore
    }
  }, [customImpulses]);

  useEffect(() => {
    try {
      localStorage.setItem(TOTAL_SAVED_STORAGE_KEY, String(Math.round(totalSavedInr)));
    } catch {
      // Ignore
    }
  }, [totalSavedInr]);

  useEffect(() => {
    applySkinToDocument(activeSkin);
    try {
      localStorage.setItem(SKIN_STORAGE_KEY, activeSkin);
    } catch {
      // Ignore
    }
  }, [activeSkin]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-collapsed', isCollapsed ? 'true' : 'false');
    }
  }, [isCollapsed]);

  useEffect(() => {
    try {
      localStorage.setItem(UNLOCKED_SKINS_STORAGE_KEY, JSON.stringify(unlockedSkins));
    } catch {
      // Ignore
    }
  }, [unlockedSkins]);

  useEffect(() => {
    if (!skinUnlockToast) return;
    const t = setTimeout(() => setSkinUnlockToast(null), 6000);
    return () => clearTimeout(t);
  }, [skinUnlockToast]);

  useEffect(() => {
    if (!callDeclineToast) return;
    const t = setTimeout(() => setCallDeclineToast(null), 4000);
    return () => clearTimeout(t);
  }, [callDeclineToast]);

  useEffect(() => {
    if (!updateCompleteToast) return;
    const t = setTimeout(() => setUpdateCompleteToast(false), 4500);
    return () => clearTimeout(t);
  }, [updateCompleteToast]);

  useEffect(() => {
    try {
      localStorage.setItem(SERIAL_MODE_STORAGE_KEY, serialMode ? 'true' : 'false');
    } catch {
      // Ignore
    }
  }, [serialMode]);

  useEffect(() => {
    return () => {
      if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
    };
  }, []);

  // Clean up ?share=1 / ?challenge=1 from URL after reading so a normal refresh resets cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const availableModes = useMemo(
    () => (secretUnlocked ? [...MODES, SECRET_MODE] : MODES),
    [secretUnlocked]
  );

  const activeMode = useMemo(
    () => availableModes.find((m) => m.id === activeModeId) || MODES[0],
    [availableModes, activeModeId]
  );

  const combinedUnits = useMemo(
    () => [...activeMode.units, ...customUnits],
    [activeMode.units, customUnits]
  );

  const allQuickChips = useMemo(
    () => [...QUICK_CHIPS, ...customImpulses],
    [customImpulses]
  );

  const numericPrice = Math.max(0, parseFloat(priceInput) || 0);
  const basePriceInInr = currency === 'INR' ? numericPrice : numericPrice * INR_PER_USD;

  // Detect active keyword Easter Egg
  const lowerItem = itemName.trim().toLowerCase();
  const activeEasterEgg = useMemo(() => {
    if (!lowerItem) return null;
    if (lowerItem.includes('iphone') || lowerItem.includes('macbook')) {
      return {
        key: 'apple',
        bg: '#FB7185',
        banner: '🚨 Kidney Protection Mode Activated: Are you sure you need both kidneys?',
      };
    }
    if (lowerItem.includes('crypto') || lowerItem.includes('bitcoin')) {
      return {
        key: 'crypto',
        bg: '#FACC15',
        banner: '📉 LIVE VOLATILITY MODE: Your portfolio is swinging ±15% every second!',
      };
    }
    if (lowerItem.includes('chai') || lowerItem.includes('momos') || lowerItem.includes('samosa')) {
      return {
        key: 'streetfood',
        bg: '#86EFAC',
        banner: '✅ Approved by the Supreme Court of India. Essential survival expense.',
        guiltOverride: {
          score: 0,
          label: 'Supreme Court Approved ⚖️',
          barColor: '#22C55E',
          badgeBg: '#DCFCE7',
          verdict: '✅ Approved by the Supreme Court of India. Essential survival expense.',
        },
      };
    }
    if (lowerItem.includes('gym') || lowerItem.includes('protein')) {
      return {
        key: 'gym',
        bg: '#34D399',
        banner: '💪 Zero guilt detected. Gains are priceless.',
      };
    }
    if (lowerItem.includes('gift') || lowerItem.includes('mom') || lowerItem.includes('dad')) {
      return {
        key: 'wholesome',
        bg: '#FBCFE8',
        banner: '❤️ Wholesome purchase detected. Proceed immediately.',
        guiltOverride: {
          score: 10,
          label: 'Wholesome Tax-Exempt ❤️',
          barColor: '#22C55E',
          badgeBg: '#DCFCE7',
          verdict: '❤️ Wholesome purchase detected. Proceed immediately.',
        },
      };
    }
    return null;
  }, [lowerItem]);

  // Trigger side effects when entering a new Easter Egg
  useEffect(() => {
    const key = activeEasterEgg?.key || null;
    if (key !== lastEggRef.current) {
      lastEggRef.current = key;
      setDismissedEggKey(null);
      if (key === 'apple') {
        playAlarm();
      } else if (key === 'gym') {
        if (activeModeId !== 'gym') {
          playSwitch();
          setActiveModeId('gym');
        }
      }
    }
  }, [activeEasterEgg, activeModeId]);

  // Crypto live ±15% volatility fluctuation every 1.2s
  useEffect(() => {
    if (activeEasterEgg?.key !== 'crypto') {
      setCryptoFactor(1);
      return;
    }
    const interval = setInterval(() => {
      const swing = 0.85 + Math.random() * 0.30; // 0.85 .. 1.15
      setCryptoFactor(swing);
    }, 1200);
    return () => clearInterval(interval);
  }, [activeEasterEgg?.key]);

  const priceInInr = basePriceInInr * cryptoFactor;
  const displayedNumericPrice = numericPrice * cryptoFactor;

  // Phase 13: Trigger Indian Daily Soap Zoom & Drama when crossing ₹2k / ₹10k / ₹50k
  useEffect(() => {
    const tier =
      basePriceInInr >= 50000
        ? 3
        : basePriceInInr >= 10000
          ? 2
          : basePriceInInr >= 2000
            ? 1
            : 0;

    if (!serialMode) {
      prevPriceTierRef.current = tier;
      return;
    }

    if (tier > prevPriceTierRef.current) {
      prevPriceTierRef.current = tier;
      const timer = setTimeout(() => {
        playSerialDrama();
        const caption =
          Math.random() < 0.5 ? '⚡ DHOOM TANA NANA ⚡' : '😱 KYA?! ITNA MEHENGA?!';
        setActiveDrama({ id: Date.now(), caption });
        setTimeout(() => setActiveDrama(null), 1450);
      }, 400);
      return () => clearTimeout(timer);
    }

    prevPriceTierRef.current = tier;
  }, [basePriceInInr, serialMode]);

  // Auto-open Breakup Letter once when user enters/selects a very costly item (>= ₹25,000)
  useEffect(() => {
    if (basePriceInInr < 25000) {
      autoBreakupTriggeredRef.current = false;
      return;
    }
    if (!autoBreakupTriggeredRef.current && !isSpinning && !pendingReveal) {
      const timer = setTimeout(() => {
        autoBreakupTriggeredRef.current = true;
        playAlarm();
        setShowBreakupModal(true);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [basePriceInInr, isSpinning, pendingReveal]);

  const handleToggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    setSoundMuted(next);
    if (!next) playPop();
  };

  const handleCurrencyToggle = () => {
    playPop();
    const nextCurrency = currency === 'INR' ? 'USD' : 'INR';
    if (numericPrice > 0) {
      const converted =
        nextCurrency === 'USD'
          ? (numericPrice / INR_PER_USD).toFixed(0)
          : Math.round(numericPrice * INR_PER_USD).toString();
      setPriceInput(converted);
    }
    setCurrency(nextCurrency);
  };

  const handleQuickChip = (chip) => {
    playPop();
    setActiveChipId(chip.id);
    setItemName(chip.label);
    const val =
      currency === 'INR'
        ? chip.priceInr.toString()
        : Math.max(1, Math.round(chip.priceInr / INR_PER_USD)).toString();
    setPriceInput(val);
  };

  const handleAddCustomImpulse = (chip) => {
    setCustomImpulses((prev) => [...prev, chip]);
    handleQuickChip(chip);
  };

  const handleDeleteCustomImpulse = (e, chipId) => {
    e.stopPropagation();
    playPop();
    setCustomImpulses((prev) => prev.filter((c) => c.id !== chipId));
    if (activeChipId === chipId) setActiveChipId(null);
  };

  const handleModeChange = (modeId) => {
    if (modeId !== activeModeId) {
      playSwitch();
      setActiveModeId(modeId);
    }
  };

  const applySurprisePick = (pick) => {
    setActiveChipId(null);
    setItemName(pick.item);
    const val =
      currency === 'INR'
        ? pick.priceInr.toString()
        : Math.max(1, Math.round(pick.priceInr / INR_PER_USD)).toString();
    setPriceInput(val);
  };

  const handleNormalSurprise = () => {
    const pick = SURPRISE_PRESETS[Math.floor(Math.random() * SURPRISE_PRESETS.length)];
    const types = ['slot', 'lootbox', 'decrypt'];
    const revealType = types[Math.floor(Math.random() * types.length)];
    setPendingReveal({ type: revealType, pick, bossMeta: null });
  };

  const triggerCreativeSurprise = (winningPick, elapsedSec, penaltySec, mutationMeta = {}) => {
    const eventRoll = Math.floor(Math.random() * 4); // 0..3
    const badge = RARE_BADGES[Math.floor(Math.random() * RARE_BADGES.length)];
    let surpriseLabel = '';

    if (eventRoll === 0) {
      // 1. Secret 4th Mode Unlock
      setSecretUnlocked(true);
      setActiveModeId(SECRET_MODE.id);
      surpriseLabel = '💎 Secret Unlocked: Billionaire Mode!';
    } else if (eventRoll === 1) {
      // 2. Fake Bank SMS Alert
      const formattedInr = `₹${winningPick.priceInr.toLocaleString('en-IN')}`;
      setBankSms(
        `BANK ALERT: ${formattedInr} debited for "Pure Impulse (${winningPick.item})". Your mom has been CC'd.`
      );
      setTimeout(() => setBankSms(null), 5500);
      surpriseLabel = '📱 Fake Bank SMS Dispatched!';
    } else if (eventRoll === 2) {
      // 3. Rare Regret Badge
      surpriseLabel = `🏅 Rare Badge Unlocked: ${badge}`;
    } else {
      // 4. Screen-Wide Emoji Rain
      const drops = Array.from({ length: 24 }).map((_, i) => ({
        id: `${Date.now()}-${i}`,
        emoji: ['💸', '🛍️', '🔥', '👟', '🎮', '🍕'][i % 6],
        left: `${Math.random() * 94 + 2}%`,
        delay: Math.random() * 0.6,
        duration: 1.4 + Math.random() * 0.9,
      }));
      setEmojiRain(drops);
      setTimeout(() => setEmojiRain([]), 2400);
      surpriseLabel = '🌧️ Screen-Wide Emoji Rain!';
    }

    setPendingScore({
      timeSeconds: elapsedSec,
      badge,
      mutationId: mutationMeta.mutationId,
      mutationDate: mutationMeta.mutationDate,
    });
    setVictoryCard({
      elapsedSec,
      penaltySec,
      surpriseLabel,
      badge,
    });
  };

  const unlockSkin = (skinId) => {
    setUnlockedSkins((prev) => {
      if (prev.includes(skinId)) return prev;
      const meta = SKINS.find((s) => s.id === skinId);
      if (meta) {
        setSkinUnlockToast(meta);
      }
      return [...prev, skinId];
    });
  };

  const handleUnlockAllSkins = () => {
    setUnlockedSkins(SKINS.map((s) => s.id));
  };

  useEffect(() => {
    fetchArenaAnnouncements().then((list) => {
      if (Array.isArray(list)) setAnnouncements(list);
    });
  }, []);

  useEffect(() => {
    if (!xpToast) return;
    const t = setTimeout(() => setXpToast(null), 2600);
    return () => clearTimeout(t);
  }, [xpToast]);

  const handleGrantXp = (baseXp, questId = null) => {
    let totalBase = baseXp;
    if (questId) {
      const qRes = completeDailyQuest(questId);
      setQuestState(qRes.state);
      if (qRes.newlyCompleted) totalBase += 250;
      if (qRes.sweepBonus) totalBase += 500;
    }
    const res = awardXp(totalBase, { referralCount: xpProfile.referralCount });
    setXpProfile(res.profile);
    setXpToast(`+${res.earnedXp} XP ⚡${res.leveledUp ? ` • LEVEL ${res.newLevel}! 🎉` : ''}`);
    if (currentUser) {
      syncXpToServer(res.profile.totalXp, res.newLevel);
    }
    if (res.leveledUp) {
      setShowLevelSpinModal(true);
      if (currentUser) {
        postArenaAnnouncement(`Reached Level ${res.newLevel}! 🎉`).then(() => {
          fetchArenaAnnouncements().then((list) => {
            if (Array.isArray(list)) setAnnouncements(list);
          });
        });
      }
    }
  };

  const handleBossCatch = ({ elapsedSec, penaltySec, mutationId, mutationDate }) => {
    const winningPick = SURPRISE_PRESETS[Math.floor(Math.random() * SURPRISE_PRESETS.length)];
    const types = ['slot', 'lootbox', 'decrypt'];
    const revealType = types[Math.floor(Math.random() * types.length)];
    setPendingReveal({
      type: revealType,
      pick: winningPick,
      bossMeta: { elapsedSec, penaltySec, mutationId, mutationDate },
    });
  };

  const handleFinishReveal = () => {
    if (!pendingReveal) return;
    const { pick, bossMeta } = pendingReveal;
    setPendingReveal(null);
    applySurprisePick(pick);
    setConfettiBurst(true);
    setTimeout(() => setConfettiBurst(false), 1200);
    if (bossMeta) {
      setStreakState(recordResistAction({ totalSavedInr, bossDefeated: true }));
      handleGrantXp(150);
      triggerCreativeSurprise(pick, bossMeta.elapsedSec, bossMeta.penaltySec, {
        mutationId: bossMeta.mutationId,
        mutationDate: bossMeta.mutationDate,
      });
    }
  };

  const handleAddCustomUnit = (unit) => {
    setCustomUnits((prev) => [...prev, unit]);
  };

  const handleDeleteCustomUnit = (unitId) => {
    playPop();
    setCustomUnits((prev) => prev.filter((u) => u.id !== unitId));
  };

  const handleResetCustomUnits = () => {
    playPop();
    setCustomUnits([]);
  };

  const handleOpenPit = (unit, count) => {
    playPop();
    setPitTarget({ unit, count });
  };

  const handleSaveMoney = (amountInr) => {
    if (typeof amountInr === 'number' && amountInr > 0) {
      playCoin();
      playSuccessChord();
      const nextTotal = totalSavedInr + amountInr;
      setTotalSavedInr(nextTotal);
      setStreakState(recordResistAction({ totalSavedInr: nextTotal }));
      setWalletCelebrateToken((t) => t + 1);
      unlockSkin('win95');
      handleGrantXp(80, 'resist_one');
      hitWeeklyRaid(amountInr);
    }
  };

  const handleResetSaved = () => {
    playPop();
    setTotalSavedInr(0);
    setShowSavedPopover(false);
  };

  const handleTriggerMeltdown = () => {
    playAlarm();
    playErrorBuzz();
    setMeltdownShake(true);
    setIsCollapsed(true);
    setTimeout(() => setMeltdownShake(false), 500);
  };

  const handleFixMeltdown = () => {
    playVictory();
    setIsCollapsed(false);
  };

  const formattedTotalSaved =
    currency === 'INR'
      ? `₹${Math.round(totalSavedInr).toLocaleString('en-IN')}`
      : `$${Math.round(totalSavedInr / INR_PER_USD).toLocaleString('en-IN')}`;

  const currencySymbol = currency === 'INR' ? '₹' : '$';

  return (
    <motion.div
      animate={meltdownShake ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-[#FAFAFA] text-[#18181B] flex flex-col overflow-x-hidden"
    >
      {/* Screen-Wide Emoji Rain (Creative Surprise #4) */}
      <AnimatePresence>
        {emojiRain.length > 0 && (
          <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
            {emojiRain.map((drop) => (
              <motion.span
                key={drop.id}
                initial={{ y: -40, opacity: 1, rotate: 0 }}
                animate={{ y: '105vh', opacity: [1, 1, 0], rotate: 360 }}
                transition={{ duration: drop.duration, delay: drop.delay, ease: 'easeIn' }}
                style={{ left: drop.left }}
                className="absolute top-0 text-3xl sm:text-4xl"
              >
                {drop.emoji}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Full-Screen Confetti Burst on Boss Catch */}
      <AnimatePresence>
        {confettiBurst && (
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
            {CELEBRATION_EMOJIS.map((em, idx) => {
              const angle = (idx / CELEBRATION_EMOJIS.length) * Math.PI * 2;
              return (
                <motion.span
                  key={idx}
                  initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                  animate={{
                    scale: [0, 1.5, 0.8],
                    x: Math.cos(angle) * 180,
                    y: Math.sin(angle) * 160,
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 1.0, ease: 'easeOut' }}
                  className="absolute text-3xl sm:text-4xl"
                >
                  {em}
                </motion.span>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Unified Stacked Top Notifications (never overlap) */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[65] w-[calc(100%-2rem)] max-w-lg flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {bankSms && (
            <motion.div
              key="toast-bank-sms"
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="pointer-events-auto"
            >
              <div className="bg-[#18181B] text-white border-2 border-[#18181B] rounded-2xl shadow-brutal-lg px-4 py-3 flex items-center justify-between gap-3">
                <div className="text-xs sm:text-sm font-bold leading-snug">
                  <span className="text-rose-400 font-black mr-1.5">📲 SMS:</span>
                  {bankSms}
                </div>
                <button
                  type="button"
                  onClick={() => setBankSms(null)}
                  className="text-zinc-400 hover:text-white shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {skinUnlockToast && (
            <motion.div
              key="toast-skin-unlock"
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="pointer-events-auto"
            >
              <div
                style={{ backgroundColor: activeMode.accent }}
                className="rounded-2xl border-2 border-[#18181B] shadow-brutal-lg px-4 py-3 flex items-center justify-between gap-3 text-[#18181B]"
              >
                <div className="text-xs sm:text-sm font-extrabold">
                  🎉 New Skin Unlocked: {skinUnlockToast.emoji} {skinUnlockToast.name}!
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setActiveSkin(skinUnlockToast.id);
                      setSkinUnlockToast(null);
                    }}
                    className="px-3 py-1 rounded-xl bg-[#18181B] text-white text-xs font-extrabold cursor-pointer"
                  >
                    Equip Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkinUnlockToast(null)}
                    className="w-7 h-7 rounded-lg bg-white border-2 border-[#18181B] flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {callDeclineToast && (
            <motion.div
              key="toast-call-decline"
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="pointer-events-auto"
            >
              <div className="rounded-2xl bg-rose-500 text-white border-2 border-[#18181B] shadow-brutal-lg px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-extrabold">{callDeclineToast}</span>
                <button
                  type="button"
                  onClick={() => setCallDeclineToast(null)}
                  className="w-7 h-7 rounded-lg bg-white text-[#18181B] border-2 border-[#18181B] flex items-center justify-center shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {xpToast && (
            <motion.div
              key="toast-xp"
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              style={{ backgroundColor: activeMode.accent }}
              className="pointer-events-auto rounded-2xl border-2 border-[#18181B] shadow-brutal px-4 py-2 text-xs sm:text-sm font-black text-[#18181B] text-center"
            >
              {xpToast}
            </motion.div>
          )}

          {updateCompleteToast && (
            <motion.div
              key="toast-update-complete"
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="pointer-events-auto"
            >
              <div className="rounded-2xl bg-emerald-400 text-[#18181B] border-2 border-[#18181B] shadow-brutal-lg px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-black">
                  💻 Update Successful: Your terrible impulse was permanently deleted.
                </span>
                <button
                  type="button"
                  onClick={() => setUpdateCompleteToast(false)}
                  className="w-7 h-7 rounded-lg bg-white border-2 border-[#18181B] flex items-center justify-center shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live Scrolling Personal Economy Stock Ticker */}
      <EconomyTicker
        priceInInr={priceInInr}
        totalSavedInr={totalSavedInr}
        itemName={itemName}
        accent={activeMode.accent}
        istTimeLabel={istSnapshot.formatted12}
        happyHour={isXpHappyHourIst()}
        announcements={announcements}
      />

      {/* Subtle Neo-Brutalist top accent bar */}
      <motion.div
        animate={{ backgroundColor: activeMode.accent }}
        transition={{ duration: 0.35 }}
        className="h-2.5 w-full border-b-2 border-[#18181B] shrink-0"
      />

      <div className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-8 pb-28 sm:pb-24">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 pb-5 sm:pb-6 border-b-2 border-[#18181B]">
          <div className="flex items-center gap-3 min-w-0">
            <motion.div
              animate={{ backgroundColor: activeMode.accent }}
              transition={{ duration: 0.3 }}
              whileHover={{ rotate: -4, scale: 1.04 }}
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border-2 border-[#18181B] shadow-brutal font-extrabold text-lg sm:text-2xl tracking-tight flex items-center gap-1.5 shrink-0"
            >
              <motion.span
                animate={{ rotate: [0, 14, -14, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex"
              >
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </motion.span>
              <span>WorthIt?</span>
            </motion.div>
            <p className="text-xs sm:text-sm font-bold text-zinc-600 leading-tight hidden sm:block">
              Making you regret your cart since today
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap max-w-full">
            {/* How to Play / Guide Button */}
            <motion.button
              type="button"
              onClick={() => {
                playWhoosh();
                setShowWelcomeGuide(true);
              }}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              title="How to Play & All Rules"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-full bg-amber-200 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold text-[#18181B] cursor-pointer"
            >
              <span>❓ Guide</span>
            </motion.button>

            {/* Daily Mystery Loot Box Pill */}
            <motion.button
              type="button"
              onClick={() => {
                playPop();
                setShowLootModal(true);
              }}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              style={canClaimLoot ? { backgroundColor: activeMode.accent } : undefined}
              title="Daily Mystery Loot Box (7-Day Ladder)"
              className={`relative inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold text-[#18181B] cursor-pointer ${
                canClaimLoot ? '' : 'bg-white'
              }`}
            >
              <span>🎁 Loot</span>
              {canClaimLoot && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              )}
            </motion.button>

            {/* Compact Arena & XP Hub Pill (Levels 1-100, Quests, Raid, Duels, Referrals) */}
            {(() => {
              const lvInfo = computeLevelFromTotalXp(xpProfile.totalXp);
              const hh = isXpHappyHourIst();
              return (
                <motion.button
                  type="button"
                  onClick={() => {
                    playPop();
                    setIncomingDuelId(null);
                    setShowArenaModal(true);
                  }}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                  style={{ backgroundColor: activeMode.accent }}
                  title="Arena & XP Hub: Levels 1-100, Daily Quests, Global Raid, 1v1 Duels & Referrals"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-xs font-black text-[#18181B] cursor-pointer"
                >
                  <span>⚡ Lv.{lvInfo.level}</span>
                  {hh && (
                    <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-black">
                      2×
                    </span>
                  )}
                </motion.button>
              );
            })()}

            {/* Daily No-Spend Streak & Badges Pill */}
            <div className="relative">
              <motion.button
                type="button"
                onClick={() => {
                  playPop();
                  setShowStreakPopover((s) => !s);
                }}
                whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                title="No-Spend Streak & Achievement Badges"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-full bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold text-[#18181B] cursor-pointer"
              >
                <span>🔥 {streakState.streakDays}d</span>
                {streakState.badges.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-200 border border-[#18181B] text-[10px]">
                    {streakState.badges.length}/{ACHIEVEMENT_BADGES.length}
                  </span>
                )}
              </motion.button>

              <AnimatePresence>
                {showStreakPopover && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowStreakPopover(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.95 }}
                      className="fixed left-3 right-3 top-20 sm:top-auto sm:left-auto sm:absolute sm:right-0 sm:mt-2 sm:w-72 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal-lg p-3.5 z-50 space-y-2"
                    >
                      <div className="flex items-center justify-between border-b-2 border-zinc-200 pb-2">
                        <span className="text-xs font-black uppercase">
                          🔥 {streakState.streakDays}-Day Streak ({streakState.totalResists} resists)
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {ACHIEVEMENT_BADGES.map((b) => {
                          const unlocked = streakState.badges.includes(b.id);
                          return (
                            <div
                              key={b.id}
                              style={unlocked ? { backgroundColor: activeMode.accent } : undefined}
                              className={`px-2.5 py-1.5 rounded-xl border-2 border-[#18181B] flex items-center gap-2 text-xs ${
                                unlocked ? 'font-extrabold' : 'bg-zinc-100 opacity-60 font-bold'
                              }`}
                            >
                              <span className="text-base">{b.emoji}</span>
                              <div className="min-w-0">
                                <div className="truncate">{b.title}</div>
                                <div className="text-[10px] text-zinc-700 truncate">{b.desc}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* 2 AM Danger Zone Toggle */}
            <motion.button
              type="button"
              onClick={() => {
                playPop();
                setDangerZoneOverride(!isDangerZoneActive);
              }}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              title="Toggle 2 AM Danger Zone Mode (auto-active 11 PM - 4 AM IST)"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold cursor-pointer ${
                isDangerZoneActive ? 'bg-rose-500 text-white' : 'bg-white text-[#18181B]'
              }`}
            >
              <span>🌙 2 AM</span>
            </motion.button>

            {/* Indian Daily Soap Serial Mode Toggle */}
            <motion.button
              type="button"
              onClick={() => {
                playPop();
                setSerialMode((s) => !s);
              }}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              style={serialMode ? { backgroundColor: activeMode.accent } : undefined}
              title="Toggle Indian Daily Soap Dramatic Zoom Mode"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-full border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold text-[#18181B] cursor-pointer ${
                serialMode ? '' : 'bg-white'
              }`}
            >
              <span>🎬 Serial Mode</span>
            </motion.button>

            {/* Persistent Total Saved Trophy Pill */}
            {totalSavedInr > 0 && (
              <div className="relative">
                <motion.button
                  type="button"
                  onClick={() => {
                    playPop();
                    setShowSavedPopover((s) => !s);
                  }}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-full bg-emerald-300 border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-extrabold text-[#18181B] cursor-pointer"
                >
                  <span>🛡️ Saved {formattedTotalSaved}</span>
                </motion.button>

                <AnimatePresence>
                  {showSavedPopover && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.95 }}
                      className="fixed left-4 right-4 top-20 sm:top-auto sm:left-auto sm:absolute sm:right-0 sm:mt-2 sm:w-48 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal p-3 z-50"
                    >
                      <p className="text-[11px] font-bold text-zinc-600 mb-2">
                        Total impulse money rescued across Battle &amp; Arcade modes.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetSaved}
                        className="w-full py-1.5 px-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 border-2 border-[#18181B] text-xs font-extrabold text-[#18181B] cursor-pointer"
                      >
                        Reset Saved Counter
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Logged-in Profile / Trophy Pill */}
            <motion.button
              type="button"
              onClick={() => {
                playPop();
                setShowLeaderboardModal(true);
              }}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              style={currentUser ? { backgroundColor: activeMode.accent } : undefined}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-full bg-white border-2 border-[#18181B] shadow-brutal-sm text-xs sm:text-sm font-extrabold text-[#18181B] cursor-pointer"
            >
              {currentUser ? (
                <>
                  <span>{currentUser.avatar}</span>
                  <span className="max-w-[90px] truncate">{currentUser.username}</span>
                  <Trophy className="w-3.5 h-3.5 stroke-[2.5]" />
                </>
              ) : (
                <>
                  <Trophy className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Leaderboard</span>
                </>
              )}
            </motion.button>

            {/* Skin Switcher */}
            <SkinSwitcher
              activeSkin={activeSkin}
              unlockedSkins={unlockedSkins}
              accent={activeMode.accent}
              onSelectSkin={setActiveSkin}
              onUnlockAll={handleUnlockAllSkins}
            />

            {/* Sound On/Off Toggle */}
            <motion.button
              type="button"
              onClick={handleToggleSound}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={isMuted ? 'Sound Off' : 'Sound On'}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center cursor-pointer transition-colors ${
                isMuted ? 'bg-zinc-200 text-zinc-500' : 'bg-white text-[#18181B]'
              }`}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 stroke-[2.5]" />
              ) : (
                <Volume2 className="w-4 h-4 stroke-[2.5]" />
              )}
            </motion.button>

            {/* Currency Toggle Pill */}
            <motion.button
              type="button"
              onClick={handleCurrencyToggle}
              whileHover={{ y: -2, boxShadow: '5px 5px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white border-2 border-[#18181B] shadow-brutal-sm font-bold text-xs sm:text-sm cursor-pointer"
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
            </motion.button>

            {/* Animated Live IST Clock (Top Right) */}
            <IstClockBadge
              istSnapshot={istSnapshot}
              accent={activeMode.accent}
              isDangerZoneActive={isDangerZoneActive}
            />
          </div>
        </header>

        {/* 2 AM Danger Zone Auto-Lock Banner */}
        <AnimatePresence>
          {isDangerZoneActive && (
            <DangerZoneBanner
              isActive={isDangerZoneActive}
              priceInInr={priceInInr}
              istTimeLabel={istSnapshot.formatted12}
              onDisableTest={() => {
                playPop();
                setDangerZoneOverride(false);
              }}
            />
          )}
        </AnimatePresence>

        {/* Split & Roast Challenge Banner */}
        <AnimatePresence>
          {challengeBanner && (
            <motion.section
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{ backgroundColor: activeMode.accent }}
              className="mt-5 rounded-2xl border-2 border-[#18181B] shadow-brutal px-4 py-3 flex items-center justify-between gap-3"
            >
              <p className="text-xs sm:text-sm font-black text-[#18181B]">{challengeBanner}</p>
              <button
                type="button"
                onClick={() => setChallengeBanner(null)}
                className="w-7 h-7 rounded-lg bg-white border-2 border-[#18181B] flex items-center justify-center shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Boss Victory Banner */}
        <AnimatePresence>
          {victoryCard && (
            <motion.section
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              className="mt-5 rounded-3xl bg-white border-2 border-[#18181B] shadow-brutal-lg p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    style={{ backgroundColor: activeMode.accent }}
                    className="px-3 py-1 rounded-full border-2 border-[#18181B] text-xs font-black"
                  >
                    🏆 Caught in {victoryCard.elapsedSec.toFixed(2)}s!
                  </span>
                  {victoryCard.penaltySec > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 border-2 border-[#18181B] text-[11px] font-extrabold text-rose-700">
                      +{victoryCard.penaltySec.toFixed(2)}s decoy penalty
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base font-extrabold text-[#18181B]">
                  {victoryCard.surpriseLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => {
                    playPop();
                    setShowLeaderboardModal(true);
                  }}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                  style={{ backgroundColor: activeMode.accent }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
                >
                  <Trophy className="w-4 h-4 stroke-[2.5]" />
                  <span>🏆 View Speedrun Leaderboard &amp; Compete</span>
                </motion.button>
                <button
                  type="button"
                  onClick={() => setVictoryCard(null)}
                  aria-label="Dismiss victory banner"
                  className="w-9 h-9 rounded-xl bg-white border-2 border-[#18181B] flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Hero Input Card */}
        <section className="mt-6 sm:mt-8 meltdown-target meltdown-hero">
          <motion.div
            animate={
              activeDrama
                ? {
                    backgroundColor: activeMode.accent,
                    scale: [1, 1.08, 1, 1.12, 1, 1.15, 1],
                    rotate: [0, -1.5, 1.5, -2, 2, -1, 0],
                  }
                : {
                    backgroundColor: activeMode.accent,
                    scale: isSpinning ? [1, 1.015, 0.99, 1.01, 1] : 1,
                    rotate: 0,
                  }
            }
            transition={activeDrama ? { duration: 1.35 } : { duration: 0.35 }}
            className="rounded-3xl border-2 border-[#18181B] shadow-brutal-lg p-4 sm:p-8"
          >
            <div className="max-w-3xl mx-auto text-center">
              {/* Optional Item Name Input + Shopping Link Paster */}
              <div className="inline-flex items-center gap-2 bg-white border-2 border-[#18181B] rounded-full px-4 py-1.5 shadow-brutal-sm mb-2 w-full max-w-md">
                <ShoppingBag className="w-4 h-4 text-zinc-600 shrink-0" />
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => {
                    const val = e.target.value;
                    const extracted = extractProductFromUrl(val);
                    if (extracted) {
                      playPop();
                      setItemName(extracted);
                      setExtractedLinkToast(true);
                      setTimeout(() => setExtractedLinkToast(false), 2600);
                    } else {
                      setItemName(val);
                    }
                    setActiveChipId(null);
                  }}
                  placeholder="Item or paste Amazon / Flipkart / Myntra link..."
                  className="w-full bg-transparent text-xs sm:text-sm font-bold text-[#18181B] placeholder:text-zinc-400 focus:outline-none"
                />
              </div>

              {extractedLinkToast && (
                <div className="mb-2">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-[#18181B] text-white text-[11px] font-extrabold">
                    🔗 Product name extracted from shopping link!
                  </span>
                </div>
              )}

              {/* Chunky Center-Aligned Price Input */}
              <div
                className={`relative flex flex-col items-center justify-center bg-white border-2 border-[#18181B] rounded-2xl shadow-brutal px-4 sm:px-5 py-3.5 sm:py-5 transition-transform ${
                  isSpinning ? 'animate-pulse' : 'focus-within:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center justify-center w-full">
                  <span className="text-3xl sm:text-5xl font-extrabold text-[#18181B] mr-2 select-none">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={
                      activeEasterEgg?.key === 'crypto'
                        ? Math.round(displayedNumericPrice).toString()
                        : priceInput
                    }
                    onChange={(e) => {
                      setPriceInput(e.target.value);
                      setActiveChipId(null);
                    }}
                    placeholder="Enter cost"
                    aria-label="Purchase price"
                    className="w-full max-w-[280px] text-center text-3xl sm:text-5xl font-extrabold tracking-tight text-[#18181B] placeholder:text-zinc-300 bg-transparent focus:outline-none"
                  />
                </div>
                {activeEasterEgg?.key === 'crypto' && (
                  <span className="mt-2 px-2.5 py-0.5 rounded-full bg-[#FACC15] border-2 border-[#18181B] text-[10px] font-black animate-pulse">
                    📉 LIVE VOLATILITY MODE
                  </span>
                )}
              </div>

              {/* Kidney Exchange Rate Dark-Humor Badge (shown once cost is entered) */}
              {numericPrice > 0 && <KidneyRateBadge priceInInr={priceInInr} />}

              {/* Costly Item Intervention Strip (>= ₹10,000) */}
              {priceInInr >= 10000 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 rounded-2xl bg-rose-100 border-2 border-[#18181B] shadow-brutal-sm px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2"
                >
                  <span className="text-xs font-black text-rose-700">
                    🚨 COSTLY ITEM ALERT:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setShowPolygraphModal(true);
                    }}
                    className="px-3 py-1 rounded-xl bg-white hover:bg-zinc-50 border-2 border-[#18181B] text-xs font-extrabold text-[#18181B] cursor-pointer"
                  >
                    🫀 Take Lie Detector
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setShowBreakupModal(true);
                    }}
                    className="px-3 py-1 rounded-xl bg-rose-500 hover:bg-rose-600 text-white border-2 border-[#18181B] text-xs font-extrabold cursor-pointer"
                  >
                    💔 Read Bank Breakup Letter
                  </button>
                </motion.div>
              )}

              {/* Expanded Quick-Fill Impulse Chips + Add My Impulse */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {allQuickChips.map((chip) => {
                  const chipPriceLabel =
                    currency === 'INR'
                      ? `₹${chip.priceInr.toLocaleString('en-IN')}`
                      : `$${Math.max(1, Math.round(chip.priceInr / INR_PER_USD))}`;
                  const isActive = activeChipId === chip.id;

                  return (
                    <motion.div
                      key={chip.id}
                      whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                      whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                      onClick={() => handleQuickChip(chip)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') handleQuickChip(chip);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-[#18181B] text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#18181B] text-white shadow-brutal-sm'
                          : 'bg-white text-[#18181B] shadow-brutal-sm hover:bg-zinc-100'
                      }`}
                    >
                      <span>
                        {chip.emoji} {chipPriceLabel} {chip.label}
                      </span>
                      {chip.isCustomChip && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteCustomImpulse(e, chip.id)}
                          aria-label={`Remove ${chip.label}`}
                          className="ml-0.5 w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center text-[11px] leading-none hover:bg-rose-600"
                        >
                          ×
                        </button>
                      )}
                    </motion.div>
                  );
                })}

                {/* Dashed-Border "+ Add My Impulse" Chip */}
                <motion.button
                  type="button"
                  onClick={() => {
                    playPop();
                    setShowImpulseModal(true);
                  }}
                  whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                  whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border-2 border-dashed border-[#18181B] bg-white/85 hover:bg-white text-xs sm:text-sm font-extrabold text-[#18181B] shadow-brutal-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add My Impulse</span>
                </motion.button>
              </div>

              {/* Prominent Print Impulse Receipt + Battle Buttons */}
              {numericPrice > 0 && (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <motion.button
                    type="button"
                    onClick={() => {
                      playPop();
                      setShowReceiptModal(true);
                    }}
                    whileHover={{ y: -2, boxShadow: '6px 6px 0px #18181B' }}
                    whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0px #18181B' }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal font-extrabold text-sm sm:text-base cursor-pointer"
                  >
                    <Receipt className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                    <span>Print Impulse Receipt 🧾</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => {
                      playPop();
                      setShowBattleModal(true);
                    }}
                    whileHover={{ y: -2, boxShadow: '6px 6px 0px #18181B' }}
                    whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0px #18181B' }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-[#18181B] border-2 border-[#18181B] shadow-brutal font-extrabold text-sm sm:text-base cursor-pointer"
                  >
                    <Swords className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                    <span>Battle ⚔️</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => {
                      playPop();
                      setShowCallModal(true);
                    }}
                    whileHover={{ y: -2, boxShadow: '6px 6px 0px #18181B' }}
                    whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0px #18181B' }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-300 text-[#18181B] border-2 border-[#18181B] shadow-brutal font-extrabold text-sm sm:text-base cursor-pointer"
                  >
                    <PhoneCall className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                    <span>Reality Check 📞</span>
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
        </section>

        {/* Dream Goal Bar + Harmless Cart Builder + Daily Dilemma */}
        <DreamGoalBar
          totalSavedInr={totalSavedInr}
          currency={currency}
          inrPerUsd={INR_PER_USD}
          accent={activeMode.accent}
        />

        <CartBuilderStrip
          currency={currency}
          inrPerUsd={INR_PER_USD}
          accent={activeMode.accent}
          onApplyCart={(label, totalInr) => {
            setItemName(label);
            setActiveChipId(null);
            setPriceInput(
              currency === 'INR'
                ? String(Math.round(totalInr))
                : String(Math.max(1, Math.round(totalInr / INR_PER_USD)))
            );
          }}
        />

        <DailyDilemmaCard
          accent={activeMode.accent}
          currency={currency}
          inrPerUsd={INR_PER_USD}
          onSaveMoney={handleSaveMoney}
        />

        {/* Standalone Neo-Brutalist Workshop: Fun Tools & Chaos Traps */}
        <section className="mt-6">
          {(() => {
            const tools = [
              {
                id: 'squad',
                cat: 'pranks',
                hot: true,
                label: '🏠 Hostel Squad',
                bg: '',
                useAccent: true,
                action: () => {
                  playPop();
                  setShowSquadModal(true);
                },
              },
              {
                id: 'polygraph',
                cat: 'games',
                hot: true,
                label: '🫀 Lie Detector',
                bg: 'bg-emerald-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowPolygraphModal(true);
                },
              },
              {
                id: 'seesaw',
                cat: 'pranks',
                hot: true,
                label: '⚖️ Need-It Seesaw',
                bg: 'bg-emerald-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowSeesawModal(true);
                },
              },
              {
                id: 'roulette',
                cat: 'games',
                label: '🎡 Friend Roulette',
                bg: 'bg-amber-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowRouletteModal(true);
                },
              },
              {
                id: 'mugshot',
                cat: 'pranks',
                label: '📸 Crime Mugshot',
                bg: 'bg-sky-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowMugshotModal(true);
                },
              },
              {
                id: 'brokedate',
                cat: 'games',
                label: '📅 Broke Date',
                bg: 'bg-emerald-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowBrokeDateModal(true);
                },
              },
              {
                id: 'delivery',
                cat: 'pranks',
                label: '🚚 Free Delivery Trap',
                bg: 'bg-amber-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowDeliveryTrapModal(true);
                },
              },
              {
                id: 'kundali',
                cat: 'pranks',
                label: '🪐 Impulse Kundali',
                bg: 'bg-rose-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowKundaliModal(true);
                },
              },
              {
                id: 'mathlock',
                cat: 'games',
                label: '🧮 Math Lock',
                bg: 'bg-sky-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowMathLockModal(true);
                },
              },
              {
                id: 'fakeupdate',
                cat: 'pranks',
                label: '💻 Buy Anyway (Update)',
                bg: 'bg-rose-500 text-white',
                action: () => {
                  stopRingtone();
                  playErrorBuzz();
                  setShowFakeUpdate(true);
                },
              },
              {
                id: 'wrapped',
                cat: 'games',
                label: '📊 Regret Wrapped',
                bg: 'bg-white text-[#18181B]',
                action: () => {
                  playChime();
                  setShowWrappedModal(true);
                },
              },
              {
                id: 'breakup',
                cat: 'pranks',
                label: '💔 Breakup Letter',
                bg: 'bg-rose-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowBreakupModal(true);
                },
              },
              {
                id: 'vault',
                cat: 'games',
                label: `🤝 24h Vault${vaultCount > 0 ? ` (${vaultCount})` : ''}`,
                bg: 'bg-sky-200 text-[#18181B]',
                action: () => {
                  playPop();
                  setShowVaultModal(true);
                },
              },
              {
                id: 'sniper',
                cat: 'games',
                label: '🎯 Payday Sniper',
                bg: 'bg-amber-200 text-[#18181B]',
                action: () => {
                  playZap();
                  setShowPaydayModal(true);
                },
              },
              {
                id: 'poll',
                cat: 'pranks',
                label: '🆚 Group Poll',
                bg: 'bg-white text-[#18181B]',
                action: () => {
                  playZap();
                  setInitialPollId(null);
                  setShowPollModal(true);
                },
              },
            ];

            const visibleTools =
              funToolsTab === 'all' ? tools : tools.filter((t) => t.cat === funToolsTab);

            return (
              <div className="rounded-3xl fun-tools-deck border-2 border-[#18181B] px-4 py-4 sm:px-6 sm:py-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    style={{ backgroundColor: activeMode.accent }}
                    className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[#18181B] border-2 border-[#18181B] text-[11px] sm:text-xs font-black tracking-wider uppercase shadow-brutal-sm"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#18181B] animate-pulse" />
                    <span>⚡ FUN TOOLS &amp; CHAOS TRAPS</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
                    <div className="inline-flex flex-wrap justify-center p-0.5 rounded-2xl sm:rounded-full bg-white border-2 border-[#18181B] gap-0.5 max-w-full">
                      {[
                        { id: 'all', label: '🔥 All (15)' },
                        { id: 'games', label: '🎮 Games & Reality' },
                        { id: 'pranks', label: '🧪 Pranks & Social' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            playSwitch();
                            setFunToolsTab(tab.id);
                          }}
                          style={
                            funToolsTab === tab.id ? { backgroundColor: activeMode.accent } : undefined
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-black cursor-pointer transition-colors ${
                            funToolsTab === tab.id ? 'border border-[#18181B]' : 'text-zinc-600'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <motion.button
                      type="button"
                      onClick={() => {
                        const pick = tools[Math.floor(Math.random() * tools.length)];
                        playShuffle();
                        pick.action();
                      }}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1 rounded-full bg-[#18181B] text-white border-2 border-[#18181B] shadow-brutal-sm text-[11px] font-black cursor-pointer"
                    >
                      🎲 Spin Random
                    </motion.button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-2.5">
                  {visibleTools.map((tool, idx) => (
                    <motion.button
                      key={`${funToolsTab}-${tool.id}`}
                      type="button"
                      onClick={tool.action}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: Math.min(0.28, idx * 0.02),
                        type: 'spring',
                        stiffness: 380,
                        damping: 24,
                      }}
                      whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
                      whileTap={{ scale: 0.96 }}
                      style={tool.useAccent ? { backgroundColor: activeMode.accent } : undefined}
                      className={`relative px-3 sm:px-3.5 py-2 rounded-xl border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer ${
                        tool.useAccent ? 'text-[#18181B]' : tool.bg
                      }`}
                    >
                      {tool.label}
                      {tool.hot && (
                        <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-black">
                          HOT
                        </span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            );
          })()}
        </section>

        {/* Mode Switcher (Animated Segmented Pills) + Add Custom Unit Button */}
        <section className="mt-8 flex flex-col items-center meltdown-target meltdown-modes">
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <div className="inline-flex flex-wrap justify-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal max-w-full">
              {availableModes.map((mode) => {
                const isSelected = mode.id === activeMode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleModeChange(mode.id)}
                    className="relative px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-base transition-colors cursor-pointer z-10"
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeModePill"
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        style={{ backgroundColor: mode.accent }}
                        className="absolute inset-0 rounded-xl border-2 border-[#18181B] shadow-brutal-sm -z-10"
                      />
                    )}
                    <span className="flex items-center gap-1.5 sm:gap-2 text-[#18181B]">
                      <span className="text-base sm:text-lg">{mode.emoji}</span>
                      <span>{mode.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              onClick={() => {
                playPop();
                setShowCustomModal(true);
              }}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 2, y: 2, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 sm:py-3 rounded-2xl bg-white border-2 border-[#18181B] shadow-brutal font-extrabold text-xs sm:text-sm text-[#18181B] cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Custom Unit</span>
            </motion.button>
          </div>

          <p className="mt-3 text-xs sm:text-sm font-bold text-zinc-600 flex items-center gap-1.5 text-center">
            <span>{activeMode.emoji}</span>
            <span>{activeMode.subtitle}</span>
          </p>
        </section>

        {/* Secret Keyword Easter Egg Banner */}
        <AnimatePresence>
          {activeEasterEgg && dismissedEggKey !== activeEasterEgg.key && (
            <motion.section
              key={activeEasterEgg.key}
              initial={{ opacity: 0, y: -14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              style={{ backgroundColor: activeEasterEgg.bg }}
              className="mt-5 rounded-2xl border-2 border-[#18181B] shadow-brutal px-4 py-3 flex items-center justify-between gap-3"
            >
              <p className="text-xs sm:text-sm font-extrabold text-[#18181B]">
                {activeEasterEgg.banner}
              </p>
              <button
                type="button"
                onClick={() => setDismissedEggKey(activeEasterEgg.key)}
                aria-label="Dismiss easter egg banner"
                className="w-7 h-7 rounded-lg bg-white border-2 border-[#18181B] flex items-center justify-center hover:bg-zinc-100 shrink-0"
              >
                <X className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Empty / Zero State OR Comparisons + Guilt Meter + Conversion Grid */}
        {numericPrice <= 0 ? (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-3xl bg-white border-2 border-[#18181B] shadow-brutal-lg p-8 sm:p-12 text-center max-w-2xl mx-auto"
          >
            {priceInput === '0' ? (
              <>
                <div className="text-5xl mb-3">🧘‍♂️</div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#18181B]">
                  {currencySymbol}0? Congrats, you have achieved financial enlightenment 🧘‍♂️
                </h2>
                <p className="mt-2 text-sm font-semibold text-zinc-600">
                  Your wallet is at peace. Enter a price above or tap a Quick-Fill chip to ruin it.
                </p>
              </>
            ) : (
              <>
                <div className="text-5xl mb-3">💸</div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#18181B]">
                  Enter the cost above to reveal the damage!
                </h2>
                <p className="mt-2 text-sm font-semibold text-zinc-600">
                  Type any price, tap a Quick-Fill chip (like Sneakers or Coffee), or catch the{' '}
                  <span className="font-black text-[#18181B]">Surprise Me 🎲</span> button to start
                  converting into Chais, Momos, Life Hours &amp; more.
                </p>
              </>
            )}
          </motion.section>
        ) : (
          <>
            {/* Expandable "Hours of Your Life" Time Converter */}
            <LifeCostConverter
              priceInInr={priceInInr}
              currency={currency}
              inrPerUsd={INR_PER_USD}
              accent={activeMode.accent}
            />

            {/* Live Impulse Guilt Meter (multi-factor score + 2 AM Danger Zone) */}
            <div className="meltdown-target meltdown-guilt">
              <GuiltMeter
                priceInInr={priceInInr}
                isDangerZone={isDangerZoneActive}
                modeId={activeMode.id}
                itemName={itemName.trim()}
                guiltOverride={activeEasterEgg?.guiltOverride || null}
                onOpenCaptcha={() => setShowCaptchaModal(true)}
              />
            </div>

            {/* Animated Conversion Grid */}
            <section className="mt-7 meltdown-target meltdown-grid">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMode.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
                >
                  {combinedUnits.map((unit, index) => {
                    const count = priceInInr / unit.priceInr;
                    return (
                      <ConversionCard
                        key={`${activeMode.id}-${unit.id}`}
                        unit={unit}
                        count={count}
                        itemName={itemName.trim()}
                        accent={activeMode.accent}
                        badgeBg={activeMode.badgeBg}
                        index={index}
                        currency={currency}
                        inrPerUsd={INR_PER_USD}
                        onOpenPit={handleOpenPit}
                        onDeleteCustom={handleDeleteCustomUnit}
                      />
                    );
                  })}

                  {/* Dashed-Border "+ Add Custom Unit" Card */}
                  <motion.button
                    type="button"
                    onClick={() => {
                      playPop();
                      setShowCustomModal(true);
                    }}
                    whileHover={{ y: -4, boxShadow: '6px 6px 0px #18181B' }}
                    whileTap={{ x: 2, y: 2, boxShadow: '2px 2px 0px #18181B' }}
                    className="min-h-[250px] flex flex-col items-center justify-center gap-3 bg-white/70 hover:bg-white border-2 border-dashed border-[#18181B] rounded-2xl p-6 shadow-brutal transition-colors cursor-pointer group"
                  >
                    <div
                      style={{ backgroundColor: activeMode.accent }}
                      className="w-14 h-14 rounded-2xl border-2 border-[#18181B] shadow-brutal-sm flex items-center justify-center group-hover:scale-105 transition-transform"
                    >
                      <Plus className="w-7 h-7 stroke-[2.5] text-[#18181B]" />
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-extrabold text-[#18181B]">
                        + Add Custom Unit
                      </div>
                      <p className="text-xs font-semibold text-zinc-500 mt-1">
                        Convert into iced matcha, concert tickets, or anything else
                      </p>
                    </div>
                  </motion.button>
                </motion.div>
              </AnimatePresence>
            </section>

            {/* 1995 Inflation Time-Travel Card */}
            <TimeTravelCard
              priceInInr={priceInInr}
              itemName={itemName}
              currency={currency}
              numericPrice={displayedNumericPrice}
            />
          </>
        )}

        {/* Phase 14: Live India Impulse Feed & Broke-O-Meter */}
        <IndiaImpulseFeed
          itemName={itemName}
          priceInInr={priceInInr}
          currency={currency}
          inrPerUsd={INR_PER_USD}
          accent={activeMode.accent}
          currentUser={currentUser}
          userLocation={userLocation}
          isLocationUnlocked={isLocationUnlocked}
          onRequestUnlock={() => setShowLocationModal(true)}
          onFeedChanged={(wasResist) => {
            setFeedRefreshToken((t) => t + 1);
            handleGrantXp(60, 'duel_or_feed');
            if (wasResist) {
              setStreakState(recordResistAction({ totalSavedInr }));
            }
          }}
        />

        <BrokeOMeterLeaderboard
          accent={activeMode.accent}
          currency={currency}
          inrPerUsd={INR_PER_USD}
          refreshToken={feedRefreshToken}
          userLocation={userLocation}
          isLocationUnlocked={isLocationUnlocked}
          onRequestUnlock={() => setShowLocationModal(true)}
        />
      </div>

      {/* Minimal Neo-Brutalist Footer */}
      <footer className="border-t-2 border-[#18181B] bg-white py-5 px-4 sm:px-6 mt-auto meltdown-target">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-bold text-zinc-600">
          <p>
            Prices are scientifically estimated by vibes. Please don&apos;t blame us for your cart.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {customUnits.length > 0 && (
              <button
                type="button"
                onClick={handleResetCustomUnits}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAFAFA] hover:bg-rose-50 border-2 border-[#18181B] shadow-brutal-sm text-xs font-extrabold text-[#18181B] cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Reset Custom Units ({customUnits.length})</span>
              </button>
            )}

            <motion.button
              type="button"
              onClick={handleTriggerMeltdown}
              disabled={isCollapsed}
              whileHover={{ y: -2, boxShadow: '4px 4px 0px #18181B' }}
              whileTap={{ x: 1, y: 1, boxShadow: '1px 1px 0px #18181B' }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white border-2 border-[#18181B] shadow-brutal-sm text-xs font-black cursor-pointer disabled:opacity-50"
            >
              <span>🚨 DO NOT PRESS (Financial Collapse)</span>
            </motion.button>
          </div>
        </div>
      </footer>

      {/* Reactive Wallet Pet Mascot (Bottom-Left) */}
      <WalletMascot
        priceInInr={priceInInr}
        accent={activeMode.accent}
        celebrateToken={walletCelebrateToken}
        equippedHat={lootState.equippedHat}
      />

      {/* ML-Powered WorthIt AI Guide Chatbot (above Surprise Me & Chaos Mode) */}
      <WorthItChatbot
        accent={activeMode.accent}
        context={{
          itemName: itemName.trim(),
          priceInInr,
          displayedPrice: displayedNumericPrice,
          currency,
          inrPerUsd: INR_PER_USD,
          modeLabel: activeMode.label,
          totalSavedInr,
          unlockedSkins,
        }}
      />

      {/* 7-Stage Boss Fight Surprise Me Button (Bottom-Right) */}
      <RunawaySurpriseButton
        accent={activeMode.accent}
        onBossCatch={handleBossCatch}
        onNormalSurprise={handleNormalSurprise}
      />

      {/* Modals */}
      <AnimatePresence>
        {pitTarget && (
          <PhysicsPitModal
            key="physics-pit-modal"
            unit={pitTarget.unit}
            count={pitTarget.count}
            accent={activeMode.accent}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            arcadeBoostActive={lootState.arcadeBoostActive}
            onConsumeArcadeBoost={() => setLootState(consumeArcadeBoost())}
            onSaveMoney={(amt) => {
              handleGrantXp(100, 'play_arcade');
              handleSaveMoney(amt);
            }}
            onClose={() => setPitTarget(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBattleModal && (
          <BattleModeModal
            key="battle-mode-modal"
            itemName={itemName}
            numericPrice={displayedNumericPrice}
            priceInInr={priceInInr}
            currency={currency}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowBattleModal(false)}
          />
        )}
      </AnimatePresence>

      <Suspense fallback={null}>
      <AnimatePresence>
        {showCustomModal && (
          <CustomUnitModal
            key="custom-unit-modal"
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onAdd={handleAddCustomUnit}
            onClose={() => setShowCustomModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showImpulseModal && (
          <CustomImpulseModal
            key="custom-impulse-modal"
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onAdd={handleAddCustomImpulse}
            onClose={() => setShowImpulseModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReceiptModal && (
          <ShareReceiptModal
            key="share-receipt-modal"
            itemName={itemName}
            numericPrice={numericPrice}
            priceInInr={priceInInr}
            currency={currency}
            mode={activeMode}
            units={combinedUnits}
            currentUser={currentUser}
            onClose={() => setShowReceiptModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLeaderboardModal && (
          <LeaderboardModal
            key="leaderboard-modal"
            accent={activeMode.accent}
            currentUser={currentUser}
            pendingScore={pendingScore}
            onUserChange={setCurrentUser}
            onClearPendingScore={() => setPendingScore(null)}
            onClose={() => setShowLeaderboardModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCallModal && (
          <IncomingCallModal
            key="incoming-call-modal"
            itemName={itemName}
            numericPrice={displayedNumericPrice}
            currency={currency}
            accent={activeMode.accent}
            onDecline={(callerId) =>
              setCallDeclineToast(
                callerId === 'mom'
                  ? "Declining Mom's call? Bold move. +50% Emotional Guilt."
                  : 'Dodging Future You? Bold move. +50% Emotional Guilt.'
              )
            }
            onClose={() => setShowCallModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRouletteModal && (
          <FriendRouletteModal
            key="friend-roulette-modal"
            initialPrice={displayedNumericPrice}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onClose={() => setShowRouletteModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMugshotModal && (
          <CrimeMugshotModal
            key="crime-mugshot-modal"
            currentUser={currentUser}
            itemName={itemName}
            numericPrice={displayedNumericPrice}
            priceInInr={priceInInr}
            currency={currency}
            topUnit={combinedUnits[0]}
            accent={activeMode.accent}
            onClose={() => setShowMugshotModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBrokeDateModal && (
          <BrokeDateModal
            key="broke-date-modal"
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onClose={() => setShowBrokeDateModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeliveryTrapModal && (
          <FreeDeliveryTrapModal
            key="free-delivery-trap-modal"
            itemName={itemName}
            priceInInr={priceInInr}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onClose={() => setShowDeliveryTrapModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCaptchaModal && (
          <NeedItCaptchaModal
            key="need-it-captcha-modal"
            itemName={itemName}
            priceInInr={priceInInr}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowCaptchaModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showKundaliModal && (
          <ImpulseKundaliModal
            key="impulse-kundali-modal"
            itemName={itemName}
            numericPrice={displayedNumericPrice}
            priceInInr={priceInInr}
            currency={currency}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowKundaliModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSeesawModal && (
          <GravitySeesawModal
            key="gravity-seesaw-modal"
            itemName={itemName}
            numericPrice={displayedNumericPrice}
            priceInInr={priceInInr}
            currency={currency}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowSeesawModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMathLockModal && (
          <MathLockModal
            key="math-lock-modal"
            numericPrice={displayedNumericPrice}
            priceInInr={priceInInr}
            currency={currency}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowMathLockModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSquadModal && (
          <HostelSquadModal
            key="hostel-squad-modal"
            priceInInr={priceInInr}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            currentUser={currentUser}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowSquadModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showWrappedModal && (
          <RegretWrappedModal
            key="regret-wrapped-modal"
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onClose={() => setShowWrappedModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPolygraphModal && (
          <PolygraphModal
            key="polygraph-modal"
            itemName={itemName}
            numericPrice={displayedNumericPrice}
            priceInInr={priceInInr}
            currency={currency}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowPolygraphModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBreakupModal && (
          <BreakupLetterModal
            key="breakup-letter-modal"
            currentUser={currentUser}
            itemName={itemName}
            numericPrice={displayedNumericPrice}
            priceInInr={priceInInr}
            currency={currency}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowBreakupModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVaultModal && (
          <CoolingVaultModal
            key="cooling-vault-modal"
            itemName={itemName}
            priceInInr={priceInInr}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onVaultCountChange={setVaultCount}
            onClose={() => setShowVaultModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPaydayModal && (
          <PaydaySniperModal
            key="payday-sniper-modal"
            itemName={itemName}
            priceInInr={priceInInr}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onSaveMoney={handleSaveMoney}
            onClose={() => setShowPaydayModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPollModal && (
          <GroupPollModal
            key="group-poll-modal"
            initialPollId={initialPollId}
            itemName={itemName}
            priceInInr={priceInInr}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            currentUser={currentUser}
            onClose={() => {
              setShowPollModal(false);
              setInitialPollId(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Fake OS System Update Brain Reboot Overlay */}
      {showFakeUpdate && (
        <FakeUpdateOverlay
          onComplete={() => {
            setShowFakeUpdate(false);
            setPriceInput('0');
            setItemName('');
            setActiveChipId(null);
            setUpdateCompleteToast(true);
          }}
          onAbort={() => setShowFakeUpdate(false)}
        />
      )}

      {/* Gravity Meltdown Recovery Banner & Floating Stickers */}
      <GravityMeltdown isCollapsed={isCollapsed} onFix={handleFixMeltdown} />

      {/* Indian Daily Soap Dramatic Zoom & Flash Overlay */}
      <SerialModeEffect activeDrama={activeDrama} />

      {/* Exciting Surprise Reveal / Reload Overlay */}
      <AnimatePresence>
        {pendingReveal && (
          <SurpriseRevealOverlay
            key="surprise-reveal-overlay"
            revealType={pendingReveal.type}
            winningPick={pendingReveal.pick}
            currency={currency}
            inrPerUsd={INR_PER_USD}
            accent={activeMode.accent}
            onFinish={handleFinishReveal}
          />
        )}
      </AnimatePresence>

      {/* Interactive Welcome Guide Modal */}
      <AnimatePresence>
        {showWelcomeGuide && (
          <WelcomeGuideModal
            key="welcome-guide-modal"
            accent={activeMode.accent}
            onTryDemo={() => {
              playPop();
              setItemName('Sneakers');
              setPriceInput(currency === 'USD' ? '54' : '4500');
              try {
                localStorage.setItem('worthit_seen_guide_v1', '1');
              } catch {
                // Ignore
              }
              setShowWelcomeGuide(false);
            }}
            onClose={() => {
              try {
                localStorage.setItem('worthit_seen_guide_v1', '1');
              } catch {
                // Ignore
              }
              setShowWelcomeGuide(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Location Unlock Modal for Live Feed & Broke-O-Meter */}
      <AnimatePresence>
        {showLocationModal && (
          <LocationUnlockModal
            key="location-unlock-modal"
            initialLocation={userLocation}
            accent={activeMode.accent}
            onUnlock={(loc) => {
              setUserLocation(loc);
              setShowLocationModal(false);
            }}
            onClose={() => setShowLocationModal(false)}
          />
        )}
      </AnimatePresence>

      {/* Daily Mystery Loot Box Modal */}
      <AnimatePresence>
        {showLootModal && (
          <DailyLootModal
            key="daily-loot-modal"
            lootState={lootState}
            onLootStateChange={setLootState}
            accent={activeMode.accent}
            onClose={() => setShowLootModal(false)}
          />
        )}
      </AnimatePresence>

      {/* Arena & XP Hub Modal (Levels 1-100, Quests, Raid, 1v1 Duels, Referrals) */}
      <AnimatePresence>
        {showArenaModal && (
          <ArenaHubModal
            key="arena-hub-modal"
            incomingDuelId={incomingDuelId}
            xpProfile={xpProfile}
            questState={questState}
            currentUser={currentUser}
            accent={activeMode.accent}
            onEquipTitle={(titleId) => {
              const next = saveXpProfile({ ...xpProfile, equippedTitleId: titleId });
              setXpProfile(next);
            }}
            onOpenLevelSpin={() => setShowLevelSpinModal(true)}
            onAwardXp={(amt, qId) => handleGrantXp(amt, qId)}
            onOpenAuth={() => setShowLeaderboardModal(true)}
            onClose={() => {
              setShowArenaModal(false);
              setIncomingDuelId(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Level-Up Bonus Spin Modal */}
      <AnimatePresence>
        {showLevelSpinModal && (
          <LevelUpSpinModal
            key="level-up-spin-modal"
            level={computeLevelFromTotalXp(xpProfile.totalXp).level}
            accent={activeMode.accent}
            onClaimPrize={(prize) => {
              const latest = loadXpProfile();
              const decremented = saveXpProfile({
                ...latest,
                pendingLevelSpins: Math.max(0, latest.pendingLevelSpins - 1),
              });
              setXpProfile(decremented);
              if (prize.type === 'xp') handleGrantXp(prize.amount);
              else if (prize.type === 'saved') handleSaveMoney(prize.amount);
            }}
            onClose={() => setShowLevelSpinModal(false)}
          />
        )}
      </AnimatePresence>
      </Suspense>
    </motion.div>
  );
}
