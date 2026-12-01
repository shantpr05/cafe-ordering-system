import "dotenv/config";
import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON request bodies
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Cafe Ordering API is running",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Cafe Ordering API running on http://localhost:${PORT}`);
});