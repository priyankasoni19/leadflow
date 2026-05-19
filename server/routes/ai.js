const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const store = require('../models/leads');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function ask(prompt) {
  const msg = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });
  return msg.content[0].text;
}

// POST /api/ai/score/:id  — score a single lead
router.post('/score/:id', async (req, res) => {
  const lead = store.getById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  const prompt = `You are a B2B sales expert. Score and analyze this lead in 3-4 sentences.
Give a score 0-100, explain the main buying signals, and give 1 concrete next action.

Lead: ${lead.fname} ${lead.lname}, ${lead.title} at ${lead.company}
Source: ${lead.source} | Status: ${lead.status} | Current score: ${lead.score}
Notes: ${lead.notes || 'None'}`;

  const response = await ask(prompt);

  // Auto-update score if AI mentions one
  const match = response.match(/\b(\d{1,3})\/100\b|\bscore[:\s]+(\d{1,3})\b/i);
  if (match) {
    const newScore = parseInt(match[1] || match[2]);
    if (newScore >= 0 && newScore <= 100) {
      store.update(lead.id, { score: newScore });
    }
  }

  res.json({ response });
});

// POST /api/ai/pipeline  — analyze full pipeline
router.post('/pipeline', async (req, res) => {
  const leads = store.getAll();
  const summary = leads
    .map(l => `${l.fname} ${l.lname} (${l.title}, ${l.company}): status=${l.status}, score=${l.score}, source=${l.source}`)
    .join('\n');

  const prompt = `You are a B2B sales expert. Analyze this leads pipeline and provide
3 specific, actionable recommendations in 150 words max. Be direct and tactical.\n\nPipeline:\n${summary}`;

  const response = await ask(prompt);
  res.json({ response });
});

// POST /api/ai/outreach/:id  — generate outreach email
router.post('/outreach/:id', async (req, res) => {
  const lead = store.getById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  const prompt = `Write a short personalized sales outreach email (under 100 words) for this lead.
Be warm, specific, and end with a soft CTA.

Lead: ${lead.fname} ${lead.lname}, ${lead.title} at ${lead.company}
Source: ${lead.source}
Notes: ${lead.notes || 'None'}`;

  const response = await ask(prompt);
  res.json({ response });
});

// POST /api/ai/ask  — free-form question
router.post('/ask', async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ error: 'question is required' });

  const leads = store.getAll();
  const summary = leads
    .map(l => `${l.fname} ${l.lname} (${l.title}, ${l.company}): status=${l.status}, score=${l.score}, source=${l.source}, notes=${l.notes || 'none'}`)
    .join('\n');

  const prompt = `You are a B2B sales assistant. Answer this question based on the leads data below.
Be concise and actionable (max 150 words).\n\nQuestion: ${question}\n\nLeads data:\n${summary}`;

  const response = await ask(prompt);
  res.json({ response });
});

module.exports = router;
