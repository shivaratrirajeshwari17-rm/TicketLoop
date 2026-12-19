const mongoose = require("mongoose");
const exchangeSchema = new mongoose.Schema({
  ticket: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
  request: { type: mongoose.Schema.Types.ObjectId, ref: "Request", required: true, unique: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  quantity: { type: Number, required: true },
  transferStatus: { type: String, enum: ["Pending", "Transferred"], default: "Pending" },
  confirmationStatus: { type: String, enum: ["Pending", "Confirmed"], default: "Pending" },
  completedAt: { type: Date, default: null }
});
module.exports = mongoose.model("Exchange", exchangeSchema);
