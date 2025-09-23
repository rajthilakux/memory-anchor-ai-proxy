// server.js (inside memory-anchor-ai-proxy)

const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch"); // make sure installed: npm install node-fetch

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Memory Anchor AI Proxy is running 🚀");
});

// Helper: call DeepSeek API
async function callDeepSeek(prompt) {
  const resp = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "deepseek-chat",   // adjust model if needed
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`DeepSeek API error ${resp.status}: ${text}`);
  }

  const data = await resp.json();
  return data.choices[0].message.content.trim();
}

// Endpoint: Summarize
app.post("/api/summarize", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Missing text" });
    const prompt = `Summarize the following text clearly:\n\n${text}`;
    const result = await callDeepSeek(prompt);
    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint: Rewrite
app.post("/api/rewrite", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Missing text" });
    const prompt = `Rewrite this text for clarity and conciseness:\n\n${text}`;
    const result = await callDeepSeek(prompt);
    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint: Translate
app.post("/api/translate", async (req, res) => {
  try {
    const { text, targetLang = "French" } = req.body;
    if (!text) return res.status(400).json({ error: "Missing text" });
    const prompt = `Translate the following text into ${targetLang}:\n\n${text}`;
    const result = await callDeepSeek(prompt);
    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
