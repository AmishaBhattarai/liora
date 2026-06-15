const express = require("express");
const router = express.Router();
const multer = require("multer");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cloudinary = require("cloudinary").v2;
const { requireAdmin, JWT_SECRET } = require("../middleware/auth");

// Cloudinary is configured from environment variables automatically:
// CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
// (cloudinary.config() reads these automatically if the env vars are set)

// Keep files in memory — no filesystem writes
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
    if (!allowed.includes(file.mimetype)) {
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
      error: "Admin password is not configured. Set ADMIN_PASSWORD_HASH in your environment variables.",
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

// GET /api/admin/me — verify token
router.get("/me", requireAdmin, (req, res) => {
  res.json({ username: req.admin.username, role: req.admin.role });
});

// POST /api/admin/upload — upload product image to Cloudinary
router.post("/upload", requireAdmin, upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return res.status(500).json({ error: "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET." });
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "liora/products", resource_type: "auto" },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(req.file.buffer);
  });

  // Return the secure URL — productImageUrl() in api.js already handles full URLs
  res.json({ filename: result.secure_url });
});

module.exports = router;
