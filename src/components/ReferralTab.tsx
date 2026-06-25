import React, { useState } from 'react';
import { UserProfile, Transaction } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Share2, 
  Send, 
  Users, 
  Coins, 
  Copy, 
  Check, 
  Sparkles,
  ArrowRight,
  Wallet,
  Building,
  Smartphone,
  CheckCircle,
  X,
  Info
} from 'lucide-react';
import { playClick, playWin } from '../utils/audio';

interface ReferralTabProps {
  user: UserProfile;
  leaderboard?: any;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onAddTransaction: (tx: Transaction) => void;
}

export default function ReferralTab({ 
  user, 
  onUpdateUser, 
  onAddTransaction 
}: ReferralTabProps) {
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [simulatedTodayIncome, setSimulatedTodayIncome] = useState<number>(450);
  const [simulatedFriendsCount, setSimulatedFriendsCount] = useState<number>(8);
  const [referralVaultBalance, setReferralVaultBalance] = useState<number>(850); // Available withdrawable referral money
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Modal & form states
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState<boolean>(false);
  const [payoutMethod, setPayoutMethod] = useState<'upi' | 'bank'>('upi');
  const [upiId, setUpiId] = useState<string>('');
  const [bankName, setBankName] = useState<string>('');
  const [accountHolder, setAccountHolder] = useState<string>('');
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [ifscCode, setIfscCode] = useState<string>('');
  const [isWithdrawing, setIsWithdrawing] = useState<boolean>(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState<boolean>(false);
  const [lastWithdrawnAmount, setLastWithdrawnAmount] = useState<number>(0);

  // Dynamic Referral Code & Link setup
  const referralCode = user.referralCode || 'TENZO77';
  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;
  
  // Straightforward invite text
  const inviteMessage = `💸 Get ₹500 Bonus! Join Tenzo Bet & Earn Real Cash. Use my link to register: ${referralLink}`;

  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    playClick();
    setCopiedLink(true);
    triggerToast("✅ Link Copied! Send it on WhatsApp now.");
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const shareWhatsApp = () => {
    playClick();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(inviteMessage)}`;
    window.open(url, '_blank');
  };

  const shareTelegram = () => {
    playClick();
    const url = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(inviteMessage)}`;
    window.open(url, '_blank');
  };

  const triggerToast = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(null), 3000);
  };

  // Simulates a friend signing up, immediately showing earnings update
  const triggerSimulatedSignup = () => {
    const rewards = [200, 300, 500];
    const baseReward = rewards[Math.floor(Math.random() * rewards.length)];

    playWin();
    setSimulatedTodayIncome(prev => prev + baseReward);
    setSimulatedFriendsCount(prev => prev + 1);
    setReferralVaultBalance(prev => prev + baseReward);

    triggerToast(`🎉 New Referral Joined! +₹${baseReward} added to Vault!`);
  };

  // Option 1: Direct Transfer to Game Wallet
  const handleWithdrawToGameWallet = () => {
    playClick();
    if (referralVaultBalance <= 0) {
      triggerToast("❌ You have ₹0 inside your Referral Vault to withdraw.");
      return;
    }

    const currentVault = referralVaultBalance;
    playWin();

    // Reset referral vault balance
    setReferralVaultBalance(0);

    // Update real user wallet state
    const updated = {
      ...user,
      walletBalance: user.walletBalance + currentVault,
      totalReferralEarning: user.totalReferralEarning + currentVault
    };
    onUpdateUser(updated);

    // Write transactional history
    onAddTransaction({
      id: `ref-wallet-${Date.now()}`,
      type: 'referral_bonus',
      amount: currentVault,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      description: `Referral vault transfer to gaming wallet`
    });

    triggerToast(`💰 Transferred ₹${currentVault} directly to your Gaming Wallet!`);
  };

  // Option 2: Withdraw directly to Bank Account or UPI
  const openBankWithdrawModal = () => {
    playClick();
    if (referralVaultBalance <= 0) {
      triggerToast("❌ You have ₹0 inside your Referral Vault to withdraw.");
      return;
    }
    setWithdrawSuccess(false);
    setIsWithdrawing(false);
    setIsWithdrawModalOpen(true);
  };

  const handleBankWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();

    if (payoutMethod === 'upi' && !upiId.trim()) {
      triggerToast("⚠️ Please enter a valid UPI ID (e.g. name@upi)");
      return;
    }

    if (payoutMethod === 'bank' && (!accountNumber.trim() || !ifscCode.trim() || !accountHolder.trim())) {
      triggerToast("⚠️ Please fill in all bank details.");
      return;
    }

    setIsWithdrawing(true);

    // Simulate database transfer in 1.2 seconds
    setTimeout(() => {
      playWin();
      const withdrawnAmount = referralVaultBalance;
      setLastWithdrawnAmount(withdrawnAmount);

      // Reset referral vault
      setReferralVaultBalance(0);

      // Update user lifetime earning totals
      const updated = {
        ...user,
        totalReferralEarning: user.totalReferralEarning + withdrawnAmount
      };
      onUpdateUser(updated);

      // Record transaction
      onAddTransaction({
        id: `ref-bank-${Date.now()}`,
        type: 'withdraw',
        amount: withdrawnAmount,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'PENDING',
        description: payoutMethod === 'upi' 
          ? `Withdraw to UPI: ${upiId}` 
          : `Withdraw to Bank Account: ${accountNumber.slice(-4)}`
      });

      setIsWithdrawing(false);
      setWithdrawSuccess(true);
    }, 1200);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="relative font-sans text-white pb-24 select-none max-w-md mx-auto px-2 space-y-4">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed top-4 left-4 right-4 z-50 bg-[#39FF14] text-black font-extrabold text-xs text-center py-3.5 px-4 rounded-xl shadow-[0_10px_25px_rgba(57,255,20,0.35)] border border-[#39FF14] leading-tight"
          >
            {showNotification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner - Super Simple & Welcoming */}
      <div className="bg-gradient-to-br from-[#0c1f44] to-[#040B1D] border border-white/5 p-5 rounded-2xl relative overflow-hidden shadow-lg">
        <div className="absolute right-[-10px] top-[-10px] w-24 h-24 bg-[#39FF14]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-1">
          <span className="bg-[#39FF14]/10 border border-[#39FF14]/30 text-[#39FF14] text-[9.5px] font-black tracking-wider px-2.5 py-0.5 rounded-full uppercase">
            🤝 दोस्तों को जोड़ें और कमाएं (Invite & Earn)
          </span>
          <h1 className="font-sans font-black text-2xl tracking-tight text-white leading-tight">
            रेफ़रल सेंटर (Affiliate Center)
          </h1>
          <p className="text-zinc-400 text-xs">
            अपने लिंक को कॉपी करें, व्हाट्सऐप पर शेयर करें, और अपनी कमाई सीधे बैंक खाते में निकालें!
          </p>
        </div>
      </div>

      {/* Main Income Display (Referral Vault) */}
      <div className="bg-[#0b1c3c] border-2 border-[#39FF14]/30 p-5 rounded-2xl shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 right-0 w-16 h-16 bg-[#39FF14]/5 rounded-full blur-xl pointer-events-none" />
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">
            निकालने योग्य पैसा / Available to Withdraw
          </span>
          <span className="text-[9px] text-[#39FF14] font-black uppercase tracking-wider block">
            (रेफ़रल वॉलेट बैलेंस)
          </span>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="font-sans font-black text-4xl text-[#39FF14] text-glow-neon tracking-tight block">
            {formatCurrency(referralVaultBalance)}
          </span>
          <span className="text-[11px] text-[#39FF14] font-bold bg-[#39FF14]/10 border border-[#39FF14]/20 px-2 py-0.5 rounded-lg">
            Ready to Take 🟢
          </span>
        </div>
      </div>

      {/* Two Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Friends Joined */}
        <div className="bg-black/40 border border-white/5 p-4 rounded-xl">
          <span className="text-[9.5px] text-zinc-500 font-bold uppercase block">कुल जोड़े दोस्त / Total Referred</span>
          <div className="flex items-center gap-2 mt-2">
            <Users className="w-5 h-5 text-sky-400 shrink-0" />
            <span className="font-sans font-black text-2xl text-white">{simulatedFriendsCount}</span>
          </div>
          <span className="text-[8px] text-zinc-400 block mt-1">Joined through you</span>
        </div>

        {/* Today's Income */}
        <div className="bg-black/40 border border-white/5 p-4 rounded-xl">
          <span className="text-[9.5px] text-zinc-500 font-bold uppercase block">आज की कमाई / Today's Income</span>
          <div className="flex items-center gap-2 mt-2">
            <Coins className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="font-sans font-black text-2xl text-[#39FF14]">{formatCurrency(simulatedTodayIncome)}</span>
          </div>
          <span className="text-[8px] text-zinc-400 block mt-1">Earned today</span>
        </div>
      </div>

      {/* Actionable Dual Withdraw Buttons */}
      <div className="bg-gradient-to-b from-[#071A3D]/80 to-[#040B1D]/80 border border-[#39FF14]/20 p-5 rounded-2xl space-y-3.5 shadow-xl">
        <div>
          <span className="text-[10px] text-[#39FF14] font-black uppercase tracking-widest block">
            पैसे निकालने का तरीका (CHOOSE WITHDRAWAL METHOD)
          </span>
          <h2 className="text-xs.5 font-bold text-white mt-1">
            आप अपना कमाया पैसा कहाँ भेजना चाहते हैं?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {/* Option 1: Game Wallet */}
          <button
            onClick={handleWithdrawToGameWallet}
            className="w-full bg-zinc-950 hover:bg-zinc-900 border border-white/10 hover:border-[#39FF14]/40 rounded-xl p-4 flex items-center justify-between text-left transition-all active:scale-[0.99] cursor-pointer shadow-md group"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-[#39FF14]/10 rounded-xl border border-[#39FF14]/20 text-[#39FF14] group-hover:bg-[#39FF14]/20 transition-all">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <span className="font-sans font-black text-xs text-white uppercase tracking-wider block">
                  तरीका 1: गेमिंग वॉलेट में भेजें (Game Wallet)
                </span>
                <span className="text-[10px] text-zinc-400 block mt-0.5">
                  पैसे तुरंत गेमिंग बैलेंस में आ जाएंगे (No Fees)
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-[#39FF14] transition-colors" />
          </button>

          {/* Option 2: Bank Transfer */}
          <button
            onClick={openBankWithdrawModal}
            className="w-full bg-[#0b1e42] hover:bg-[#0d234d] border border-[#39FF14]/20 hover:border-[#39FF14]/50 rounded-xl p-4 flex items-center justify-between text-left transition-all active:scale-[0.99] cursor-pointer shadow-md group"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-amber-400/10 rounded-xl border border-amber-400/20 text-amber-400 group-hover:bg-amber-400/20 transition-all">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <span className="font-sans font-black text-xs text-white uppercase tracking-wider block">
                  तरीका 2: बैंक खाता या UPI (PhonePe / GPay)
                </span>
                <span className="text-[10px] text-zinc-400 block mt-0.5">
                  कमाई सीधे बैंक या UPI पर ट्रांसफर करें (15 Mins)
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-amber-400 transition-colors" />
          </button>
        </div>
      </div>

      {/* Sharing options */}
      <div className="bg-[#071A3D]/40 border border-white/5 p-5 rounded-2xl space-y-4 shadow-lg">
        <div>
          <span className="text-[10px] text-[#39FF14] font-black uppercase tracking-wider block mb-1.5">
            आपका रेफ़रल लिंक (YOUR INVITE LINK)
          </span>
          <div className="flex items-center justify-between gap-2 bg-black/60 rounded-xl px-3.5 py-3 border border-white/5">
            <span className="font-mono text-xs text-zinc-300 truncate select-all flex-1 pr-2">
              {referralLink}
            </span>
            <button
              onClick={copyLinkToClipboard}
              className={`px-3 py-1.8 rounded-lg font-sans font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all ${
                copiedLink 
                  ? 'bg-[#39FF14] text-black shadow-[0_0_10px_rgba(57,255,20,0.4)]' 
                  : 'bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>कॉपी हुआ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>कॉपी करें</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Big Social Buttons */}
        <div className="space-y-2">
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">
            तुरंत दोस्तों को व्हाट्सऐप और टेलीग्राम पर भेजें:
          </span>
          
          <div className="grid grid-cols-2 gap-2.5">
            {/* WhatsApp Big Button */}
            <button
              onClick={shareWhatsApp}
              className="py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] active:scale-98 transition-all rounded-xl font-sans font-black text-xs text-white flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>WhatsApp पर भेजें</span>
            </button>

            {/* Telegram Big Button */}
            <button
              onClick={shareTelegram}
              className="py-3 px-4 bg-[#0088cc] hover:bg-[#0077b3] active:scale-98 transition-all rounded-xl font-sans font-black text-xs text-white flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Telegram पर भेजें</span>
            </button>
          </div>
        </div>
      </div>

      {/* How it works simple steps */}
      <div className="bg-black/25 border border-white/5 p-5 rounded-2xl space-y-3">
        <span className="text-[10px] text-zinc-400 font-black uppercase tracking-wider block">
          पैसा कमाने का आसान तरीका (How to Earn Money):
        </span>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-[#39FF14]/10 border border-[#39FF14]/20 text-[#39FF14] text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <p className="text-xs text-zinc-300 leading-relaxed">
              <strong className="text-white">कॉपी करें (Copy)</strong> बटन दबाकर अपना लिंक कॉपी करें या व्हाट्सऐप बटन दबाकर दोस्तों को भेजें।
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-[#39FF14]/10 border border-[#39FF14]/20 text-[#39FF14] text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <p className="text-xs text-zinc-300 leading-relaxed">
              आपके दोस्त आपके लिंक से गेम में रजिस्टर करके खेलना शुरू करेंगे।
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-[#39FF14]/10 border border-[#39FF14]/20 text-[#39FF14] text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <p className="text-xs text-zinc-300 leading-relaxed">
              वो जितनी बार भी गेम खेलेंगे, आपको हर बार रियल कैश कमीशन मिलेगा, जिसे आप कभी भी निकाल सकते हैं!
            </p>
          </div>
        </div>
      </div>

      {/* Simulation / Testing button */}
      <div className="pt-2 flex items-center justify-center">
        <button
          onClick={triggerSimulatedSignup}
          className="w-full text-center py-3 px-4 rounded-xl border border-dashed border-[#39FF14]/20 bg-[#39FF14]/5 text-zinc-400 hover:text-white hover:border-[#39FF14]/40 hover:bg-[#39FF14]/10 transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 font-sans font-black text-xs uppercase"
        >
          <Sparkles className="w-4 h-4 text-[#39FF14] animate-pulse" />
          <span>Click to test: Simulate 1 Friend Joining (+Cash)</span>
        </button>
      </div>

      {/* Bank/UPI withdrawal modal */}
      <AnimatePresence>
        {isWithdrawModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWithdrawModalOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              className="relative w-full max-w-sm bg-gradient-to-b from-[#071a3d] to-[#040b1d] border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-10 p-5 space-y-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-amber-400" />
                  <span className="font-sans font-black text-sm uppercase tracking-wider text-white">
                    बैंक / UPI में पैसे भेजें
                  </span>
                </div>
                <button
                  onClick={() => setIsWithdrawModalOpen(false)}
                  className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Success */}
              {withdrawSuccess ? (
                <div className="text-center py-6 space-y-4">
                  <div className="flex justify-center">
                    <motion.div
                      initial={{ scale: 0.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                      className="w-16 h-16 rounded-full bg-[#39FF14]/10 border border-[#39FF14] flex items-center justify-center text-[#39FF14] shadow-[0_0_20px_rgba(57,255,20,0.2)]"
                    >
                      <CheckCircle className="w-9 h-9" />
                    </motion.div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <h3 className="font-sans font-black text-base text-white">
                      पैसे निकालने का अनुरोध सफल!
                    </h3>
                    <p className="text-zinc-300 text-xs px-2 leading-relaxed">
                      आपका <strong className="text-[#39FF14] text-sm block my-1">{formatCurrency(lastWithdrawnAmount)}</strong> का भुगतान प्रोसेस हो रहा है। पैसे <strong>15 मिनट</strong> में आपके खाते में आ जाएंगे।
                    </p>
                  </div>

                  <div className="pt-3">
                    <button
                      onClick={() => setIsWithdrawModalOpen(false)}
                      className="w-full py-3 px-4 rounded-xl bg-[#39FF14] text-black font-extrabold text-xs uppercase tracking-wider hover:bg-[#34e012] transition-colors cursor-pointer active:scale-95"
                    >
                      ठीक है, धन्यवाद (Got It)
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBankWithdrawSubmit} className="space-y-4">
                  
                  {/* Amount indicator */}
                  <div className="bg-black/40 border border-white/5 p-3 rounded-xl flex justify-between items-center">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase">निकाली जाने वाली रकम:</span>
                    <span className="font-sans font-black text-base text-[#39FF14]">{formatCurrency(referralVaultBalance)}</span>
                  </div>

                  {/* Payment Type Selector */}
                  <div className="flex p-1 bg-black/50 rounded-xl border border-white/5">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setPayoutMethod('upi');
                      }}
                      className={`flex-1 py-2.5 rounded-lg font-sans font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        payoutMethod === 'upi' ? 'bg-[#39FF14] text-black' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>UPI (PhonePe/GPay)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setPayoutMethod('bank');
                      }}
                      className={`flex-1 py-2.5 rounded-lg font-sans font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        payoutMethod === 'bank' ? 'bg-[#39FF14] text-black' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Building className="w-3.5 h-3.5" />
                      <span>Bank Account</span>
                    </button>
                  </div>

                  {/* Input Fields */}
                  {payoutMethod === 'upi' ? (
                    <div className="space-y-2">
                      <label className="text-[10px] text-zinc-300 font-black uppercase block">
                        अपना UPI ID डालें (Enter UPI ID)
                      </label>
                      <input
                        type="text"
                        required
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="उदा: phone@upi, name@ybl या UPI नंबर"
                        className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#39FF14] font-sans"
                      />
                      <span className="text-[9px] text-zinc-500 block leading-tight">
                        💡 जैसे: 9876543210@paytm या phone@okaxis
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-300 font-black uppercase block">
                          बैंक का नाम (Bank Name)
                        </label>
                        <input
                          type="text"
                          required
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          placeholder="उदा: SBI, HDFC, ICICI"
                          className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#39FF14] font-sans"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-300 font-black uppercase block">
                          खाताधारक का नाम (Holder Name)
                        </label>
                        <input
                          type="text"
                          required
                          value={accountHolder}
                          onChange={(e) => setAccountHolder(e.target.value)}
                          placeholder="पासबुक में लिखा नाम"
                          className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#39FF14] font-sans"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] text-zinc-300 font-black uppercase block">
                            खाता संख्या (A/C No)
                          </label>
                          <input
                            type="text"
                            required
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                            placeholder="Bank Account No."
                            className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#39FF14] font-sans"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-zinc-300 font-black uppercase block">
                            IFSC कोड (IFSC Code)
                          </label>
                          <input
                            type="text"
                            required
                            value={ifscCode}
                            onChange={(e) => setIfscCode(e.target.value)}
                            placeholder="उदा: SBIN0001234"
                            className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#39FF14] font-sans uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Safety Notice */}
                  <div className="p-2.5 bg-black/30 border border-white/5 rounded-xl flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                    <span className="text-[9.5px] text-zinc-400 leading-snug">
                      आपकी डिटेल्स पूरी तरह सुरक्षित हैं। आपका पैसा सुरक्षित आपके खाते में पहुंचेगा।
                    </span>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isWithdrawing}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-[#39FF14] to-[#00C853] text-black font-extrabold text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 disabled:opacity-50"
                    >
                      {isWithdrawing ? (
                        <>
                          <div className="w-4.5 h-4.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          <span>प्रोसेस हो रहा है...</span>
                        </>
                      ) : (
                        <>
                          <span>पैसे खाते में भेजें</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                </form>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
