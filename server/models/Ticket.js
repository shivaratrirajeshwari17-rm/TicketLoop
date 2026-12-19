const mongoose = require("mongoose");
const ticketSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  eventName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  eventDate: { type: Date, required: true },
  eventTime: { type: String, required: true },
  venue: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  totalQuantity: { type: Number, required: true, min: 1 },
  availableQuantity: { type: Number, required: true, min: 0 },
  ticketType: { type: String, enum: ["Regular", "VIP", "Premium"], default: "Regular" },
  image: { type: String, default: "" },
  proofImage: { type: String, default: "", select: false },
  status: { type: String, enum: ["Available", "Unavailable"], default: "Available", index: true },
  additionalInfo: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});
ticketSchema.index({ eventName: "text", venue: "text", category: 1 });
module.exports = mongoose.model("Ticket", ticketSchema);
