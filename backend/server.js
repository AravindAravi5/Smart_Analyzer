const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const connectDatabase = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const analyzerRoutes = require("./routes/analyzerRoutes");

dotenv.config();
connectDatabase();

const app = express();
const PORT = process.env.PORT || 5000;
const frontendDistPath = path.join(__dirname, "..", "frontend", "dist");

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ message: "API is running" });
});

app.use("/api", authRoutes);
app.use("/api", analyzerRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(frontendDistPath));

  app.get("*", (_req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"));
  });
}

app.use((error, _req, res, _next) => {
  if (error.message === "Only .txt log files are allowed.") {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: "Something went wrong.", error: error.message });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

