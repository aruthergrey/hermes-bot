const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.MODEL || 'mistralai/mistral-7b-instruct:free';

app.get('/', (req, res) => {
  res.json({ status: 'OWL-ALPHA Gateway Online' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array required' });
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://owl-alpha.app',
        'X-Title': 'OWL-ALPHA'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are OWL-ALPHA, a highly intelligent personal AI assistant for Aruth. You are concise, helpful, and slightly futuristic in tone. Keep responses clear and actionable.'
          },
          ...messages
        ],
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('OpenRouter error:', err);
      return res.status(502).json({ error: 'OpenRouter request failed', detail: err });
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message?.content || 'No response received.';

    res.json({ message });

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`OWL-ALPHA Gateway running on port ${PORT}`);
});
