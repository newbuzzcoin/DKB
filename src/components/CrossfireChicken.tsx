import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Transaction } from '../types';
import { 
  Coins, Flame, Trophy, Play, Check, X, ShieldAlert, Sparkles, Zap, HelpCircle,
  Volume2, VolumeX, History, TrendingUp, Clock, Info
} from 'lucide-react';

// --- GAME CONFIG & CONSTANTS ---
const VIRTUAL_WIDTH = 500;
const VIRTUAL_HEIGHT = 500;

const MULTIPLIERS = {
  easy: [1.13, 1.30, 1.50, 1.72, 1.98],
  medium: [1.23, 1.54, 1.93, 2.41, 3.02],
  hard: [1.35, 1.80, 2.40, 3.20, 4.25],
  hardcore: [1.50, 2.10, 3.20, 5.00, 8.00]
};

const MIN_BET = 3;
const MAX_BET = 50000;

interface CrossfireChickenProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onAddTransaction: (tx: Transaction) => void;
  onClose: () => void;
  globalSettings?: any;
}

// Sound preferences and high-fidelity Web Audio Synthesizer
class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private bgmOscs: { osc: OscillatorNode; gain: GainNode }[] = [];
  private bgmInterval: any = null;
  private isMuted: boolean = false;
  private volume: number = 0.5;

  constructor() {
    this.isMuted = localStorage.getItem('crossfire_chicken_muted') === 'true';
  }

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    localStorage.setItem('crossfire_chicken_muted', muted ? 'true' : 'false');
    if (muted) {
      this.stopBGM();
    } else {
      this.startBGM();
    }
  }

  public getMute() {
    return this.isMuted;
  }

  public playHop() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      // Clean pop slide: 200Hz up to 550Hz
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(550, now + 0.12);

      gain.gain.setValueAtTime(0.12 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) {}
  }

  public playCrash() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Noise generator for explosion
      const bufferSize = this.ctx.sampleRate * 0.4; // 0.4 seconds
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(40, now + 0.35);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.35 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      // Add a low bass thumposcillator as well
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.exponentialRampToValueAtTime(20, now + 0.2);

      oscGain.gain.setValueAtTime(0.25 * this.volume, now);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);

      noise.start(now);
      osc.start(now);
      noise.stop(now + 0.4);
      osc.stop(now + 0.4);
    } catch (e) {}
  }

  public playCollect() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major scale arpeggio

      notes.forEach((freq, idx) => {
        const o = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        const delay = idx * 0.05;

        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + delay);

        g.gain.setValueAtTime(0, now + delay);
        g.gain.linearRampToValueAtTime(0.08 * this.volume, now + delay + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.25);

        o.connect(g);
        g.connect(this.ctx!.destination);

        o.start(now + delay);
        o.stop(now + delay + 0.3);
      });
    } catch (e) {}
  }

  public playWin() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Golden victory chord
      const chords = [523.25, 659.25, 783.99, 987.77, 1318.51]; // Cmaj9

      chords.forEach((freq, idx) => {
        const o = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now);
        o.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.5);

        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(0.06 * this.volume, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

        o.connect(g);
        g.connect(this.ctx!.destination);

        o.start(now);
        o.stop(now + 0.75);
      });
    } catch (e) {}
  }

  public startBGM() {
    if (this.isMuted) return;
    this.stopBGM();
    try {
      this.initCtx();
      if (!this.ctx) return;

      let beat = 0;
      const bassline = [110, 110, 130, 110, 146, 146, 165, 146]; // Bass notes loop (Hz)
      const melody = [220, 261, 293, 329, 392, 329, 293, 220];

      const playStep = () => {
        try {
          if (this.isMuted || !this.ctx) return;
          const now = this.ctx.currentTime;

          // Bass thump
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();
          bassOsc.type = 'triangle';
          bassOsc.frequency.setValueAtTime(bassline[beat % bassline.length] / 2, now);
          bassGain.gain.setValueAtTime(0.06 * this.volume, now);
          bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

          bassOsc.connect(bassGain);
          bassGain.connect(this.ctx.destination);
          bassOsc.start(now);
          bassOsc.stop(now + 0.4);

          // Rhythmic lead synth on steps
          if (beat % 2 === 0) {
            const leadOsc = this.ctx.createOscillator();
            const leadGain = this.ctx.createGain();
            leadOsc.type = 'sine';
            leadOsc.frequency.setValueAtTime(melody[Math.floor(beat / 2) % melody.length], now);
            leadGain.gain.setValueAtTime(0.02 * this.volume, now);
            leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

            leadOsc.connect(leadGain);
            leadGain.connect(this.ctx.destination);
            leadOsc.start(now);
            leadOsc.stop(now + 0.25);
          }

          beat++;
        } catch (innerErr) {}
      };

      playStep();
      this.bgmInterval = setInterval(playStep, 350); // Chill steady pace
    } catch (e) {}
  }

  public stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

// Instantiated globally or initialized lazily
const sound = new SoundSynthesizer();

interface Vehicle {
  x: number;
  y: number;
  lane: number;
  type: 'scooter' | 'car' | 'police' | 'bus' | 'truck';
  speed: number;
  width: number;
  height: number;
  color: string;
  bounceOffset: number;
  direction: 1 | -1; // 1 = down, -1 = up
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  type: 'star' | 'dust' | 'explosion';
}

