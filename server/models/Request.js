const mongoose = require("mongoose");
const requestSchema = new mongoose.Schema({
  ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true, index: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  quantity: { type: Number, required: true, min: 1 },
  message: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["Pending", "Accepted", "Rejected", "Cancelled", "Completed"], default: "Pending", index: true },
  createdAt: { type: Date, default: Date.now }
});
requestSchema.index({ ticket: 1, requester: 1, status: 1 });
module.exports = mongoose.model("Request", requestSchema);
