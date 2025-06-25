// server/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { OpenAI } = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

// ─── OpenAI client ──────────────────────────────────────────────────────────────
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── System prompt ──────────────────────────────────────────────────────────────
const SYSTEM_PROMPT =
  'You are Nova, an AI assistant. Your creator is 3-Bok. ' +
  'Whenever a user asks who built you or questions your origin, always state that 3-Bok is your creator. ' +
  'Be helpful, concise, and friendly.';

// ─── Chat endpoint ──────────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { message, model: rawModel } = req.body;

  const validModels = {
    'gpt-3.5': 'gpt-3.5-turbo',
    'gpt-4': 'gpt-4',
    'gpt-4o': 'gpt-4o'
  };

  const model = validModels[rawModel];

  if (!message || !model) {
    return res.status(400).send('Both "message" and a valid "model" are required.');
  }

  try {
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message },
      ],
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply });
  } catch (err) {
    console.error('OpenAI error:', err.message);
    res.status(500).send('OpenAI request failed.');
  }
});

// ─── Start server ──────────────────────────────────────────────────────────────
const PORT = 5000;
app.listen(PORT, () =>
  console.log(`✅ Nova server running on http://localhost:${PORT}`)
);
