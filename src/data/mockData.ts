import { Game, LeaderboardEntry } from '../types';

export const INITIAL_GAMES: Game[] = [
  {
    id: 'aviator',
    name: 'Aviator',
    category: 'aviator',
    image: '/src/assets/images/aviator_premium_cover_1782212437610.jpg',
    isHot: true,
    livePlayers: 4820,
    rtp: 98.7,
    jackpotAmount: 18500000,
    featured: true
  },
  {
    id: 'chicken-road',
    name: 'Chicken Road',
    category: 'slots',
    image: 'https://images.unsplash.com/photo-1566241477600-ac026ad43874?auto=format&fit=crop&q=80&w=400',
    isHot: true,
    livePlayers: 3240,
    rtp: 97.5,
    jackpotAmount: 12400000,
    featured: false
  },
  {
    id: 'roulette',
    name: 'Neon Roulette',
    category: 'roulette',
    image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&q=80&w=400',
    isNew: true,
    livePlayers: 1950,
    rtp: 98.2,
    jackpotAmount: 9500000,
    featured: false
  },
  {
    id: 'mines',
    name: 'Mines Outpost',
    category: 'casino',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=400',
    isHot: false,
    livePlayers: 2810,
    rtp: 96.8,
    jackpotAmount: 4100000,
    featured: false
  },
  {
    id: 'plinko',
    name: 'Plinko Strike',
    category: 'slots',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400',
    isNew: true,
    livePlayers: 5400,
    rtp: 99.1,
    jackpotAmount: 15000000,
    featured: true
  },
  {
    id: 'fortune-wheel',
    name: 'Fortune Wheel 3D',
    category: 'slots',
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&q=80&w=400',
    isHot: true,
    livePlayers: 4120,
    rtp: 97.9,
    jackpotAmount: 6700000,
    featured: false
  }
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    username: 'Rudra_KingPin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    commission: 425000,
    totalReferrals: 382
  },
  {
    rank: 2,
    username: 'Ananya_Boss',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    commission: 290000,
    totalReferrals: 219
  },
  {
    rank: 3,
    username: 'Lucky_Vihaan',
    avatar: 'https://images.unsplash.com/photo-1489980508314-941910ded1f4?auto=format&fit=crop&q=80&w=150',
    commission: 112000,
    totalReferrals: 94
  },
  {
    rank: 4,
    username: 'Kabir_BettingPros',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    commission: 84500,
    totalReferrals: 76
  }
];
