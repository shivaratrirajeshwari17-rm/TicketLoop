const router = require("express").Router();
const User = require("../models/User");
const Ticket = require("../models/Ticket");
const Request = require("../models/Request");
const Exchange = require("../models/Exchange");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

router.use(protect, adminOnly);
router.get("/dashboard", async (req, res) => {
  const [users, tickets, available, pending, completed, cancelled] = await Promise.all([
    User.countDocuments({ role: "student" }), Ticket.countDocuments(), Ticket.countDocuments({ status: "Available", availableQuantity: { $gt: 0 } }),
    Request.countDocuments({ status: "Pending" }), Request.countDocuments({ status: "Completed" }), Request.countDocuments({ status: "Cancelled" })
  ]);
  res.json({ totalUsers: users, totalTickets: tickets, availableTickets: available, pendingRequests: pending, completedExchanges: completed, cancelledExchanges: cancelled });
});
router.get("/users", async (req, res) => res.json(await User.find({ role: "student" }).select("-password").sort({ createdAt: -1 })));
router.put("/users/:id/block", async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: true }, { new: true }).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});
router.put("/users/:id/unblock", async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: false }, { new: true }).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});
router.get("/tickets", async (req, res) => res.json(await Ticket.find().populate("owner", "name email college").sort({ createdAt: -1 })));
router.delete("/tickets/:id", async (req, res) => {
  const ticket = await Ticket.findByIdAndDelete(req.params.id);
  if (!ticket) return res.status(404).json({ message: "Ticket not found" });
  res.json({ message: "Ticket removed" });
});
router.get("/exchanges", async (req, res) => res.json(await Exchange.find().populate("ticket").populate("owner requester", "name email").sort({ _id: -1 })));
module.exports = router;
