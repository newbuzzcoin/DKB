import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { uploadImageToFirebase, retrieveImageFromFirebase } from "./src/utils/firebaseStorage";

interface UpiOrder {
  orderId: string;
  amount: number;
  receiverVpa: string;
  status: 'awaiting_payment' | 'verifying' | 'success' | 'failed';
  progress: number;
  log: string;
  referenceUtr?: string;
  timestamp: number;
}

const upiOrders: Record<string, UpiOrder> = {};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Read Firebase config if present
  let firebaseConfig: any = null;
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
    }
  } catch (e) {
    console.error("Failed to read firebase-applet-config.json:", e);
  }

  // Save Image to Firebase helper
  async function saveImageToFirebase(filename: string, base64Image: string, assetType: string, gameId?: string) {
    try {
      const imageUrl = await uploadImageToFirebase(filename, base64Image, assetType, gameId);
      return imageUrl;
    } catch (err) {
      console.error("[Firebase Storage] Error saving image to Firestore:", err);
      return null;
    }
  }

  // Middleware for body parsing with high limit for image uploads
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ extended: true, limit: "25mb" }));

  // Ensure uploads directory exists and host statically
  const UPLOADS_DIR = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  app.use("/uploads", express.static(UPLOADS_DIR));

  // Path to persistent db.json
  const DB_PATH = path.join(process.cwd(), "src", "data", "db.json");

  // Load Database helper
  function loadDB() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, "utf-8");
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error("[DB Load Error] Falling back to default values:", e);
    }
    return null;
  }

  // Save Database helper
  function saveDB(db: any) {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
    } catch (e) {
      console.error("[DB Save Error] Failed to persist data:", e);
    }
  }

  // Seeding backup in case database isn't fully set
  let database = loadDB();
  if (!database) {
    database = {
      users: [],
      deposits: [],
      withdrawals: [],
      referrals: [],
      vip_levels_config: [],
      games: [],
      notifications: [],
      audit_logs: [],
      global_settings: { referral_commission_percentage: 10, automatic_deposit_approval: false }
    };
  }

  // Rate Limiting IP Tracking
  const ipRequests: Record<string, number[]> = {};
  const rateLimiter = (req: any, res: any, next: any) => {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const now = Date.now();
    
    if (!ipRequests[ip]) {
      ipRequests[ip] = [];
    }
    
    // Prune requests older than 1 minute
    ipRequests[ip] = ipRequests[ip].filter(timestamp => now - timestamp < 60000);
    
    if (ipRequests[ip].length >= 100) { // Limit to 100 requests per minute
      return res.status(429).json({ 
        status: "error", 
        message: "Too many requests. Real-time rate limiter active (60s cooldown limit exceeded)." 
      });
    }
    
    ipRequests[ip].push(now);
    next();
  };

  app.use(rateLimiter);

  // Helper: Append Audit Log
  function appendAuditLog(action: string, adminUser: string, ip: string, device: string) {
    const db = loadDB() || database;
    const newLog = {
      id: "log-" + Date.now().toString().slice(-6),
      action,
      admin_user: adminUser,
      ip_address: ip,
      device_info: device,
      timestamp: new Date().toISOString()
    };
    db.audit_logs = [newLog, ...(db.audit_logs || [])].slice(0, 50); // limit 50
    saveDB(db);
    database = db;
  }

  // ==================== FRONTEND API ROUTES ====================

  // Serve images stored in Firebase Firestore or local disk
  app.get("/api/images/:filename", async (req, res) => {
    const { filename } = req.params;
    
    // 1. Try to fetch from Firebase Firestore if enabled
    try {
      const base64Image = await retrieveImageFromFirebase(filename);
      if (base64Image) {
        const matches = base64Image.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const contentType = `image/${matches[1]}`;
          const imageBuffer = Buffer.from(matches[2], 'base64');
          res.setHeader("Content-Type", contentType);
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          return res.send(imageBuffer);
        }
      }
    } catch (err) {
      console.error(`[Firebase Storage] Error serving image ${filename} from Firestore:`, err);
    }

    // 2. Fallback to local files in uploads folder
    const localPath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(localPath)) {
      // Determine content type
      let contentType = "image/jpeg";
      if (filename.endsWith(".png")) contentType = "image/png";
      else if (filename.endsWith(".gif")) contentType = "image/gif";
      else if (filename.endsWith(".svg")) contentType = "image/svg+xml";
      else if (filename.endsWith(".webp")) contentType = "image/webp";

      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return res.sendFile(localPath);
    }

    return res.status(404).send("Image not found");
  });

  // API 1: Get full database state (for initial sync)
  app.get("/api/db", (req, res) => {
    const db = loadDB() || database;
    res.json({ status: "ok", db });
  });

  // API 2: Admin Authentication Login
  app.post("/api/admin/login", (req, res) => {
    const { username, passcode } = req.body;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    let role = "";
    if (username === "super_admin" && passcode === "super777") {
      role = "Super Admin";
    } else if (username === "sub_admin" && passcode === "sub555") {
      role = "Sub Admin";
    } else if (username === "support_agent" && passcode === "agent333") {
      role = "Support Agent";
    }

    if (!role) {
      appendAuditLog(`Failed admin login attempt as: ${username}`, "Anonymous", String(ip), userAgent);
      return res.status(401).json({ status: "error", message: "Invalid administrator credentials." });
    }

    appendAuditLog(`Admin Login Granted [${role}]`, username, String(ip), userAgent);

    // Generate mock secure JWT-token session
    const mockToken = "tenzo-jwt-" + Math.random().toString(36).substring(2) + "." + Date.now();
    res.json({
      status: "ok",
      token: mockToken,
      admin: {
        username,
        role,
        lastLogin: new Date().toISOString()
      }
    });
  });

  // API 3: Update User Details (KYC, Ban, Balance, VIP, status)
  app.post("/api/admin/users/update", (req, res) => {
    const { userId, updateType, value, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    const user = db.users.find((u: any) => u.user_id === userId || u.id === userId || u.username === userId);
    if (!user) {
      return res.status(404).json({ status: "error", message: "Registered User not found in database." });
    }

    const previousValue = user[updateType] || "N/A";

    if (updateType === "status") {
      user.status = value; // "Active", "Banned", "Frozen"
    } else if (updateType === "kyc_status") {
      user.kyc_status = value; // "Verified", "Pending", "Rejected", "Unverified"
    } else if (updateType === "vip_level") {
      user.vip_level = value; // "Bronze", "Silver", "Gold", "Platinum", "Diamond"
    } else if (updateType === "balance_adjust") {
      const adjustment = Number(value);
      user.balance = Math.max(0, user.balance + adjustment);
      user.balance_version = (user.balance_version || 0) + 1;
    } else if (updateType === "bonus_adjust") {
      const adjustment = Number(value);
      user.bonus_balance = Math.max(0, user.bonus_balance + adjustment);
      user.balance_version = (user.balance_version || 0) + 1;
    } else if (updateType === "reset_password") {
      user.security_id = "SEC-" + Math.floor(1000 + Math.random() * 9000);
    }

    saveDB(db);
    database = db;

    appendAuditLog(
      `Adjusted ${updateType} for user ${user.username} from ${previousValue} to ${value}`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", user });
  });

  // API 4: Update Game Settings (RTP, House Edge, Odds, enabled)
  app.post("/api/admin/games/update", (req, res) => {
    const { gameId, field, value, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    const game = db.games.find((g: any) => g.id === gameId);
    if (!game) {
      return res.status(404).json({ status: "error", message: "Game metadata not found." });
    }

    if (field === "enabled") {
      game.enabled = Boolean(value);
    } else if (field === "rtp") {
      game.rtp = Number(value);
      game.house_edge = Number((100 - game.rtp).toFixed(1));
    } else if (field === "house_edge") {
      game.house_edge = Number(value);
      game.rtp = Number((100 - game.house_edge).toFixed(1));
    } else if (field === "odds_multiplier") {
      game.odds_multiplier = Number(value);
    }

    saveDB(db);
    database = db;

    appendAuditLog(
      `Configured Game ${game.name} setting: ${field} = ${value}`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", games: db.games });
  });

  // API 5: Process Deposit Approval / Rejection / Manual Creation
  app.post("/api/admin/deposits/update", (req, res) => {
    const { depositId, action, adminRemarks, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    const deposit = db.deposits.find((d: any) => d.deposit_id === depositId);
    if (!deposit) {
      return res.status(404).json({ status: "error", message: "Deposit ticket record not found." });
    }

    if (deposit.status !== "PENDING") {
      return res.status(400).json({ status: "error", message: "This deposit transaction has already been resolved." });
    }

    deposit.status = action; // "APPROVED" or "REJECTED"

    if (action === "APPROVED") {
      // Find beneficiary user
      const user = db.users.find((u: any) => u.user_id === deposit.user_id || u.id === deposit.user_id);
      if (user) {
        user.balance += deposit.amount;
        user.balance_version = (user.balance_version || 0) + 1;
        // Verify if referrer rewards apply
        if (user.referred_by) {
          const referrer = db.users.find((u: any) => u.username === user.referred_by || u.user_id === user.referred_by);
          if (referrer) {
            const commissionRate = (db.global_settings?.referral_commission_percentage || 10) / 100;
            const reward = Math.round(deposit.amount * commissionRate);
            referrer.balance += reward;
            referrer.balance_version = (referrer.balance_version || 0) + 1;
            
            db.referrals.push({
              referral_id: "REF-" + Date.now().toString().slice(-4),
              referrer_user_id: referrer.user_id,
              referred_user_id: user.user_id,
              commission: reward,
              status: "CREDITED",
              created_at: new Date().toISOString()
            });
          }
        }
      }
    }

    saveDB(db);
    database = db;

    appendAuditLog(
      `Deposit Request ${depositId} marked as ${action} (${adminRemarks || "No remarks"})`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", deposits: db.deposits, users: db.users });
  });

  // API 6: Process Withdrawal Approval / Rejection / Hold / Remarks
  app.post("/api/admin/withdrawals/update", (req, res) => {
    const { withdrawalId, action, remarks, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    const withdrawal = db.withdrawals.find((w: any) => w.withdrawal_id === withdrawalId);
    if (!withdrawal) {
      return res.status(404).json({ status: "error", message: "Withdrawal transaction voucher not found." });
    }

    withdrawal.status = action; // "APPROVED", "REJECTED", "HELD"
    withdrawal.remarks = remarks || withdrawal.remarks;

    // Refund if Rejected
    if (action === "REJECTED") {
      const user = db.users.find((u: any) => u.user_id === withdrawal.user_id || u.id === withdrawal.user_id);
      if (user) {
        user.balance += withdrawal.amount;
        user.balance_version = (user.balance_version || 0) + 1;
      }
    }

    saveDB(db);
    database = db;

    appendAuditLog(
      `Withdrawal Request ${withdrawalId} changed to ${action}. Remark: ${remarks || "None"}`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", withdrawals: db.withdrawals, users: db.users });
  });

  // API 7: Change Global Settings (Referral %, Auto Deposit status, Game Outcome override)
  app.post("/api/admin/settings/update", (req, res) => {
    const { referralPercent, autoDeposit, heroPosterUrl, heroHeading, heroSubheading, heroCtaType, gameOutcomeControl, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    if (db.global_settings) {
      if (referralPercent !== undefined) db.global_settings.referral_commission_percentage = Number(referralPercent);
      if (autoDeposit !== undefined) db.global_settings.automatic_deposit_approval = Boolean(autoDeposit);
      db.global_settings.hero_poster_url = heroPosterUrl !== undefined ? String(heroPosterUrl) : (db.global_settings.hero_poster_url || "");
      db.global_settings.hero_heading = heroHeading !== undefined ? String(heroHeading) : (db.global_settings.hero_heading || "");
      db.global_settings.hero_subheading = heroSubheading !== undefined ? String(heroSubheading) : (db.global_settings.hero_subheading || "");
      db.global_settings.hero_cta_type = heroCtaType !== undefined ? String(heroCtaType) : (db.global_settings.hero_cta_type || "");
      if (gameOutcomeControl !== undefined) {
        db.global_settings.game_outcome_control = String(gameOutcomeControl);
      }
    } else {
      db.global_settings = {
        referral_commission_percentage: referralPercent !== undefined ? Number(referralPercent) : 10,
        automatic_deposit_approval: autoDeposit !== undefined ? Boolean(autoDeposit) : false,
        hero_poster_url: heroPosterUrl ? String(heroPosterUrl) : "",
        hero_heading: heroHeading ? String(heroHeading) : "",
        hero_subheading: heroSubheading ? String(heroSubheading) : "",
        hero_cta_type: heroCtaType ? String(heroCtaType) : "",
        game_outcome_control: gameOutcomeControl ? String(gameOutcomeControl) : "random"
      };
    }

    saveDB(db);
    database = db;

    const currentOutcome = db.global_settings.game_outcome_control || "random";
    appendAuditLog(
      `Updated Global configurations: Commission: ${db.global_settings.referral_commission_percentage}%, Auto-Deposit: ${db.global_settings.automatic_deposit_approval}, OutcomeOverride: ${currentOutcome}`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", config: db.global_settings });
  });

  // API 7.5: Upload Live Billboard Hero Banner image from Admin Panel (converts base64 to server storage)
  app.post("/api/admin/settings/upload-hero", async (req, res) => {
    try {
      const { base64Image, adminName } = req.body;
      if (!base64Image) {
        return res.status(400).json({ status: "error", message: "No image content provided." });
      }

      // Check format
      const matches = base64Image.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ status: "error", message: "Invalid image format. Must be base64 data URI." });
      }

      const ext = matches[1] === "jpeg" ? "jpg" : (matches[1] === "png" ? "png" : "jpg");
      const imageBuffer = Buffer.from(matches[2], 'base64');
      const filename = `hero_poster_${Date.now()}.${ext}`;
      const filePath = path.join(UPLOADS_DIR, filename);

      fs.writeFileSync(filePath, imageBuffer);

      // Save to Firebase Firestore if configured
      let imageUrl = `/uploads/${filename}`;
      const firebaseImageUrl = await saveImageToFirebase(filename, base64Image, "hero");
      if (firebaseImageUrl) {
        imageUrl = firebaseImageUrl;
      }

      // Save to database global_settings
      const db = loadDB() || database;

      if (db.global_settings) {
        db.global_settings.hero_poster_url = imageUrl;
      } else {
        db.global_settings = {
          referral_commission_percentage: 10,
          automatic_deposit_approval: false,
          hero_poster_url: imageUrl
        };
      }

      saveDB(db);
      database = db;

      const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
      const userAgent = req.headers["user-agent"] || "Unknown Device";
      appendAuditLog(
        `Uploaded custom billboard hero poster live: ${imageUrl}`,
        adminName || "Super Admin",
        String(ip),
        userAgent
      );

      res.json({ status: "ok", heroPosterUrl: imageUrl, config: db.global_settings });
    } catch (err: any) {
      console.error("Hero upload failed:", err);
      res.status(500).json({ status: "error", message: err.message || "Failed to upload image." });
    }
  });

  // API 7.6: Unified Asset Uploader (updates database with brand new icons or backgrounds)
  app.post("/api/admin/upload-asset", async (req, res) => {
    try {
      const { base64Image, assetType, gameId, adminName } = req.body;
      if (!base64Image) {
        return res.status(400).json({ status: "error", message: "No image content provided." });
      }

      // Check format
      const matches = base64Image.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ status: "error", message: "Invalid image format. Must be base64 data URI." });
      }

      const ext = matches[1] === "jpeg" ? "jpg" : (matches[1] === "png" ? "png" : "jpg");
      const imageBuffer = Buffer.from(matches[2], 'base64');
      const filename = `asset_${assetType === "game_icon" ? `game_${gameId || "custom"}` : "hero"}_${Date.now()}.${ext}`;
      const filePath = path.join(UPLOADS_DIR, filename);

      fs.writeFileSync(filePath, imageBuffer);

      // Save to Firebase Firestore if configured
      let imageUrl = `/uploads/${filename}`;
      const firebaseImageUrl = await saveImageToFirebase(filename, base64Image, assetType, gameId);
      if (firebaseImageUrl) {
        imageUrl = firebaseImageUrl;
      }

      const db = loadDB() || database;

      if (assetType === "hero") {
        if (db.global_settings) {
          db.global_settings.hero_poster_url = imageUrl;
        } else {
          db.global_settings = {
            referral_commission_percentage: 10,
            automatic_deposit_approval: false,
            hero_poster_url: imageUrl
          };
        }
      } else if (assetType === "game_icon") {
        if (!gameId) {
          return res.status(400).json({ status: "error", message: "Game ID required to update game icon." });
        }
        const game = db.games.find((g: any) => g.id === gameId);
        if (!game) {
          return res.status(404).json({ status: "error", message: `Game with ID ${gameId} not found.` });
        }
        game.image = imageUrl;
      }

      saveDB(db);
      database = db;

      const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
      const userAgent = req.headers["user-agent"] || "Unknown Device";
      appendAuditLog(
        `Uploaded custom asset (${assetType}): ${imageUrl} ${gameId ? `for game ${gameId}` : ""}`,
        adminName || "Super Admin",
        String(ip),
        userAgent
      );

      res.json({ status: "ok", imageUrl, config: db.global_settings, games: db.games });
    } catch (err: any) {
      console.error("Asset upload failed:", err);
      res.status(500).json({ status: "error", message: err.message || "Failed to upload asset." });
    }
  });

  // API 8: Configure VIP Requirements & Tiers
  app.post("/api/admin/vip/update", (req, res) => {
    const { levelName, reqDeposit, reqTurnover, rewardPercentage, maxWithdrawal, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    const config = db.vip_levels_config.find((v: any) => v.level.toLowerCase() === levelName.toLowerCase());
    if (config) {
      config.req_deposit = Number(reqDeposit);
      config.req_turnover = Number(reqTurnover);
      config.reward_percentage = Number(rewardPercentage);
      config.max_daily_withdraw = Number(maxWithdrawal);
    }

    saveDB(db);
    database = db;

    appendAuditLog(
      `Reconfigured VIP Tier [${levelName}] threshold limits.`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", vipConfig: db.vip_levels_config });
  });

  // API 9: Create Notifications Alerts / Maintenance / Banners
  app.post("/api/admin/notifications/create", (req, res) => {
    const { type, title, message, target, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    const newNotification = {
      id: "notif-" + Date.now().toString().slice(-4),
      type, // 'announcement' | 'alert' | 'bonus' | 'maintenance'
      title,
      message,
      target: target || "all",
      created_at: new Date().toISOString()
    };

    db.notifications = [newNotification, ...(db.notifications || [])];
    saveDB(db);
    database = db;

    appendAuditLog(
      `Dispatched alert announcement broadcast: "${title}" to target group ${target}`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", notifications: db.notifications });
  });

  // API 10: Manual Deposit Insertion
  app.post("/api/admin/deposits/manual", (req, res) => {
    const { username, amount, paymentMethod, utrNumber, adminName } = req.body;
    const db = loadDB() || database;
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Device";

    const user = db.users.find((u: any) => u.username === username || u.user_id === username);
    if (!user) {
      return res.status(404).json({ status: "error", message: "Beneficiary Username/Card ID not registered." });
    }

    const depositAmount = Number(amount);
    if (depositAmount <= 0) {
      return res.status(400).json({ status: "error", message: "Please specify an amount greater than zero." });
    }

    const newDep = {
      deposit_id: "DEP-" + Date.now().toString().slice(-4),
      user_id: user.user_id,
      amount: depositAmount,
      payment_method: paymentMethod || "MANUAL_BANK",
      utr_number: utrNumber || "MAN-" + Math.floor(100000000000 + Math.random() * 900000000000),
      screenshot: "",
      status: "APPROVED",
      created_at: new Date().toISOString()
    };

    user.balance += depositAmount;
    user.balance_version = (user.balance_version || 0) + 1;
    db.deposits = [newDep, ...db.deposits];

    saveDB(db);
    database = db;

    appendAuditLog(
      `Dispatched Direct Cash Credit injection of ₹${depositAmount} for ${user.username}`,
      adminName || "Super Admin",
      String(ip),
      userAgent
    );

    res.json({ status: "ok", deposits: db.deposits, users: db.users });
  });

  // ==================== CLIENT (USER) FLOW ACTIONS API ====================

  // Client updates wallet / deposit creation
  app.post("/api/client/deposit-request", (req, res) => {
    const { username, amount, paymentMethod, utrNumber } = req.body;
    const db = loadDB() || database;

    const user = db.users.find((u: any) => u.username === username);
    if (!user) {
      return res.status(404).json({ status: "error", message: "Active player session not registered." });
    }

    const value = Number(amount);
    if (value <= 0) {
      return res.status(400).json({ status: "error", message: "Transaction must be greater than zero." });
    }

    // Checking if Auto-Approval is on
    const isAutoApprove = db.global_settings?.automatic_deposit_approval || false;
    const status = isAutoApprove ? "APPROVED" : "PENDING";

    const newDep = {
      deposit_id: "DEP-" + Date.now().toString().slice(-4),
      user_id: user.user_id,
      amount: value,
      payment_method: paymentMethod || "UPI",
      utr_number: utrNumber || "3" + Math.floor(10000000000 + Math.random() * 90000000000),
      screenshot: "",
      status,
      created_at: new Date().toISOString()
    };

    if (isAutoApprove) {
      user.balance += value;
      user.balance_version = (user.balance_version || 0) + 1;
    }

    db.deposits = [newDep, ...db.deposits];
    saveDB(db);
    database = db;

    res.json({ status: "ok", deposit: newDep, user });
  });

  // Client requests cashout
  app.post("/api/client/withdraw-request", (req, res) => {
    const { username, amount, bankName, accountNumber, ifscCode, upiId } = req.body;
    const db = loadDB() || database;

    const user = db.users.find((u: any) => u.username === username);
    if (!user) {
      return res.status(404).json({ status: "error", message: "Session profile missing." });
    }

    const value = Number(amount);
    if (value <= 0) {
      return res.status(400).json({ status: "error", message: "A minimum withdrawal amount is required." });
    }

    if (user.balance < value) {
      return res.status(400).json({ status: "error", message: "Insufficient vault balance." });
    }

    // Deduct immediate balance
    user.balance -= value;
    user.balance_version = (user.balance_version || 0) + 1;

    const newWth = {
      withdrawal_id: "WTH-" + Date.now().toString().slice(-4),
      user_id: user.user_id,
      amount: value,
      bank_name: bankName || "N/A",
      account_number: accountNumber || "N/A",
      ifsc_code: ifscCode || "N/A",
      upi_id: upiId || "N/A",
      status: "PENDING",
      remarks: "",
      created_at: new Date().toISOString()
    };

    db.withdrawals = [newWth, ...db.withdrawals];
    saveDB(db);
    database = db;

    res.json({ status: "ok", withdrawal: newWth, user });
  });

  // Client updates balance after play / wins / losses / claims
  app.post("/api/client/update-balance", (req, res) => {
    const { username, balance, bonusBalance, balanceVersion } = req.body;
    const db = loadDB() || database;

    const user = db.users.find((u: any) => u.username === username);
    if (!user) {
      return res.status(404).json({ status: "error", message: "User profile not found." });
    }

    if (balance !== undefined) {
      user.balance = Math.max(0, Number(balance));
    }
    if (bonusBalance !== undefined) {
      user.bonus_balance = Math.max(0, Number(bonusBalance));
    }
    if (balanceVersion !== undefined) {
      user.balance_version = Math.max(user.balance_version || 0, Number(balanceVersion));
    }

    saveDB(db);
    database = db;

    res.json({ status: "ok", balance: user.balance, bonus_balance: user.bonus_balance, balance_version: user.balance_version });
  });

  // ==================== ORIGINAL UPI SMS FLOWS (COMPATIBILITY) ====================

  app.post("/api/upi-initiate", (req, res) => {
    const { orderId, amount, receiverVpa } = req.body;
    
    if (!orderId || !amount) {
      return res.status(400).json({ status: "error", message: "Missing orderId or amount" });
    }

    upiOrders[orderId] = {
      orderId,
      amount: Number(amount),
      receiverVpa: receiverVpa || 'debupam.work@okaxis',
      status: 'awaiting_payment',
      progress: 0,
      log: `📡 Webhook Listener Active... Awaiting SMS payload containing ID Code: ${orderId}`,
      timestamp: Date.now()
    };

    console.log(`[UPI Ledger] Order registered: ${orderId} for ₹${amount}`);
    res.json({ status: "ok", order: upiOrders[orderId] });
  });

  app.get("/api/upi-status/:orderId", (req, res) => {
    const { orderId } = req.params;
    const order = upiOrders[orderId];

    if (!order) {
      return res.status(404).json({ status: "error", message: "Order not found" });
    }

    res.json({ status: "ok", order });
  });

  app.post("/api/upi-webhook", (req, res) => {
    const db = loadDB() || database;
    const rawMessage = req.body.message || req.body.text || req.body.body || "";
    let noteRemarks = req.body.noteRemarks || req.body.note || req.body.remarks || "";

    if (!noteRemarks && rawMessage) {
      const match = rawMessage.match(/RWP\d{6}/i);
      if (match) {
        noteRemarks = match[0].toUpperCase();
      }
    }

    const targetOrderId = noteRemarks ? noteRemarks.toUpperCase() : null;
    if (!targetOrderId || !upiOrders[targetOrderId]) {
      console.warn(`[Webhook Invalid] Remarks note '${noteRemarks}' not matched to a pending order in system.`);
      return res.status(400).json({ 
        status: "error", 
        message: "No matching pending deposit order found for note remarks: " + noteRemarks 
      });
    }

    const order = upiOrders[targetOrderId];
    let matchedAmount = Number(req.body.amount);
    if (!matchedAmount && rawMessage) {
      const amtMatch = rawMessage.match(/(?:Rs|INR|₹)\.?\s*([\d,]+(?:\.\d{1,2})?)/i) || rawMessage.match(/credited.*?([\d,]+(?:\.\d{1,2})?)/i);
      if (amtMatch) {
         matchedAmount = parseFloat(amtMatch[1].replace(/,/g, ''));
      }
    }

    let matchedUtr = req.body.referenceUtr || req.body.utr;
    if (!matchedUtr && rawMessage) {
      const utrMatch = rawMessage.match(/\b\d{12}\b/);
      if (utrMatch) {
        matchedUtr = utrMatch[0];
      }
    }
    if (!matchedUtr) {
      matchedUtr = "3" + Math.floor(10000000000 + Math.random() * 90000000000);
    }

    order.status = 'success';
    order.progress = 100;
    order.referenceUtr = matchedUtr;
    order.log = `⚡ Webhook integration match verified! ₹${(matchedAmount || order.amount).toLocaleString()} credited. Bank Ledger Sync complete.`;

    // Process real credit inside db.json database automatically!
    const clientUser = db.users.find((u: any) => u.username === "HighRoller777");
    if (clientUser) {
      const addedAmt = matchedAmount || order.amount;
      clientUser.balance += addedAmt;
      clientUser.balance_version = (clientUser.balance_version || 0) + 1;
      
      const newDep = {
        deposit_id: "DEP-W" + Date.now().toString().slice(-4),
        user_id: clientUser.user_id,
        amount: addedAmt,
        payment_method: "UPI_AUTO_SMS",
        utr_number: matchedUtr,
        screenshot: "",
        status: "APPROVED",
        created_at: new Date().toISOString()
      };
      
      db.deposits = [newDep, ...db.deposits];
      saveDB(db);
      database = db;
    }

    res.json({
      status: "ok",
      message: "Webhook matched and credited successfully",
      orderId: order.orderId,
      amount: matchedAmount || order.amount
    });
  });

  // Serve static assets of single page React client
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RoyalWinPro Server] Fullstack backend running on port http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start RoyalWinPro backend server:", err);
});
