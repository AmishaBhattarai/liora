const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { requireAdmin, JWT_SECRET } = require("../middleware/auth");

const UPLOAD_DIR = path.join(__dirname, "..", "..", "frontend", "images", "products");

// Make sure the upload folder exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error("Only image files (jpg, png, webp, gif, svg) are allowed"));
    }
    cb(null, true);
  },
});

// POST /api/admin/login
router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminPasswordHash) {
    return res.status(500).json({
      error: "Admin password is not configured. Run 'npm run set-admin-password' in the backend folder.",
    });
  }

  if (username !== adminUsername) {
    return res.status(401).json({ error: "Invalid username or password" });
  }

  const valid = bcrypt.compareSync(password || "", adminPasswordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid username or password" });
  }

  const token = jwt.sign({ role: "admin", username }, JWT_SECRET, { expiresIn: "12h" });
  res.json({ token });
});

// GET /api/admin/me - verify token validity
router.get("/me", requireAdmin, (req, res) => {
  res.json({ username: req.admin.username, role: req.admin.role });
});

// POST /api/admin/upload - upload a product image, returns the filename to use in products.json
router.post("/upload", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  res.json({ filename: req.file.filename });
});

module.exports = router;
