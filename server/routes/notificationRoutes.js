const router = require("express").Router();
const Notification = require("../models/Notification");
const { protect } = require("../middleware/authMiddleware");
router.get("/", protect, async (req, res) => res.json(await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(100)));
router.put("/read-all", protect, async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: "Notifications marked as read" });
});
router.put("/:id/read", protect, async (req, res) => {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { isRead: true }, { new: true });
  if (!notification) return res.status(404).json({ message: "Notification not found" });
  res.json(notification);
});
module.exports = router;
