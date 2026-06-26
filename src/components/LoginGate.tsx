import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, User, Users, Lock, KeyRound, Sparkles, Trophy, HelpCircle, Eye, EyeOff } from 'lucide-react';

interface LoginGateProps {
  onLogin: (username: string, avatar: string) => void;
}

const PRESET_AVATARS = [
  {
    id: 'lady-vip',
    url: '',
    label: 'Cyber Jade',
    initials: 'CJ',
    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'agent',
    url: '',
    label: 'High Roller',
    initials: 'HR',
    color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
  },
  {
    id: 'boss',
    url: '',
    label: 'Lucky Boss',
    initials: 'LB',
    color: 'bg-rose-500/20 text-rose-400 border-rose-500/30'
  },
  {
    id: 'vip-gent',
    url: '',
    label: 'Sovereign Gold',
    initials: 'SG',
    color: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
  }
];

export default function LoginGate({ onLogin }: LoginGateProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login fields
  const [loginId, setLoginId] = useState<string>('HighRoller777');
  const [passcode, setPasscode] = useState<string>('777777');
  const [showPass, setShowPass] = useState<boolean>(false);

  // Register fields
  const [regUsername, setRegUsername] = useState<string>('');
  const [regPasscode, setRegPasscode] = useState<string>('');
  const [selectedAvatarIdx, setSelectedAvatarIdx] = useState<number>(0);
  const [inviteCode, setInviteCode] = useState<string>('TENZO_ROYAL_77');

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!loginId.trim() || !passcode.trim()) {
      setErrorMessage('Please complete both credentials to log in.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Select random avatar or preset
      onLogin(loginId.trim(), PRESET_AVATARS[0].url);
    }, 900);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!regUsername.trim()) {
      setErrorMessage('A personalized nickname is required.');
      return;
    }
    if (regUsername.trim().length < 3) {
      setErrorMessage('Nicknames must be at least 3 letters.');
      return;
    }
    if (!regPasscode.trim()) {
      setErrorMessage('Passcode PIN is required to lock authorization.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin(regUsername.trim(), PRESET_AVATARS[selectedAvatarIdx].url);
    }, 1100);
  };

  const handleInstantPlay = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin('VIP_GuestPlayer', PRESET_AVATARS[1].url);
    }, 600);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0B0606] p-4 relative overflow-hidden select-none">
      
      {/* Background radial overlays */}
      <div className="absolute top-[10%] left-[-80px] w-64 h-64 bg-[#FF2E2E]/20 rounded-full blur-3xl" />
      <div className="absolute bottom-[10%] right-[-80px] w-64 h-64 bg-[#FFB347]/15 rounded-full blur-3xl" />

      {/* Main glass card styled for 390px mobile-first design */}
      <div className="w-full max-w-sm glass-panel-heavy rounded-2xl border-2 border-[#FF2E2E]/20 shadow-2xl p-6 space-y-6 relative z-10">
        
        {/* Title area */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-full border border-[#FF2E2E]/30 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#FF2E2E] animate-pulse" />
            <span className="font-sans text-[9px] text-[#FF2E2E] tracking-widest uppercase font-bold">
              Secure SSL Vault Integration
            </span>
          </div>
          <h1 className="font-orbitron font-black text-3xl italic tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white via-[#FF4D4D] to-[#FF2E2E] text-shadow-red select-none">
            TENZO BET
          </h1>
          <p className="font-sans text-[10px] text-white/50 tracking-widest uppercase font-bold">
            Asian Game Hall &amp; Casino Lobby
          </p>
        </div>

        {/* Form selection tabs */}
        <div className="grid grid-cols-2 bg-[#040B1D] rounded-xl p-1 border border-white/5">
          <button
            onClick={() => {
              setActiveTab('login');
              setErrorMessage('');
            }}
            className={`py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'login'
                ? 'bg-[#071A3D] text-[#FF2E2E] border-t border-white/5 shadow'
                : 'text-white/50 hover:text-white'
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setErrorMessage('');
            }}
            className={`py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'register'
                ? 'bg-[#071A3D] text-[#FF2E2E] border-t border-white/5 shadow'
                : 'text-white/50 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {/* Error notification prompt */}
        {errorMessage && (
          <div className="bg-[#FF2E2E]/5 border border-[#FF2E2E]/20 p-2.5 rounded-lg text-[11px] text-[#FF2E2E] text-left">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* --- DYNAMIC VIEW FOR LOG IN --- */}
        <AnimatePresence mode="wait">
          {activeTab === 'login' ? (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleLoginSubmit}
              className="space-y-4 font-sans"
            >
              {/* Account / Nickname */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-white/60 uppercase">Nickname / Player ID</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="E.g. HighRoller777"
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-xs font-sans text-white focus:outline-none focus:border-[#FF2E2E]"
                  />
                </div>
              </div>

              {/* Passcode PIN */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-white/60 uppercase">Security Pass PIN</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPass ? "text" : "password"}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter 6-digit PIN"
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-10 text-xs font-sans text-white tracking-widest focus:outline-none focus:border-[#FF2E2E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 text-center text-xs font-extrabold uppercase rounded-xl text-black bg-gradient-to-r from-[#FF2E2E] to-[#B91C1C] hover:brightness-110 active:scale-[0.98] border-t border-white/20 border-b-2 border-[#801313] shadow-[0_4px_12px_rgba(255,46,46,0.35)] cursor-pointer font-black text-white"
                >
                  {loading ? 'Authenticating SSL Vault...' : 'RESTORE VIP SESSION'}
                </button>
                
                <button
                  type="button"
                  onClick={handleInstantPlay}
                  className="w-full py-2.5 text-center text-[10px] font-bold uppercase rounded-lg text-[#FF2E2E] hover:bg-white/5 transition-all cursor-pointer"
                >
                  ⚡ Instant Guest Play (Skip)
                </button>
              </div>
            </motion.form>
          ) : (
            /* --- DYNAMIC VIEW FOR REGISTER --- */
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleRegisterSubmit}
              className="space-y-4 font-sans"
            >
              {/* Profile Avatar Selection Box */}
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-bold text-white/60 uppercase">Choose VIP Avatar</label>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_AVATARS.map((av, idx) => {
                    const isSelected = selectedAvatarIdx === idx;
                    return (
                      <button
                        type="button"
                        key={av.id}
                        onClick={() => setSelectedAvatarIdx(idx)}
                        className={`relative rounded-xl overflow-hidden border-2 p-0.5 transition-all cursor-pointer h-10 flex items-center justify-center ${
                          isSelected ? 'border-[#FF2E2E] scale-105 shadow-md shadow-[#FF2E2E]/20' : 'border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className={`w-full h-full flex items-center justify-center rounded-lg font-mono font-bold text-[10px] uppercase ${av.color}`}>
                          {av.initials}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chosen Nickname */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-white/60 uppercase">Create Nickname</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="E.g. RoyalVIP"
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-xs font-sans text-white focus:outline-none focus:border-[#FF2E2E]"
                  />
                </div>
              </div>

              {/* Set PIN Pass */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-white/60 uppercase">Choose PIN passcode</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={regPasscode}
                    onChange={(e) => setRegPasscode(e.target.value)}
                    placeholder="E.g. 123456"
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-xs font-sans text-white tracking-widest focus:outline-none focus:border-[#FF2E2E]"
                  />
                </div>
              </div>

              {/* Invite Referral Code */}
              <div className="space-y-1 text-left">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-white/60 uppercase">Referral Invite Code</label>
                  <span className="text-[8px] text-[#FF2E2E] font-bold">VIP BOOSTER</span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <Users className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Optional invite code"
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-xs font-sans text-[#FF2E2E] uppercase focus:outline-none focus:border-[#FF2E2E]"
                  />
                </div>
              </div>

              {/* Action */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 text-center text-xs font-extrabold uppercase rounded-xl text-white select-none bg-gradient-to-r from-[#FF2E2E] to-[#B91C1C] hover:brightness-110 active:scale-[0.98] border-t border-white/20 border-b-2 border-[#801313] shadow-[0_4px_12px_rgba(255,46,46,0.35)] mt-2 cursor-pointer font-black"
              >
                {loading ? 'Generating VIP Account Ledger...' : 'CREATE SECURE ACCOUNT'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Footer legalities */}
        <div className="text-[10px] text-white/30 text-center leading-relaxed">
          🔒 Encrypted using standardized SHA-256 play safety bounds. Experience 60FPS mobile navigation instantly.
        </div>

      </div>
    </div>
  );
}
