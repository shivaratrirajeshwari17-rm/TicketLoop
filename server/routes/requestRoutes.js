const router = require("express").Router();
const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const Request = require("../models/Request");
const Exchange = require("../models/Exchange");
const Notification = require("../models/Notification");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, async (req, res, next) => {
  try {
    const { ticketId, quantity, message } = req.body;
    if (!mongoose.isValidObjectId(ticketId)) return res.status(400).json({ message: "Invalid ticket" });
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (ticket.owner.toString() === req.user._id.toString()) return res.status(400).json({ message: "You cannot request your own ticket" });
    if (ticket.status !== "Available" || ticket.availableQuantity < 1) return res.status(400).json({ message: "Ticket is unavailable" });
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > ticket.availableQuantity) return res.status(400).json({ message: "Requested quantity is invalid or unavailable" });
    const duplicate = await Request.findOne({ ticket: ticketId, requester: req.user._id, status: { $in: ["Pending", "Accepted"] } });
    if (duplicate) return res.status(409).json({ message: "You already have an active request for this ticket" });
    const request = await Request.create({ ticket: ticket._id, requester: req.user._id, owner: ticket.owner, quantity: qty, message: message || "" });
    await Notification.create({ recipient: ticket.owner, message: `${req.user.name} requested ${qty} ticket(s) for ${ticket.eventName}`, type: "TICKET_REQUEST", relatedTicket: ticket._id, relatedRequest: request._id });
    res.status(201).json(request);
  } catch (error) { next(error); }
});

router.get("/sent", protect, async (req, res) => res.json(await Request.find({ requester: req.user._id }).populate("ticket").populate("owner", "name college").sort({ createdAt: -1 })));
router.get("/received", protect, async (req, res) => res.json(await Request.find({ owner: req.user._id }).populate("ticket").populate("requester", "name college department studentId").sort({ createdAt: -1 })));

router.put("/:id/accept", protect, async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    let accepted;
    await session.withTransaction(async () => {
      const request = await Request.findOne({ _id: req.params.id, owner: req.user._id, status: "Pending" }).session(session);
      if (!request) throw Object.assign(new Error("Pending request not found"), { statusCode: 404 });
      const ticket = await Ticket.findOneAndUpdate(
        { _id: request.ticket, owner: req.user._id, status: "Available", availableQuantity: { $gte: request.quantity } },
        [{ $set: { availableQuantity: { $subtract: ["$availableQuantity", request.quantity] } } }, { $set: { status: { $cond: [{ $gt: ["$availableQuantity", 0] }, "Available", "Unavailable"] } } }],
        { new: true, session, updatePipeline: true }
      );
      if (!ticket) throw Object.assign(new Error("Not enough tickets are available"), { statusCode: 409 });
      request.status = "Accepted";
      await request.save({ session });
      await Exchange.create([{
        ticket: ticket._id, request: request._id, owner: req.user._id, requester: request.requester,
        quantity: request.quantity
      }], { session });
      await Notification.create([{
        recipient: request.requester, message: `Your request for ${ticket.eventName} was accepted`,
        type: "REQUEST_ACCEPTED", relatedTicket: ticket._id, relatedRequest: request._id
      }, {
        recipient: req.user._id, message: `You accepted a request for ${ticket.eventName}`,
        type: "REQUEST_ACCEPTED", relatedTicket: ticket._id, relatedRequest: request._id
      }], { session });
      accepted = request;
    });
    res.json(await Request.findById(accepted._id).populate("ticket requester", "name eventName"));
  } catch (error) {
    const standalone = /Transaction numbers|ReplicaSet|replica set|withTransaction/i.test(error.message || "");
    if (!standalone) return next(error);
    try {
      const request = await Request.findOne({ _id: req.params.id, owner: req.user._id, status: "Pending" });
      if (!request) return next(Object.assign(new Error("Pending request not found"), { statusCode: 404 }));
      const ticket = await Ticket.findOneAndUpdate(
        { _id: request.ticket, owner: req.user._id, status: "Available", availableQuantity: { $gte: request.quantity } },
        [{ $set: { availableQuantity: { $subtract: ["$availableQuantity", request.quantity] } } }, { $set: { status: { $cond: [{ $gt: ["$availableQuantity", 0] }, "Available", "Unavailable"] } } }],
        { new: true, updatePipeline: true }
      );
      if (!ticket) return next(Object.assign(new Error("Not enough tickets are available"), { statusCode: 409 }));
      request.status = "Accepted";
      await request.save();
      await Exchange.create({ ticket: ticket._id, request: request._id, owner: req.user._id, requester: request.requester, quantity: request.quantity });
      await Notification.create({ recipient: request.requester, message: `Your request for ${ticket.eventName} was accepted`, type: "REQUEST_ACCEPTED", relatedTicket: ticket._id, relatedRequest: request._id });
      res.json(await Request.findById(request._id).populate("ticket requester", "name eventName"));
    } catch (fallbackError) { next(fallbackError); }
  } finally { await session.endSession(); }
});

router.put("/:id/reject", protect, async (req, res, next) => {
  try {
    const request = await Request.findOneAndUpdate({ _id: req.params.id, owner: req.user._id, status: "Pending" }, { status: "Rejected" }, { new: true });
    if (!request) return res.status(404).json({ message: "Pending request not found" });
    await Notification.create({ recipient: request.requester, message: "Your ticket request was rejected", type: "REQUEST_REJECTED", relatedRequest: request._id, relatedTicket: request.ticket });
    res.json(request);
  } catch (error) { next(error); }
});

router.put("/:id/cancel", protect, async (req, res, next) => {
  try {
    const request = await Request.findOneAndUpdate({ _id: req.params.id, requester: req.user._id, status: "Pending" }, { status: "Cancelled" }, { new: true });
    if (!request) return res.status(404).json({ message: "Pending request not found" });
    await Notification.create({ recipient: request.owner, message: "A student cancelled their pending ticket request", type: "REQUEST_CANCELLED", relatedRequest: request._id, relatedTicket: request.ticket });
    res.json(request);
  } catch (error) { next(error); }
});
module.exports = router;
