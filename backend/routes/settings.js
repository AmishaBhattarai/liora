const express = require("express");
const router = express.Router();
const db = require("../utils/db");
const { requireAdmin } = require("../middleware/auth");

// GET /api/settings — public
router.get("/", async (req, res) => {
  try {
    const settings = await db.getSettings();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/settings — admin only
router.put("/", requireAdmin, async (req, res) => {
  try {
    const { email, phone, address, hours, facebook, instagram, tiktok } = req.body;
    const settings = { email, phone, address, hours, facebook, instagram, tiktok };
    await db.saveSettings(settings);
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
