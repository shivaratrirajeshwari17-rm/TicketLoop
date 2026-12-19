require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Ticket = require("./models/Ticket");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173"
].filter(Boolean);
app.use(cors({
  credentials: true,
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    if (process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+):5173$/.test(origin)) {
      return callback(null, true);
    }
    callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
app.get("/ticket-images/:filename", async (req, res) => {
  const ticket = await Ticket.findOne({ image: req.params.filename }).select("_id");
  if (!ticket) return res.status(404).json({ message: "Image not found" });
  res.sendFile(path.join(uploadDir, req.params.filename), err => {
    if (err) res.status(404).end();
  });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tickets", require("./routes/ticketRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));
app.use("/api/exchanges", require("./routes/exchangeRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use(notFound);
app.use(errorHandler);

const seedAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "admin@ticketloop.local").toLowerCase();
  if (!await User.findOne({ email })) {
    await User.create({
      name: "TicketLoop Admin", email, password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "ChangeMe123!", 12),
      studentId: "ADMIN001", college: "TicketLoop", department: "Administration", year: 1, role: "admin"
    });
    console.log(`Seeded admin ${email}`);
  }
};

const port = process.env.PORT || 5000;
connectDB().then(async () => {
  await seedAdmin();
  app.listen(port, () => console.log(`TicketLoop API running on port ${port}`));
}).catch(error => {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
});
