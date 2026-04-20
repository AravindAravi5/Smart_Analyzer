const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/User");
const Analysis = require("../models/Analysis");

const dataDirectory = path.join(__dirname, "..", "data");
const dataFilePath = path.join(dataDirectory, "store.json");

const ensureStore = () => {
  fs.mkdirSync(dataDirectory, { recursive: true });

  if (!fs.existsSync(dataFilePath)) {
    fs.writeFileSync(
      dataFilePath,
      JSON.stringify({ users: [], analyses: [] }, null, 2),
      "utf-8"
    );
  }
};

const readStore = () => {
  ensureStore();
  return JSON.parse(fs.readFileSync(dataFilePath, "utf-8"));
};

const writeStore = (data) => {
  ensureStore();
  fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), "utf-8");
};

const isDatabaseReady = () => mongoose.connection.readyState === 1;

const findUserByEmail = async (email) => {
  if (isDatabaseReady()) {
    return User.findOne({ email });
  }

  const store = readStore();
  return store.users.find((user) => user.email === email.toLowerCase()) || null;
};

const createUser = async ({ name, email, password }) => {
  if (isDatabaseReady()) {
    return User.create({ name, email, password });
  }

  const store = readStore();
  const user = {
    _id: crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    password,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.users.push(user);
  writeStore(store);
  return user;
};

const createAnalysis = async (payload) => {
  if (isDatabaseReady()) {
    return Analysis.create(payload);
  }

  const store = readStore();
  const analysis = {
    _id: crypto.randomUUID(),
    ...payload,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.analyses.push(analysis);
  writeStore(store);
  return analysis;
};

const findLatestAnalysisByUser = async (userId) => {
  if (isDatabaseReady()) {
    return Analysis.findOne({ user: userId }).sort({ createdAt: -1 });
  }

  const store = readStore();
  const userAnalyses = store.analyses
    .filter((analysis) => analysis.user === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return userAnalyses[0] || null;
};

module.exports = {
  findUserByEmail,
  createUser,
  createAnalysis,
  findLatestAnalysisByUser
};
