const mongoose = require("mongoose");
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  message: { type: String, required: true },
  type: { type: String, required: true },
  relatedTicket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", default: null },
  relatedRequest: { type: mongoose.Schema.Types.ObjectId, ref: "Request", default: null },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Notification", notificationSchema);
