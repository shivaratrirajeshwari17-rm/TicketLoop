const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const signToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, studentId, college, department, year } = req.body;
    if (!String(name || "").trim() || !String(email || "").trim() || !password || !studentId || !college || !department || !year) return res.status(400).json({ message: "All fields are required" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address" });
    if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: "Email is already registered" });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), studentId, college, department, year, role: "student" });
    res.status(201).json({ token: signToken(user), user: user.toObject({ versionKey: false }) });
  } catch (error) { next(error); }
};
exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return res.status(401).json({ message: "Invalid email or password" });
    if (user.isBlocked) return res.status(403).json({ message: "Your account is blocked" });
    res.json({ token: signToken(user), user: { _id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId, college: user.college, department: user.department, year: user.year } });
  } catch (error) { next(error); }
};
exports.me = async (req, res) => res.json({ user: req.user });