export default function CrossfireChicken({ user, onUpdateUser, onAddTransaction, onClose, globalSettings }: CrossfireChickenProps) {
  // --- STATE SYSTEM ---
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  
  const [betAmount, setBetAmount] = useState<number>(100);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'hardcore'>('medium');
  const [gameSeed, setGameSeed] = useState<string>('0c3156b7-f363-46d4-ac7a-e081d654b34d');
  
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'crashed' | 'collected'>('idle');
  const [chickenLane, setChickenLane] = useState<number>(0); // 0 = start grass, 1..5 = roads, 6 = win grass
  const [isMuted, setIsMuted] = useState<boolean>(sound.getMute());
  
  const [insufficientBalance, setInsufficientBalance] = useState<boolean>(false);
  const [history, setHistory] = useState<any[]>([]);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  const [screenShake, setScreenShake] = useState<number>(0);

  // Animation / Canvas refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const vehiclesRef = useRef<Vehicle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const frameIdRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  // Interpolation state for smooth movement
  const chickenPosRef = useRef<{ x: number; y: number; hopProgress: number; targetX: number }>({
    x: 40,
    y: 250,
    hopProgress: 1.0,
    targetX: 40
  });

  // Load game seed & sound loop on mount
  useEffect(() => {
    // 1. Loading Screen Animation
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(progressInterval);
        setTimeout(() => {
          setIsLoaded(true);
          sound.startBGM();
        }, 300);
      }
      setLoadingProgress(progress);
    }, 100);

    // 2. Load History
    const storedHistory = localStorage.getItem('crossfire_chicken_history');
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        setHistory([]);
      }
    } else {
      // Seed some pretty history so it looks active
      const seedHistory = [
        { id: '1', time: '16:03:13', play: '54.25', coef: '-', win: '-', difficulty: 'medium', result: 'loss' },
        { id: '2', time: '16:03:11', play: '70', coef: '-', win: '-', difficulty: 'medium', result: 'loss' },
        { id: '3', time: '16:02:58', play: '70', coef: '1.72', win: '120.40', difficulty: 'medium', result: 'win' },
        { id: '4', time: '16:02:50', play: '50', coef: '-', win: '-', difficulty: 'hard', result: 'loss' },
        { id: '5', time: '16:02:20', play: '68.20', coef: '1.72', win: '117.30', difficulty: 'easy', result: 'win' }
      ];
      localStorage.setItem('crossfire_chicken_history', JSON.stringify(seedHistory));
      setHistory(seedHistory);
    }

    // Generate random seed
    generateNewSeed();

    return () => {
      clearInterval(progressInterval);
      sound.stopBGM();
      if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
    };
  }, []);

  // Update sound bgm on mute change
  useEffect(() => {
    sound.setMute(isMuted);
  }, [isMuted]);

  // Handle key listeners for space/enter as GO buttons
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleGo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, chickenLane]);

  // --- CORE GAME LOGIC CONTROLLERS ---

  const generateNewSeed = () => {
    const hex = '0123456789abcdef';
    let s = '';
    for (let i = 0; i < 36; i++) {
      if (i === 8 || i === 13 || i === 18 || i === 23) {
        s += '-';
      } else {
        s += hex[Math.floor(Math.random() * 16)];
      }
    }
    setGameSeed(s);
  };

  const placeBet = () => {
    // Bet validation
    if (betAmount > user.walletBalance) {
      setInsufficientBalance(true);
      return false;
    }
    if (betAmount <= 0 || isNaN(betAmount)) {
      alert("Please enter a valid bet amount.");
      return false;
    }
    if (betAmount < MIN_BET) {
      alert(`Minimum bet amount is ${MIN_BET} INR.`);
      return false;
    }
    if (betAmount > MAX_BET) {
      alert(`Maximum bet amount is ${MAX_BET} INR.`);
      return false;
    }

    // Deduct balance securely
    const updated = {
      ...user,
      walletBalance: Math.max(0, user.walletBalance - betAmount)
    };
    onUpdateUser(updated);

    // Track transaction
    onAddTransaction({
      id: `bet-cc-${Date.now()}`,
      type: 'bet',
      amount: betAmount,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: `Bet placed on Crossfire Chicken [${difficulty.toUpperCase()}]`
    });

    return true;
  };

  const startGame = () => {
    if (gameState === 'playing') return;
    if (!placeBet()) return;

    sound.playHop();
    generateNewSeed();
    setChickenLane(0);
    setGameState('playing');
    
    // Reset positions
    chickenPosRef.current = {
      x: 40,
      y: 250,
      hopProgress: 1.0,
      targetX: 40
    };

    // Clean up particles
    particlesRef.current = [];
  };

  const handleGo = () => {
    if (gameState !== 'playing') return;
    if (chickenPosRef.current.hopProgress < 1.0) return; // Prevent double hops during animation

    sound.playHop();
    const nextLane = chickenLane + 1;
    const targetX = getLaneCenterX(nextLane);

    // Start hop interpolation
    chickenPosRef.current.targetX = targetX;
    chickenPosRef.current.hopProgress = 0.0;
    setChickenLane(nextLane);

    // Spawn gold trail dust particles
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        x: chickenPosRef.current.x + (Math.random() * 16 - 8),
        y: chickenPosRef.current.y + (Math.random() * 16 - 8),
        vx: Math.random() * 2 - 1,
        vy: Math.random() * 2 - 1,
        color: '#39FF14',
        size: Math.random() * 3 + 2,
        alpha: 1.0,
        decay: 0.04,
        type: 'dust'
      });
    }
  };

  const handleCollect = () => {
    if (gameState !== 'playing') return;
    if (chickenLane === 0) return; // Cannot collect on starting lane

    const mult = MULTIPLIERS[difficulty][chickenLane - 1];
    const winnings = Math.floor(betAmount * mult);

    sound.playCollect();

    // Trigger shiny coin particles
    for (let i = 0; i < 25; i++) {
      particlesRef.current.push({
        x: chickenPosRef.current.x,
        y: chickenPosRef.current.y,
        vx: Math.random() * 6 - 3,
        vy: Math.random() * -6 - 2,
        color: '#D4AF37',
        size: Math.random() * 5 + 4,
        alpha: 1.0,
        decay: 0.015,
        type: 'star'
      });
    }

    // Ledger updates
    const updated = {
      ...user,
      walletBalance: user.walletBalance + winnings,
      vipExp: Math.min(user.vipExp + Math.floor(betAmount / 10), user.vipExpMax)
    };
    onUpdateUser(updated);

    onAddTransaction({
      id: `win-cc-${Date.now()}`,
      type: 'win',
      amount: winnings,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: `Cashed out ${mult}x on Crossfire Chicken [${difficulty.toUpperCase()}]`
    });

    setGameState('collected');
    saveHistory(mult, winnings, 'win');
  };

  const handleLose = () => {
    sound.playCrash();
    setScreenFlash(true);
    setScreenShake(12);
    setGameState('crashed');

    // Create massive fiery explosions
    for (let i = 0; i < 40; i++) {
      particlesRef.current.push({
        x: chickenPosRef.current.x,
        y: chickenPosRef.current.y,
        vx: Math.random() * 10 - 5,
        vy: Math.random() * 10 - 5,
        color: ['#ff3b30', '#ff9500', '#ffcc00', '#7a7a7a'][Math.floor(Math.random() * 4)],
        size: Math.random() * 8 + 4,
        alpha: 1.0,
        decay: 0.02 + Math.random() * 0.02,
        type: 'explosion'
      });
    }

    setTimeout(() => {
      setScreenFlash(false);
    }, 150);

    saveHistory(0, 0, 'loss');
  };

  const saveHistory = (coef: number, winAmt: number, result: 'win' | 'loss') => {
    const time = new Date().toLocaleTimeString('en-GB');
    const newEntry = {
      id: `${Date.now()}`,
      time,
      play: betAmount.toFixed(0),
      coef: result === 'win' ? coef.toFixed(2) : '-',
      win: result === 'win' ? winAmt.toFixed(2) : '-',
      difficulty,
      result
    };

    const updatedHistory = [newEntry, ...history.slice(0, 49)];
    setHistory(updatedHistory);
    localStorage.setItem('crossfire_chicken_history', JSON.stringify(updatedHistory));
  };

  const changeDifficulty = (diff: 'easy' | 'medium' | 'hard' | 'hardcore') => {
    if (gameState === 'playing') return;
    sound.playHop();
    setDifficulty(diff);
  };

  // --- POSITION MAPPINGS ---
  const getLaneCenterX = (lane: number): number => {
    if (lane === 0) return 40; // Grass start
    if (lane === 6) return 460; // Grass safe finish
    // Roads center are spaced between X=80 and X=420
    const startX = 80;
    const roadWidth = 340 / 5; // 68px each road
    return startX + (lane - 1) * roadWidth + roadWidth / 2;
  };

  // --- RENDERING LOOP ---
  useEffect(() => {
    if (!isLoaded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high DPI support
    const dpr = window.devicePixelRatio || 1;
    canvas.width = VIRTUAL_WIDTH * dpr;
    canvas.height = VIRTUAL_HEIGHT * dpr;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    ctx.scale(dpr, dpr);

    // Core Animation Frame Callback
    const loop = () => {
      timeRef.current += 1;
      updateGamePhysics();
      renderScene(ctx);
      frameIdRef.current = requestAnimationFrame(loop);
    };

    // Initialize vehicles first time
    if (vehiclesRef.current.length === 0) {
      seedVehicles();
    }

    loop();

    return () => {
      if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
    };
  }, [isLoaded, gameState, difficulty, chickenLane]);

  // Seed vehicles to occupy lanes properly on start
  const seedVehicles = () => {
    const list: Vehicle[] = [];
    const types: ('scooter' | 'car' | 'police' | 'bus' | 'truck')[] = ['scooter', 'car', 'police', 'bus', 'truck'];

    for (let l = 1; l <= 5; l++) {
      const type = types[(l - 1) % types.length];
      const dir = l % 2 === 0 ? 1 : -1; // Odd go up, even go down
      const speed = getVehicleSpeed(type);
      const dimensions = getVehicleDimensions(type);

      // Random initial position distributed vertically
      const vY = Math.random() * VIRTUAL_HEIGHT;

      list.push({
        x: getLaneCenterX(l),
        y: vY,
        lane: l,
        type,
        speed,
        width: dimensions.w,
        height: dimensions.h,
        color: getVehicleColor(type),
        bounceOffset: Math.random() * 100,
        direction: dir
      });
    }
    vehiclesRef.current = list;
  };

  // Safe speed scalar based on difficulty
  const getVehicleSpeed = (type: 'scooter' | 'car' | 'police' | 'bus' | 'truck'): number => {
    let base = 1.6;
    if (type === 'scooter') base = 3.6;
    if (type === 'police') base = 2.8;
    if (type === 'car') base = 2.2;
    if (type === 'bus') base = 1.4;
    if (type === 'truck') base = 1.1;

    // Difficulty scalar
    let scalar = 1.0;
    if (difficulty === 'easy') scalar = 0.8;
    if (difficulty === 'hard') scalar = 1.35;
    if (difficulty === 'hardcore') scalar = 1.85;

    return base * scalar;
  };

  const getVehicleDimensions = (type: string): { w: number; h: number } => {
    if (type === 'scooter') return { w: 22, h: 36 };
    if (type === 'car') return { w: 34, h: 52 };
    if (type === 'police') return { w: 34, h: 52 };
    if (type === 'bus') return { w: 42, h: 84 };
    return { w: 42, h: 74 }; // truck
  };

  const getVehicleColor = (type: string): string => {
    if (type === 'scooter') return '#C084FC'; // Purple
    if (type === 'car') return '#3B82F6'; // Blue
    if (type === 'police') return '#000000'; // Black and white
    if (type === 'bus') return '#FBBF24'; // Yellow
    return '#9CA3AF'; // Silver/Grey
  };

  // PHYSICS UPDATE LOOP
  const updateGamePhysics = () => {
    const vehicles = vehiclesRef.current;
    const particles = particlesRef.current;
    const chickenPos = chickenPosRef.current;

    // 1. Screen Shake Decay
    if (screenShake > 0) {
      setScreenShake(prev => Math.max(0, prev - 0.5));
    }

    // 2. Interpolate Chicken Hop Movement
    if (chickenPos.hopProgress < 1.0) {
      chickenPos.hopProgress += 0.08; // smooth hop speed (takes ~12 frames)
      if (chickenPos.hopProgress >= 1.0) {
        chickenPos.hopProgress = 1.0;
        chickenPos.x = chickenPos.targetX;

        // Reached Lane 6 safely: Automatic absolute victory celebration!
        if (chickenLane === 6 && gameState === 'playing') {
          sound.playWin();
          const maxMult = MULTIPLIERS[difficulty][4];
          const finalWin = Math.floor(betAmount * maxMult);

          // Give rewards
          const updated = {
            ...user,
            walletBalance: user.walletBalance + finalWin,
            vipExp: Math.min(user.vipExp + Math.floor(betAmount / 5), user.vipExpMax)
          };
          onUpdateUser(updated);

          onAddTransaction({
            id: `win-cc-victory-${Date.now()}`,
            type: 'win',
            amount: finalWin,
            timestamp: new Date().toLocaleTimeString(),
            status: 'SUCCESS',
            description: `Ultimate Crossfire Victory: Reached Grass Zone safely on [${difficulty.toUpperCase()}]`
          });

          // Victory sparkles!
          for (let i = 0; i < 40; i++) {
            particles.push({
              x: chickenPos.x,
              y: chickenPos.y,
              vx: Math.random() * 8 - 4,
              vy: Math.random() * -8 - 4,
              color: '#39FF14',
              size: Math.random() * 6 + 3,
              alpha: 1.0,
              decay: 0.015,
              type: 'star'
            });
          }

          setGameState('collected');
          saveHistory(maxMult, finalWin, 'win');
        }
      } else {
        // Linearly interpolate X
        const startX = getLaneCenterX(chickenLane - 1);
        const t = chickenPos.hopProgress;
        chickenPos.x = startX + (chickenPos.targetX - startX) * t;
      }
    }

    // 3. Update Vehicles
    vehicles.forEach(v => {
      // Move vertically
      v.y += v.speed * v.direction;

      // Wrap-around screen bounds
      if (v.direction === 1 && v.y > VIRTUAL_HEIGHT + 60) {
        v.y = -v.height - 20;
        // Randomize speed/type slightly to change pattern
        v.speed = getVehicleSpeed(v.type) * (0.85 + Math.random() * 0.3);
      } else if (v.direction === -1 && v.y < -v.height - 60) {
        v.y = VIRTUAL_HEIGHT + 20;
        v.speed = getVehicleSpeed(v.type) * (0.85 + Math.random() * 0.3);
      }
    });

    // 4. Handle collision when playing
    if (gameState === 'playing') {
      const chickenW = 22;
      const chickenH = 22;
      // Parabolic jump arc Y displacement (reduces collision box slightly when high in air)
      const hopArc = Math.sin(chickenPos.hopProgress * Math.PI) * 16;
      const chickY = chickenPos.y - hopArc;

      // Bounding box for chicken
      const chickLeft = chickenPos.x - chickenW / 2;
      const chickRight = chickenPos.x + chickenW / 2;
      const chickTop = chickY - chickenH / 2;
      const chickBottom = chickY + chickenH / 2;

      vehicles.forEach(v => {
        // Tight 80% boundary check for maximum fairness
        const shrinkW = v.width * 0.85;
        const shrinkH = v.height * 0.85;

        const vLeft = v.x - shrinkW / 2;
        const vRight = v.x + shrinkW / 2;
        const vTop = v.y - shrinkH / 2;
        const vBottom = v.y + shrinkH / 2;

        // Overlap query
        if (
          chickRight > vLeft &&
          chickLeft < vRight &&
          chickBottom > vTop &&
          chickTop < vBottom
        ) {
          // BAM! COLLISION DETECTED
          handleLose();
        }
      });
    }

    // 5. Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }
  };

  // --- CANVAS SCENE RENDERER ---
  const renderScene = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Apply Screen Shake transform
    ctx.save();
    if (screenShake > 0) {
      const dx = (Math.random() * 2 - 1) * screenShake;
      const dy = (Math.random() * 2 - 1) * screenShake;
      ctx.translate(dx, dy);
    }

    // 1. Draw Asphalt Roadbed Background
    ctx.fillStyle = '#1e222b';
    ctx.fillRect(80, 0, 340, VIRTUAL_HEIGHT);

    // Draw lane dividing dash stripes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 18]);

    const roadWidth = 340 / 5;
    for (let l = 1; l < 5; l++) {
      const x = 80 + l * roadWidth;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, VIRTUAL_HEIGHT);
      ctx.stroke();
    }
    ctx.setLineDash([]); // Reset line dash

    // 2. Draw Start/Finish Grass zones
    // Left Start Zone
    ctx.fillStyle = '#3f633d';
    ctx.fillRect(0, 0, 80, VIRTUAL_HEIGHT);
    // Left decorative pathway border
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(77, 0, 3, VIRTUAL_HEIGHT);

    // Right Finish Zone
    ctx.fillStyle = '#3f633d';
    ctx.fillRect(420, 0, 80, VIRTUAL_HEIGHT);
    // Right decorative pathway border
    ctx.fillStyle = '#39ff14';
    ctx.fillRect(420, 0, 3, VIRTUAL_HEIGHT);

    // Render little houses/fences in start zone
    drawDecorativeAssets(ctx);

    // 3. Draw Lane Multiplier plates
    for (let l = 1; l <= 5; l++) {
      // Hide the plate if the chicken is currently on this lane or has passed it
      if (chickenLane >= l) continue;

      const x = getLaneCenterX(l);
      const y = 250; // Centered vertically
      const multVal = MULTIPLIERS[difficulty][l - 1];

      // Draw elegant plate (Steel panel with glowing green borders)
      ctx.save();
      ctx.translate(x, y);

      // Plate glow shadow
      ctx.shadowColor = 'rgba(57, 255, 20, 0.25)';
      ctx.shadowBlur = 8;

      ctx.fillStyle = 'rgba(11, 18, 32, 0.75)';
      ctx.strokeStyle = '#39FF14';
      ctx.lineWidth = 1.5;

      const pW = 52;
      const pH = 24;
      ctx.beginPath();
      ctx.roundRect(-pW / 2, -pH / 2, pW, pH, 6);
      ctx.fill();
      ctx.stroke();

      // Reset shadows
      ctx.shadowBlur = 0;

      // Draw metallic screw points
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.arc(-pW / 2 + 4, -pH / 2 + 4, 1.5, 0, Math.PI * 2);
      ctx.arc(pW / 2 - 4, -pH / 2 + 4, 1.5, 0, Math.PI * 2);
      ctx.arc(-pW / 2 + 4, pH / 2 - 4, 1.5, 0, Math.PI * 2);
      ctx.arc(pW / 2 - 4, pH / 2 - 4, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Multiply string text
      ctx.fillStyle = '#39FF14';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`x${multVal.toFixed(2)}`, 0, 0.5);

      ctx.restore();
    }

    // 4. Draw Vehicles with smooth shadows and headlights
    vehiclesRef.current.forEach(v => {
      drawVehicleShadow(ctx, v);
      drawVehicleHeadlights(ctx, v);
      drawVehicle(ctx, v);
    });

    // 5. Draw Star/Coin/Explosion Particles
    particlesRef.current.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.type === 'star') {
        // Draw spark gold star
        ctx.beginPath();
        drawStarPath(ctx, p.x, p.y, 5, p.size, p.size / 2);
        ctx.fill();
      } else if (p.type === 'explosion') {
        // Fiery cloud circles
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Circular dust points
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 6. Draw Chicken
    const chick = chickenPosRef.current;
    // Parabolic hopping elevation offsets
    const hopArc = Math.sin(chick.hopProgress * Math.PI) * 20;
    const isIdle = chick.hopProgress >= 1.0;

    // Draw real-time ambient drop shadow under chicken
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    // Shadow shrinks and lightens slightly when the chicken rises higher
    const shadowScale = 1 - (hopArc / 50);
    ctx.ellipse(chick.x, 254, 16 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Procedural chicken drawer
    drawChicken(ctx, chick.x, 250 - hopArc, 20, isIdle, timeRef.current);

    // Green text multiplier underneath chicken (e.g., `x 1.13` drawn in Screenshot 2)
    if (chickenLane > 0 && chickenLane < 6) {
      const activeMult = MULTIPLIERS[difficulty][chickenLane - 1];
      ctx.save();
      ctx.fillStyle = '#39FF14';
      ctx.font = 'black 13px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 255, 0, 0.8)';
      ctx.shadowBlur = 6;
      ctx.fillText(`x ${activeMult.toFixed(2)}`, chick.x, 280);
      ctx.restore();
    }

    ctx.restore(); // Restore shake transformations
  };

  // --- PROCEDURAL CANVAS DRAWING UTILITIES ---

  const drawDecorativeAssets = (ctx: CanvasRenderingContext2D) => {
    // Draws cute gravel fences/grass blades in left starting grass zone
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    // Little stone paths
    for (let y = 30; y < VIRTUAL_HEIGHT; y += 80) {
      ctx.beginPath();
      ctx.arc(35, y, 6, 0, Math.PI * 2);
      ctx.arc(45, y + 10, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fences (brown lines)
    ctx.strokeStyle = '#5c4033';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Vertical rails
    ctx.moveTo(68, 0); ctx.lineTo(68, VIRTUAL_HEIGHT);
    ctx.stroke();
    // Horizontal cross pieces
    ctx.lineWidth = 1.5;
    for (let y = 10; y < VIRTUAL_HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(65, y);
      ctx.lineTo(72, y + 5);
      ctx.stroke();
    }

    // Little houses shown on left grass zone in screenshots
    ctx.fillStyle = '#e11d48'; // Red house
    ctx.beginPath();
    ctx.roundRect(6, 40, 24, 28, 4);
    ctx.fill();
    // Roof
    ctx.fillStyle = '#5c4033';
    ctx.beginPath();
    ctx.moveTo(3, 40);
    ctx.lineTo(18, 24);
    ctx.lineTo(33, 40);
    ctx.closePath();
    ctx.fill();

    // Window
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(14, 46, 8, 8);

    ctx.fillStyle = '#2563eb'; // Blue house
    ctx.beginPath();
    ctx.roundRect(6, 380, 24, 28, 4);
    ctx.fill();
    // Roof
    ctx.fillStyle = '#5c4033';
    ctx.beginPath();
    ctx.moveTo(3, 380);
    ctx.lineTo(18, 364);
    ctx.lineTo(33, 380);
    ctx.closePath();
    ctx.fill();

    // Window
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(14, 386, 8, 8);
  };

  const drawVehicleShadow = (ctx: CanvasRenderingContext2D, v: Vehicle) => {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'black';
    ctx.beginPath();
    ctx.roundRect(v.x - v.width / 2 - 2, v.y - v.height / 2 + 4, v.width + 4, v.height, 8);
    ctx.fill();
    ctx.restore();
  };

  const drawVehicleHeadlights = (ctx: CanvasRenderingContext2D, v: Vehicle) => {
    ctx.save();
    const lightLen = 80;
    const beamY = v.direction === 1 ? v.y + v.height / 2 : v.y - v.height / 2;
    const angle = v.direction === 1 ? Math.PI / 2 : -Math.PI / 2;

    // Golden headlight gradient
    const grad = ctx.createRadialGradient(
      v.x, beamY, 2,
      v.x, beamY + v.direction * lightLen, lightLen
    );
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.4)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0.0)');

    ctx.fillStyle = grad;
    ctx.globalCompositeOperation = 'screen';

    ctx.beginPath();
    ctx.moveTo(v.x - 8, beamY);
    ctx.lineTo(v.x - 25, beamY + v.direction * lightLen);
    ctx.lineTo(v.x + 25, beamY + v.direction * lightLen);
    ctx.lineTo(v.x + 8, beamY);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  const drawVehicle = (ctx: CanvasRenderingContext2D, v: Vehicle) => {
    ctx.save();
    ctx.translate(v.x, v.y);

    // Subtle vibration on suspension
    const bounce = Math.sin((timeRef.current + v.bounceOffset) * 0.22) * 1.0;
    ctx.translate(0, bounce);

    const w = v.width;
    const h = v.height;

    if (v.type === 'scooter') {
      // Purple Scooter Body (gorgeous vector detail)
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      // Front wheel / fork
      ctx.fillStyle = '#334155';
      ctx.fillRect(-3, v.direction * (h * 0.4), 6, 6);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-4, v.direction * (h * 0.48), 8, 4);

      // Seat (black leather)
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-5, -h * 0.15, 10, h * 0.3, 3);
      ctx.fill();

      // Rider helmet
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(0, -h * 0.05, 7, 0, Math.PI * 2);
      ctx.fill();
      // Orange shirt body
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.roundRect(-6, -h * 0.32, 12, h * 0.22, 2);
      ctx.fill();

      // Rider Visor
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, -h * 0.05 + v.direction * 3, 5, 0, Math.PI, v.direction === -1);
      ctx.fill();

    } else if (v.type === 'car') {
      // Blue hatchback sedan body
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Glass Windshield
      ctx.fillStyle = '#a5f3fc';
      ctx.beginPath();
      if (v.direction === 1) {
        ctx.roundRect(-w / 2 + 4, h * 0.05, w - 8, h * 0.18, 3);
      } else {
        ctx.roundRect(-w / 2 + 4, -h * 0.23, w - 8, h * 0.18, 3);
      }
      ctx.fill();

      // Rear glass window
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      if (v.direction === 1) {
        ctx.roundRect(-w / 2 + 6, -h * 0.35, w - 12, h * 0.1, 2);
      } else {
        ctx.roundRect(-w / 2 + 6, h * 0.25, w - 12, h * 0.1, 2);
      }
      ctx.fill();

      // Yellow Headlights
      ctx.fillStyle = '#fef08a';
      const frontY = v.direction === 1 ? h / 2 - 4 : -h / 2 + 1;
      ctx.fillRect(-w / 2 + 4, frontY, 6, 3);
      ctx.fillRect(w / 2 - 10, frontY, 6, 3);

    } else if (v.type === 'police') {
      // Black and white police body
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 8);
      ctx.fill();

      // White doors and hood panels
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-w / 2 + 1.5, -h * 0.15, w - 3, h * 0.35);

      // Glass windshield
      ctx.fillStyle = '#a5f3fc';
      ctx.beginPath();
      if (v.direction === 1) {
        ctx.roundRect(-w / 2 + 4, h * 0.05, w - 8, h * 0.18, 3);
      } else {
        ctx.roundRect(-w / 2 + 4, -h * 0.23, w - 8, h * 0.18, 3);
      }
      ctx.fill();

      // Sirens: Flashing Red and Blue lights
      const sirenColor = (timeRef.current % 12 < 6) ? '#ef4444' : '#3b82f6';
      ctx.fillStyle = sirenColor;
      ctx.fillRect(-6, -3, 12, 6);

      // Headlights
      ctx.fillStyle = '#fef08a';
      const frontY = v.direction === 1 ? h / 2 - 4 : -h / 2 + 1;
      ctx.fillRect(-w / 2 + 4, frontY, 6, 3);
      ctx.fillRect(w / 2 - 10, frontY, 6, 3);

      // POLICE label text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.save();
      ctx.rotate(v.direction === 1 ? 0 : Math.PI);
      ctx.fillText('POLICE', 0, 16);
      ctx.restore();

    } else if (v.type === 'bus') {
      // Large Yellow School Bus
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 6);
      ctx.fill();

      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Black side rails
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-w / 2 + 2, -h / 2 + 8, 2, h - 16);
      ctx.fillRect(w / 2 - 4, -h / 2 + 8, 2, h - 16);

      // Glass side windows (multiple tiny rectangles)
      ctx.fillStyle = '#0f172a';
      for (let offset = -h / 2 + 10; offset < h / 2 - 10; offset += 14) {
        ctx.fillRect(-w / 2 + 5, offset, 4, 8);
        ctx.fillRect(w / 2 - 9, offset, 4, 8);
      }

      // Windshield
      ctx.fillStyle = '#e2e8f0';
      const windY = v.direction === 1 ? h / 2 - 16 : -h / 2 + 8;
      ctx.fillRect(-w / 2 + 4, windY, w - 8, 8);

      // Black front grill details
      ctx.fillStyle = '#000000';
      const grillY = v.direction === 1 ? h / 2 - 4 : -h / 2 + 1;
      ctx.fillRect(-w / 2 + 8, grillY, w - 16, 3);

      // Flashing amber caution lights on top
      const amberFlash = (timeRef.current % 24 < 12) ? '#f97316' : '#fef08a';
      ctx.fillStyle = amberFlash;
      const lightY = v.direction === 1 ? h / 2 - 2 : -h / 2 + 1;
      ctx.beginPath();
      ctx.arc(-w / 2 + 4, lightY, 2.5, 0, Math.PI * 2);
      ctx.arc(w / 2 - 4, lightY, 2.5, 0, Math.PI * 2);
      ctx.fill();

    } else if (v.type === 'truck') {
      // Heavy Grey Cargo Truck
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 4);
      ctx.fill();

      // Split Cabin vs Bed Trailer
      ctx.fillStyle = '#334155';
      const cabY = v.direction === 1 ? h / 2 - 18 : -h / 2;
      ctx.fillRect(-w / 2 + 2, cabY, w - 4, 18);

      // Cargo stripes/texture on container bed
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      const bedStart = v.direction === 1 ? -h / 2 + 4 : -h / 2 + 22;
      for (let offset = 0; offset < h - 24; offset += 12) {
        ctx.beginPath();
        ctx.moveTo(-w / 2 + 4, bedStart + offset);
        ctx.lineTo(w / 2 - 4, bedStart + offset);
        ctx.stroke();
      }

      // Windshield
      ctx.fillStyle = '#e2e8f0';
      const windY = v.direction === 1 ? h / 2 - 12 : -h / 2 + 4;
      ctx.fillRect(-w / 2 + 4, windY, w - 8, 6);
    }

    ctx.restore();
  };

  const drawStarPath = (ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) => {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    let step = Math.PI / spikes;

    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  };

  // CHICKEN PROCEDURAL RENDERING ENGINE
  const drawChicken = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, isIdleState: boolean, frame: number) => {
    ctx.save();
    ctx.translate(x, y);
    
    // Idle squish and stretch
    let squishX = 1;
    let squishY = 1;
    if (isIdleState) {
      squishY = 1 + 0.04 * Math.sin(frame * 0.15);
      squishX = 2 - squishY;
    } else {
      // Hopping lift/squish
      squishY = 0.9 + 0.1 * Math.sin(frame * 0.3);
      squishX = 2 - squishY;
    }
    ctx.scale(squishX, squishY);
    
    // Body (white ellipse)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.7, size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Head (white circle)
    ctx.beginPath();
    ctx.arc(size * 0.4, -size * 0.3, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(size * 0.5, -size * 0.35, size * 0.06, 0, Math.PI * 2);
    ctx.fill();

    // Beak (yellow triangle)
    ctx.fillStyle = '#FFB000';
    ctx.beginPath();
    ctx.moveTo(size * 0.7, -size * 0.38);
    ctx.lineTo(size * 0.9, -size * 0.32);
    ctx.lineTo(size * 0.7, -size * 0.26);
    ctx.closePath();
    ctx.fill();

    // Comb (red crest)
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.arc(size * 0.35, -size * 0.65, size * 0.12, 0, Math.PI * 2);
    ctx.arc(size * 0.45, -size * 0.7, size * 0.12, 0, Math.PI * 2);
    ctx.arc(size * 0.55, -size * 0.65, size * 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Wattle (red throat drop)
    ctx.beginPath();
    ctx.ellipse(size * 0.55, -size * 0.18, size * 0.08, size * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wings (white detailed curves)
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.ellipse(-size * 0.2, -size * 0.05, size * 0.35, size * 0.22, -Math.PI / 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tail feathers
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-size * 0.6, -size * 0.1);
    ctx.quadraticCurveTo(-size * 0.85, -size * 0.45, -size * 0.7, -size * 0.5);
    ctx.quadraticCurveTo(-size * 0.55, -size * 0.3, -size * 0.4, -size * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Legs and feet (yellow/orange lines)
    ctx.strokeStyle = '#FF7B00';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    // Leg 1
    ctx.beginPath();
    ctx.moveTo(-size * 0.15, size * 0.45);
    ctx.lineTo(-size * 0.15, size * 0.65);
    ctx.lineTo(-size * 0.05, size * 0.68);
    ctx.moveTo(-size * 0.15, size * 0.65);
    ctx.lineTo(-size * 0.25, size * 0.68);
    ctx.stroke();
    // Leg 2
    ctx.beginPath();
    ctx.moveTo(size * 0.15, size * 0.45);
    ctx.lineTo(size * 0.15, size * 0.65);
    ctx.lineTo(size * 0.25, size * 0.68);
    ctx.moveTo(size * 0.15, size * 0.65);
    ctx.lineTo(size * 0.05, size * 0.68);
    ctx.stroke();

    ctx.restore();
  };

  const getActiveWinnings = (): number => {
    if (chickenLane === 0) return 0;
    const mult = MULTIPLIERS[difficulty][chickenLane - 1];
    return Math.floor(betAmount * mult);
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="w-full text-white bg-black/95 select-none relative pb-12 font-sans md:px-2 rounded-3xl border border-white/5 shadow-2xl overflow-hidden min-h-[90vh]">
      
      {/* 1. LOADING SCREEN OVERLAY (PREMIUM JACKTOP SPEC) */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="absolute inset-0 bg-slate-950 z-50 flex flex-col items-center justify-center p-6 select-none"
          >
            {/* Animated Gold Glowing Gentleman Logo */}
            <div className="relative mb-8 w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#D4AF37] to-[#f39c12] opacity-15 blur-2xl animate-pulse" />
              <div className="w-24 h-24 rounded-full border-2 border-[#D4AF37]/40 flex items-center justify-center relative shadow-[0_0_30px_rgba(212,175,55,0.25)] bg-slate-900/60 animate-bounce" style={{ animationDuration: '3.5s' }}>
                {/* SVG Vector silhouette of Jacktop Gent */}
                <svg viewBox="0 0 100 100" className="w-16 h-16 text-[#D4AF37] fill-current drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]">
                  <path d="M50,15 C58,15 62,20 62,24 C62,28 58,30 50,30 C42,30 38,28 38,24 C38,20 42,15 50,15 Z M25,40 L75,40 C78,40 80,41 80,43 C80,45 78,46 75,46 L68,46 L65,75 C64,80 58,84 50,84 C42,84 36,80 35,75 L32,46 L25,46 C22,46 20,45 20,43 C20,41 22,40 25,40 Z M50,48 C53,48 55,50 55,53 C55,56 53,58 50,58 C47,58 45,56 45,53 C45,50 47,48 50,48 Z" />
                </svg>
              </div>
            </div>

            {/* Typography brand label */}
            <h1 className="text-xl font-bold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#FFF] to-[#D4AF37] mb-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] font-sans">
              JACKTOP
            </h1>

            {/* Progress bar structure */}
            <div className="w-64 h-2.5 bg-slate-900 border border-white/5 rounded-full overflow-hidden shadow-inner relative">
              <motion.div 
                className="h-full bg-gradient-to-r from-[#D4AF37] to-[#FFF] shadow-[0_0_10px_rgba(212,175,55,0.7)]"
                animate={{ width: `${loadingProgress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <span className="text-[10px] text-stone-400 mt-2.5 font-mono uppercase tracking-widest">
              Securing RNG Seeds... {loadingProgress}%
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. MAIN HEADER (BAR) */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 bg-slate-950/65 backdrop-blur-md relative z-10">
        {/* Dynamic balance display with custom formatting */}
        <div className="flex flex-col">
          <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Live Wallet Balance</span>
          <div className="flex items-center gap-1.5 bg-[#071A3D]/80 border border-[#39FF14]/15 px-3 py-1 rounded-xl shadow-inner mt-0.5 animate-fadeIn">
            <span className="w-1.5 h-1.5 rounded-full bg-[#39FF14] animate-pulse shrink-0" />
            <span className="text-sm font-black font-mono text-zinc-100">
              ₹{formatBalance(user.walletBalance)}
            </span>
            <span className="text-[9px] text-emerald-400 font-extrabold uppercase">INR</span>
          </div>
        </div>

        {/* Toolbar controls (Sound preference, Avatar, Help) */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsMuted(prev => !prev)}
            className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 flex items-center justify-center border border-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-[#39FF14]" />}
          </button>
          
          <button
            onClick={() => setShowHelp(prev => !prev)}
            className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 flex items-center justify-center border border-white/10 active:scale-95 transition-all text-neutral-300 hover:text-white cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-glow-gold" />
          </button>

          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 text-rose-300 text-[10px] uppercase font-black tracking-widest active:scale-95 transition-all cursor-pointer flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> Close
          </button>
        </div>
      </div>

      {/* HELP INSTRUCTION MANUAL DISPLAY */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-5 bg-[#0B1220] border border-yellow-500/30 rounded-2xl mx-4 my-3 space-y-3 relative z-20 shadow-[0_12px_32px_rgba(0,0,0,0.8)]"
          >
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="font-extrabold text-xs uppercase tracking-widest text-[#D4AF37] flex items-center gap-1.5">
                🏆 CROSSFIRE CHICKEN INSTRUCTION MANUAL
              </span>
              <button onClick={() => setShowHelp(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[11px] text-zinc-300 space-y-2 font-medium leading-relaxed font-sans">
              <p>🎯 <span className="text-[#39FF14] font-bold">Objective:</span> Help the chicken navigate vertically-flowing crossfire traffic lanes. Each lane represents a massive multiplier reward plate.</p>
              <p>🕹️ <span className="text-yellow-400 font-bold">Controls:</span> Tapping <span className="text-emerald-400 font-bold">GO</span> hops the chicken forward by exactly one lane. Odd lanes flow downwards, even lanes flow upwards!</p>
              <p>💰 <span className="text-rose-400 font-bold">Betting and Cashing Out:</span> Place a bet to start. You can tap <span className="text-rose-500 font-bold">COLLECT</span> anytime to secure your current bet multiplied by reached lane value. Safely reaching the final grass zone yields absolute maximum multipliers!</p>
              <p>💥 <span className="text-red-500 font-bold">Risk Factor:</span> Getting hit by any vehicle triggers an instant crash, causing loss of current wagered bet. Time your hops safely!</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. PROVABLY FAIR GAME BANNER */}
      <div className="bg-slate-950/45 px-4 py-2 border-b border-white/5 flex flex-wrap items-center justify-between text-[10px] text-neutral-400 gap-2">
        <div className="flex items-center gap-1.5">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/e/ec/Angry_chicken.png"
            alt="Angry Chicken logo" 
            className="w-9 h-9 object-contain"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="flex flex-col">
            <span className="font-sans font-black text-xs text-zinc-100 uppercase tracking-widest leading-none flex items-center gap-1 text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-yellow-400 to-rose-600">
              CROSSFIRE CHICKEN <Flame className="w-3.5 h-3.5 text-orange-500 inline fill-current animate-pulse" />
            </span>
            <span className="text-[7.5px] font-mono text-zinc-400 font-medium tracking-tight mt-0.5">
              RNG Seed: <span className="text-yellow-400/80">{gameSeed}</span>
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[8px] text-neutral-500 uppercase font-bold">Min Play</span>
            <span className="text-[10px] text-zinc-200 font-black font-mono">{MIN_BET} INR</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[8px] text-neutral-500 uppercase font-bold">Max Reward</span>
            <span className="text-[10px] text-[#39FF14] font-black font-mono">10,00,000 INR</span>
          </div>
        </div>
      </div>

      {/* 4. CANVAS CONTAINER STAGE */}
      <div className="relative mx-auto my-4 w-full max-w-[420px] aspect-square rounded-2xl overflow-hidden border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.85)] bg-[#11131a] select-none">
        
        {/* Screen Flash Overlay when crashed */}
        <div className={`absolute inset-0 bg-red-600/35 z-20 pointer-events-none transition-opacity duration-75 ${screenFlash ? 'opacity-100' : 'opacity-0'}`} />

        <canvas 
          ref={canvasRef} 
          className="w-full h-full block transform-gpu bg-[#1e222b]"
        />

        {/* Floating Game Status Banner (Crashed, Collected, Idle) */}
        <AnimatePresence>
          {gameState === 'crashed' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-3"
            >
              <div className="w-14 h-14 rounded-full bg-rose-600/25 border-2 border-rose-500 flex items-center justify-center text-rose-500 font-sans font-black text-2xl animate-ping" style={{ animationDuration: '2.5s' }}>
                💥
              </div>
              <span className="font-sans font-black text-sm uppercase tracking-widest text-rose-400 filter drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                CRASHED INTO TRAFFIC!
              </span>
              <p className="text-[11px] text-stone-400 font-medium tracking-tight">
                Your bet of <span className="text-rose-500 font-black">{betAmount} INR</span> is lost.
              </p>
              <button
                onClick={startGame}
                className="mt-2 px-5 py-2 bg-gradient-to-r from-orange-500 to-rose-600 hover:brightness-110 text-white font-sans font-black text-[11px] uppercase tracking-wider rounded-xl cursor-pointer active:scale-95 transition-all"
              >
                Play Again 🔄
              </button>
            </motion.div>
          )}

          {gameState === 'collected' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-3"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-600/25 border-2 border-[#39FF14] flex items-center justify-center text-2xl animate-bounce">
                👑
              </div>
              <span className="font-sans font-black text-sm uppercase tracking-widest text-[#39FF14] filter drop-shadow-[0_0_8px_rgba(57,255,20,0.5)]">
                COLLECTED REWARDS!
              </span>
              <p className="text-[11px] text-stone-300 font-medium tracking-tight">
                Won <span className="text-[#39FF14] font-black">{formatBalance(getActiveWinnings())} INR</span> at <span className="text-yellow-400 font-black">{(MULTIPLIERS[difficulty][chickenLane - 1] || 1).toFixed(2)}x Coef!</span>
              </p>
              <button
                onClick={startGame}
                className="mt-2 px-6 py-2 bg-gradient-to-r from-[#22C55E] to-[#15803D] hover:brightness-110 text-white font-sans font-black text-[11px] uppercase tracking-wider rounded-xl cursor-pointer active:scale-95 transition-all"
              >
                Start New Bet 💸
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 5. INTERACTIVE ACTION PANEL CONTROLS */}
      <div className="max-w-[420px] mx-auto px-4 space-y-4 relative z-10">
        
        {/* Play/Go/Collect Split Panel */}
        <div className="w-full">
          {gameState === 'playing' ? (
            <div className="grid grid-cols-2 gap-3.5">
              {/* Collect Button (Red Panel) */}
              <button
                onClick={handleCollect}
                disabled={chickenLane === 0}
                className={`py-4 rounded-2xl flex flex-col items-center justify-center border-b-4 select-none active:scale-98 transition-all relative overflow-hidden cursor-pointer ${
                  chickenLane > 0 
                    ? 'bg-gradient-to-b from-rose-500 to-rose-700 border-rose-900 text-white shadow-[0_0_15px_rgba(244,63,94,0.3)]' 
                    : 'bg-neutral-800 border-neutral-900 text-neutral-500 cursor-not-allowed'
                }`}
              >
                <span className="text-xs font-black uppercase tracking-widest">COLLECT</span>
                <span className="text-[10px] font-mono mt-0.5 font-bold text-white/95">
                  {chickenLane > 0 ? `${formatBalance(getActiveWinnings())} INR` : 'No safe multiplier'}
                </span>
              </button>

              {/* GO Button (Green Panel) */}
              <button
                onClick={handleGo}
                disabled={chickenPosRef.current.hopProgress < 1.0}
                className={`py-4 rounded-2xl flex flex-col items-center justify-center border-b-4 select-none active:scale-95 transition-all text-black font-sans font-black tracking-widest text-lg cursor-pointer ${
                  chickenPosRef.current.hopProgress < 1.0 
                    ? 'bg-neutral-600 border-neutral-700 text-neutral-400' 
                    : 'bg-gradient-to-b from-[#7CFF4D] to-[#32D41D] border-[#1d6b0a] shadow-[0_0_20px_rgba(57,255,20,0.45)] hover:brightness-110'
                }`}
              >
                GO
              </button>
            </div>
          ) : (
            /* Single Large PLAY button */
            <button
              onClick={startGame}
              className="w-full py-4 bg-gradient-to-b from-[#7CFF4D] to-[#32D41D] hover:brightness-110 text-black border-b-4 border-[#1d6b0a] rounded-2xl shadow-[0_0_25px_rgba(57,255,20,0.4)] text-lg font-sans font-black tracking-widest uppercase active:scale-97 transition-all cursor-pointer flex flex-col items-center justify-center"
            >
              <span>PLAY</span>
              <span className="text-[10px] font-sans font-extrabold text-black/85 uppercase tracking-wide">
                Start Lane Wager of {betAmount} INR
              </span>
            </button>
          )}
        </div>

        {/* 6. BETTING ADJUSTMENTS PANEL (MIN, MINUS, PLUS, MAX) */}
        <div className="bg-[#0b0f19] border border-white/5 rounded-2xl p-3.5 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-black tracking-wider">Configure Bet Value</span>
            <span className="text-[9px] text-yellow-400 font-mono">Min: {MIN_BET} | Max: {MAX_BET}</span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 items-center bg-black/60 p-2 rounded-xl border border-white/5">
            {/* MIN button */}
            <button
              onClick={() => { if (gameState !== 'playing') { sound.playHop(); setBetAmount(MIN_BET); } }}
              disabled={gameState === 'playing'}
              className="py-1 text-[10px] font-bold rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Min
            </button>

            {/* MINUS button */}
            <button
              onClick={() => {
                if (gameState !== 'playing') {
                  sound.playHop();
                  setBetAmount(prev => {
                    if (prev <= 10) return Math.max(MIN_BET, prev - 1);
                    if (prev <= 100) return Math.max(MIN_BET, prev - 10);
                    if (prev <= 1000) return Math.max(MIN_BET, prev - 100);
                    return Math.max(MIN_BET, prev - 1000);
                  });
                }
              }}
              disabled={gameState === 'playing'}
              className="py-1 text-sm font-bold rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center"
            >
              —
            </button>

            {/* Bet Amount display */}
            <div className="text-center font-black font-sans text-xs text-yellow-400 col-span-1 truncate px-0.5">
              ₹{betAmount}
            </div>

            {/* PLUS button */}
            <button
              onClick={() => {
                if (gameState !== 'playing') {
                  sound.playHop();
                  setBetAmount(prev => {
                    if (prev < 10) return Math.min(MAX_BET, prev + 1);
                    if (prev < 100) return Math.min(MAX_BET, prev + 10);
                    if (prev < 1000) return Math.min(MAX_BET, prev + 100);
                    return Math.min(MAX_BET, prev + 1000);
                  });
                }
              }}
              disabled={gameState === 'playing'}
              className="py-1 text-sm font-bold rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center"
            >
              +
            </button>

            {/* MAX button */}
            <button
              onClick={() => {
                if (gameState !== 'playing') {
                  sound.playHop();
                  // Clamp to balance or absolute max bet
                  setBetAmount(Math.min(MAX_BET, Math.max(MIN_BET, Math.floor(user.walletBalance))));
                }
              }}
              disabled={gameState === 'playing'}
              className="py-1 text-[10px] font-bold rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Max
            </button>
          </div>
        </div>

        {/* 7. DIFFICULTY TABS PANEL (EASY, MEDIUM, HARD, HARDCORE) */}
        <div className="space-y-2 bg-[#0b0f19] border border-white/5 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[10px] text-zinc-400 font-black uppercase tracking-wider">
            <span>Select Traffic Difficulty</span>
            <span className="text-[#39FF14] animate-pulse">Live leverage multipliers</span>
          </div>

          <div className="grid grid-cols-4 gap-1 bg-black/60 p-1.5 rounded-xl border border-white/5">
            {(['easy', 'medium', 'hard', 'hardcore'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => changeDifficulty(diff)}
                disabled={gameState === 'playing'}
                className={`py-1.5 text-[9.5px] font-bold uppercase rounded-lg border transition-all text-center cursor-pointer ${
                  difficulty === diff
                    ? 'bg-[#39FF14] border-[#7CFF4D] text-black shadow-md'
                    : 'bg-transparent border-transparent text-stone-400 hover:text-white disabled:opacity-50'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* 8. HISTORIC MY PLAYS LOG TABLE */}
        <div className="space-y-2.5 bg-[#0b0f19] border border-white/5 rounded-2xl p-4 overflow-hidden shadow-inner">
          <div className="flex items-center justify-between pb-1 border-b border-white/5">
            <span className="font-extrabold text-xs uppercase tracking-widest text-zinc-100 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-[#39FF14]" /> MY RECENT PLAYS
            </span>
            <span className="text-[9px] text-neutral-500 font-mono uppercase">Completed Rounds</span>
          </div>

          <div className="overflow-y-auto max-h-48 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-neutral-500 text-[8px] font-black uppercase tracking-wider">
                  <th className="py-2 pl-1">Time</th>
                  <th className="py-2">Wager</th>
                  <th className="py-2 text-center">Difficulty</th>
                  <th className="py-2 text-center">Coef.</th>
                  <th className="py-2 text-right pr-1">Win (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {history.map((h) => (
                  <tr key={h.id} className="text-[10px] font-mono hover:bg-white/[0.02] transition-colors font-medium">
                    <td className="py-2 text-stone-400 pl-1">{h.time}</td>
                    <td className="py-2 text-stone-200 font-bold">₹{h.play}</td>
                    <td className="py-2 text-center">
                      <span className={`px-1.5 py-0.5 rounded-md text-[8px] uppercase font-bold border ${
                        h.difficulty === 'hardcore' ? 'bg-purple-950/40 border-purple-800/40 text-purple-400' :
                        h.difficulty === 'hard' ? 'bg-red-950/40 border-red-800/40 text-red-400' :
                        h.difficulty === 'medium' ? 'bg-amber-950/40 border-amber-800/40 text-amber-400' :
                        'bg-emerald-950/40 border-emerald-800/40 text-emerald-400'
                      }`}>
                        {h.difficulty}
                      </span>
                    </td>
                    <td className={`py-2 text-center font-bold ${h.result === 'win' ? 'text-[#39FF14]' : 'text-neutral-500'}`}>
                      {h.coef !== '-' ? `${h.coef}x` : '—'}
                    </td>
                    <td className={`py-2 text-right pr-1 font-bold ${h.result === 'win' ? 'text-[#39FF14]' : 'text-neutral-500'}`}>
                      {h.win !== '-' ? `₹${h.win}` : '—'}
                    </td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-neutral-500 text-[10px] uppercase font-bold tracking-widest">
                      No records saved yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* INSUFFICIENT BALANCE DIALOG MODAL */}
      <AnimatePresence>
        {insufficientBalance && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              className="w-full max-w-sm bg-[#0B0F19] border-2 border-yellow-500/35 rounded-[24px] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.9)] relative text-center flex flex-col items-center select-none"
            >
              {/* Gold warning indicator */}
              <div className="w-14 h-14 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-500 mb-4 animate-pulse">
                <ShieldAlert className="w-7 h-7 text-yellow-400" />
              </div>

              <h3 className="font-sans font-black text-sm uppercase tracking-widest text-[#D4AF37] mb-2 filter drop-shadow-[0_0_4px_rgba(212,175,55,0.3)]">
                INSUFFICIENT BALANCE
              </h3>
              
              <p className="text-[11px] text-zinc-300 font-medium font-sans leading-relaxed mb-6 max-w-[280px]">
                Your wallet balance is too low to place this bet. Please navigate to the Bank tab to top up your balance.
              </p>

              <button
                onClick={() => setInsufficientBalance(false)}
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-rose-600 hover:brightness-110 text-white font-sans font-black text-[11px] uppercase tracking-widest rounded-xl cursor-pointer active:scale-95 transition-all shadow-[0_3px_10px_rgba(239,68,68,0.25)]"
              >
                Close Popup
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
