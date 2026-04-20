const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const analyzeLogs = require("../utils/analyzeLogs");
const { createAnalysis, findLatestAnalysisByUser } = require("../utils/dataStore");

const router = express.Router();

const uploadDirectory = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDirectory),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() !== ".txt") {
      return cb(new Error("Only .txt log files are allowed."));
    }
    cb(null, true);
  }
});

router.post("/upload", authMiddleware, upload.single("logFile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a .txt log file." });
    }

    const fileContent = fs.readFileSync(req.file.path, "utf-8");
    const result = analyzeLogs(fileContent);

    const analysis = await createAnalysis({
      user: req.user.id,
      fileName: req.file.originalname,
      ...result
    });

    res.status(201).json({
      message: "Log file analyzed successfully.",
      analysis
    });
  } catch (error) {
    res.status(500).json({ message: "Log analysis failed.", error: error.message });
  } finally {
    if (req.file?.path) {
      fs.unlink(req.file.path, () => {});
    }
  }
});

router.get("/dashboard", authMiddleware, async (req, res) => {
  try {
    const latestAnalysis = await findLatestAnalysisByUser(req.user.id);

    res.json({
      analysis: latestAnalysis,
      hasData: Boolean(latestAnalysis)
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load dashboard.", error: error.message });
  }
});

module.exports = router;
