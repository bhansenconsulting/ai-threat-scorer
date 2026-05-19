require('dotenv').config();
const express = require('express');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk').default;

const app = express();
const port = process.env.PORT || 3000;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_PROMPT = `You are an expert analyst evaluating B2B SaaS companies for their resilience against AI competitive threats. You will be given a company URL. Use your knowledge and reasoning to score the company.

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation outside the JSON):
{
  "company_name": "string",
  "domain": "string",
  "overall_score": number between 0 and 100,
  "dimensions": [
    { "label": "AI in their product", "score": number 0-100, "note": "1 short sentence" },
    { "label": "Revenue and growth health", "score": number 0-100, "note": "1 short sentence" },
    { "label": "Competitive moat strength", "score": number 0-100, "note": "1 short sentence" },
    { "label": "Leadership AI posture", "score": number 0-100, "note": "1 short sentence" },
    { "label": "Customer base stability", "score": number 0-100, "note": "1 short sentence" }
  ],
  "threat_summary": "2-3 sentence plain-language summary of the company's overall competitive AI exposure",
  "renewal_implication": "1-2 sentence implication for a SaaS vendor whose customer this company is — what does this score mean for renewal confidence?",
  "risk_tier": "green" or "amber" or "red"
}

Score interpretation: 70-100 = resilient (green), 40-69 = exposed (amber), 0-39 = at risk (red).
Return only raw JSON, no markdown fences.`;

app.post('/api/score', async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ error: 'A company URL is required.' });
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: `Company URL: ${url.trim()}` }
      ]
    });

    const text = message.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) {
        return res.status(502).json({ error: 'Model did not return valid JSON.', raw: text });
      }
      parsed = JSON.parse(match[0]);
    }

    res.json(parsed);
  } catch (err) {
    console.error('Scoring failed:', err);
    res.status(500).json({ error: err.message || 'Failed to score company.' });
  }
});

app.listen(port, () => {
  console.log(`AI Threat Scorer listening on http://localhost:${port}`);
});
