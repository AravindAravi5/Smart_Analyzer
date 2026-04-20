const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    totalEntries: {
      type: Number,
      default: 0
    },
    errorCount: {
      type: Number,
      default: 0
    },
    warningCount: {
      type: Number,
      default: 0
    },
    anomalyDetected: {
      type: Boolean,
      default: false
    },
    errorRate: {
      type: Number,
      default: 0
    },
    mostFrequentError: {
      type: String,
      default: "No error messages found"
    },
    topRepeatedLines: {
      type: [String],
      default: []
    },
    suggestion: {
      type: String,
      default: "System looks healthy."
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Analysis", analysisSchema);

