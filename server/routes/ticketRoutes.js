const router = require("express").Router();
const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
router.get("/", async (req, res, next) => {
  try {
    const { search, category, date, minPrice, maxPrice, sort } = req.query;
    const filter = { status: "Available", availableQuantity: { $gt: 0 } };
    if (search) filter.$text = { $search: search };
    if (category) filter.category = category;
    if (date) {
      const start = new Date(`${date}T00:00:00`), end = new Date(`${date}T23:59:59`);
      filter.eventDate = { $gte: start, $lte: end };
    }
    if (minPrice || maxPrice) filter.price = { ...(minPrice && { $gte: Number(minPrice) }), ...(maxPrice && { $lte: Number(maxPrice) }) };
    let query = Ticket.find(filter).populate("owner", "name college");
    query = sort === "price" ? query.sort({ price: 1 }) : query.sort({ createdAt: -1 });
    res.json(await query);
  } catch (error) { next(error); }
});
router.get("/my-listings", protect, async (req, res) => res.json(await Ticket.find({ owner: req.user._id }).sort({ createdAt: -1 })));
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Ticket not found" });
    const ticket = await Ticket.findById(req.params.id).populate("owner", "name college department");
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (error) { next(error); }
});
const fields = upload.fields([{ name: "image", maxCount: 1 }, { name: "proofImage", maxCount: 1 }]);
router.post("/", protect, fields, async (req, res, next) => {
  try {
    const b = req.body, quantity = Number(b.totalQuantity);
    if (!b.eventName || !b.category || !b.description || !b.eventDate || !b.eventTime || !b.venue || !b.price || quantity < 1) return res.status(400).json({ message: "Required ticket fields are missing" });
    const ticket = await Ticket.create({
      owner: req.user._id, eventName: b.eventName, category: b.category, description: b.description, eventDate: b.eventDate,
      eventTime: b.eventTime, venue: b.venue, price: Number(b.price), totalQuantity: quantity, availableQuantity: quantity,
      ticketType: b.ticketType || "Regular", additionalInfo: b.additionalInfo || "",
      image: req.files?.image?.[0]?.filename || "", proofImage: req.files?.proofImage?.[0]?.filename || ""
    });
    res.status(201).json(ticket);
  } catch (error) { next(error); }
});
router.put("/:id", protect, fields, async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (ticket.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") return res.status(403).json({ message: "Not authorized" });
    for (const key of ["eventName", "category", "description", "eventDate", "eventTime", "venue", "price", "ticketType", "additionalInfo"]) if (req.body[key] !== undefined) ticket[key] = req.body[key];
    if (req.files?.image?.[0]) ticket.image = req.files.image[0].filename;
    if (req.files?.proofImage?.[0]) ticket.proofImage = req.files.proofImage[0].filename;
    if (req.body.totalQuantity !== undefined) {
      const nextTotal = Number(req.body.totalQuantity), reserved = ticket.totalQuantity - ticket.availableQuantity;
      if (nextTotal < reserved) return res.status(400).json({ message: "Quantity cannot be lower than reserved tickets" });
      ticket.totalQuantity = nextTotal; ticket.availableQuantity = nextTotal - reserved;
      ticket.status = ticket.availableQuantity > 0 ? "Available" : "Unavailable";
    }
    await ticket.save(); res.json(ticket);
  } catch (error) { next(error); }
});
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (ticket.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") return res.status(403).json({ message: "Not authorized" });
    await ticket.deleteOne(); res.json({ message: "Ticket deleted" });
  } catch (error) { next(error); }
});
module.exports = router;
