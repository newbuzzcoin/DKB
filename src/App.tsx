import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, UserProfile, Transaction } from './types';
import { INITIAL_GAMES, INITIAL_LEADERBOARD } from './data/mockData';

// Component Tabs
import LobbyTab from './components/LobbyTab';
import SportsBettingSection from './components/SportsBettingSection';
import LuckyWheelTab from './components/LuckyWheelTab';
import BankTab from './components/BankTab';
import ReferralTab from './components/ReferralTab';
import AccountTab from './components/AccountTab';
import GameSimulation from './components/GameSimulation';
import LoginGate from './components/LoginGate';
import AdminDashboard from './components/AdminDashboard';
import { 
  playClick, 
  playHover, 
  playWin, 
  setAmbientMuted, 
  unlockAudio, 
  getMutedStatus,
  setVolume,
  getVolume
} from './utils/audio';

// Lucide Icons
import {
  Wallet,
  PiggyBank,
  Gamepad2,
  HelpCircle,
  Settings,
  Bell,
  MessageCircle,
  Share2,
  CheckCircle,
  User,
  Info,
  LogOut,
  Loader2,
  Trophy,
  Compass,
  Coins,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Plus,
  Shield,
  Globe,
  Zap
} from 'lucide-react';

const getGameCoverData = (gameId: string, gameName: string, customImage?: string): {
  title: string;
  subtitle: string;
  image: string;
  glowColor: string;
  glowShadow: string;
  accentClass: string;
  glowBorderClass: string;
} => {
  const normalizedId = (gameId || '').toLowerCase();
  const normalizedName = (gameName || '').toLowerCase();

  // Aviator
  if (normalizedId.includes('aviator') || normalizedName.includes('aviator')) {
    return {
      title: 'AVIATOR',
      subtitle: 'RED FIGHTER JET',
      image: customImage || '/src/assets/images/aviator_premium_cover_1782212437610.jpg',
      glowColor: '#FF3333',
      glowShadow: 'rgba(255, 51, 51, 0.6)',
      accentClass: 'text-[#FF3333]',
      glowBorderClass: 'border-[#FF3333]/30 hover:border-[#FF3333]/60 group-hover:shadow-[0_0_25px_rgba(255,51,51,0.45)]'
    };
  }
  // Mines
  if (normalizedId.includes('mine') || normalizedName.includes('mine')) {
    return {
      title: 'MINES OUTPOST',
      subtitle: 'GLOWING DIAMOND MINE',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600',
      glowColor: '#39FF14',
      glowShadow: 'rgba(57, 255, 20, 0.6)',
      accentClass: 'text-[#39FF14]',
      glowBorderClass: 'border-[#39FF14]/30 hover:border-[#39FF14]/60 group-hover:shadow-[0_0_25px_rgba(57,255,20,0.45)]'
    };
  }
  // Plinko
  if (normalizedId.includes('plinko') || normalizedName.includes('plinko')) {
    return {
      title: 'PLINKO STRIKE',
      subtitle: 'NEON PLINKO BOARD',
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600',
      glowColor: '#FF007F',
      glowShadow: 'rgba(255, 0, 127, 0.6)',
      accentClass: 'text-[#FF007F]',
      glowBorderClass: 'border-[#FF007F]/30 hover:border-[#FF007F]/60 group-hover:shadow-[0_0_25px_rgba(255,0,127,0.45)]'
    };
  }
  // Crash
  if (normalizedId.includes('crash') || normalizedName.includes('crash')) {
    return {
      title: 'CRASH ENGINE',
      subtitle: 'SPACE ROCKET LAUNCH',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=600',
      glowColor: '#FF6200',
      glowShadow: 'rgba(255, 98, 0, 0.6)',
      accentClass: 'text-[#FF6200]',
      glowBorderClass: 'border-[#FF6200]/30 hover:border-[#FF6200]/60 group-hover:shadow-[0_0_25px_rgba(255,98,0,0.45)]'
    };
  }
  // Dragon Tiger
  if (normalizedId.includes('dragon') || normalizedName.includes('dragon') || normalizedName.includes('tiger')) {
    return {
      title: 'DRAGON TIGER',
      subtitle: 'NEON COMBAT DUEL',
      image: 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&q=80&w=600',
      glowColor: '#FFB300',
      glowShadow: 'rgba(255, 179, 0, 0.6)',
      accentClass: 'text-[#FFB300]',
      glowBorderClass: 'border-[#FFB300]/30 hover:border-[#FFB300]/60 group-hover:shadow-[0_0_25px_rgba(255,179,0,0.45)]'
    };
  }
  // Lucky Jet
  if (normalizedId.includes('jet') || normalizedName.includes('jet')) {
    return {
      title: 'LUCKY JET',
      subtitle: 'JET SPEED TRAILS',
      image: 'https://images.unsplash.com/photo-1544376798-89aa6b82c6cd?auto=format&fit=crop&q=80&w=600',
      glowColor: '#00E5FF',
      glowShadow: 'rgba(0, 229, 255, 0.6)',
      accentClass: 'text-[#00E5FF]',
      glowBorderClass: 'border-[#00E5FF]/30 hover:border-[#00E5FF]/60 group-hover:shadow-[0_0_25px_rgba(0,229,255,0.45)]'
    };
  }
  // Dice
  if (normalizedId.includes('dice') || normalizedName.includes('dice')) {
    return {
      title: 'LUCKY DICE',
      subtitle: 'LUXURY GLOWING DICE',
      image: 'https://images.unsplash.com/photo-1595152230535-09795390c397?auto=format&fit=crop&q=80&w=600',
      glowColor: '#FF3F3F',
      glowShadow: 'rgba(255, 63, 63, 0.6)',
      accentClass: 'text-[#FF3F3F]',
      glowBorderClass: 'border-[#FF3F3F]/30 hover:border-[#FF3F3F]/60 group-hover:shadow-[0_0_25px_rgba(255,63,63,0.45)]'
    };
  }
  // Roulette
  if (normalizedId.includes('roulette') || normalizedName.includes('roulette')) {
    return {
      title: 'NEON ROULETTE',
      subtitle: 'PREMIUM CASINO WHEEL',
      image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&q=80&w=600',
      glowColor: '#E040FB',
      glowShadow: 'rgba(224, 64, 251, 0.6)',
      accentClass: 'text-[#E040FB]',
      glowBorderClass: 'border-[#E040FB]/30 hover:border-[#E040FB]/60 group-hover:shadow-[0_0_25px_rgba(224,64,251,0.45)]'
    };
  }
  // Poker
  if (normalizedId.includes('poker') || normalizedName.includes('poker')) {
    return {
      title: 'ROYAL POKER',
      subtitle: 'PREMIUM CHIPS & CARDS',
      image: 'https://images.unsplash.com/photo-1606167668584-78701c57f13d?auto=format&fit=crop&q=80&w=600',
      glowColor: '#9C27B0',
      glowShadow: 'rgba(156, 39, 176, 0.6)',
      accentClass: 'text-[#9C27B0]',
      glowBorderClass: 'border-[#9C27B0]/30 hover:border-[#9C27B0]/60 group-hover:shadow-[0_0_25px_rgba(156,39,176,0.45)]'
    };
  }
  // Teen Patti
  if (normalizedId.includes('patti') || normalizedName.includes('patti') || normalizedName.includes('teen')) {
    return {
      title: 'TEEN PATTI',
      subtitle: 'ROYAL INDIAN CARDS',
      image: 'https://images.unsplash.com/photo-1541562232579-512a21360020?auto=format&fit=crop&q=80&w=600',
      glowColor: '#FFD700',
      glowShadow: 'rgba(255, 215, 0, 0.6)',
      accentClass: 'text-[#FFD700]',
      glowBorderClass: 'border-[#FFD700]/30 hover:border-[#FFD700]/60 group-hover:shadow-[0_0_25px_rgba(255,215,0,0.45)]'
    };
  }
  // Blackjack
  if (normalizedId.includes('blackjack') || normalizedName.includes('blackjack')) {
    return {
      title: 'BLACKJACK VIP',
      subtitle: 'GOLD & BLACK SUITE',
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=600',
      glowColor: '#3F51B5',
      glowShadow: 'rgba(63, 81, 181, 0.6)',
      accentClass: 'text-[#3F51B5]',
      glowBorderClass: 'border-[#3F51B5]/30 hover:border-[#3F51B5]/60 group-hover:shadow-[0_0_25px_rgba(63,81,181,0.45)]'
    };
  }
  // Baccarat
  if (normalizedId.includes('baccarat') || normalizedName.includes('baccarat')) {
    return {
      title: 'BACCARAT PLATINUM',
      subtitle: 'LUXURY CASINO TABLE',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=600',
      glowColor: '#FF5722',
      glowShadow: 'rgba(255, 87, 34, 0.6)',
      accentClass: 'text-[#FF5722]',
      glowBorderClass: 'border-[#FF5722]/30 hover:border-[#FF5722]/60 group-hover:shadow-[0_0_25px_rgba(255,87,34,0.45)]'
    };
  }
  // Slots / Chicken Road
  if (normalizedId.includes('slot') || normalizedName.includes('slot') || normalizedId.includes('chicken') || normalizedName.includes('chicken')) {
    return {
      title: (gameName || 'SLOTS').toUpperCase(),
      subtitle: 'PREMIUM SLOT MACHINE',
      image: 'https://images.unsplash.com/photo-1596838132731-3301c3fd4317?auto=format&fit=crop&q=80&w=600',
      glowColor: '#39FF14',
      glowShadow: 'rgba(57, 255, 20, 0.6)',
      accentClass: 'text-[#39FF14]',
      glowBorderClass: 'border-[#39FF14]/30 hover:border-[#39FF14]/60 group-hover:shadow-[0_0_25px_rgba(57,255,20,0.45)]'
    };
  }
  // Andar Bahar
  if (normalizedId.includes('andar') || normalizedName.includes('andar') || normalizedName.includes('bahar')) {
    return {
      title: 'ANDAR BAHAR',
      subtitle: 'ELEGANT INDIAN CARDS',
      image: 'https://images.unsplash.com/photo-1538137524007-21e48fa42f3f?auto=format&fit=crop&q=80&w=600',
      glowColor: '#E91E63',
      glowShadow: 'rgba(233, 30, 99, 0.6)',
      accentClass: 'text-[#E91E63]',
      glowBorderClass: 'border-[#E91E63]/30 hover:border-[#E91E63]/60 group-hover:shadow-[0_0_25px_rgba(233,30,99,0.45)]'
    };
  }
  // Fishing Game
  if (normalizedId.includes('fish') || normalizedName.includes('fish')) {
    return {
      title: 'NEON FISHING',
      subtitle: 'NEON UNDERWATER WORLD',
      image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=600',
      glowColor: '#00E5FF',
      glowShadow: 'rgba(0, 229, 255, 0.6)',
      accentClass: 'text-[#00E5FF]',
      glowBorderClass: 'border-[#00E5FF]/30 hover:border-[#00E5FF]/60 group-hover:shadow-[0_0_25px_rgba(0,229,255,0.45)]'
    };
  }
  // Fruit Party
  if (normalizedId.includes('fruit') || normalizedName.includes('fruit')) {
    return {
      title: 'FRUIT PARTY',
      subtitle: 'LUXURY GLOWING FRUITS',
      image: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&q=80&w=600',
      glowColor: '#8BC34A',
      glowShadow: 'rgba(139, 195, 74, 0.6)',
      accentClass: 'text-[#8BC34A]',
      glowBorderClass: 'border-[#8BC34A]/30 hover:border-[#8BC34A]/60 group-hover:shadow-[0_0_25px_rgba(139,195,74,0.45)]'
    };
  }
  // Fortune Wheel
  if (normalizedId.includes('wheel') || normalizedName.includes('wheel')) {
    return {
      title: 'FORTUNE WHEEL 3D',
      subtitle: 'SPIN OF CYBERPUNK',
      image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&q=80&w=600',
      glowColor: '#39FF14',
      glowShadow: 'rgba(57, 255, 20, 0.6)',
      accentClass: 'text-[#39FF14]',
      glowBorderClass: 'border-[#39FF14]/30 hover:border-[#39FF14]/60 group-hover:shadow-[0_0_25px_rgba(57,255,20,0.45)]'
    };
  }

  // Default Fallback
  return {
    title: (gameName || 'PREMIUM GAME').toUpperCase(),
    subtitle: 'AAA CYBER LAUNCHER',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=600',
    glowColor: '#39FF14',
    glowShadow: 'rgba(57, 255, 20, 0.6)',
    accentClass: 'text-[#39FF14]',
    glowBorderClass: 'border-[#39FF14]/30 hover:border-[#39FF14]/60 group-hover:shadow-[0_0_25px_rgba(57,255,20,0.45)]'
  };
};

