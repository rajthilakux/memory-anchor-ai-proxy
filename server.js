// server.js (CommonJS - ready for Render)
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
app.use(cors()); // allow requests from extension/popup
app.use(express.json());

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
if (!DEEPSEEK_API_KEY) {
  console.warn('Warning: DEEPSEEK_API_KEY not set in env');
}

app.post('/ai', async (req, res) => {
  try {
    const { action, text } = req.body || {};
    if (!text) return res.status(400).json({ error: 'Missing text' });

    // Only implement summarize for now
    let prompt = text;
    if (action === 'summarize') {
      prompt = `Summarize the following text into a short concise paragraph (2-4 sentences):\n\n${text}`;
    }

    const apiRes = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300
      })
    });

    const json = await apiRes.json();
    // Expected structure similar to OpenAI: choices[0].message.content
    const result = json?.choices?.[0]?.message?.content ?? (json?.result ?? null);

    res.json({ result });
  } catch (err) {
    console.error('AI proxy error', err);
    res.status(500).json({ error: 'AI request failed' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`AI proxy listening on port ${port}`);
});
