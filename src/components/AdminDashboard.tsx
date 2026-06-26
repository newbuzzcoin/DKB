import React, { useState, useEffect } from "react";
import { 
  X, ShieldAlert, Users, PiggyBank, ArrowDownLeft, ArrowUpRight, Percent, Award, Gamepad2, 
  Bell, Shield, Search, Edit2, Ban, Lock, Unlock, Check, ShieldCheck, RefreshCw, Send, 
  Settings, TrendingUp, AlertTriangle, Play, Flame, BarChart2, Radio, CheckSquare, PlusCircle,
  Clock, Server, HelpCircle, HardDrive, Key, UserCheck, ShieldAlert as AlertIcon, Image, Upload
} from "lucide-react";
import { playClick, playHover, playWin } from "../utils/audio";

interface AdminDashboardProps {
  onClose: () => void;
}

export default function AdminDashboard({ onClose }: AdminDashboardProps) {
  // Login Authentication State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return sessionStorage.getItem("tenzo_admin_logged_in") === "true";
  });
  const [adminUser, setAdminUser] = useState<any>(() => {
    try {
      const saved = sessionStorage.getItem("tenzo_admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("Failed to parse admin user session:", e);
      return null;
    }
  });
  
  // Login Fields
  const [loginUsername, setLoginUsername] = useState<string>("super_admin");
  const [loginPasscode, setLoginPasscode] = useState<string>("super777");
  const [loginError, setLoginError] = useState<string>("");
  const [loginLoading, setLoginLoading] = useState<boolean>(false);

  // Database State synced from /api/db
  const [dbState, setDbState] = useState<any>(null);
  const [loadingDb, setLoadingDb] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);

  // Active Sidebar Sub-Tab Navigation
  const [activeSubTab, setActiveSubTab] = useState<
    "overview" | "users" | "deposits" | "withdrawals" | "referrals" | "vip" | "games" | "notifications" | "security" | "media"
  >("overview");

  // Filter Term search states
  const [userQuery, setUserQuery] = useState<string>("");
  const [depositFilter, setDepositFilter] = useState<string>("ALL");
  const [withdrawalFilter, setWithdrawalFilter] = useState<string>("ALL");
  const [selectedGameForIcon, setSelectedGameForIcon] = useState<string>("");

  // Selection states for modal edits
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [balanceAdjustAmount, setBalanceAdjustAmount] = useState<string>("");
  const [bonusAdjustAmount, setBonusAdjustAmount] = useState<string>("");
  const [userEditLoading, setUserEditLoading] = useState<boolean>(false);

  // Manual Deposit inputs
  const [manualDepUser, setManualDepUser] = useState<string>("");
  const [manualDepAmount, setManualDepAmount] = useState<string>("");
  const [manualDepMethod, setManualDepMethod] = useState<string>("MANUAL_BANK");
  const [manualDepUtr, setManualDepUtr] = useState<string>("");
  const [manualLoading, setManualLoading] = useState<boolean>(false);
  const [manualSuccess, setManualSuccess] = useState<string>("");

  // Broadcast Alert inputs
  const [broadcastType, setBroadcastType] = useState<string>("announcement");
  const [broadcastTitle, setBroadcastTitle] = useState<string>("");
  const [broadcastMessage, setBroadcastMessage] = useState<string>("");
  const [broadcastTarget, setBroadcastTarget] = useState<string>("all");
  const [broadcastLoading, setBroadcastLoading] = useState<boolean>(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState<boolean>(false);

  // Global settings local form
  const [refPercentInput, setRefPercentInput] = useState<number>(10);
  const [autoApproveInput, setAutoApproveInput] = useState<boolean>(false);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);

  // Custom Billboard Hero Banner local form states
  const [heroHeadingInput, setHeroHeadingInput] = useState<string>("🔥 Tenzo VIP Mega Booster");
  const [heroSubheadingInput, setHeroSubheadingInput] = useState<string>("Earn 200% match bonus on your next UPI deposit today!");
  const [heroCtaTypeInput, setHeroCtaTypeInput] = useState<string>("deposit");
  const [heroPosterUrlInput, setHeroPosterUrlInput] = useState<string>("");
  const [uploadingHero, setUploadingHero] = useState<boolean>(false);
  const [uploadFeedback, setUploadFeedback] = useState<string>("");

  // Pending upload states for custom approval confirmation
  const [pendingHeroBannerFile, setPendingHeroBannerFile] = useState<File | null>(null);
  const [pendingHeroBannerPreview, setPendingHeroBannerPreview] = useState<string | null>(null);

  const [pendingCustomizerHeroFile, setPendingCustomizerHeroFile] = useState<File | null>(null);
  const [pendingCustomizerHeroPreview, setPendingCustomizerHeroPreview] = useState<string | null>(null);

  const [pendingGameIconFile, setPendingGameIconFile] = useState<File | null>(null);
  const [pendingGameIconPreview, setPendingGameIconPreview] = useState<string | null>(null);
  const [pendingGameIconId, setPendingGameIconId] = useState<string | null>(null);

  const handleSelectHeroBannerFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingHeroBannerFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPendingHeroBannerPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    setUploadFeedback("Image selected. Click 'Confirm Upload' below to approve.");
  };

  const handleSelectCustomizerHeroFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingCustomizerHeroFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPendingCustomizerHeroPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    setAssetFeedback("Hero poster selected. Click 'Confirm Upload' below to approve.");
  };

  const handleSelectGameIconFile = (e: React.ChangeEvent<HTMLInputElement>, gameId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingGameIconFile(file);
    setPendingGameIconId(gameId);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPendingGameIconPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    setAssetFeedback(`Custom icon for ${gameId} selected. Click 'Confirm Upload' to approve.`);
  };

  // 2FA mock security status
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(true);
  const [sessionTimeoutTime, setSessionTimeoutTime] = useState<number>(360); // countdown

  // Multi-level Role verification hook helper
  const hasAccess = (requiredRole: "Super Admin" | "Sub Admin" | "Support Agent") => {
    if (!adminUser) return false;
    if (adminUser.role === "Super Admin") return true; 
    if (requiredRole === "Sub Admin" && adminUser.role === "Sub Admin") return true;
    if (requiredRole === "Support Agent" && (adminUser.role === "Sub Admin" || adminUser.role === "Support Agent")) return true;
    return false;
  };

  // Sync / Load database state from root server
  const fetchDatabase = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/db");
      const data = await res.json();
      if (data.status === "ok") {
        setDbState(data.db);
        if (data.db.global_settings) {
          setRefPercentInput(data.db.global_settings.referral_commission_percentage || 10);
          setAutoApproveInput(data.db.global_settings.automatic_deposit_approval || false);
          setHeroHeadingInput(data.db.global_settings.hero_heading || "🔥 Tenzo VIP Mega Booster");
          setHeroSubheadingInput(data.db.global_settings.hero_subheading || "Earn 200% match bonus on your next UPI deposit today!");
          setHeroCtaTypeInput(data.db.global_settings.hero_cta_type || "deposit");
          setHeroPosterUrlInput(data.db.global_settings.hero_poster_url || "");
        }
      }
    } catch (e) {
      console.error("Failed to fetch backend DB state:", e);
    } finally {
      setSyncing(false);
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    fetchDatabase();
    // Auto Refresh log sync every 8 seconds
    const interval = setInterval(() => {
      fetchDatabase();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Countdown timer simulation for session timeout secure monitoring
  useEffect(() => {
    if (!isAdminLoggedIn) return;
    const timer = setInterval(() => {
      setSessionTimeoutTime((prev) => {
        if (prev <= 1) {
          handleAdminLogout();
          return 360;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isAdminLoggedIn]);

  // Handle Admin Logins Request
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    playClick();

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, passcode: loginPasscode })
      });
      const data = await res.json();

      if (data.status === "ok") {
        sessionStorage.setItem("tenzo_admin_logged_in", "true");
        sessionStorage.setItem("tenzo_admin_user", JSON.stringify(data.admin));
        setAdminUser(data.admin);
        setIsAdminLoggedIn(true);
        setSessionTimeoutTime(360);
        // Sync fresh database
        fetchDatabase();
        playWin();
      } else {
        setLoginError(data.message || "Invalid credentials.");
      }
    } catch (err) {
      setLoginError("Server integration offline or connection timeout.");
    } finally {
      setLoginLoading(false);
    }
  };

  // Logout
  const handleAdminLogout = () => {
    sessionStorage.removeItem("tenzo_admin_logged_in");
    sessionStorage.removeItem("tenzo_admin_user");
    setAdminUser(null);
    setIsAdminLoggedIn(false);
    playClick();
  };

  // Helper template: generic user action request
  const handleUserAction = async (userId: string, updateType: string, value: any) => {
    if (!hasAccess("Support Agent")) {
      alert("Permission denied. Required role access standard invalid.");
      return;
    }
    setUserEditLoading(true);
    playClick();
    try {
      const res = await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          updateType,
          value,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
        // Update local modal user view if open
        if (selectedUser && selectedUser.user_id === userId) {
          const freshUser = data.user;
          setSelectedUser(freshUser);
        }
        setBalanceAdjustAmount("");
        setBonusAdjustAmount("");
      } else {
        alert(data.message);
      }
    } catch (e) {
      alert("Error dispatching admin action payload.");
    } finally {
      setUserEditLoading(false);
    }
  };

  // Approve / Reject deposit
  const handleResolveDeposit = async (depositId: string, action: string) => {
    if (!hasAccess("Sub Admin")) {
      alert("Sub Admins and Super Admins only are authorized to resolve financial nodes.");
      return;
    }
    playClick();
    try {
      const res = await fetch("/api/admin/deposits/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          depositId,
          action,
          adminRemarks: `${action} manually released via console`,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
        playWin();
      } else {
        alert(data.message);
      }
    } catch (e) {
      alert("Error linking database deposit release script.");
    }
  };

  // Approve / Reject / Hold Withdrawal
  const handleResolveWithdrawal = async (withdrawalId: string, action: string, remarksInput: string) => {
    if (!hasAccess("Sub Admin")) {
      alert("Sub Admins and Super Admins only are authorized to release cashouts.");
      return;
    }
    playClick();
    try {
      const res = await fetch("/api/admin/withdrawals/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          withdrawalId,
          action,
          remarks: remarksInput || `${action} manually validated`,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
        playWin();
      } else {
        alert(data.message);
      }
    } catch (e) {
      alert("Error parsing withdrawal release vouchers.");
    }
  };

  // Modify Game Multitude Settings (RTP / Availability)
  const handleConfigureGame = async (gameId: string, field: string, value: any) => {
    if (!hasAccess("Super Admin")) {
      alert("Super Admins only holds authorization to override Provably Fair parameters (RTP / Edge).");
      return;
    }
    try {
      const res = await fetch("/api/admin/games/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          field,
          value,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
      }
    } catch (e) {
      console.error("Failed saving game parameters:", e);
    }
  };

  // Apply Global Settings Changes
  const handleSaveGlobalConfigs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAccess("Super Admin")) {
      alert("Access Denied: Settings parameter overrides restricted to primary Super Administrators.");
      return;
    }
    setSavingSettings(true);
    playClick();
    try {
      const res = await fetch("/api/admin/settings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referralPercent: refPercentInput,
          autoDeposit: autoApproveInput,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
        playWin();
      }
    } catch (e) {
      alert("Error dispatching configuration override payload.");
    } finally {
      setSavingSettings(false);
    }
  };

  // Apply Hero banner customization settings
  const handleSaveHeroSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAccess("Super Admin")) {
      alert("Access Denied: Header/Hero banner customizer parameters are restricted to primary Super Administrators.");
      return;
    }
    setSavingSettings(true);
    playClick();
    try {
      const res = await fetch("/api/admin/settings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referralPercent: refPercentInput,
          autoDeposit: autoApproveInput,
          heroHeading: heroHeadingInput,
          heroSubheading: heroSubheadingInput,
          heroCtaType: heroCtaTypeInput,
          heroPosterUrl: heroPosterUrlInput,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
        playWin();
        alert("Billboard configurations updated successfully!");
      }
    } catch (e) {
      alert("Error dispatching configuration override payload.");
    } finally {
      setSavingSettings(false);
    }
  };

  // Update Game Outcome Override configuration
  const handleUpdateGameOutcomeControl = async (mode: "random" | "force_win" | "force_loss") => {
    if (!hasAccess("Super Admin") && !hasAccess("Sub Admin")) {
      alert("Access Denied: Game outcome override parameters are restricted to Administrators.");
      return;
    }
    playClick();
    try {
      const res = await fetch("/api/admin/settings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referralPercent: dbState.global_settings?.referral_commission_percentage || 10,
          autoDeposit: dbState.global_settings?.automatic_deposit_approval || false,
          heroHeading: dbState.global_settings?.hero_heading || "",
          heroSubheading: dbState.global_settings?.hero_subheading || "",
          heroCtaType: dbState.global_settings?.hero_cta_type || "",
          heroPosterUrl: dbState.global_settings?.hero_poster_url || "",
          gameOutcomeControl: mode,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
        playWin();
      }
    } catch (e) {
      alert("Error dispatching outcome override configuration payload.");
    }
  };

  // Helper to compress and resize images client-side before sending to server/Firestore
  const compressImage = (base64Str: string, assetType: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        try {
          // Set initial constraints: game icons are tiny (max 256px), hero banners are standard (max 800px)
          let maxDim = assetType === "game_icon" ? 256 : 800;
          let quality = 0.6; // Start with high-efficiency quality to save massive bandwidth
          const isPng = base64Str.startsWith("data:image/png");
          let format = (assetType === "game_icon" && isPng) ? "image/png" : "image/jpeg";

          const resize = (dim: number) => {
            let w = img.width;
            let h = img.height;
            if (w > dim || h > dim) {
              if (w > h) {
                h = Math.round((h * dim) / w);
                w = dim;
              } else {
                w = Math.round((w * dim) / h);
                h = dim;
              }
            }
            return { w, h };
          };

          let { w, h } = resize(maxDim);

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(base64Str);
            return;
          }

          ctx.drawImage(img, 0, 0, w, h);
          let compressed = canvas.toDataURL(format, format === "image/jpeg" ? quality : undefined);

          // Safe-net guard: recursively optimize/downscale if file size is still over ~450KB (600,000 characters)
          // to guarantee it never exceeds Firestore document sizes or times out the connection.
          let attempts = 0;
          while (compressed.length > 600000 && attempts < 5) {
            attempts++;
            maxDim = Math.round(maxDim * 0.75);
            quality = Math.max(0.25, quality - 0.1);

            // Force lossy compression (JPEG) if PNG size is too large
            if (format === "image/png") {
              format = "image/jpeg";
            }

            const { w: nextW, h: nextH } = resize(maxDim);
            canvas.width = nextW;
            canvas.height = nextH;
            ctx.clearRect(0, 0, nextW, nextH);
            ctx.drawImage(img, 0, 0, nextW, nextH);
            compressed = canvas.toDataURL(format, quality);
          }

          console.log(`[Image Compressor] Original: ${base64Str.length} chars, Compressed: ${compressed.length} chars (after ${attempts} additional optimization passes). Dimensions: ${canvas.width}x${canvas.height}`);
          resolve(compressed);
        } catch (e) {
          console.error("[Image Compressor] Error resizing image:", e);
          resolve(base64Str);
        }
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  // Unified Asset Upload Handler (hero banners, game icons)
  const [uploadingAsset, setUploadingAsset] = useState<boolean>(false);
  const [assetFeedback, setAssetFeedback] = useState<string>("");

  const handleUploadAssetFile = async (file: File, assetType: "hero" | "game_icon", gameId?: string) => {
    if (!hasAccess("Super Admin")) {
      alert("Access Denied: Image asset registration is reserved for Super Administrators.");
      return;
    }

    setUploadingAsset(true);
    setAssetFeedback("Pre-processing image stream...");
    playClick();

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const rawBase64 = reader.result as string;
        setAssetFeedback("Optimizing image resolution and quality...");
        const base64Image = await compressImage(rawBase64, assetType);

        setAssetFeedback("Uploading optimized payload to server...");
        const res = await fetch("/api/admin/upload-asset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base64Image,
            assetType,
            gameId,
            adminName: adminUser?.username || "Admin"
          })
        });
        const data = await res.json();
        if (data.status === "ok") {
          await fetchDatabase();
          playWin();
          setAssetFeedback("Asset uploaded and active successfully!");
          setTimeout(() => setAssetFeedback(""), 4000);

          // Clear corresponding pending states
          if (assetType === "hero") {
            setPendingCustomizerHeroFile(null);
            setPendingCustomizerHeroPreview(null);
          } else if (assetType === "game_icon") {
            setPendingGameIconFile(null);
            setPendingGameIconPreview(null);
            setPendingGameIconId(null);
          }
        } else {
          setAssetFeedback("Upload rejected: " + (data.message || "Unknown error"));
        }
      } catch (err) {
        setAssetFeedback("Connection failed during file transfer.");
      } finally {
        setUploadingAsset(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Convert image file to base64 and upload to server static uploads
  const uploadHeroBanner = async (file: File) => {
    if (!hasAccess("Super Admin")) {
      alert("Access Denied: Image asset registration is reserved for Super Administrators.");
      return;
    }

    setUploadingHero(true);
    setUploadFeedback("Pre-processing binary stream...");
    playClick();

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const rawBase64 = reader.result as string;
        setUploadFeedback("Optimizing image resolution and quality...");
        const base64Image = await compressImage(rawBase64, "hero");

        setUploadFeedback("Uploading optimized payload to server...");
        const res = await fetch("/api/admin/settings/upload-hero", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base64Image,
            adminName: adminUser?.username || "Admin"
          })
        });
        const data = await res.json();
        if (data.status === "ok") {
          setHeroPosterUrlInput(data.heroPosterUrl);
          await fetchDatabase();
          playWin();
          setUploadFeedback("Asset uploaded and active successfully!");
          setTimeout(() => setUploadFeedback(""), 4000);

          // Clear pending state
          setPendingHeroBannerFile(null);
          setPendingHeroBannerPreview(null);
        } else {
          setUploadFeedback("Upload rejected: " + (data.message || "Unknown error"));
        }
      } catch (err) {
        setUploadFeedback("Connection failed during file transfer.");
      } finally {
        setUploadingHero(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Submit direct manual cash creditor injection
  const handleSubmitManualDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAccess("Sub Admin")) {
      alert("Role Super Admin or Sub Admin required for credit inject overrides.");
      return;
    }
    setManualLoading(true);
    setManualSuccess("");
    playClick();
    try {
      const res = await fetch("/api/admin/deposits/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: manualDepUser,
          amount: parseFloat(manualDepAmount),
          paymentMethod: manualDepMethod,
          utrNumber: manualDepUtr,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        setManualSuccess(`Success! Credited ₹${manualDepAmount} to user ${manualDepUser} instantly.`);
        setManualDepUser("");
        setManualDepAmount("");
        setManualDepUtr("");
        await fetchDatabase();
        playWin();
      } else {
        alert(data.message);
      }
    } catch (e) {
      alert("Server failure while committing credit injection.");
    } finally {
      setManualLoading(false);
    }
  };

  // Dispatch Broadcast Notification Bulletin
  const handleSubmitBroadcastAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAccess("Sub Admin")) {
      alert("Role standard invalid to dispatch broadcasts alerts.");
      return;
    }
    setBroadcastLoading(true);
    setBroadcastSuccess(false);
    playClick();
    try {
      const res = await fetch("/api/admin/notifications/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: broadcastType,
          title: broadcastTitle,
          message: broadcastMessage,
          target: broadcastTarget,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        setBroadcastSuccess(true);
        setBroadcastTitle("");
        setBroadcastMessage("");
        await fetchDatabase();
        playWin();
      }
    } catch (e) {
      alert("System failure broadcasting live bulletin alerts.");
    } finally {
      setBroadcastLoading(false);
    }
  };

  // Submit VIP level configuration overrides
  const handleSaveVipConfig = async (levelName: string, reqDeposit: number, reqTurnover: number, rewardPercentage: number, maxWithdrawal: number) => {
    if (!hasAccess("Super Admin")) {
      alert("Access Denied: Only Super Administrators can configure loyalty metrics thresholds.");
      return;
    }
    try {
      const res = await fetch("/api/admin/vip/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          levelName,
          reqDeposit,
          reqTurnover,
          rewardPercentage,
          maxWithdrawal,
          adminName: adminUser.username
        })
      });
      const data = await res.json();
      if (data.status === "ok") {
        await fetchDatabase();
        alert("VIP configuration tier updated successfully on server.");
      }
    } catch (e) {
      alert("Failed updating VIP tier settings.");
    }
  };

  // Convert number to INR Currency strings
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Main UI render switches
  if (!dbState || loadingDb) {
    return (
      <div className="fixed inset-0 bg-[#090909] z-50 flex flex-col items-center justify-center font-sans">
        <Server className="w-12 h-12 text-[#39FF14] animate-bounce mb-3" />
        <span className="text-stone-400 font-mono text-[10px] tracking-widest uppercase">Connecting Tenzo Security Gateway...</span>
      </div>
    );
  }

  // Derived dashboard analytics totals
  const totalUsersCount = dbState.users?.length || 0;
  const activeUsersCount = dbState.users?.filter((u: any) => u.status === "Active")?.length || 0;
  const todayApprovedDeposits = dbState.deposits?.filter((d: any) => d.status === "APPROVED");
  const todayApprovedWithdrawals = dbState.withdrawals?.filter((w: any) => w.status === "APPROVED");
  
  const totalDepositsSum = todayApprovedDeposits?.reduce((acc: number, d: any) => acc + d.amount, 0) || 0;
  const totalWithdrawalsSum = todayApprovedWithdrawals?.reduce((acc: number, w: any) => acc + w.amount, 0) || 0;
  
  // profit/house hold profit ratio
  const totalRevenueHold = Math.max(0, totalDepositsSum - totalWithdrawalsSum);
  const totalReferralsRewardSum = dbState.referrals?.reduce((acc: number, r: any) => acc + r.commission, 0) || 0;

  const pendingDepositsCount = dbState.deposits?.filter((d: any) => d.status === "PENDING")?.length || 0;
  const pendingWithdrawalsCount = dbState.withdrawals?.filter((w: any) => w.status === "PENDING")?.length || 0;

  // Render Admin Screen login
  if (!isAdminLoggedIn) {
    return (
      <div className="fixed inset-0 bg-[#060303] text-white z-50 flex items-center justify-center font-sans p-4 relative overflow-y-auto overflow-x-hidden selection:bg-[#39FF14] selection:text-white">
        <div className="absolute inset-x-[-15%] top-[-10%] h-[350px] bg-gradient-to-b from-[#071A3D] to-transparent rounded-full filter blur-3xl pointer-events-none opacity-45" />

        <div className="w-full max-w-sm glass-panel bg-black/60 rounded-[20px] border border-[#39FF14]/20 p-6 space-y-6 shadow-[0_20px_50px_rgba(22,0,0,0.45)] relative z-10 select-none">
          
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center p-3 bg-[#071A3D]/80 border border-[#39FF14]/30 rounded-xl mb-1 text-[#39FF14]">
              <Shield className="w-8 h-8 animate-pulse" />
            </div>
            <h1 className="font-sans font-black italic text-2xl tracking-wide uppercase text-white leading-tight">
              Tenzo Bet Console
            </h1>
            <p className="text-[11px] text-zinc-500 leading-normal font-mono select-none">
              Super Admin Gateway Logins
            </p>
          </div>

          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-[#071A3D]/40 border border-[#39FF14]/20 rounded-xl text-[#39FF14] text-[10px] text-center leading-normal select-none">
                {loginError}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[9px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Administrator User ID</label>
              <input
                type="text"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="e.g. super_admin"
                className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/40 rounded-xl px-4 py-2.5 text-xs text-stone-200 focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Passcode Access Key</label>
              <input
                type="password"
                required
                value={loginPasscode}
                onChange={(e) => setLoginPasscode(e.target.value)}
                placeholder="••••••"
                className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/40 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-700 tracking-widest focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.8 bg-gradient-to-r from-[#39FF14] to-[#00C853] hover:from-[#39FF14] hover:to-[#071A3D] text-white font-extrabold text-[11px] tracking-widest uppercase rounded-xl transition-all shadow-md shadow-green-950/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loginLoading ? "Verifying..." : "ACCESS PORTAL HUB"}
            </button>
          </form>

          <div className="border-t border-white/5 pt-3.5 text-center">
            <span className="text-[8.5px] uppercase font-mono text-zinc-600 block">
              SECURE SECURE GATEWAY • IP AUDITED logs active
            </span>
            <div className="flex justify-center gap-2 mt-2 font-mono text-[7.5px] text-stone-500">
              <span>Super: super777</span>
              <span>Sub: sub555</span>
              <span>Agent: agent333</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filtered lists
  const filteredUsers = dbState.users?.filter((u: any) => {
    const q = userQuery.toLowerCase();
    return (
      u.full_name?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.includes(q) ||
      u.user_id?.toLowerCase().includes(q)
    );
  }) || [];

  const filteredDeposits = dbState.deposits?.filter((d: any) => {
    if (depositFilter === "ALL") return true;
    return d.status === depositFilter;
  }) || [];

  const filteredWithdrawals = dbState.withdrawals?.filter((w: any) => {
    if (withdrawalFilter === "ALL") return true;
    return w.status === withdrawalFilter;
  }) || [];

  return (
    <div className="fixed inset-0 bg-[#090909] text-stone-200 z-50 flex font-sans overflow-hidden selection:bg-[#39FF14] selection:text-white antialiased">
      
      {/* ==================== LEFT SIDEBAR PANEL (DESKTOP) ==================== */}
      <aside className="w-56 shrink-0 border-r border-white/5 bg-[#0e0707] flex flex-col justify-between select-none relative z-10 hidden md:flex">
        
        <div className="flex flex-col">
          {/* Brand header */}
          <div className="p-5 border-b border-white/5 bg-[#060303]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#39FF14] animate-pulse" />
              <span className="font-sans font-black italic text-xs.5 tracking-[0.2em] text-[#39FF14] uppercase truncate">
                Tenzo bet Console
              </span>
            </div>
            <span className="text-[8.2px] uppercase font-mono tracking-wider text-zinc-500 block mt-1">Admin Ops Management</span>
          </div>

          {/* Nav links */}
          <nav className="p-3.5 space-y-1">
            {[
              { id: "overview", label: "Operations Hub", icon: <BarChart2 className="w-4 h-4" /> },
              { id: "users", label: "Players Registry", icon: <Users className="w-4 h-4" /> },
              { id: "deposits", label: "Deposits Gateway", icon: <ArrowDownLeft className="w-4 h-4 text-emerald-400" /> },
              { id: "withdrawals", label: "Cashouts Release", icon: <ArrowUpRight className="w-4 h-4 text-amber-400" /> },
              { id: "referrals", label: "Referral Metrics", icon: <Percent className="w-4 h-4" /> },
              { id: "vip", label: "VIP Club configs", icon: <Award className="w-4 h-4 text-yellow-500" /> },
              { id: "games", label: "Game Control Center", icon: <Gamepad2 className="w-4 h-4 text-rose-500" /> },
              { id: "media", label: "Assets & Media", icon: <Image className="w-4 h-4 text-sky-400" /> },
              { id: "notifications", label: "Broadcast News", icon: <Bell className="w-4 h-4" /> },
              { id: "security", label: "Compliance & logs", icon: <ShieldCheck className="w-4 h-4 text-[#38BDF8]" /> }
            ].map((lnk) => (
              <button
                key={lnk.id}
                onClick={() => { playClick(); setActiveSubTab(lnk.id as any); }}
                onMouseEnter={() => playHover()}
                className={`w-full py-2.1 px-3 rounded-lg text-left text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeSubTab === lnk.id
                    ? "bg-[#39FF14]/10 text-white font-black border border-[#39FF14]/15 shadow-sm shadow-green-950/20"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {lnk.icon}
                <span>{lnk.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Administrator profile summary */}
        <div className="p-4 border-t border-white/5 space-y-3 bg-[#060303]/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#071A3D]/80/30 border border-[#39FF14]/10 flex items-center justify-center font-bold text-xs text-[#39FF14] font-mono shrink-0 select-none">
              {adminUser.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <span className="font-bold text-xs block text-stone-100 truncate font-mono">
                {adminUser.username}
              </span>
              <span className="text-[9px] text-[#39FF14] block font-mono">
                {adminUser.role}
              </span>
            </div>
          </div>

          <button
            onClick={handleAdminLogout}
            onMouseEnter={() => playHover()}
            className="w-full py-2 bg-[#071A3D]/40 text-[#39FF14] hover:bg-[#071A3D]/80/40 rounded-lg text-[9.5px] uppercase tracking-wider font-mono font-bold transition-colors cursor-pointer border border-[#39FF14]/10"
          >
            Terminal logout
          </button>
        </div>
      </aside>

      {/* ==================== MAIN CONTENT BODY (RESPONSIVE) ==================== */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative z-0">
        
        {/* ==================== HEADER ==================== */}
        <header className="h-[60px] border-b border-white/5 bg-[#090909] px-4 md:px-6 flex items-center justify-between select-none shrink-0 relative z-10 shadow-sm shadow-black/25">
          <div className="flex items-center gap-3">
            {/* Back button */}
            <button
              onClick={onClose}
              onMouseEnter={() => playHover()}
              className="p-1 px-2.2 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white text-[10px] tracking-wider uppercase font-extrabold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Exit Console</span>
            </button>

            {/* Mobile Navigation Toggle (replaces sidebar) */}
            <div className="block md:hidden">
              <select
                value={activeSubTab}
                onChange={(e) => setActiveSubTab(e.target.value as any)}
                className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-xs text-white uppercase tracking-wider font-mono outline-none"
              >
                <option value="overview">Overview Hub</option>
                <option value="users">Players Registry</option>
                <option value="deposits">Deposits Gateway</option>
                <option value="withdrawals">Withdrawals Release</option>
                <option value="referrals">Referrals Metrics</option>
                <option value="vip">VIP Tiers Club</option>
                <option value="games">Game Control Center</option>
                <option value="media">Assets & Media Manager</option>
                <option value="notifications">Broadcaster Bulletin</option>
                <option value="security">Compliance Records</option>
              </select>
            </div>
          </div>

          {/* Center Title or Indicator */}
          <div className="hidden lg:flex items-center gap-2 text-zinc-500 font-mono text-[10px] tracking-widest uppercase">
            <span>Gateway ID:</span>
            <span className="text-[#39FF14] font-bold">SHA-256 SECURED CRYPTO ENDPOINTS</span>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 px-2 py-1 bg-black/45 border border-white/5 rounded-lg font-mono text-[9px] shrink-0 text-zinc-400">
              <Clock className="w-3 h-3 text-[#39FF14] animate-pulse" />
              <span>Session Closes: <b className="text-white">{sessionTimeoutTime}s</b></span>
            </div>

            <button
              onClick={fetchDatabase}
              title="Sync Ledger"
              onMouseEnter={() => playHover()}
              className="p-2 bg-zinc-900 hover:bg-zinc-805 border border-white/10 rounded-lg text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin text-[#39FF14]" : ""}`} />
            </button>

            {/* Mobile Logout */}
            <button
              onClick={handleAdminLogout}
              className="p-1 px-2 border border-[#39FF14]/10 rounded-lg text-[9px] font-mono hover:bg-[#071A3D]/40 select-none block md:hidden cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* ==================== SCREEN CONTAINER ==================== */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full max-w-7xl mx-auto space-y-6 select-none pb-24 relative selection:bg-emerald-600 selection:text-white">
          
          {/* API auto refresh line */}
          <div className="flex items-center justify-between text-[10.5px] font-mono text-zinc-500 select-none">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Node connection verified: http://0.0.0.0:3000/api/db</span>
            </div>
            <span>Auto Refresh: 8s Active</span>
          </div>

          {/* -------------------- VIEW COMPONENT SWITCHES -------------------- */}
          
          {/* 1. OPERATIONS HUB / ANALTICAL GENERAL HOME */}
          {activeSubTab === "overview" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* User Count card */}
                <div className="glass-panel p-4 bg-zinc-950/40 border border-white/5 rounded-[16px] space-y-2 select-none relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">Registered Players</span>
                    <Users className="w-4 h-4 text-[#39FF14]" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black font-sans tracking-wide text-white">{totalUsersCount}</h2>
                    <span className="text-[8px] text-zinc-500 uppercase font-mono block mt-0.5">{activeUsersCount} players actively whitelisted</span>
                  </div>
                </div>

                {/* Total deposits card */}
                <div className="glass-panel p-4 bg-zinc-950/40 border border-white/5 rounded-[16px] space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">Today's Total Deposits</span>
                    <ArrowDownLeft className="w-4 h-4 text-emerald-400 animate-bounce" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black font-sans tracking-wide text-emerald-400">{formatCurrency(totalDepositsSum)}</h2>
                    <span className="text-[8px] text-emerald-600 uppercase font-mono block mt-0.5">{todayApprovedDeposits?.length || 0} approved billing claims today</span>
                  </div>
                </div>

                {/* Total cashouts card */}
                <div className="glass-panel p-4 bg-zinc-950/40 border border-white/5 rounded-[16px] space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">Today's Cashouts Release</span>
                    <ArrowUpRight className="w-4 h-4 text-amber-400 animate-bounce" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black font-sans tracking-wide text-amber-500">{formatCurrency(totalWithdrawalsSum)}</h2>
                    <span className="text-[8px] text-amber-600 uppercase font-mono block mt-0.5">{todayApprovedWithdrawals?.length || 0} released payouts vouchers</span>
                  </div>
                </div>

                {/* Net hold profit */}
                <div className="glass-panel p-4 bg-gradient-to-tr from-[#071A3D]/60 to-[#090909] border border-[#39FF14]/20 rounded-[16px] space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">Net Hold Revenue</span>
                    <TrendingUp className="w-4 h-4 text-[#39FF14]" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-sans font-black tracking-wide text-glow-red text-white">
                      {formatCurrency(totalRevenueHold)}
                    </h2>
                    <span className="text-[8px] text-[#39FF14] uppercase font-mono block mt-0.5">₹{totalReferralsRewardSum.toLocaleString()} total refer rake deducted</span>
                  </div>
                </div>
              </div>

              {/* Live monitoring alert indicators */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* SVG Live Financial Volume Metrics Chart */}
                <div className="glass-panel p-5 bg-[#090909]/45 border border-white/5 rounded-[20px] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider">Node Ledger Yields Monitor</h3>
                      <p className="text-[10px] text-zinc-500 leading-normal">Approved Deposit vs Cashout Releases</p>
                    </div>
                    <Radio className="w-4 h-4 text-[#39FF14] animate-pulse" />
                  </div>
                  
                  {/* Bespoke interactive SVG charts bar represents visual tracking */}
                  <div className="h-44 flex items-end justify-between gap-6 pt-4 relative px-2">
                    {/* Background Grid Lines */}
                    <div className="absolute inset-x-0 top-0 border-b border-white/5 h-0" />
                    <div className="absolute inset-x-0 top-[25%] border-b border-white/5 h-0" />
                    <div className="absolute inset-x-0 top-[50%] border-b border-white/5 h-0" />
                    <div className="absolute inset-x-0 top-[75%] border-b border-white/5 h-0" />

                    {[
                      { day: "Mon", dep: 80, wth: 30 },
                      { day: "Tue", dep: 120, wth: 50 },
                      { day: "Wed", dep: 40, wth: 70 },
                      { day: "Thu", dep: 180, wth: 90 },
                      { day: "Fri", dep: 220, wth: 120 },
                      { day: "Sat", dep: 300, wth: 190 },
                      { day: "Sun", dep: 450, wth: 280 }
                    ].map((step, index) => {
                      // Heights calculations derived relative to scale range
                      const maxVal = 500;
                      const depPercent = (step.dep / maxVal) * 100;
                      const wthPercent = (step.wth / maxVal) * 100;

                      return (
                        <div key={index} className="flex-1 flex flex-col items-center justify-end h-full gap-2 relative z-10 group">
                          <div className="flex items-end gap-1.5 w-full h-[80%] justify-center">
                            {/* Deposit volume visual block */}
                            <div 
                              style={{ height: `${depPercent}%` }} 
                              className="w-2.5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-sm shadow shadow-emerald-950/20 relative"
                              title={`Deposited: ${step.dep}k`}
                            />
                            {/* Withdrawal volume visual block */}
                            <div 
                              style={{ height: `${wthPercent}%` }} 
                              className="w-2.5 bg-gradient-to-t from-[#39FF14] to-[#00C853] rounded-t-sm shadow shadow-green-950/20 relative"
                              title={`Withdrawn: ${step.wth}k`}
                            />
                          </div>
                          <span className="text-[9px] font-mono text-zinc-500 font-bold tracking-tight uppercase block leading-none">{step.day}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-4 text-[9px] font-mono text-zinc-500">
                    <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-400" /><span>Deposit Volumes (₹)</span></div>
                    <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-[#39FF14]" /><span>Cashout Releases (₹)</span></div>
                  </div>
                </div>

                {/* Pending Transaction Operations Queue summary */}
                <div className="glass-panel p-5 bg-[#090909]/45 border border-white/5 rounded-[20px] space-y-4">
                  <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider">Critical Action Inbox</h3>
                  
                  <div className="space-y-2 max-h-[190vh] overflow-y-auto">
                    {/* Deposit Pending alerts */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-black/45 border border-[#38BDF8]/10">
                      <div className="flex items-center gap-3">
                        <div className="w-7.5 h-7.5 bg-blue-950/25 text-blue-400 border border-blue-500/10 rounded-lg flex items-center justify-center font-bold">
                          D
                        </div>
                        <div className="leading-tight">
                          <span className="font-bold text-xs block text-stone-200">Deposits Clearing Queue</span>
                          <span className="text-[9.5px] text-[#38BDF8] font-mono">{pendingDepositsCount} pending tickets requires review logs</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveSubTab("deposits")}
                        className="py-1 px-2.2 text-[8px] bg-sky-950/50 hover:bg-sky-950 text-white font-extrabold uppercase tracking-widest border border-sky-500/30 rounded-lg cursor-pointer cursor-custom"
                      >
                        Release Center
                      </button>
                    </div>

                    {/* Withdrawal Pending alerts */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-black/45 border border-amber-600/10">
                      <div className="flex items-center gap-3">
                        <div className="w-7.5 h-7.5 bg-amber-950/25 text-amber-500 border border-amber-500/10 rounded-lg flex items-center justify-center font-bold">
                          W
                        </div>
                        <div className="leading-tight">
                          <span className="font-bold text-xs block text-stone-200">Withdrawal RELEASE Queue</span>
                          <span className="text-[9.5px] text-amber-400 font-mono">{pendingWithdrawalsCount} pending cashout releases ledger</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveSubTab("withdrawals")}
                        className="py-1 px-2.2 text-[8px] bg-amber-950/50 hover:bg-amber-950 text-white font-extrabold uppercase tracking-widest border border-amber-500/30 rounded-lg cursor-pointer"
                      >
                        Release Center
                      </button>
                    </div>

                    {/* KYC compliance metrics alerts */}
                    {dbState.users?.filter((u: any) => u.kyc_status === "Pending")?.length > 0 && (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-black/45 border border-[#39FF14]/10 animate-pulse">
                        <div className="flex items-center gap-3">
                          <div className="w-7.5 h-7.5 bg-purple-950/25 text-purple-400 border border-purple-500/10 rounded-lg flex items-center justify-center font-bold">
                            K
                          </div>
                          <div className="leading-tight">
                            <span className="font-bold text-xs block text-stone-200">KYC Security Verifications</span>
                            <span className="text-[9.5px] text-purple-400 font-mono">KYC audit flags require verification</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => setActiveSubTab("users")}
                          className="py-1 px-2.2 text-[8px] bg-purple-950/50 hover:bg-purple-950 text-white font-extrabold uppercase tracking-widest border border-purple-500/30 rounded-lg cursor-pointer"
                        >
                          Registry
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PLAYERS REGISTRY / USERS REGISTER */}
          {activeSubTab === "users" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg/5 pb-2 border-b border-white/5">
                <div>
                  <h2 className="font-sans font-black text-base text-stone-200 uppercase tracking-wider block">Players Security Registry</h2>
                  <p className="text-[10px] text-zinc-500 leading-normal">Search accounts database, manage balances, adjust whitelist tier VIP codes, or lock credentials</p>
                </div>

                {/* Interactive Search */}
                <div className="relative max-w-xs w-full flex items-center bg-[#090909] rounded-xl border border-white/5 px-3 py-1.8">
                  <Search className="w-3.5 h-3.5 text-zinc-500 mr-2 shrink-0" />
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Search query (ID, Name, User, email...)"
                    className="w-full bg-transparent text-xs text-stone-200 placeholder-stone-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* User entries Grid database */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.map((p: any) => {
                  const isUserBanned = p.status === "Banned";
                  const isUserFrozen = p.status === "Frozen";
                  
                  return (
                    <div 
                      key={p.id}
                      className={`glass-panel p-4.5 rounded-[20px] bg-zinc-950/30 border border-white/5 space-y-4 ${
                        isUserBanned ? "border-[#39FF14]/20 bg-[#040B1D]" : (isUserFrozen ? "border-amber-950/40 opacity-90" : "bento-glow-green hover:border-[#39FF14]/10")
                      }`}
                    >
                      {/* Avatar name header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <img 
                            src={p.avatar || undefined} 
                            alt={p.username} 
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-[#39FF14]/10" 
                          />
                          <div className="leading-tight">
                            <span className="font-black text-xs text-white block tracking-wide">{p.username}</span>
                            <span className="text-[8.5px] text-zinc-500 font-mono block uppercase mt-0.5">{p.full_name} • {p.user_id}</span>
                          </div>
                        </div>

                        {/* Status Label badge */}
                        <div className="text-right">
                          <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            p.status === "Active" 
                              ? "bg-emerald-500/10 text-emerald-400" 
                              : p.status === "Frozen" 
                                ? "bg-amber-500/10 text-amber-400" 
                                : "bg-[#39FF14]/10 text-[#39FF14]"
                          }`}>
                            {p.status}
                          </span>
                        </div>
                      </div>

                      {/* Detail nodes */}
                      <div className="grid grid-cols-2 gap-2 p-2.5 bg-black/45 rounded-xl border border-white/5 font-mono text-[9.5px]">
                        <div>
                          <span className="text-zinc-500 block uppercase font-bold text-[7.5px] leading-none mb-0.5">Wallet Balance</span>
                          <span className="font-bold text-stone-100">{formatCurrency(p.balance)}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 block uppercase font-bold text-[7.5px] leading-none mb-0.5">Bonus Balance</span>
                          <span className="font-bold text-[#39FF14]">{formatCurrency(p.bonus_balance)}</span>
                        </div>
                        <div className="pt-1.5 border-t border-white/5">
                          <span className="text-zinc-500 block uppercase font-bold text-[7.5px] leading-none mb-0.5">VIP rank</span>
                          <span className="font-bold text-yellow-500">{p.vip_level || "Bronze"}</span>
                        </div>
                        <div className="pt-1.5 border-t border-white/5">
                          <span className="text-zinc-500 block uppercase font-bold text-[7.5px] leading-none mb-0.5">KYC Status</span>
                          <span className={`font-bold ${p.kyc_status === 'Verified' ? 'text-emerald-400' : 'text-amber-500'}`}>{p.kyc_status}</span>
                        </div>
                      </div>

                      {/* Administration Control Nodes */}
                      <div className="space-y-2 pt-1">
                        
                        {/* Adjust Vault balance block */}
                        <div className="flex gap-2.5 items-center">
                          <div className="relative flex-1">
                            <input
                              type="number"
                              id={`adjust_balance_${p.id}`}
                              placeholder="Adjust Vault ledger (e.g. 5000 or -2500)"
                              className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-lg px-2 py-1 text-[10.5px] focus:outline-none"
                            />
                          </div>
                          <button
                            onClick={() => {
                              const input = document.getElementById(`adjust_balance_${p.id}`) as HTMLInputElement;
                              if (input && input.value) {
                                handleUserAction(p.id, "balance_adjust", input.value);
                                input.value = "";
                              }
                            }}
                            className="px-2.5 py-1.2 bg-gradient-to-r from-[#39FF14] to-[#071A3D] text-white font-extrabold text-[8.5px] rounded-lg cursor-pointer uppercase font-sans tracking-wider"
                          >
                            Update
                          </button>
                        </div>

                        {/* Fast Actions Grid */}
                        <div className="grid grid-cols-3 gap-1 px-0.5">
                          {/* Ban Action toggle */}
                          {p.status === "Banned" ? (
                            <button
                              onClick={() => handleUserAction(p.id, "status", "Active")}
                              className="py-1 px-1.5 bg-emerald-950/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-[8.5px] font-bold uppercase transition-colors cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Unlock className="w-3 h-3" />
                              <span>Whitelist</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUserAction(p.id, "status", "Banned")}
                              className="py-1 px-1.5 bg-[#071A3D]/40 text-[#39FF14] border border-[#39FF14]/10 rounded-lg text-[8.5px] font-bold uppercase transition-colors cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Ban className="w-3 h-3" />
                              <span>Ban Node</span>
                            </button>
                          )}

                          {/* Freezing Action toggle */}
                          {p.status === "Frozen" ? (
                            <button
                              onClick={() => handleUserAction(p.id, "status", "Active")}
                              className="py-1 px-1.5 bg-emerald-950/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-[8.5px] font-bold uppercase transition-colors cursor-pointer"
                            >
                              <span>Unfreeze</span>
                            </button>
                          ) : (
                            <button
                              disabled={isUserBanned}
                              onClick={() => handleUserAction(p.id, "status", "Frozen")}
                              className="py-1 px-1.5 bg-amber-950/20 text-amber-500 border border-amber-500/10 rounded-lg text-[8.5px] font-bold uppercase transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <span>Freeze</span>
                            </button>
                          )}

                          {/* KYC compliance Verification release */}
                          <select
                            value={p.kyc_status}
                            onChange={(e) => handleUserAction(p.id, "kyc_status", e.target.value)}
                            className="bg-zinc-900 border border-white/5 rounded-lg py-1 px-1 text-[8.5px] text-zinc-300 outline-none uppercase font-mono"
                          >
                            <option value="Unverified">KYC: Null</option>
                            <option value="Pending">KYC: Pend</option>
                            <option value="Verified">KYC: OK</option>
                            <option value="Rejected">KYC: Fail</option>
                          </select>
                        </div>

                        {/* Upgrade VIP tier parameters */}
                        <div className="flex items-center justify-between gap-1.5 bg-[#090909] p-1.5 rounded-lg border border-white/5">
                          <span className="text-[8.5px] uppercase font-mono text-zinc-500 font-bold">Fast VIP Shift:</span>
                          <div className="flex gap-1">
                            {["Bronze", "Silver", "Gold", "Platinum", "Diamond"].map((level) => (
                              <button
                                key={level}
                                onClick={() => handleUserAction(p.id, "vip_level", level)}
                                className={`px-1.5 py-0.5 rounded text-[7.5px] font-extrabold uppercase font-sans border transition-colors cursor-pointer ${
                                  p.vip_level === level
                                    ? "bg-yellow-500 text-black border-yellow-405"
                                    : "bg-white/5 text-zinc-400 border-transparent hover:text-white"
                                }`}
                              >
                                {level[0]}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Reset passcode authentication pins */}
                        <button
                          onClick={() => handleUserAction(p.id, "reset_password", "reset")}
                          className="w-full py-1 bg-black text-center text-zinc-500 hover:text-stone-300 transition-colors text-[8px] uppercase tracking-widest font-mono block rounded border border-dashed border-white/5 cursor-pointer"
                        >
                          Reset Passcode Security token (PIN: {p.security_id})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. DEPOSITS GATEWAY */}
          {activeSubTab === "deposits" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col xl:flex-row gap-6">
                
                {/* Deposit Table Queue */}
                <div className="flex-1 glass-panel p-5 bg-[#090909]/40 border border-white/5 rounded-[20px] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                    <div>
                      <h2 className="font-sans font-black text-base text-stone-200 uppercase tracking-wider block">Incoming Deposit Invoices</h2>
                      <p className="text-[10px] text-zinc-500 leading-normal">Verify incoming payment UTR reference numbers, approve ledger balances</p>
                    </div>

                    {/* Filter categories */}
                    <div className="flex bg-[#090909] rounded-lg p-0.5 border border-white/5">
                      {["ALL", "PENDING", "APPROVED", "REJECTED"].map((f) => (
                        <button
                          key={f}
                          onClick={() => setDepositFilter(f)}
                          className={`px-2.5 py-1.2 rounded-md text-[9px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                            depositFilter === f
                              ? "bg-[#39FF14] text-white"
                              : "text-zinc-500 hover:text-white"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Deposits List */}
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left font-sans text-xs text-stone-300">
                      <thead>
                        <tr className="border-b border-white/5 text-[9.5px] uppercase font-mono tracking-widest text-[#39FF14]">
                          <th className="py-2.5 px-3">Deposit ID</th>
                          <th className="py-2.5 px-3">Player Card ID</th>
                          <th className="py-2.5 px-3">Billing Sum</th>
                          <th className="py-2.5 px-3">Tx Method</th>
                          <th className="py-2.5 px-3">Bank UTR reference</th>
                          <th className="py-2.5 px-3">Screenshot</th>
                          <th className="py-2.5 px-3">Tx State</th>
                          <th className="py-2.5 px-3 text-right">Ledger Dispatch</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDeposits.map((d: any) => (
                          <tr key={d.deposit_id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-3 px-3 font-mono font-bold text-stone-100">{d.deposit_id}</td>
                            <td className="py-3 px-3 font-mono text-zinc-400">{d.user_id}</td>
                            <td className="py-3 px-3 font-bold text-white">{formatCurrency(d.amount)}</td>
                            <td className="py-3 px-3">
                              <span className="text-[9px] uppercase font-mono bg-white/5 text-stone-400 block px-2 py-0.5 rounded-full select-none text-center w-fit">
                                {d.payment_method}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono select-all text-stone-400">{d.utr_number}</td>
                            <td className="py-3 px-3">
                              {d.screenshot ? (
                                <a 
                                  href={d.screenshot} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-[#39FF14] hover:underline text-[9.5px] font-bold uppercase tracking-wider block"
                                >
                                  View Slip
                                </a>
                              ) : (
                                <span className="text-zinc-600 text-[9.5px] block">No file slip</span>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                d.status === "APPROVED"
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : d.status === "PENDING"
                                    ? "bg-amber-500/10 text-amber-400 animate-pulse"
                                    : "bg-[#39FF14]/10 text-[#39FF14]"
                              }`}>
                                {d.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              {d.status === "PENDING" ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleResolveDeposit(d.deposit_id, "APPROVED")}
                                    className="py-1 px-2.2 bg-emerald-650 hover:bg-emerald-500 text-white font-extrabold text-[8.5px] uppercase tracking-wider rounded-lg cursor-pointer transition-colors"
                                  >
                                    Verify Release
                                  </button>
                                  <button
                                    onClick={() => handleResolveDeposit(d.deposit_id, "REJECTED")}
                                    className="py-1 px-2.2 bg-[#071A3D]/80 text-[#39FF14] hover:bg-[#00C853]/20 hover:text-white font-extrabold text-[8.5px] uppercase tracking-wider rounded-lg cursor-pointer transition-colors"
                                  >
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-zinc-600 font-mono text-[9.5px] block uppercase">Immutable receipt</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {filteredDeposits.length === 0 && (
                      <div className="py-10 text-center font-mono text-[10.5px] text-zinc-650 block uppercase">No deposit tickets logged</div>
                    )}
                  </div>
                </div>

                {/* Direct Manual Deposit / Settings sidepanel */}
                <div className="w-full xl:w-80 shrink-0 space-y-6">
                  
                  {/* Manual Cash Creditor */}
                  <div className="glass-panel p-5 bg-gradient-to-tr from-[#071A3D]/60 to-[#090909] border border-[#39FF14]/20 rounded-[20px] space-y-4">
                    <div className="flex items-center gap-2 text-[#39FF14]">
                      <PlusCircle className="w-4 h-4 animate-pulse" />
                      <h3 className="font-sans font-black text-xs.5 text-stone-200 block uppercase tracking-wider">Manual Ledger Creditor</h3>
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-normal">Directly inject verified funds into any player profile vault, bypassing payment processing networks</p>

                    <form onSubmit={handleSubmitManualDeposit} className="space-y-3">
                      {manualSuccess && (
                        <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-[10px] text-center rounded-xl leading-normal shrink-0">
                          {manualSuccess}
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Beneficiary Username</label>
                        <input
                          type="text"
                          required
                          value={manualDepUser}
                          onChange={(e) => setManualDepUser(e.target.value)}
                          placeholder="e.g. HighRoller777"
                          className="w-full bg-[#090909] border border-white/5 rounded-xl px-3.5 py-1.8 text-xs text-stone-200 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Amount to Credit (₹)</label>
                        <input
                          type="number"
                          required
                          value={manualDepAmount}
                          onChange={(e) => setManualDepAmount(e.target.value)}
                          placeholder="Amount in Rupees"
                          className="w-full bg-[#090909] border border-white/5 rounded-xl px-3.5 py-1.8 text-xs text-stone-250 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={manualLoading}
                        className="w-full py-2 bg-[#39FF14] hover:bg-[#7CFF4D] transition-all text-white font-black text-[10px] uppercase tracking-widest rounded-xl cursor-not-allowed cursor-pointer shadow-md shadow-green-950/40 disabled:opacity-50"
                      >
                        {manualLoading ? "Processing release..." : "INJECT CASH NOW"}
                      </button>
                    </form>
                  </div>

                  {/* automatic deposit validation switch */}
                  <form onSubmit={handleSaveGlobalConfigs} className="glass-panel p-5 bg-[#090909]/45 border border-white/5 rounded-[20px] space-y-4">
                    <h3 className="font-sans font-black text-xs.5 text-stone-200 block uppercase tracking-wider border-b border-white/5 pb-2.5">Billing automation Panel</h3>
                    
                    <div className="flex items-center justify-between gap-3">
                      <div className="leading-tight">
                        <span className="font-bold text-xs block text-stone-200">Auto approve UPI Gateway</span>
                        <span className="text-[9.5px] text-zinc-500 font-mono">Bypasses audits checkpoints for deposit releases</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAutoApproveInput(!autoApproveInput)}
                        className={`w-9.5 h-5 rounded-full transition-colors relative cursor-pointer ${
                          autoApproveInput ? "bg-emerald-500" : "bg-zinc-800"
                        }`}
                      >
                        <span className={`w-3.8 h-3.8 rounded-full bg-white absolute top-0.6 transition-transform shadow ${
                          autoApproveInput ? "right-1" : "left-1"
                        }`} />
                      </button>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-white/5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                        <span>Global Commission:</span>
                        <input 
                          type="number" 
                          value={refPercentInput} 
                          onChange={(e) => setRefPercentInput(Number(e.target.value))}
                          className="w-12 bg-black border border-white/10 rounded px-1 text-center text-white" 
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="w-full py-1.8 bg-zinc-900 hover:bg-zinc-805 text-zinc-300 hover:text-white font-extrabold text-[9px] uppercase tracking-widest border border-white/10 rounded-lg cursor-pointer"
                    >
                      Apply billing configurations
                    </button>
                  </form>

                  {/* PREMIUM BILLBOARD HERO SECTION CUSTOMIZER */}
                  <div className="glass-panel p-5 bg-gradient-to-tr from-[#071A3D]/60 to-[#090909] border border-[#39FF14]/20 rounded-[20px] space-y-4">
                    <div className="flex items-center gap-2 text-[#39FF14]">
                      <Settings className="w-4 h-4 animate-spin-slow" />
                      <h3 className="font-sans font-black text-xs.5 text-stone-200 block uppercase tracking-wider">Billboard Hero panel</h3>
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-normal">Configure active lobby announcement banner text overlays, click actions, or upload high-impact promotional posters.</p>

                    {/* 1. Live Binary File Upload Section */}
                    <div className="space-y-2 pt-1 border-t border-white/5">
                      <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Upload Poster File</label>
                      
                      {pendingHeroBannerPreview ? (
                        <div className="space-y-2 border border-[#39FF14]/30 rounded-xl p-3 bg-[#39FF14]/5">
                          <div className="flex justify-between items-center">
                            <span className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14]">Pending Upload (Confirm Below)</span>
                            <span className="text-[8px] font-mono text-zinc-500">{(pendingHeroBannerFile?.size ? pendingHeroBannerFile.size / 1024 / 1024 : 0).toFixed(2)} MB</span>
                          </div>
                          <div className="relative h-20 rounded-lg overflow-hidden border border-[#39FF14]/20 bg-zinc-900">
                            <img
                              src={pendingHeroBannerPreview}
                              alt="Pending Upload"
                              className="w-full h-full object-cover opacity-80"
                            />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <span className="text-[9px] font-mono font-bold text-white uppercase bg-black/85 px-2.5 py-1 rounded border border-white/10">
                                Pending Approval
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (pendingHeroBannerFile) {
                                  uploadHeroBanner(pendingHeroBannerFile);
                                }
                              }}
                              disabled={uploadingHero}
                              className="flex-1 py-2 px-3 bg-[#39FF14] hover:bg-[#39FF14]/90 disabled:bg-[#39FF14]/20 text-black font-mono font-black text-[10px] uppercase rounded-lg cursor-pointer flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-[#39FF14]/5"
                            >
                              {uploadingHero ? (
                                <>
                                  <span className="w-2.5 h-2.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                  <span>Uploading...</span>
                                </>
                              ) : (
                                "Confirm Upload"
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPendingHeroBannerFile(null);
                                setPendingHeroBannerPreview(null);
                                setUploadFeedback("");
                              }}
                              disabled={uploadingHero}
                              className="py-2 px-3 bg-zinc-900 hover:bg-zinc-800 text-stone-400 font-mono text-[10px] uppercase rounded-lg border border-white/5 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                          <div className="text-[8px] font-mono text-zinc-500 truncate leading-none pt-0.5">
                            File: {pendingHeroBannerFile?.name}
                          </div>
                        </div>
                      ) : (
                        <div className="relative group flex flex-col items-center justify-center border-2 border-dashed border-white/5 hover:border-[#39FF14]/40 rounded-xl p-4 bg-black/60 transition-colors">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleSelectHeroBannerFile}
                            disabled={uploadingHero}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          />
                          <div className="text-center space-y-1">
                            <span className="text-lg">🖼️</span>
                            <span className="text-[10px] text-zinc-400 block font-sans font-bold">Drag & Drop or Click to Upload</span>
                            <span className="text-[8px] text-zinc-650 block font-mono">Any size (compressed client-side)</span>
                          </div>
                        </div>
                      )}

                      {uploadFeedback && (
                        <div className={`p-2 rounded-lg text-[9px] text-center font-bold ${
                          uploadFeedback.includes("success") ? "bg-emerald-950/20 text-emerald-400 border border-emerald-500/20" : "bg-[#071A3D]/40 text-[#39FF14] border border-[#39FF14]/20"
                        }`}>
                          {uploadFeedback}
                        </div>
                      )}
                    </div>

                    {/* 2. Form settings container */}
                    <form onSubmit={handleSaveHeroSettings} className="space-y-3.5 pt-2 border-t border-white/5">
                      {/* Interactive Visual Preview if poster URL is specified */}
                      {heroPosterUrlInput && (
                        <div className="space-y-1">
                          <label className="text-[8px] uppercase font-mono font-bold tracking-wider text-zinc-500 block">Poster Live Preview</label>
                          <div className="relative h-20 rounded-lg overflow-hidden border border-white/10">
                            <img
                              src={heroPosterUrlInput || undefined}
                              alt="Uploaded Poster"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-1 right-1 bg-black/70 px-1.5 py-0.5 rounded text-[8px] font-mono text-emerald-400 border border-emerald-500/30">
                              Active Upload
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Poster URL (Pasted or Coded)</label>
                        <input
                          type="text"
                          value={heroPosterUrlInput}
                          onChange={(e) => setHeroPosterUrlInput(e.target.value)}
                          placeholder="e.g. /uploads/banner.jpg or HTTP URL"
                          className="w-full bg-[#090909] border border-white/5 rounded-xl px-3 py-1.8 text-xs text-stone-200 focus:outline-none placeholder-zinc-700"
                        />
                        <span className="text-[8px] text-zinc-600 block italic leading-none">Leaving empty invokes the brilliant coded premium fallback theme.</span>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Billboard Header</label>
                        <input
                          type="text"
                          required
                          value={heroHeadingInput}
                          onChange={(e) => setHeroHeadingInput(e.target.value)}
                          placeholder="🔥 Tenzo VIP Mega Booster"
                          className="w-full bg-[#090909] border border-white/5 rounded-xl px-3 py-1.8 text-xs text-stone-200 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Billboard Description Text</label>
                        <textarea
                          required
                          rows={2}
                          value={heroSubheadingInput}
                          onChange={(e) => setHeroSubheadingInput(e.target.value)}
                          placeholder="Details of the promotion..."
                          className="w-full bg-[#090909] border border-white/5 rounded-xl px-3 py-1.8 text-xs text-stone-200 focus:outline-none resize-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Click Action Redirection (CTA)</label>
                        <select
                          value={heroCtaTypeInput}
                          onChange={(e) => setHeroCtaTypeInput(e.target.value)}
                          className="w-full bg-[#090909] border border-white/10 rounded-xl px-3 py-1.8 text-xs text-stone-200 focus:outline-none cursor-pointer"
                        >
                          <option value="deposit">Deposit Page (VIP Cashier)</option>
                          <option value="wheel">Lucky Wheel (Free Spins)</option>
                          <option value="refer">Referrals (Affiliate Earn)</option>
                          <option value="none">No CTA button overlay</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="w-full py-2 bg-gradient-to-r from-[#39FF14] to-[#00C853] hover:brightness-110 active:scale-[0.98] text-white font-black text-[10px] uppercase tracking-widest rounded-xl cursor-pointer shadow-md shadow-green-950/40 disabled:opacity-50 transition-all"
                      >
                        {savingSettings ? "Saving specs..." : "Save billboard specs"}
                      </button>
                    </form>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* 4. CASHOUTS RELEASE */}
          {activeSubTab === "withdrawals" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg/5 pb-2 border-b border-white/5">
                <div>
                  <h2 className="font-sans font-black text-base text-stone-200 uppercase tracking-wider block">Players Withdrawal Releases</h2>
                  <p className="text-[10px] text-zinc-500 leading-normal">Authorize bank releases or hold vouchers to audited players</p>
                </div>

                <div className="flex bg-[#090909] rounded-lg p-0.5 border border-white/5 select-none shrink-0">
                  {["ALL", "PENDING", "APPROVED", "HELD", "REJECTED"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setWithdrawalFilter(f)}
                      className={`px-2.5 py-1.2 rounded-md text-[9px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                        withdrawalFilter === f
                          ? "bg-[#39FF14] text-white"
                          : "text-zinc-500 hover:text-white"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Withdrawals List Table */}
              <div className="glass-panel p-5 bg-[#090909]/40 border border-white/5 rounded-[20px] overflow-x-auto w-full">
                <table className="w-full text-left font-sans text-xs text-stone-305">
                  <thead>
                    <tr className="border-b border-white/5 text-[9.5px] uppercase font-mono tracking-widest text-[#39FF14]">
                      <th className="py-2.5 px-3">Voucher ID</th>
                      <th className="py-2.5 px-3">User</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Bank Details</th>
                      <th className="py-2.5 px-3">Recipient VPA</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Admin Remarks</th>
                      <th className="py-2.5 px-3 text-right">Ledger Dispatch</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWithdrawals.map((w: any) => (
                      <tr key={w.withdrawal_id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-stone-100">{w.withdrawal_id}</td>
                        <td className="py-3 px-3 font-mono text-zinc-400">{w.user_id}</td>
                        <td className="py-3 px-3 font-bold text-white">{formatCurrency(w.amount)}</td>
                        <td className="py-3 px-3 font-mono leading-tight">
                          <span className="block font-bold text-white text-[11px] font-sans">{w.bank_name}</span>
                          <span className="block text-[10px] text-zinc-550">A/C: {w.account_number}</span>
                          <span className="block text-[9px] text-[#39FF14]">IFSC: {w.ifsc_code}</span>
                        </td>
                        <td className="py-3 px-3 font-mono text-zinc-400">{w.upi_id}</td>
                        <td className="py-3 px-3">
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            w.status === "APPROVED"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : w.status === "PENDING"
                                ? "bg-amber-500/10 text-amber-400 animate-pulse"
                                : w.status === "HELD"
                                  ? "bg-purple-500/10 text-purple-400"
                                  : "bg-[#39FF14]/10 text-[#39FF14]"
                          }`}>
                            {w.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[10px] max-w-[150px] leading-normal font-sans italic text-stone-400">
                          {w.remarks || <span className="text-zinc-650 font-mono uppercase text-[8px] block select-none">No remarks</span>}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {w.status === "PENDING" || w.status === "HELD" ? (
                            <div className="flex flex-col items-end gap-1.5 justify-end">
                              <div className="flex gap-1">
                                <button
                                  onClick={() => {
                                    const rem = prompt("Provide release validation remark details:", "Direct Release ledger Release CODE APPROVED");
                                    handleResolveWithdrawal(w.withdrawal_id, "APPROVED", rem || "");
                                  }}
                                  className="py-1 px-2.2 bg-emerald-650 hover:bg-emerald-500 text-white font-extrabold text-[8.5px] uppercase tracking-wider rounded-lg cursor-pointer"
                                >
                                  Release Payout
                                </button>
                                <button
                                  onClick={() => {
                                    const rem = prompt("Reason for rejection / refund to wallet:");
                                    handleResolveWithdrawal(w.withdrawal_id, "REJECTED", rem || "");
                                  }}
                                  className="py-1 px-2.2 bg-[#071A3D]/80 text-[#39FF14] hover:bg-[#00C853]/20 hover:text-white font-extrabold text-[8.5px] uppercase tracking-wider rounded-lg cursor-pointer"
                                >
                                  Reject Refund
                                </button>
                              </div>
                              <div className="flex gap-1 mt-1">
                                {w.status !== "HELD" && (
                                  <button
                                    onClick={() => handleResolveWithdrawal(w.withdrawal_id, "HELD", "Withdrawn flagged pending identity audits")}
                                    className="py-1 px-2.2 bg-purple-950/40 text-purple-400 hover:bg-purple-900 font-extrabold text-[8.5px] uppercase tracking-wider rounded-lg cursor-pointer border border-purple-500/20"
                                  >
                                    Hold Ticket
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-zinc-600 font-mono text-[9.5px] block uppercase">Settled on ledger</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredWithdrawals.length === 0 && (
                  <div className="py-10 text-center font-mono text-[10.5px] text-zinc-650 block uppercase">No withdrawal tickets resolved</div>
                )}
              </div>
            </div>
          )}

          {/* 5. REFERRAL METRICS */}
          {activeSubTab === "referrals" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Referrals Commission Config */}
                <div className="glass-panel p-5 bg-gradient-to-tr from-[#071A3D]/60 to-[#090909] border border-[#39FF14]/20 rounded-[20px] space-y-4">
                  <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider border-b border-white/5 pb-2">Refer Commission rules</h3>
                  
                  <form onSubmit={handleSaveGlobalConfigs} className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-mono select-none">
                        <span>Referee Split Ratio:</span>
                        <span className="text-[#39FF14] font-bold">{refPercentInput}%</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="35"
                        step="1"
                        value={refPercentInput}
                        onChange={(e) => setRefPercentInput(Number(e.target.value))}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#39FF14]"
                      />
                      <span className="text-[9px] text-zinc-500 block leading-normal">Sets the flat percentage rake split reward granted immediately into referrer wallets on any approved players deposit.</span>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-[#39FF14] hover:bg-[#7CFF4D] transition-colors text-white font-black text-[10.5px] uppercase tracking-widest rounded-xl cursor-pointer"
                    >
                      Update Commission Splits
                    </button>
                  </form>
                </div>

                {/* Referrals Affiliate Logs */}
                <div className="col-span-2 glass-panel p-5 bg-[#090909]/40 border border-white/5 rounded-[20px] space-y-4">
                  <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider">Passive Commission payout logs</h3>
                  
                  <div className="max-h-[250vh] overflow-y-auto">
                    <table className="w-full text-left font-sans text-xs text-stone-300">
                      <thead>
                        <tr className="border-b border-white/5 text-[9.5px] uppercase font-mono tracking-widest text-[#39FF14]">
                          <th className="py-2.5 px-3">Log ID</th>
                          <th className="py-2.5 px-3">Affiliate Referrer</th>
                          <th className="py-2.5 px-3">New Sign Up Node</th>
                          <th className="py-2.5 px-3">Bounty Credited</th>
                          <th className="py-2.5 px-3">Date Released</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dbState.referrals?.map((ref: any) => (
                          <tr key={ref.referral_id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-2.5 px-3 font-mono font-bold text-stone-105">{ref.referral_id}</td>
                            <td className="py-2.5 px-3 font-mono text-zinc-350">{ref.referrer_user_id}</td>
                            <td className="py-2.5 px-3 font-mono text-zinc-400">{ref.referred_user_id}</td>
                            <td className="py-2.5 px-3 font-bold text-emerald-450">{formatCurrency(ref.commission)}</td>
                            <td className="py-2.5 px-3 font-mono text-[10.5px] text-zinc-500">{new Date(ref.created_at).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 6. VIP TIERS CLUB */}
          {activeSubTab === "vip" && (
            <div className="space-y-4 animate-fade-in animate-scale-up">
              <div>
                <h2 className="font-sans font-black text-base text-stone-200 uppercase tracking-wider block">VIP Level Rewards Matrix</h2>
                <p className="text-[10px] text-zinc-500 leading-normal">Configure loyalty metrics thresholds, deposit benchmarks, reward percentages multipliers, and withdraw constraints</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {dbState.vip_levels_config?.map((tier: any) => (
                  <div 
                    key={tier.level}
                    className="glass-panel p-5 bg-gradient-to-r from-zinc-950/45 to-[#090909]/20 border border-white/5 rounded-[20px] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-yellow-500 p-0.5 flex items-center justify-center font-bold text-black select-none">
                        {tier.level[0].toUpperCase()}
                      </div>
                      <div className="leading-tight">
                        <span className="font-sans font-black text-sm text-white block tracking-wide">{tier.level} Club Tier</span>
                        <span className="text-[9px] text-[#39FF14] font-mono tracking-wider block uppercase mt-0.5">Custom Reward Configurator Node</span>
                      </div>
                    </div>

                    {/* Inputs panel */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-1">
                      <div>
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-zinc-500 block mb-1">Required Deposit (₹)</label>
                        <input
                          type="number"
                          id={`vip_req_dep_${tier.level}`}
                          defaultValue={tier.req_deposit}
                          className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
                        />
                      </div>
                      <div>
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-zinc-500 block mb-1">Req. Turnover (₹)</label>
                        <input
                          type="number"
                          id={`vip_turnover_${tier.level}`}
                          defaultValue={tier.req_turnover}
                          className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
                        />
                      </div>
                      <div>
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-zinc-500 block mb-1">Reward Multiplier (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          id={`vip_reward_${tier.level}`}
                          defaultValue={tier.reward_percentage}
                          className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
                        />
                      </div>
                      <div>
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-zinc-500 block mb-1">Max Daily Release (₹)</label>
                        <input
                          type="number"
                          id={`vip_withdraw_${tier.level}`}
                          defaultValue={tier.max_daily_withdraw}
                          className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const dep = Number((document.getElementById(`vip_req_dep_${tier.level}`) as HTMLInputElement)?.value);
                        const turnover = Number((document.getElementById(`vip_turnover_${tier.level}`) as HTMLInputElement)?.value);
                        const rew = Number((document.getElementById(`vip_reward_${tier.level}`) as HTMLInputElement)?.value);
                        const wth = Number((document.getElementById(`vip_withdraw_${tier.level}`) as HTMLInputElement)?.value);
                        handleSaveVipConfig(tier.level, dep, turnover, rew, wth);
                      }}
                      className="px-4.5 py-2.1 bg-[#39FF14] hover:bg-[#7CFF4D] transition-colors rounded-xl text-white text-[10px] uppercase tracking-widest font-extrabold cursor-pointer shrink-0"
                    >
                      Override Tier parameters
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. RTP CONFIGURATOR */}
          {activeSubTab === "games" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-sans font-black text-base text-stone-200 uppercase tracking-wider block">Game Control Center</h2>
                  <p className="text-[10px] text-zinc-500 leading-normal">Calibrate Return To Player (RTP) ratios, control live game outcomes, and manage game availability</p>
                </div>
              </div>

              {/* Game Outcome Control Panel */}
              <div className="glass-panel p-6 bg-zinc-950/50 border border-red-500/10 rounded-[20px] space-y-4 relative overflow-hidden">
                <div className="absolute inset-x-[-15%] top-[-10%] h-[120px] bg-gradient-to-b from-red-950/20 to-transparent rounded-full filter blur-3xl pointer-events-none" />
                <div className="flex items-center gap-2.5">
                  <Gamepad2 className="w-5 h-5 text-rose-500 animate-pulse shrink-0" />
                  <div>
                    <h3 className="font-sans font-black text-xs.5 uppercase tracking-wider text-white">Live Game Outcome Controller</h3>
                    <p className="text-[10px] text-zinc-400">Instantly override real-time game outcomes (win/loss ratio) for all players actively playing.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                  {[
                    { mode: "random", title: "Standard (Fair Mode)", desc: "Standard RTP bias based on player budget limits & algorithms.", color: "text-emerald-450 border-emerald-500/20 hover:bg-emerald-500/5 bg-emerald-500/5" },
                    { mode: "force_win", title: "Force Player Wins", desc: "Instantly force players to win! Aviator flies high, Roulette color hits, Mines reveals Gold.", color: "text-sky-400 border-sky-500/20 hover:bg-sky-500/5 bg-sky-500/5" },
                    { mode: "force_loss", title: "Force House Wins", desc: "Force players to lose immediately. Aviator crashes at 1.0x, Roulette misses color, Mines hits chicken.", color: "text-rose-400 border-rose-500/20 hover:bg-rose-500/5 bg-rose-500/5" }
                  ].map((opt) => {
                    const activeMode = dbState.global_settings?.game_outcome_control || "random";
                    const isSelected = activeMode === opt.mode;
                    return (
                      <button
                        key={opt.mode}
                        onClick={() => handleUpdateGameOutcomeControl(opt.mode as any)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 relative ${
                          isSelected 
                            ? "bg-zinc-900 border-rose-500/50 shadow-[0_0_15px_rgba(239,68,68,0.15)] ring-1 ring-rose-500/30 text-white" 
                            : "bg-black/40 border-white/5 hover:border-zinc-700 hover:bg-zinc-900/45 text-zinc-300"
                        }`}
                      >
                        {isSelected && (
                          <span className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        )}
                        <div>
                          <span className={`text-xs font-black tracking-wide block ${opt.color}`}>{opt.title}</span>
                          <p className="text-[9.5px] text-zinc-500 leading-normal mt-1">{opt.desc}</p>
                        </div>
                        <div className="flex justify-between items-center text-[8.5px] uppercase font-mono text-zinc-400 mt-2">
                          <span>Status:</span>
                          <span className={isSelected ? "text-rose-500 font-black tracking-widest" : "text-zinc-650"}>
                            {isSelected ? "ACTIVE OVERRIDE" : "INACTIVE"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Game cards grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {dbState.games?.map((g: any) => {
                  const edge = (100 - g.rtp).toFixed(1);
                  return (
                    <div 
                      key={g.id}
                      className={`glass-panel p-5 rounded-[20px] bg-black/60 border border-white/5 space-y-4.5 relative overflow-hidden flex flex-col justify-between ${
                        g.enabled ? "bento-glow-green hover:border-[#39FF14]/10" : "border-[#39FF14]/10 bg-[#040B1D] opacity-70"
                      }`}
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${g.enabled ? 'bg-[#39FF14]' : 'bg-zinc-650'}`} />
                            <h4 className="font-sans font-black text-xs.5 uppercase tracking-wider text-white">{g.name}</h4>
                          </div>

                          <span className="text-[8.5px] uppercase font-mono bg-white/5 text-stone-500 rounded px-1.5 py-0.5">{g.category}</span>
                        </div>

                        {/* Image overlay */}
                        <div className="h-28 rounded-lg overflow-hidden relative select-none">
                          <img src={g.image || undefined} alt={g.name} className="w-full h-full object-cover brightness-75" />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-2 flex justify-between font-mono text-[9px] text-zinc-300">
                            <span>Active Nodes: {g.live_players.toLocaleString()}</span>
                            <span className="text-yellow-500">Mult Limit: {g.odds_multiplier}x</span>
                          </div>
                        </div>

                        {/* RTP Range Slider */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[10.5px] font-mono select-none">
                            <span>Provably Fair RTP:</span>
                            <span className="text-emerald-450 font-bold">{g.rtp}%</span>
                          </div>
                          <input
                            type="range"
                            min="40"
                            max="99"
                            step="0.5"
                            value={g.rtp}
                            disabled={!hasAccess("Super Admin")}
                            onChange={(e) => handleConfigureGame(g.id, "rtp", e.target.value)}
                            className="w-full h-1 bg-zinc-850 rounded-lg appearance-none cursor-pointer accent-emerald-555"
                          />
                          <div className="flex justify-between text-[8px] uppercase font-mono text-zinc-500 leading-none">
                            <span>Adjust RTP Slider</span>
                            <span>Calculated House Edge: <b className="text-[#39FF14]">{edge}%</b></span>
                          </div>
                        </div>
                      </div>

                      {/* Game release control switches buttons */}
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[9.5px] uppercase font-mono text-zinc-553 font-bold">Lobby status:</span>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleConfigureGame(g.id, "enabled", !g.enabled)}
                            className={`py-1 px-3 text-[8.5px] font-extrabold uppercase tracking-widest rounded-lg cursor-pointer transition-colors ${
                              g.enabled
                                ? "bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/30"
                                : "bg-zinc-900 text-zinc-600 border border-transparent"
                            }`}
                          >
                            {g.enabled ? "Live Active" : "Suspended Node"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7.5. ASSETS & MEDIA MANAGER */}
          {activeSubTab === "media" && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="font-sans font-black text-base text-stone-200 uppercase tracking-wider block">Assets &amp; Media Manager</h2>
                <p className="text-[10px] text-zinc-500 leading-normal">Upload and manage promotional hero posters, game icons, and media files on the server filesystem.</p>
              </div>

              {assetFeedback && (
                <div className="p-3 bg-zinc-900 border border-[#39FF14]/20 rounded-xl text-[#39FF14] text-[10.5px] font-mono flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#39FF14] animate-ping shrink-0" />
                  <span>{assetFeedback}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Panel A: Hero Poster Customizer */}
                <div className="glass-panel p-5 bg-black/45 border border-white/5 rounded-[20px] space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Upload className="w-4.5 h-4.5 text-sky-400" />
                    <h3 className="font-sans font-black text-xs.5 text-stone-200 uppercase tracking-wider">Billboard Hero Customizer</h3>
                  </div>

                  <form onSubmit={handleSaveHeroSettings} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Hero Background Poster</label>
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-20 h-12 bg-zinc-900 rounded-lg border border-white/10 overflow-hidden shrink-0">
                            {heroPosterUrlInput ? (
                              <img src={heroPosterUrlInput || undefined} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[8px] text-zinc-650 font-mono">NO IMAGE</div>
                            )}
                          </div>
                          <div className="flex-1">
                            <input
                              type="file"
                              accept="image/*"
                              id="hero-file-upload"
                              onChange={handleSelectCustomizerHeroFile}
                              className="hidden"
                            />
                            <label
                              htmlFor="hero-file-upload"
                              className="p-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-white/10 rounded-lg text-white font-mono text-[9px] uppercase tracking-wider font-extrabold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Upload className="w-3.5 h-3.5 text-sky-400" />
                              <span>Select New Image</span>
                            </label>
                            <span className="text-[8px] text-zinc-600 block mt-1">Any size (compressed client-side)</span>
                          </div>
                        </div>

                        {pendingCustomizerHeroPreview && (
                          <div className="p-3 bg-zinc-950 border border-sky-500/20 rounded-xl space-y-2">
                            <div className="text-[9px] uppercase font-mono font-bold text-sky-400 flex items-center justify-between">
                              <span>Pending Hero Image (Approval Required)</span>
                              <span className="text-zinc-500 font-normal">{(pendingCustomizerHeroFile?.size ? pendingCustomizerHeroFile.size / 1024 / 1024 : 0).toFixed(2)} MB</span>
                            </div>
                            <div className="relative h-16 rounded-lg overflow-hidden border border-white/5 bg-zinc-900">
                              <img src={pendingCustomizerHeroPreview} className="w-full h-full object-cover opacity-80" />
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                <span className="text-[8px] font-mono uppercase bg-black/75 px-1.5 py-0.5 rounded border border-white/10 text-white">Pending Approval</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (pendingCustomizerHeroFile) {
                                    handleUploadAssetFile(pendingCustomizerHeroFile, "hero");
                                  }
                                }}
                                disabled={uploadingAsset}
                                className="flex-1 py-1.5 px-3 bg-sky-500 hover:bg-sky-450 disabled:bg-sky-500/20 text-white font-mono font-extrabold text-[10px] uppercase rounded-lg cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
                              >
                                {uploadingAsset ? (
                                  <>
                                    <span className="w-2.5 h-2.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Uploading...</span>
                                  </>
                                ) : (
                                  "Confirm Upload"
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPendingCustomizerHeroFile(null);
                                  setPendingCustomizerHeroPreview(null);
                                  setAssetFeedback("");
                                }}
                                disabled={uploadingAsset}
                                className="py-1.5 px-3 bg-zinc-900 hover:bg-zinc-800 text-stone-400 font-mono text-[10px] uppercase rounded-lg border border-white/5 transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Hero Title Heading</label>
                      <input
                        type="text"
                        value={heroHeadingInput}
                        onChange={(e) => setHeroHeadingInput(e.target.value)}
                        placeholder="e.g. 🔥 Tenzo VIP Mega Booster"
                        className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/40 rounded-xl px-4 py-2 text-xs text-stone-200 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Hero Subtitle Paragraph</label>
                      <textarea
                        value={heroSubheadingInput}
                        onChange={(e) => setHeroSubheadingInput(e.target.value)}
                        placeholder="e.g. Deposit ₹500 today to claim 2x payouts multiplier instantly!"
                        rows={2}
                        className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/40 rounded-xl px-4 py-2 text-xs text-stone-200 focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">CTA Button Type / Link Target</label>
                      <select
                        value={heroCtaTypeInput}
                        onChange={(e) => setHeroCtaTypeInput(e.target.value)}
                        className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/40 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none cursor-pointer transition-colors"
                      >
                        <option value="aviator">Crash Aviator Launch Button</option>
                        <option value="chicken">Chicken Road (Mines) Launch Button</option>
                        <option value="wheel">Neon Lucky Spin Wheel Button</option>
                        <option value="deposit">UPI Fast Deposit Credit Gateway</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={savingSettings || uploadingAsset}
                      className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-[10.5px] tracking-widest uppercase rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-40"
                    >
                      {savingSettings ? "SAVING CONFIGS..." : "SAVE BILLBOARD CONTENT"}
                    </button>
                  </form>
                </div>

                {/* Panel B: Game Icon Manager */}
                <div className="glass-panel p-5 bg-black/45 border border-white/5 rounded-[20px] space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Gamepad2 className="w-4.5 h-4.5 text-rose-500" />
                    <h3 className="font-sans font-black text-xs.5 text-stone-200 uppercase tracking-wider">Game Icon &amp; Poster Customizer</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-mono font-bold tracking-widest text-zinc-400 block">Target Playable Game</label>
                      <select
                        value={selectedGameForIcon}
                        onChange={(e) => setSelectedGameForIcon(e.target.value)}
                        className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/40 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none cursor-pointer transition-colors"
                      >
                        <option value="">-- Choose Game to Customize --</option>
                        {dbState.games?.map((g: any) => (
                          <option key={g.id} value={g.id}>{g.name} ({g.category})</option>
                        ))}
                      </select>
                    </div>

                    {selectedGameForIcon ? (
                      (() => {
                        const gameObj = dbState.games?.find((g: any) => g.id === selectedGameForIcon);
                        if (!gameObj) return null;
                        return (
                          <div className="space-y-4 animate-fade-in">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <span className="text-[9px] uppercase font-mono text-zinc-550 block font-bold">Current Icon Poster:</span>
                                <div className="h-28 rounded-lg overflow-hidden border border-white/10 bg-zinc-900 relative">
                                  <img src={gameObj.image || undefined} className="w-full h-full object-cover" />
                                </div>
                              </div>
                              <div className="flex flex-col justify-center space-y-2">
                                <span className="text-[9px] uppercase font-mono text-zinc-550 block font-bold">Upload Custom Icon:</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  id="game-icon-upload"
                                  onChange={(e) => handleSelectGameIconFile(e, gameObj.id)}
                                  className="hidden"
                                />
                                
                                {pendingGameIconFile && pendingGameIconId === gameObj.id ? (
                                  <div className="p-3 bg-zinc-950 border border-rose-500/20 rounded-xl space-y-2 h-28 flex flex-col justify-between">
                                    <div className="flex justify-between items-center text-[8.5px] font-mono text-rose-400 font-bold uppercase">
                                      <span>Pending Icon Approval</span>
                                      <span className="text-zinc-500 font-normal">{(pendingGameIconFile.size / 1024 / 1024).toFixed(2)} MB</span>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (pendingGameIconFile) {
                                            handleUploadAssetFile(pendingGameIconFile, "game_icon", gameObj.id);
                                          }
                                        }}
                                        disabled={uploadingAsset}
                                        className="flex-1 py-1.5 px-3 bg-rose-650 hover:bg-rose-600 disabled:bg-rose-650/20 text-white font-mono font-extrabold text-[10px] uppercase rounded-lg cursor-pointer flex items-center justify-center gap-1 transition-colors"
                                      >
                                        {uploadingAsset ? (
                                          <>
                                            <span className="w-2.5 h-2.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            <span>Uploading...</span>
                                          </>
                                        ) : (
                                          "Confirm Upload"
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setPendingGameIconFile(null);
                                          setPendingGameIconPreview(null);
                                          setPendingGameIconId(null);
                                          setAssetFeedback("");
                                        }}
                                        disabled={uploadingAsset}
                                        className="py-1.5 px-3 bg-zinc-900 hover:bg-zinc-800 text-stone-400 font-mono text-[10px] uppercase rounded-lg border border-white/5 transition-colors cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                    <div className="text-[8px] font-mono text-zinc-500 truncate leading-none">
                                      File: {pendingGameIconFile.name}
                                    </div>
                                  </div>
                                ) : (
                                  <label
                                    htmlFor="game-icon-upload"
                                    className="p-3 bg-zinc-900 hover:bg-zinc-800 border border-dashed border-white/10 rounded-xl text-stone-300 font-mono text-[9px] uppercase tracking-wider font-extrabold cursor-pointer text-center flex flex-col items-center justify-center gap-1.5 transition-colors h-28"
                                  >
                                    <Upload className="w-5 h-5 text-rose-500 animate-bounce" />
                                    <span>Drag &amp; Drop or Browse</span>
                                  </label>
                                )}
                              </div>
                            </div>

                            <div className="p-3.5 bg-zinc-950/40 border border-white/5 rounded-xl text-[9px] font-mono text-zinc-400 leading-normal select-text">
                              <span className="text-rose-400 font-bold block mb-1">IMAGE PATH:</span>
                              <code className="text-white select-all break-all font-bold">{gameObj.image}</code>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="h-44 flex flex-col items-center justify-center border border-dashed border-white/5 bg-black/20 rounded-xl text-stone-500 select-none">
                        <Gamepad2 className="w-8 h-8 text-zinc-750 mb-2 animate-bounce" />
                        <span className="text-[10px] uppercase font-mono tracking-wider">Select a game above to replace its icon asset</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Panel C: Media Repository */}
              <div className="glass-panel p-5 bg-black/45 border border-white/5 rounded-[20px] space-y-4">
                <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                  <Image className="w-4.5 h-4.5 text-[#39FF14]" />
                  <h3 className="font-sans font-black text-xs.5 text-stone-200 uppercase tracking-wider">Active Assets Ledger</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 select-text">
                  {/* Hero Poster */}
                  <div className="bg-zinc-950/50 border border-white/5 p-3 rounded-xl space-y-2.5 flex flex-col justify-between">
                    <div>
                      <span className="text-[8.5px] uppercase font-mono text-zinc-400 block font-bold mb-1.5">Billboard Background</span>
                      <div className="h-20 rounded-lg overflow-hidden bg-zinc-900">
                        {heroPosterUrlInput ? (
                          <img src={heroPosterUrlInput || undefined} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[8px] text-zinc-650 font-mono">NO IMAGE</div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[8px] font-mono text-zinc-500 block">System URL:</span>
                      <input
                        type="text"
                        readOnly
                        value={heroPosterUrlInput}
                        onClick={(e) => (e.target as any).select()}
                        className="w-full bg-black border border-white/5 rounded px-2 py-0.5 text-[8.5px] font-mono text-[#39FF14] outline-none"
                      />
                    </div>
                  </div>

                  {/* Game Icons */}
                  {dbState.games?.map((g: any) => (
                    <div key={g.id} className="bg-zinc-950/50 border border-white/5 p-3 rounded-xl space-y-2.5 flex flex-col justify-between">
                      <div>
                        <span className="text-[8.5px] uppercase font-mono text-zinc-400 block font-bold mb-1.5">{g.name} Icon</span>
                        <div className="h-20 rounded-lg overflow-hidden bg-zinc-900">
                          {g.image ? (
                            <img src={g.image || undefined} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[8px] text-zinc-650 font-mono">NO IMAGE</div>
                          )}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[8px] font-mono text-zinc-500 block">System URL:</span>
                        <input
                          type="text"
                          readOnly
                          value={g.image}
                          onClick={(e) => (e.target as any).select()}
                          className="w-full bg-black border border-white/5 rounded px-2 py-0.5 text-[8.5px] font-mono text-[#39FF14] outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 8. BROADCASTER BULLETIN */}
          {activeSubTab === "notifications" && (
            <div className="space-y-6 animate-fade-in animate-scale-up">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Dispatch form panel */}
                <div className="glass-panel p-5 bg-[#090909]/40 border border-white/5 rounded-[20px] space-y-4">
                  <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider border-b border-white/5 pb-2.5">Dispatch Bulletin Bulletin</h3>
                  
                  <form onSubmit={handleSubmitBroadcastAlert} className="space-y-4">
                    {broadcastSuccess && (
                      <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-[10px] text-center rounded-xl font-mono block shrink-0">
                        SUCCESS! BROADCAST BULLETIN RELEASED ON CLIENTS LOGS.
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block mb-1">Bulletin Classification</label>
                        <select
                          value={broadcastType}
                          onChange={(e) => setBroadcastType(e.target.value)}
                          className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-xl px-3.5 py-1.8 text-xs text-white outline-none"
                        >
                          <option value="announcement">Promo Announcement</option>
                          <option value="alert">Security Alert</option>
                          <option value="bonus">Exclusive Credits Bonus</option>
                          <option value="maintenance">Maintenance Notice</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block mb-1">Target Player group</label>
                        <select
                          value={broadcastTarget}
                          onChange={(e) => setBroadcastTarget(e.target.value)}
                          className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-xl px-3.5 py-1.8 text-xs text-white outline-none"
                        >
                          <option value="all">Broadcast Globally (All Users)</option>
                          <option value="vip">Gold Tiers &amp; Above Owners Only</option>
                          <option value="general">Standard Tier Players Only</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Bulletin Title</label>
                      <input
                        type="text"
                        required
                        value={broadcastTitle}
                        onChange={(e) => setBroadcastTitle(e.target.value)}
                        placeholder="e.g. UPI Release consolidator consolidated"
                        className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-xl px-3.5 py-1.8 text-xs text-stone-200 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase font-mono font-bold tracking-widest text-[#39FF14] block">Bulletin message</label>
                      <textarea
                        required
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        rows={3}
                        placeholder="Detail information coordinates to render on player lobby..."
                        className="w-full bg-[#090909] border border-white/5 focus:border-[#39FF14]/30 rounded-xl px-3.5 py-2 text-xs text-stone-200 focus:outline-none focus:ring-0 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={broadcastLoading}
                      className="w-full py-2.8 bg-gradient-to-r from-[#39FF14] to-[#00C853] hover:from-[#39FF14] text-white font-black text-[10px] tracking-widest uppercase rounded-xl cursor-not-allowed cursor-pointer transition-colors disabled:opacity-50"
                    >
                      {broadcastLoading ? "Synthesizing alerts payload..." : "DISPATCH BROADCAST BROADCAST"}
                    </button>
                  </form>
                </div>

                {/* Broadcast Logs Lists */}
                <div className="glass-panel p-5 bg-[#090909]/40 border border-white/5 rounded-[20px] space-y-4 h-[440px] overflow-y-auto">
                  <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider border-b border-white/5 pb-2.5">Published bulletins catalog</h3>
                  
                  <div className="space-y-3">
                    {dbState.notifications?.map((not: any) => (
                      <div 
                        key={not.id}
                        className="p-3 bg-black/45 hover:bg-neutral-950 rounded-xl border border-white/5 space-y-2 leading-normal"
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            not.type === "announcement" 
                              ? "bg-emerald-500/10 text-emerald-400 font-bold" 
                              : not.type === "maintenance" 
                                ? "bg-amber-500/10 text-amber-400" 
                                : "bg-purple-500/10 text-purple-400"
                          }`}>
                            {not.type}
                          </span>
                          <span className="text-[9px] font-mono text-zinc-550">{new Date(not.created_at).toLocaleTimeString()}</span>
                        </div>
                        <div>
                          <span className="font-bold text-xs.5 text-stone-100 block">{not.title}</span>
                          <span className="text-[10px] text-zinc-400 block mt-1 leading-relaxed">{not.message}</span>
                        </div>
                        <div className="text-[8px] font-mono text-zinc-500 font-bold uppercase tracking-tight">Scope Scope limits: {not.target}</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 9. COMPLIANCE & LOGS */}
          {activeSubTab === "security" && (
            <div className="space-y-6 animate-fade-in select-none">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Secure Session state controls */}
                <div className="glass-panel p-5 bg-gradient-to-tr from-[#071A3D]/60 to-[#090909] border border-[#39FF14]/20 rounded-[20px] space-y-3.5 leading-normal select-none">
                  <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider border-b border-white/5 pb-2">JWT auth tokens logs</h3>
                  
                  <div className="space-y-2 font-mono text-[9px] text-zinc-400">
                    <div>
                      <span>Simulation Core Crypt:</span>
                      <span className="text-emerald-450 block font-bold text-[10px] mt-0.5">HS-256 JWT RELEASE OK</span>
                    </div>
                    <div>
                      <span>Administrative 2FA limits:</span>
                      <button 
                        onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                        className={`text-[8.5px] uppercase font-bold block mt-1 px-2 py-0.6 rounded border cursor-pointer ${
                          twoFactorEnabled ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/35' : 'bg-[#071A3D]/40 text-[#39FF14] border-[#39FF14]/20 animate-pulse'
                        }`}
                      >
                        {twoFactorEnabled ? "🛡️ 2-FACTOR AUTH ACTIVE" : "⚠️ 2-FACTOR TERMINATED"}
                      </button>
                    </div>
                    <div>
                      <span>Ledger Rate Limiter Status:</span>
                      <span className="text-white block font-bold mt-0.5 truncate">Max 100 requests / IP min logs tracker ON</span>
                    </div>
                  </div>

                  <hr className="border-white/5" />

                  {/* Device session catalog */}
                  <div className="space-y-2">
                    <span className="text-[9px] uppercase font-mono text-zinc-500 font-bold tracking-tight block">Valid Terminal Sessions</span>
                    <div className="p-2.5 rounded bg-black border border-white/5 text-[9.5px] font-mono leading-tight space-y-1">
                      <span className="block font-bold text-stone-200">Session SHA-912821A</span>
                      <span className="block text-[8.5px] text-zinc-600 font-mono">Device: Chrome 125, macOS Sonoma</span>
                      <span className="block text-[8.5px] text-zinc-600 font-mono">Admin: {adminUser.username} • Role: {adminUser.role}</span>
                    </div>
                  </div>
                </div>

                {/* Audit Logs Immutable list table */}
                <div className="col-span-2 glass-panel p-5 bg-[#090909]/40 border border-white/5 rounded-[20px] space-y-4">
                  <h3 className="font-sans font-black text-sm text-stone-200 block uppercase tracking-wider border-b border-white/5 pb-2.5">Secure operations Audit receipt logs</h3>
                  
                  <div className="max-h-[350px] overflow-y-auto space-y-2.5">
                    {dbState.audit_logs?.map((la: any) => (
                      <div 
                        key={la.id} 
                        className="p-3 bg-[#0a0707] border border-white/5 rounded-xl font-mono text-[9px] flex items-start justify-between gap-3 leading-normal hover:bg-neutral-950/60"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-[10px] font-mono">{la.action}</span>
                            <span className="text-[8px] bg-[#071A3D]/40 text-[#39FF14] px-1.5 py-0.2 rounded font-black uppercase">AUDITED</span>
                          </div>
                          <div className="flex gap-4 text-zinc-500">
                            <span>Admin Name: <b className="text-zinc-350">{la.admin_user}</b></span>
                            <span>Device: <b className="text-stone-400 truncate max-w-[200px]">{la.device_info}</b></span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 space-y-1 text-zinc-650">
                          <span className="block text-[8.2px]">{la.ip_address}</span>
                          <span className="block text-[8px]">{new Date(la.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}

                    {(!dbState.audit_logs || dbState.audit_logs.length === 0) && (
                      <div className="py-10 text-center font-mono text-[10.5px] text-zinc-650 block uppercase">No audit logs received</div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>

      </div>

    </div>
  );
}
