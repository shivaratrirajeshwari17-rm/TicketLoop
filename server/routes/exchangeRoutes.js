const router = require("express").Router();
const Exchange = require("../models/Exchange");
const Request = require("../models/Request");
const Notification = require("../models/Notification");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { $or: [{ owner: req.user._id }, { requester: req.user._id }] };
  res.json(await Exchange.find(filter).populate("ticket").populate("owner requester", "name college").sort({ _id: -1 }));
});
router.get("/history", protect, async (req, res) => {
  const filter = req.user.role === "admin" ? { transferStatus: "Transferred", confirmationStatus: "Confirmed" } : { $or: [{ owner: req.user._id }, { requester: req.user._id }], transferStatus: "Transferred", confirmationStatus: "Confirmed" };
  res.json(await Exchange.find(filter).populate("ticket").populate("owner requester", "name college").sort({ completedAt: -1 }));
});
router.put("/:id/mark-transferred", protect, async (req, res, next) => {
  try {
    const exchange = await Exchange.findOne({ _id: req.params.id, owner: req.user._id });
    if (!exchange) return res.status(404).json({ message: "Exchange not found" });
    exchange.transferStatus = "Transferred";
    await exchange.save();
    await Notification.create({ recipient: exchange.requester, message: "The ticket owner marked the transfer as sent", type: "TRANSFERRED", relatedTicket: exchange.ticket, relatedRequest: exchange.request });
    res.json(exchange);
  } catch (error) { next(error); }
});
router.put("/:id/confirm", protect, async (req, res, next) => {
  try {
    const exchange = await Exchange.findOne({ _id: req.params.id, requester: req.user._id });
    if (!exchange) return res.status(404).json({ message: "Exchange not found" });
    if (exchange.transferStatus !== "Transferred") return res.status(400).json({ message: "The owner must mark the transfer first" });
    exchange.confirmationStatus = "Confirmed";
    exchange.completedAt = new Date();
    await exchange.save();
    await Request.findByIdAndUpdate(exchange.request, { status: "Completed" });
    await Notification.create({ recipient: exchange.owner, message: "The requester confirmed receipt", type: "CONFIRMED", relatedTicket: exchange.ticket, relatedRequest: exchange.request });
    res.json(exchange);
  } catch (error) { next(error); }
});
module.exports = router;
