const express = require('express');
const router = express.Router();
const store = require('../models/leads');

// GET /api/leads
router.get('/', (req, res) => {
  let leads = store.getAll();
  const { status, search } = req.query;
  if (status && status !== 'all') leads = leads.filter(l => l.status === status);
  if (search) {
    const q = search.toLowerCase();
    leads = leads.filter(l =>
      `${l.fname} ${l.lname}`.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q)
    );
  }
  res.json(leads);
});

// GET /api/leads/:id
router.get('/:id', (req, res) => {
  const lead = store.getById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json(lead);
});

// POST /api/leads
router.post('/', (req, res) => {
  const { fname, lname, email, company } = req.body;
  if (!fname || !lname || !email || !company) {
    return res.status(400).json({ error: 'fname, lname, email, and company are required' });
  }
  const lead = store.create({
    ...req.body,
    score: req.body.score ?? Math.floor(Math.random() * 40) + 40,
  });
  res.status(201).json(lead);
});

// PUT /api/leads/:id
router.put('/:id', (req, res) => {
  const lead = store.update(req.params.id, req.body);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json(lead);
});

// DELETE /api/leads/:id
router.delete('/:id', (req, res) => {
  const ok = store.remove(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Lead not found' });
  res.json({ message: 'Lead deleted' });
});

module.exports = router;
