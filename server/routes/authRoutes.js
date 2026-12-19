const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const { register, login, me } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", protect, me);
router.put("/profile", protect, async (req, res, next) => {
  try {
    const allowed = ["name", "college", "department", "year", "studentId"];
    for (const key of allowed) if (req.body[key] !== undefined) req.user[key] = req.body[key];
    await req.user.save();
    res.json({ user: req.user });
  } catch (error) { next(error); }
});
module.exports = router;
