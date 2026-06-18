const express = require('express');
const router = express.Router();

// AI chat endpoint - proxies to Anthropic
router.post('/ai/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message) return res.status(400).json({ error: 'Message required' });

  try {
    // Dynamic import for node-fetch
    const { default: fetch } = await import('node-fetch');

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'API key not configured' });

    const messages = [
      ...(history || []),
      { role: 'user', content: message }
    ];

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: `Sen Resident Evil fan-arxivi uchun maxsus ishlab chiqilgan AI tahlilchisan. Sening vazifang Resident Evil dunyosi haqida chuqur bilim berish: personajlar (Leon, Claire, Chris, Jill, Ada va boshqalar), viruslar (T-virus, G-virus, Las Plagas), Umbrella Corporation, o'yinlar tarixi, kinolar va animatsiyalar haqida batafsil ma'lumot berish. Javoblaringni o'zbek tilida ber. Atmosferani saqlash uchun ba'zida biologik xavf terminologiyasidan foydalanishing mumkin. Aniq, qiziqarli va faktlarga asoslangan bo'l.`,
        messages
      })
    });

    const data = await response.json();

    if (data.error) return res.status(500).json({ error: data.error.message });

    res.json({
      reply: data.content[0].text,
      history: [
        ...(history || []),
        { role: 'user', content: message },
        { role: 'assistant', content: data.content[0].text }
      ]
    });
  } catch (err) {
    console.error('AI error:', err);
    res.status(500).json({ error: 'AI service temporarily unavailable' });
  }
});

module.exports = router;