export default function App() {
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState<'bank' | 'games' | 'wheel' | 'refer' | 'account'>('games');
  const [showAdminDashboard, setShowAdminDashboard] = useState<boolean>(false);
  const [gamesSubView, setGamesSubView] = useState<'lobby' | 'sports'>('lobby');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [bankPresetTab, setBankPresetTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volumeValue, setVolumeValue] = useState<number>(0.7);
  const [headerShowBalance, setHeaderShowBalance] = useState<boolean>(true);
  const [scrolledPastHero, setScrolledPastHero] = useState<boolean>(true);
  
  // Header and Footer visibility on scroll
  const [isHeaderVisible, setIsHeaderVisible] = useState<boolean>(true);
  const [isFooterVisible, setIsFooterVisible] = useState<boolean>(true);
  const lastScrollTopRef = useRef<number>(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMainScroll = (e: any) => {
    const scrollTop = e.currentTarget.scrollTop;
    const lastScrollTop = lastScrollTopRef.current;
    
    // Always show both header and footer when at or near the very top of the page
    if (scrollTop <= 15) {
      setIsHeaderVisible(true);
      setIsFooterVisible(true);
      lastScrollTopRef.current = scrollTop;
      return;
    }

    // Determine direction and minimize/show according to specs
    if (scrollTop > lastScrollTop) {
      // Scrolling DOWNWARDS:
      // - The footer bar stays sticky.
      setIsFooterVisible(true);
      // - The header minimizes (hidden/minimized).
      setIsHeaderVisible(false);
    } else if (scrollTop < lastScrollTop) {
      // Scrolling UPWARDS:
      // - The footer minimizes (hidden/minimized).
      setIsFooterVisible(false);
      // - The header stays sticky (visible).
      setIsHeaderVisible(true);
    }

    lastScrollTopRef.current = scrollTop;

    // Detect when scrolling stops to restore the header/footer
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      // "and appears as soon as scrolling is stop." -> Header appears when scroll stops.
      setIsHeaderVisible(true);
      // Also restore the footer when scroll stops
      setIsFooterVisible(true);
    }, 250);
  };

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);
  
  // Login Gate State Check
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('tenzo_bet_logged_in') === 'true';
  });
  
  // High fidelity user state
  const [user, setUser] = useState<UserProfile>(() => {
    // Attempt local storage cache
    const cached = localStorage.getItem('tenzo_bet_user');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object' && parsed.username) {
          return parsed;
        }
      } catch (e) {
        // Fallback
      }
    }
    return {
      username: 'HighRoller777',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      vipLevel: 1,
      vipExp: 220,
      vipExpMax: 1000,
      walletBalance: 125000,
      bonusBalance: 1200,
      totalReferralEarning: 24500,
      totalDeposited: 150000,
      totalWithdrawn: 49500,
      referralCode: 'TENZO_ROYAL_77',
      dailyStreak: 3,
      checkedInToday: false,
      balanceVersion: 0
    };
  });

  // Favorite games tracking
  const [favorites, setFavorites] = useState<string[]>(['aviator', 'roulette']);

  // Dynamic ledger actions
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    return [
      {
        id: 'tx-1',
        type: 'deposit',
        amount: 50000,
        timestamp: '11:45 AM',
        status: 'SUCCESS',
        description: 'Instant UPI Deposit received'
      },
      {
        id: 'tx-2',
        type: 'win',
        amount: 14200,
        timestamp: '11:02 AM',
        status: 'SUCCESS',
        description: 'Fortune hand won on Aviator'
      },
      {
        id: 'tx-3',
        type: 'withdraw',
        amount: 12000,
        timestamp: 'Yesterday',
        status: 'SUCCESS',
        description: 'IMPS Vault payout completed'
      }
    ];
  });

  // Unique Unified Data & Settlement accounts synchronized for all pages
  const [sharedBanks, setSharedBanks] = useState<any[]>(() => {
    const saved = localStorage.getItem('tenzo_saved_bank_accounts') || localStorage.getItem('tenzo_linked_banks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return [parsed[0]].map((item: any) => ({
            id: item.id || 'bank-1',
            bankName: item.bankName || 'HDFC BANK',
            accountNumber: item.accountNumber || item.number || '5010048192811',
            number: item.number || item.accountNumber || '5010048192811',
            holderName: item.holderName || item.holder || 'Debupam Gogoi',
            holder: item.holder || item.holderName || 'Debupam Gogoi',
            ifscCode: item.ifscCode || item.ifsc || 'HDFC0001234',
            ifsc: item.ifsc || item.ifscCode || 'HDFC0001234',
            isDefault: true,
            isPrimary: true
          }));
        }
      } catch (e) {}
    }
    return [
      {
        id: 'bank-1',
        bankName: 'HDFC BANK',
        accountNumber: '5010048192811',
        number: '5010048192811',
        holderName: 'Debupam Gogoi',
        holder: 'Debupam Gogoi',
        ifscCode: 'HDFC0001234',
        ifsc: 'HDFC0001234',
        isDefault: true,
        isPrimary: true
      }
    ];
  });

  const [sharedUpis, setSharedUpis] = useState<any[]>(() => {
    const saved = localStorage.getItem('tenzo_saved_upi_accounts') || localStorage.getItem('tenzo_linked_upis');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return [parsed[0]].map((item: any) => ({
            id: item.id || 'upi-1',
            nickname: item.nickname || 'Primary UPI',
            upiId: item.upiId || item.vpa || 'debupam7@okaxis',
            vpa: item.vpa || item.upiId || 'debupam7@okaxis',
            isDefault: true,
            isPrimary: true
          }));
        }
      } catch (e) {}
    }
    return [
      { id: 'upi-1', nickname: 'Primary UPI', upiId: 'debupam7@okaxis', vpa: 'debupam7@okaxis', isDefault: true, isPrimary: true }
    ];
  });

  // Cross-Tab/Screen Persistent settlement configurations
  useEffect(() => {
    const serialized = JSON.stringify(sharedBanks);
    localStorage.setItem('tenzo_saved_bank_accounts', serialized);
    localStorage.setItem('tenzo_linked_banks', serialized);
  }, [sharedBanks]);

  useEffect(() => {
    const serialized = JSON.stringify(sharedUpis);
    localStorage.setItem('tenzo_saved_upi_accounts', serialized);
    localStorage.setItem('tenzo_linked_upis', serialized);
  }, [sharedUpis]);

  // Active game overlay state
  const [activePlayGame, setActivePlayGame] = useState<Game | null>(null);

  // High fidelity 3D Loading Game states (4-second smooth progress animation)
  const [loadingGame, setLoadingGame] = useState<Game | null>(null);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [livePing, setLivePing] = useState<number>(12);

  useEffect(() => {
    if (!loadingGame) return;
    const interval = setInterval(() => {
      setLivePing(Math.floor(Math.random() * 5) + 11); // Fluctuate between 11ms and 15ms
    }, 1200);
    return () => clearInterval(interval);
  }, [loadingGame]);

  // Settings structure synchronized from server db
  const [globalSettings, setGlobalSettings] = useState<any>({
    referral_commission_percentage: 10,
    automatic_deposit_approval: false,
    hero_poster_url: '',
    hero_heading: '🔥 Tenzo VIP Mega Booster',
    hero_subheading: 'Earn 200% match bonus on your next UPI deposit today!',
    hero_cta_type: 'deposit'
  });

  // Games state synchronized from server db
  const [games, setGames] = useState<Game[]>(INITIAL_GAMES);

  // Miscellaneous modal states
  const [showSupport, setShowSupport] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'agent'; text: string }[]>([
    { sender: 'agent', text: 'Welcome to Tenzo VIP Concierge! How can we assist your cashouts or deposits today?' }
  ]);

  const [showNotification, setShowNotification] = useState<boolean>(false);

  const [balanceChange, setBalanceChange] = useState<{ type: 'increase' | 'decrease'; diff: number } | null>(null);
  const prevBalanceRef = useRef<number>(user.walletBalance);

  useEffect(() => {
    if (prevBalanceRef.current !== user.walletBalance) {
      const diff = user.walletBalance - prevBalanceRef.current;
      if (diff > 0) {
        setBalanceChange({ type: 'increase', diff });
      } else if (diff < 0) {
        setBalanceChange({ type: 'decrease', diff: Math.abs(diff) });
      }
      prevBalanceRef.current = user.walletBalance;

      const timer = setTimeout(() => {
        setBalanceChange(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user.walletBalance]);

  const lastLocalUpdateRef = useRef<number>(0);

  // Cache user data
  useEffect(() => {
    localStorage.setItem('tenzo_bet_user', JSON.stringify(user));
  }, [user]);

  // Real-time synchronization loop with db.json
  useEffect(() => {
    let active = true;
    const syncWithBackend = async () => {
      try {
        const res = await fetch('/api/db');
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === 'ok' && active) {
          if (data.db.global_settings) {
            setGlobalSettings(data.db.global_settings);
          }
          if (data.db.games) {
            setGames(data.db.games);
          }
          const dbUsers = data.db.users || [];
          // Search for 'HighRoller777' or matching current user
          const matchedDBUser = dbUsers.find((u: any) => u.username === user.username);
          if (matchedDBUser) {
            setUser((prev) => {
              const currentVer = prev.balanceVersion || 0;
              const incomingVer = matchedDBUser.balance_version || 0;

              // Only accept wallet/bonus balance from server if the server has processed
              // the latest state or has external edits (e.g. approved depositor / admin overrides)
              const isDatabaseNewerOrEqual = incomingVer >= currentVer;

              return {
                ...prev,
                walletBalance: isDatabaseNewerOrEqual ? matchedDBUser.balance : prev.walletBalance,
                bonusBalance: isDatabaseNewerOrEqual ? matchedDBUser.bonus_balance : prev.bonusBalance,
                balanceVersion: Math.max(currentVer, incomingVer),
                vipLevel: matchedDBUser.vip_level === 'Diamond' ? 5 : matchedDBUser.vip_level === 'Platinum' ? 4 : matchedDBUser.vip_level === 'Gold' ? 3 : matchedDBUser.vip_level === 'Silver' ? 2 : 1,
                referralCode: matchedDBUser.referral_code || prev.referralCode,
              };
            });
          }

          // Pull live transaction log entries for the connected user
          const dbDeposits = (data.db.deposits || [])
            .filter((d: any) => d.user_id === matchedDBUser?.user_id || d.username === user.username)
            .map((d: any, idx: number) => ({
              id: `db-dep-${idx}-${d.created_at}`,
              type: 'deposit' as const,
              amount: d.amount,
              timestamp: new Date(d.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: d.status,
              description: d.utr_number ? `UPI Reference: ${d.utr_number}` : `Instant Deposit: ${d.payment_method || 'UPI_AUTO'}`
            }));

          const dbWithdrawals = (data.db.withdrawals || [])
            .filter((w: any) => w.user_id === matchedDBUser?.user_id || w.username === user.username)
            .map((w: any, idx: number) => ({
              id: `db-wth-${idx}-${w.created_at}`,
              type: 'withdraw' as const,
              amount: w.amount,
              timestamp: new Date(w.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: w.status,
              description: `A/C release: ${w.account_number || w.upi_id || 'Transfer'}`
            }));

          // Merge them with initial ledger so experience is rich
          const mergedLogs = [...dbDeposits, ...dbWithdrawals];
          if (mergedLogs.length > 0) {
            setTransactions((prev) => {
              const nonDb = prev.filter(t => !t.id.startsWith('db-'));
              return [...mergedLogs, ...nonDb].slice(0, 30);
            });
          }
        }
      } catch (err) {
        console.warn("Lobby sync failed with database endpoint:", err);
      }
    };

    syncWithBackend();
    const poller = setInterval(syncWithBackend, 4000);
    return () => {
      active = false;
      clearInterval(poller);
    };
  }, [user.username]);

  // Handle auto-visibility of header control components depending on current view context
  useEffect(() => {
    if (activeTab !== 'games' || gamesSubView === 'sports') {
      setScrolledPastHero(true);
    } else {
      setScrolledPastHero(false);
    }
  }, [activeTab, gamesSubView]);

  // Synchronize audio state and listen for browser interaction gestures to unlock AudioContext
  useEffect(() => {
    setAmbientMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    setVolume(volumeValue);
  }, [volumeValue]);

  useEffect(() => {
    const handleGesture = () => {
      unlockAudio();
    };
    window.addEventListener('click', handleGesture);
    window.addEventListener('pointerdown', handleGesture);
    window.addEventListener('keydown', handleGesture);
    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  const handleUpdateUser = async (updated: UserProfile) => {
    lastLocalUpdateRef.current = Date.now();

    // Calculate deltas relative to the user prop at the moment the child component called us
    const walletDelta = updated.walletBalance - user.walletBalance;
    const bonusDelta = updated.bonusBalance - user.bonusBalance;
    const vipExpDelta = (updated.vipExp || 0) - (user.vipExp || 0);
    const totalDepositedDelta = (updated.totalDeposited || 0) - (user.totalDeposited || 0);
    const totalWithdrawnDelta = (updated.totalWithdrawn || 0) - (user.totalWithdrawn || 0);

    setUser((prev) => {
      const nextVer = (prev.balanceVersion || 0) + 1;
      const newWalletBalance = Math.max(0, prev.walletBalance + walletDelta);
      const newBonusBalance = Math.max(0, prev.bonusBalance + bonusDelta);
      const newVipExp = Math.max(0, (prev.vipExp || 0) + vipExpDelta);
      const newTotalDeposited = Math.max(0, (prev.totalDeposited || 0) + totalDepositedDelta);
      const newTotalWithdrawn = Math.max(0, (prev.totalWithdrawn || 0) + totalWithdrawnDelta);

      // Simple level-up check if VIP Exp overflows max
      let newVipLevel = updated.vipLevel !== user.vipLevel ? updated.vipLevel : prev.vipLevel;
      let newVipExpMax = prev.vipExpMax || 1000;
      if (newVipExp >= newVipExpMax) {
        newVipLevel += 1;
        newVipExpMax = Math.floor(newVipExpMax * 1.5);
      }

      // Asynchronously trigger server side sync using exact generated version tag
      fetch('/api/client/update-balance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: prev.username,
          balance: newWalletBalance,
          bonusBalance: newBonusBalance,
          balanceVersion: nextVer
        })
      }).catch((err) => {
        console.warn("Failed to update database balance:", err);
      });

      return {
        ...prev,
        ...updated,
        walletBalance: newWalletBalance,
        bonusBalance: newBonusBalance,
        vipExp: newVipExp,
        vipExpMax: newVipExpMax,
        vipLevel: newVipLevel,
        totalDeposited: newTotalDeposited,
        totalWithdrawn: newTotalWithdrawn,
        balanceVersion: nextVer
      };
    });
  };

  const handleLogin = (username: string, avatar: string) => {
    setUser((prev) => ({
      ...prev,
      username,
      avatar
    }));
    setIsLoggedIn(true);
    localStorage.setItem('tenzo_bet_logged_in', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('tenzo_bet_logged_in', 'false');
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Pre-load loading screen with dynamic progress (exactly 4 seconds slow progress ticker)
  const handleSelectGame = (game: Game) => {
    setLoadingGame(game);
    setLoadingProgress(0);
    
    const duration = 4000; // 4000ms is exactly 4 seconds
    const intervalTime = 40; // update progress every 40ms 
    const totalSteps = duration / intervalTime; // 100 steps
    let step = 0;
    
    const timer = setInterval(() => {
      step++;
      const basePercentage = (step / totalSteps) * 100;
      
      // Add standard organic minor fluctuations so it behaves like a live connection
      const fluctuation = Math.sin(step * 0.1) * 1.2; 
      const currentVal = Math.min(100, Math.max(0, Math.round(basePercentage + fluctuation)));
      
      setLoadingProgress(currentVal);
      
      if (step >= totalSteps) {
        clearInterval(timer);
        setLoadingProgress(100);
        setTimeout(() => {
          setActivePlayGame(game);
          setLoadingGame(null);
          setLoadingProgress(0);
        }, 150); // Tiny smooth premium fade lag
      }
    }, intervalTime);
  };

  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);
  };

  // Support Chat simulator responses
  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    const newMsgs = [...chatMessages, { sender: 'user' as const, text: userMsg }];
    setChatMessages(newMsgs);
    setChatInput('');

    setTimeout(() => {
      let automatedRes = "Our VIP desk represents 24/7 dedicated support. For manual sandboxed UPI validations, your payout typically settles on the ledger in under 5 minutes.";
      if (userMsg.toLowerCase().includes('withdraw') || userMsg.toLowerCase().includes('cash')) {
        automatedRes = "To withdraw, visit the Bank tab, choose your preferred IMPS/USDT method, input the amount and submit. Payouts complete swiftly.";
      } else if (userMsg.toLowerCase().includes('fail') || userMsg.toLowerCase().includes('error')) {
        automatedRes = "If a slot hand hits a networking bottleneck, the certified Provably Fair SHA-256 algorithm rolls back or auto-saves game states. Rest assured, your funds are safe!";
      }

      setChatMessages((prev) => [...prev, { sender: 'agent' as const, text: automatedRes }]);
    }, 1000);
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const isSportsViewActive = activeTab === 'games' && gamesSubView === 'sports';

  return (
    <div className={`min-h-screen ${isSportsViewActive ? 'pb-16 bg-[#FAFAFA] text-[#111111]' : 'pb-28 bg-[#040B1D] text-white'} flex flex-col items-center select-none transition-colors duration-300`}>
      {/* Container sizing for Android viewport preview */}
      <div className={`w-full max-w-md h-screen ${isSportsViewActive ? 'bg-[#FAFAFA]' : 'bg-[#040B1D]'} flex flex-col relative overflow-hidden shadow-2xl transition-colors duration-300`}>
        
        {/* Absolute Background Glowing Gradients */}
        {!isSportsViewActive && (
          <>
            <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-[#071A3D] to-transparent pointer-events-none z-0" />
            <div className="absolute top-[20%] left-[-50px] w-48 h-48 bg-[#39FF14]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[20%] right-[-50px] w-48 h-48 bg-[#00C853]/5 rounded-full blur-3xl pointer-events-none" />
          </>
        )}

        {!isLoggedIn ? (
          <LoginGate onLogin={handleLogin} />
        ) : (
          <>
            {/* 1. STICKY / FIXED VIP HEADER WITH NEW PREMIUM THEME */}
            {!isSportsViewActive && !activePlayGame && !loadingGame && !showAdminDashboard && (
              <div className="flex-none w-full relative z-[9999]">
                <motion.header
                  initial={{ y: 0, opacity: 1 }}
                  animate={{
                    y: isHeaderVisible ? 0 : -72,
                    opacity: isHeaderVisible ? 1 : 0
                  }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="relative w-full h-16 bg-[#040B1D] px-4 flex items-center justify-between select-none border-b border-x border-white/[0.05] rounded-b-2xl shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
                >

                {/* Large TENZO BET logo */}
                <div className="relative flex items-center gap-2 select-none cursor-pointer" onClick={() => setActiveTab('games')}>
                  {/* Faint green ambient glow behind the logo only */}
                  <div className="absolute -inset-1 bg-[#32ff5a]/8 rounded-full blur-lg pointer-events-none -z-10" />
                  
                  {/* Styled Slanted Modern TF Logo - crisp and high contrast, reduced size */}
                  <svg className="w-[38px] h-[38px] shrink-0 filter drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.5)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Slanted Stylized T Part in Neon Gradient */}
                    <path 
                      d="M 22 20 H 95 L 91.5 34 H 54 L 42.5 80 H 26.5 L 38 34 H 18.5 L 20 28 H 58 L 59.5 24 H 21 L 22 20 Z" 
                      fill="url(#header-logo-grad-green)" 
                    />
                    {/* Slanted Stylized F Part in Clean White/Silver */}
                    <path 
                      d="M 60 38 H 87.5 L 85 48 H 68.5 L 60.5 80 H 49.5 Z" 
                      fill="url(#header-logo-grad-white)" 
                    />
                    <defs>
                      <linearGradient id="header-logo-grad-green" x1="20" y1="20" x2="95" y2="80" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#32ff5a" />
                        <stop offset="1" stopColor="#00C853" />
                      </linearGradient>
                      <linearGradient id="header-logo-grad-white" x1="49.5" y1="38" x2="87.5" y2="80" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFFFFF" />
                        <stop offset="1" stopColor="#E2E8F0" />
                      </linearGradient>
                    </defs>
                  </svg>
                  {/* White + Neon Green branding */}
                  <div className="flex flex-col justify-center">
                    <span className="font-sans font-black italic text-[15px] tracking-wider text-white leading-none">TENZO</span>
                    <span className="font-sans font-black italic text-[11px] tracking-widest text-[#32ff5a] uppercase leading-none mt-0.5">BET</span>
                  </div>
                </div>
                
                {/* RIGHT: Combined Premium Wallet and Deposit Controls in a single integrated, ultra-minimalist horizontal capsule */}
                <div className="relative flex items-center bg-[#141c2d]/60 backdrop-blur-[22px] border border-[#32ff5a]/20 rounded-full pl-3 pr-1.5 py-1 gap-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.5),_inset_0_1px_1px_rgba(255,255,255,0.05)] select-none shrink-0 h-8">
                  {/* Wallet Icon & Balance Area */}
                  <div className="relative flex items-center gap-1.5 shrink-0">
                    <Wallet className="w-3.5 h-3.5 text-[#32ff5a] shrink-0 filter drop-shadow-[0_0_3px_rgba(50,255,90,0.5)]" />
                    
                    <div className="relative flex items-center min-w-[55px]">
                      <AnimatePresence>
                        {balanceChange && headerShowBalance && (
                          <motion.span
                            initial={{ opacity: 0, y: 4, scale: 0.8 }}
                            animate={{ opacity: 1, y: -14, scale: 1.05 }}
                            exit={{ opacity: 0, y: -24, scale: 0.8 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className={`absolute left-0 font-sans font-black text-[9px] pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] ${
                              balanceChange.type === 'increase' ? 'text-green-400' : 'text-red-400'
                            }`}
                          >
                            {balanceChange.type === 'increase' ? '+' : '-'}₹{balanceChange.diff.toLocaleString('en-IN')}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <motion.span 
                        key={user.walletBalance}
                        animate={
                          balanceChange?.type === 'increase'
                            ? { scale: [1, 1.15, 1], color: ['#ffffff', '#32ff5a', '#ffffff'] }
                            : balanceChange?.type === 'decrease'
                            ? { scale: [1, 1.15, 1], color: ['#ffffff', '#ff4d4d', '#ffffff'] }
                            : { scale: 1, color: '#ffffff' }
                        }
                        transition={{ duration: 0.6, ease: 'easeInOut' }}
                        className="font-sans font-extrabold text-[11px] tracking-wider inline-block text-white"
                      >
                        {headerShowBalance ? formatBalance(user.walletBalance) : "₹ ••••••"}
                      </motion.span>
                    </div>

                    {/* Eye toggle directly next to balance */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playClick();
                        setHeaderShowBalance(!headerShowBalance);
                      }}
                      className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-white/5 transition-all duration-200 cursor-pointer shrink-0"
                      title={headerShowBalance ? "Hide Balance" : "Show Balance"}
                    >
                      {headerShowBalance ? <Eye className="w-2.5 h-2.5 text-stone-400 hover:text-white transition-colors" /> : <EyeOff className="w-2.5 h-2.5 text-stone-400 hover:text-white transition-colors" />}
                    </button>
                  </div>

                  {/* Subtle vertical glass divider line */}
                  <div className="h-4 w-[1px] bg-white/10 shrink-0" />

                  {/* High-End Sleek Deposit Pill inside the capsule */}
                  <motion.button
                    onClick={() => {
                      playClick();
                      setBankPresetTab('deposit');
                      setActiveTab('bank');
                    }}
                    whileTap={{ scale: 0.93 }}
                    className="relative overflow-hidden bg-gradient-to-r from-[#6BFF4A] to-[#18D63A] text-black text-[10px] font-sans font-black italic px-2.5 py-1 rounded-full border-none shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),_0_2px_8px_rgba(24,214,58,0.3)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),_0_4px_12px_rgba(24,214,58,0.4)] transition-all duration-300 cursor-pointer flex items-center justify-center gap-0.5 shrink-0"
                  >
                    {/* Gloss highlight on top half of pill */}
                    <div className="absolute top-0 left-0 right-0 h-[45%] bg-white/20 rounded-t-full pointer-events-none" />
                    <Plus className="w-3 h-3 stroke-[3] text-black shrink-0" />
                    <span className="tracking-wide">ADD</span>
                  </motion.button>
                </div>
              </motion.header>
              {/* Permanent safe gap removed to align hero directly with header boundary */}
            </div>
          )}

        {/* 2. TAB VIEWS WRAPPER WITH MOTION TRANSITIONS */}
        <main 
          onScroll={handleMainScroll}
          className={`flex-1 select-none relative z-10 overflow-y-auto w-full ${isSportsViewActive ? 'px-0 pt-0 pb-0' : `px-4 pt-3 ${activeTab === 'bank' ? 'pb-6' : 'pb-[110px]'}`}`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.18 }}
              className="w-full"
            >
              {activeTab === 'games' && (
                gamesSubView === 'sports' ? (
                  <SportsBettingSection
                    user={user}
                    onUpdateUser={handleUpdateUser}
                    onAddTransaction={handleAddTransaction}
                    onOpenAviator={() => handleSelectGame(games[0] || INITIAL_GAMES[0])}
                    onBackToLobby={() => setGamesSubView('lobby')}
                    onNavigateBank={(tab) => {
                      setBankPresetTab(tab);
                      setActiveTab('bank');
                    }}
                    bankAccounts={sharedBanks}
                    onUpdateBankAccounts={setSharedBanks}
                    upiAccounts={sharedUpis}
                    onUpdateUpiAccounts={setSharedUpis}
                  />
                ) : (
                  <LobbyTab
                    games={games}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    onSelectGame={handleSelectGame}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    user={user}
                    onUpdateUser={handleUpdateUser}
                    onAddTransaction={handleAddTransaction}
                    onNavigateBank={(tab) => {
                      setBankPresetTab(tab);
                      setActiveTab('bank');
                    }}
                    transactions={transactions}
                    onEnterSportsbook={() => setGamesSubView('sports')}
                    globalSettings={globalSettings}
                  />
                )
              )}

              {activeTab === 'bank' && (
                <BankTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  defaultTab={bankPresetTab}
                  onBack={() => setActiveTab('games')}
                  bankAccounts={sharedBanks}
                  onUpdateBankAccounts={setSharedBanks}
                  upiAccounts={sharedUpis}
                  onUpdateUpiAccounts={setSharedUpis}
                />
              )}

              {activeTab === 'wheel' && (
                <LuckyWheelTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                />
              )}

              {activeTab === 'refer' && (
                <ReferralTab
                  user={user}
                  leaderboard={INITIAL_LEADERBOARD}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                />
              )}

              {activeTab === 'account' && (
                <AccountTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                  onLogout={handleLogout}
                  onOpenAdmin={() => {
                    playClick();
                    setShowAdminDashboard(true);
                  }}
                  onNavigate={(tab, subTab) => {
                    playClick();
                    setActiveTab(tab);
                    if (subTab) {
                      setBankPresetTab(subTab);
                    }
                  }}
                  bankAccounts={sharedBanks}
                  onUpdateBankAccounts={setSharedBanks}
                  upiAccounts={sharedUpis}
                  onUpdateUpiAccounts={setSharedUpis}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Solid background mask at the bottom to prevent games/content from showing behind the floating footer */}
        {!isSportsViewActive && activeTab !== 'bank' && !activePlayGame && (
          <motion.div 
            initial={{ opacity: 1 }}
            animate={{ opacity: isFooterVisible ? 1 : 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="fixed bottom-0 inset-x-0 h-[120px] bg-gradient-to-t from-[#040B1D] via-[#040B1D] via-75% to-transparent z-30 pointer-events-none"
          />
        )}

        {/* 3. PREMIUM MINIMALIST STICKY NAVIGATION FOOTER */}
        {!isSportsViewActive && activeTab !== 'bank' && !activePlayGame && (
          <motion.div 
            initial={{ y: 0, opacity: 1 }}
            animate={{ 
              y: isFooterVisible ? 0 : 100, 
              opacity: isFooterVisible ? 1 : 0 
            }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed bottom-4 inset-x-3 mx-auto w-[calc(100%-24px)] max-w-[400px] z-40 select-none pb-safe"
          >
            {/* Ambient green lighting underneath the bar */}
            <div className="absolute -inset-1 bg-[#55FF4F]/6 rounded-[24px] blur-lg pointer-events-none -z-20" />
            <div className="absolute -inset-1.5 bg-black/35 rounded-[24px] blur-md pointer-events-none -z-30" />
            
            <nav className="relative w-full h-[64px] bg-[#071321]/65 backdrop-blur-[24px] backdrop-saturate-[1.8] border border-white/10 rounded-[24px] shadow-[0_10px_32px_rgba(0,0,0,0.55),_inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-between px-2 overflow-visible">
              {/* Dark navy background overlay to guarantee readability */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#071321]/95 to-[#040911]/98 rounded-[24px] -z-10" />
              
              {/* Subtle top light reflection highlight */}
              <div className="absolute top-0 inset-x-5 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
              
              {/* Subtle diagonal reflection shine */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/2 to-transparent pointer-events-none rounded-[24px]" />

              {[
                { id: 'games', label: 'Games', icon: <Gamepad2 className="w-[19px] h-[19px]" /> },
                { id: 'sports', label: 'Sports', icon: <Trophy className="w-[17px] h-[17px]" /> },
                { id: 'wheel', label: 'Wheel', icon: null },
                { id: 'refer', label: 'Refer', icon: <Share2 className="w-[17px] h-[17px]" /> },
                { id: 'account', label: 'Account', icon: <User className="w-[17px] h-[17px]" /> }
              ].map((navItem) => {
                const isTabActive = navItem.id === 'sports'
                  ? (activeTab === 'games' && gamesSubView === 'sports')
                  : (navItem.id === 'games'
                    ? (activeTab === 'games' && gamesSubView === 'lobby')
                    : activeTab === navItem.id);

                if (navItem.id === 'wheel') {
                  const isWheelActive = activeTab === 'wheel';
                  return (
                    <div key="wheel-center" className="relative -top-3 flex flex-col items-center justify-center w-[60px] select-none shrink-0 overflow-visible">
                      {/* Pulse ring animation container */}
                      <motion.div
                        className="absolute -inset-1 rounded-full pointer-events-none -z-10"
                        animate={isWheelActive ? {
                          boxShadow: [
                            '0 0 8px rgba(85, 255, 79, 0.15)',
                            '0 0 18px rgba(85, 255, 79, 0.55)',
                            '0 0 8px rgba(85, 255, 79, 0.15)'
                          ],
                          scale: [1, 1.03, 1]
                        } : {
                          boxShadow: [
                            '0 0 3px rgba(85, 255, 79, 0.05)',
                            '0 0 8px rgba(85, 255, 79, 0.15)',
                            '0 0 3px rgba(85, 255, 79, 0.05)'
                          ],
                          scale: 1
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 3.5,
                          ease: 'easeInOut'
                        }}
                      />
                      
                      {/* Interactive circular Wheel button */}
                      <motion.button
                        onClick={() => {
                          playClick();
                          setActiveTab('wheel');
                        }}
                        onMouseEnter={() => playHover()}
                        whileTap={{ scale: 0.90, translateY: 0.5 }}
                        className={`w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 relative overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.5),_inset_0_1px_1px_rgba(255,255,255,0.25)] border ${
                          isWheelActive 
                            ? 'bg-gradient-to-tr from-[#18D63A] to-[#6BFF4A] border-[#55FF4F]'
                            : 'bg-gradient-to-b from-[#14233c] to-[#080f1b] border-white/10 hover:border-[#55FF4F]/40'
                        }`}
                      >
                        {/* Premium Lucky Wheel decorative spokes inside background */}
                        <svg className={`absolute inset-0 w-full h-full opacity-30 pointer-events-none animate-spin-slow`} viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" stroke={isWheelActive ? '#000000' : '#55FF4F'} strokeWidth="1" fill="none" />
                          <line x1="50" y1="5" x2="50" y2="95" stroke={isWheelActive ? '#000000' : '#55FF4F'} strokeWidth="1" />
                          <line x1="5" y1="50" x2="95" y2="50" stroke={isWheelActive ? '#000000' : '#55FF4F'} strokeWidth="1" />
                          <line x1="18" y1="18" x2="82" y2="82" stroke={isWheelActive ? '#000000' : '#55FF4F'} strokeWidth="1" />
                          <line x1="18" y1="82" x2="82" y2="18" stroke={isWheelActive ? '#000000' : '#55FF4F'} strokeWidth="1" />
                        </svg>
                        
                        {/* Inner polished surface */}
                        <div className={`absolute inset-1 rounded-full flex items-center justify-center transition-all duration-300 shadow-[inset_0_0.5px_0.5px_rgba(255,255,255,0.15)] ${
                          isWheelActive 
                            ? 'bg-gradient-to-b from-[#113a1a] to-[#06140a] border border-black/20' 
                            : 'bg-gradient-to-b from-[#0e1b2f] to-[#040810] border border-white/5'
                        }`}>
                          {/* Embossed high-contrast center Compass icon */}
                          <Compass className={`w-6 h-6 transition-all duration-300 drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.85)] ${
                            isWheelActive ? 'text-[#55FF4F] scale-110' : 'text-white/60 hover:text-white'
                          }`} />
                        </div>
                        
                        {/* Curved gloss overlay on the glass button */}
                        <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-transparent pointer-events-none rounded-full" />
                      </motion.button>
                      
                      {/* Balanced, highly readable label text */}
                      <span className={`font-sans text-[9.5px] font-semibold tracking-wide transition-colors mt-1 ${
                        isWheelActive ? 'text-white font-bold' : 'text-white/65'
                      }`}>
                        Wheel
                      </span>
                    </div>
                  );
                }

                return (
                  <motion.button
                    key={navItem.id}
                    onClick={() => {
                      playClick();
                      if (navItem.id === 'sports') {
                        setActiveTab('games');
                        setGamesSubView('sports');
                      } else if (navItem.id === 'games') {
                        setActiveTab('games');
                        setGamesSubView('lobby');
                        setSelectedCategory('all');
                      } else {
                        setActiveTab(navItem.id as any);
                      }
                    }}
                    whileTap={{ scale: 0.94 }}
                    onMouseEnter={() => playHover()}
                    className="relative flex-1 flex flex-col items-center justify-center gap-1 py-0.5 transition-all duration-300 cursor-pointer h-full"
                  >
                    {/* Soft circular glowing halo behind active icon */}
                    <AnimatePresence>
                      {isTabActive && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.25 }}
                          className="absolute w-10 h-10 bg-[#55FF4F]/6 rounded-full blur-sm -z-10"
                        />
                      )}
                    </AnimatePresence>

                    {/* Premium icon with high contrast active/inactive states */}
                    <div className={`transition-all duration-300 flex items-center justify-center ${
                      isTabActive 
                        ? 'text-[#55FF4F] scale-105 drop-shadow-[0_0_8px_rgba(85,255,79,0.5)]' 
                        : 'text-white/60 hover:text-white'
                    }`}>
                      {navItem.icon}
                    </div>

                    {/* High readability label text */}
                    <span className={`font-sans text-[9.5px] font-semibold tracking-wide transition-all duration-300 ${
                      isTabActive ? 'text-white font-bold' : 'text-white/65'
                    }`}>
                      {navItem.label}
                    </span>

                    {/* Soft glowing active underline */}
                    <AnimatePresence>
                      {isTabActive && (
                        <motion.span 
                          layoutId="activeTabUnderline"
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 18 }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.25, ease: 'easeOut' }}
                          className="absolute bottom-0.5 h-[2px] rounded-full bg-[#55FF4F] shadow-[0_0_8px_#55FF4F,0_0_3px_#55FF4F]"
                        />
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </nav>
          </motion.div>
        )}

        {/* --- DYNAMIC MODALS --- */}

        {/* AA. Premium High Stakes 3D Loading Overlay */}
        <AnimatePresence>
          {loadingGame && (() => {
            const matchedGame = games.find(g => g.id === loadingGame.id);
            const coverData = getGameCoverData(loadingGame.id, loadingGame.name, matchedGame?.image);
            
            // Dynamic message based on progress
            const getLoadingStatusMessage = (progress: number) => {
              if (progress < 15) return "Initializing...";
              if (progress < 30) return "Loading Assets...";
              if (progress < 45) return "Connecting Secure Server...";
              if (progress < 60) return "Synchronizing Data...";
              if (progress < 75) return "Verifying Account...";
              if (progress < 90) return "Preparing Game...";
              return "Launching...";
            };

            return (
              <div className="fixed inset-0 z-50 bg-[#050A18] flex flex-col items-center justify-center overflow-y-auto select-none font-sans text-white p-4">
                
                {/* 1. Cyberpunk grid background pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:16px_16px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60 pointer-events-none z-0" />

                {/* 2. Floating neon particles background */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1 h-1 rounded-full bg-[#39FF14]/25"
                      style={{
                        left: `${15 + i * 7.5}%`,
                        top: `${20 + (i % 3) * 25}%`
                      }}
                      animate={{
                        y: [0, -40, 0],
                        opacity: [0.1, 0.6, 0.1],
                        scale: [1, 1.6, 1]
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 5 + (i % 3) * 2.5,
                        ease: 'easeInOut',
                        delay: i * 0.25
                      }}
                    />
                  ))}
                </div>

                {/* Ambient backdrop glowing spots */}
                <div className="absolute top-[10%] left-[5%] w-72 h-72 rounded-full bg-[#39FF14]/5 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-[10%] right-[5%] w-72 h-72 rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

                {/* Outer container */}
                <div className="relative flex flex-col items-center max-w-sm w-full space-y-5 text-center font-sans z-10">
                  
                  {/* GAME COVER ARTWORK (16:9.5 aspect ratio with glow, scanline, brackets) */}
                  <motion.div 
                    className="relative w-full aspect-[16/9.5] rounded-3xl overflow-hidden border border-[#39FF14]/20 shadow-[0_0_40px_rgba(57,255,20,0.15)] bg-[#0B1021] group transform-gpu"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  >
                    <img 
                      src={coverData.image || undefined} 
                      alt={loadingGame.name} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover filter brightness-95"
                    />

                    {/* Ambient Target HUD Overlay over image */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                      <div className="w-40 h-40 rounded-full border border-[#39FF14]/5 flex items-center justify-center animate-pulse">
                        <div className="w-24 h-24 rounded-full border border-dashed border-[#39FF14]/10 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full border border-[#39FF14]/15" />
                        </div>
                      </div>
                    </div>

                    {/* Scanline Animation */}
                    <motion.div
                      className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#39FF14]/30 to-transparent shadow-[0_0_6px_#39FF14]"
                      animate={{ y: ['0%', '650%'] }}
                      transition={{ repeat: Infinity, duration: 3.2, ease: 'linear' }}
                    />

                    {/* Soft dark vignette gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050A18] via-transparent to-black/35 pointer-events-none" />

                    {/* Cyberpunk corner bracket neon accents */}
                    <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-[#39FF14]/70" />
                    <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-[#39FF14]/70" />
                    <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-[#39FF14]/70" />
                    <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-[#39FF14]/70" />
                  </motion.div>

                  {/* GAME TITLE & SUBTITLE */}
                  <div className="flex flex-col items-center text-center space-y-1">
                    <h2 className="font-sans font-black text-[28px] tracking-[0.12em] text-white uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] leading-none">
                      {coverData.title}
                    </h2>
                    <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-[#39FF14]/50 to-transparent" />
                    <p className="text-[10px] text-[#39FF14] font-mono tracking-[0.25em] uppercase font-black">
                      {coverData.subtitle}
                    </p>
                  </div>

                  {/* STATUS CARD (Divided into 3 columns, glowing glass backdrop) */}
                  <div className="w-full rounded-[20px] bg-[#0A122C]/40 backdrop-blur-md border border-white/5 py-3 px-3 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.35)] divide-x divide-white/10 text-center">
                    {/* Column 1: Secure */}
                    <div className="flex-1 flex flex-col items-center gap-1.5">
                      <div className="w-7 h-7 rounded-full bg-[#0E203E]/80 border border-[#39FF14]/20 flex items-center justify-center text-[#39FF14] shadow-[0_0_10px_rgba(57,255,20,0.15)]">
                        <Shield className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[#39FF14]">SECURE</span>
                      <span className="text-[8px] text-white/50 font-mono uppercase tracking-tight">ENCRYPTION</span>
                    </div>

                    {/* Column 2: Server */}
                    <div className="flex-1 flex flex-col items-center gap-1.5 pl-1">
                      <div className="w-7 h-7 rounded-full bg-[#0E203E]/80 border border-[#39FF14]/20 flex items-center justify-center text-[#39FF14] shadow-[0_0_10px_rgba(57,255,20,0.15)]">
                        <Globe className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[#39FF14]">SERVER</span>
                      <span className="text-[8px] text-white/50 font-mono uppercase tracking-tight">GLOBAL</span>
                    </div>

                    {/* Column 3: Ping */}
                    <div className="flex-1 flex flex-col items-center gap-1.5 pl-1">
                      <div className="w-7 h-7 rounded-full bg-[#0E203E]/80 border border-[#39FF14]/20 flex items-center justify-center text-[#39FF14] shadow-[0_0_10px_rgba(57,255,20,0.15)]">
                        <Zap className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[#39FF14]">PING</span>
                      <span className="text-[8px] text-white/50 font-mono uppercase tracking-tight">{livePing}MS</span>
                    </div>
                  </div>

                  {/* LOADING INDICATOR (Circular ring flanked by HUD arrows) */}
                  <div className="flex items-center justify-between w-full gap-3 px-1">
                    {/* Left HUD side */}
                    <div className="flex-1 flex flex-col items-center text-center space-y-1">
                      <div className="flex items-center gap-0.5 text-[#39FF14] opacity-75 text-[8px] tracking-widest font-black">
                        <span>≫</span><span>≫</span><span>≫</span><span>≫</span><span>≫</span>
                      </div>
                      <span className="text-[8px] text-[#39FF14] font-black uppercase tracking-wider">PREPARING</span>
                      <span className="text-[7px] text-white/40 font-mono uppercase tracking-widest">GAME ENGINE</span>
                    </div>

                    {/* Circular ring with rotating rings */}
                    <div className="relative flex items-center justify-center w-[100px] h-[100px] shrink-0">
                      {/* Rotating Dashed HUD Ring */}
                      <motion.div 
                        className="absolute inset-0 rounded-full border border-dashed border-[#39FF14]/20"
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
                      />
                      
                      {/* Rotating Dotted Inner Accent Ring */}
                      <motion.div 
                        className="absolute inset-2 rounded-full border border-dotted border-white/5"
                        animate={{ rotate: -360 }}
                        transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                      />

                      {/* SVG Circular Ring */}
                      <svg className="absolute w-20 h-20 transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="31"
                          stroke="#0E1E45"
                          strokeWidth="3"
                          fill="transparent"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="31"
                          stroke="#39FF14"
                          strokeWidth="3.5"
                          strokeDasharray={195}
                          strokeDashoffset={195 - (195 * loadingProgress) / 100}
                          fill="transparent"
                          strokeLinecap="round"
                          className="transition-all duration-100 ease-out filter drop-shadow-[0_0_8px_#39FF14]"
                        />
                      </svg>

                      {/* Percent in center */}
                      <div className="flex flex-col items-center justify-center z-10">
                        <span className="font-sans font-black text-lg text-white tracking-tighter leading-none">
                          {loadingProgress}%
                        </span>
                        <span className="text-[7px] text-[#39FF14] font-mono tracking-wider uppercase font-black mt-0.5">
                          LOADING
                        </span>
                      </div>
                    </div>

                    {/* Right HUD side */}
                    <div className="flex-1 flex flex-col items-center text-center space-y-1">
                      <div className="flex items-center gap-0.5 text-[#39FF14] opacity-75 text-[8px] tracking-widest font-black">
                        <span>≪</span><span>≪</span><span>≪</span><span>≪</span><span>≪</span>
                      </div>
                      <span className="text-[8px] text-[#39FF14] font-black uppercase tracking-wider">ESTIMATED TIME</span>
                      <span className="text-[7px] text-white/40 font-mono uppercase tracking-widest">3 - 5 SEC</span>
                    </div>
                  </div>

                  {/* DYNAMIC PROGRESS BLOCK STATUS MESSAGE */}
                  <div className="w-full space-y-3.5">
                    <div className="h-4 flex items-center justify-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.p 
                          key={getLoadingStatusMessage(loadingProgress)}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="text-[10px] text-neutral-300 tracking-widest uppercase font-black font-mono text-center text-[#39FF14]/90"
                        >
                          {getLoadingStatusMessage(loadingProgress)}
                        </motion.p>
                      </AnimatePresence>
                    </div>

                    {/* Segmented green micro indicator progress block array */}
                    <div className="w-full flex items-center justify-between gap-1 px-1">
                      {[...Array(16)].map((_, index) => {
                        const isFilled = loadingProgress >= ((index + 1) / 16) * 100;
                        return (
                          <div
                            key={index}
                            className={`h-1.5 flex-1 rounded-sm transition-all duration-300 ${
                              isFilled 
                                ? 'bg-gradient-to-r from-[#39FF14] to-[#00C853] shadow-[0_0_6px_#39FF14]' 
                                : 'bg-[#0E1E45]/60 border border-white/5'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* BOTTOM STATUS PANEL */}
                  <div className="w-full rounded-xl bg-[#0A122C]/30 border border-white/5 p-3 flex items-center justify-between gap-3 shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)] backdrop-blur-sm">
                    <div className="flex items-center gap-2.5 text-left">
                      <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-[#0E203E] border border-white/10 text-[#39FF14]">
                        <Shield className="w-4 h-4" />
                        <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#39FF14] opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#39FF14]"></span>
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] text-white font-sans font-black tracking-wider uppercase leading-none">
                          CONNECTING SECURE SERVER
                        </span>
                        <span className="text-[7.5px] text-white/50 font-mono uppercase mt-1">
                          Please wait while we set things up...
                        </span>
                      </div>
                    </div>

                    {/* Animated Waveform widget */}
                    <div className="flex items-center gap-[2px] h-5 px-1 shrink-0">
                      {[...Array(8)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-[1.5px] bg-[#39FF14] rounded-full"
                          animate={{
                            height: [5, Math.random() * 12 + 4, 5]
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.5 + i * 0.08,
                            ease: 'easeInOut'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            );
          })()}
        </AnimatePresence>

        {/* A. Playable Game-Simulation Overlay */}
        <AnimatePresence>
          {activePlayGame && (
            <GameSimulation
              game={activePlayGame}
              user={user}
              onUpdateUser={handleUpdateUser}
              onAddTransaction={handleAddTransaction}
              onClose={() => setActivePlayGame(null)}
              globalSettings={globalSettings}
            />
          )}
        </AnimatePresence>

        {/* B. Secure VIP Support Modal */}
        <AnimatePresence>
          {showSupport && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-md p-4">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                className="w-full max-w-sm bg-[#0B0F17] rounded-2xl border border-[#39FF14]/25 shadow-2xl overflow-hidden flex flex-col h-[400px]"
              >
                <div className="bg-[#040B1D] p-4 flex items-center justify-between border-b border-[#39FF14]/15">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#39FF14] animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#39FF14] font-orbitron">
                      Tenzo Concierge (24/7)
                    </span>
                  </div>
                  <button 
                    onClick={() => setShowSupport(false)}
                    className="text-white/60 hover:text-white font-bold text-xs"
                  >
                    Close
                  </button>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs flex flex-col justify-end no-scrollbar">
                  {chatMessages.map((msg, index) => (
                    <div 
                      key={index} 
                      className={`max-w-[80%] p-2.5 rounded-xl text-left leading-normal ${
                        msg.sender === 'user' 
                          ? 'ml-auto bg-[#39FF14]/10 text-white border border-[#39FF14]/25' 
                          : 'mr-auto bg-black/45 text-white/80'
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="p-3 bg-black/30 border-t border-white/5 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your support ticket..."
                    className="flex-grow bg-[#040B1D] text-sm text-white rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:border-[#39FF14]"
                  />
                  <button type="submit" className="p-2 px-4 bg-gradient-to-r from-[#39FF14] to-[#00C853] text-black font-bold rounded-lg text-xs hover:brightness-110">
                    Send
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* C. Quick Notification Toast */}
        <AnimatePresence>
          {showNotification && (
            <div className="fixed top-16 inset-x-0 z-50 flex justify-center p-4">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-[#0B0F17] border border-[#39FF14]/40 p-4 rounded-xl shadow-lg max-w-xs text-xs space-y-1"
              >
                <div className="flex items-center gap-1.5 text-[#39FF14] font-bold uppercase tracking-wide">
                  <span>★</span> <span>Lobby Alerts</span>
                </div>
                <p className="text-white/80 leading-relaxed font-sans">
                  Daily streak multiplier resets on 12:00 AM UTC. Complete the 7-day streak calendar to unlock massive direct bonuses!
                </p>
                <button 
                  onClick={() => setShowNotification(false)}
                  className="text-[#39FF14] underline font-bold text-[10px] uppercase block text-right mt-1"
                >
                  Dismiss
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* D. Full Screen Admin Dashboard Portal Overlay */}
        <AnimatePresence>
          {showAdminDashboard && (
            <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden">
              <AdminDashboard onClose={() => setShowAdminDashboard(false)} />
            </div>
          )}
        </AnimatePresence>

          </>
        )}

      </div>
    </div>
  );
}
