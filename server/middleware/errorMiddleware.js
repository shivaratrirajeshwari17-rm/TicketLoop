exports.notFound = (req, res, next) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
exports.errorHandler = (err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: "Duplicate value" });
  if (err.name === "ValidationError") return res.status(400).json({ message: Object.values(err.errors)[0].message });
  res.status(err.statusCode || 500).json({ message: err.message || "Server error" });
};
