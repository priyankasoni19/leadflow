const { v4: uuidv4 } = require('uuid');

// In-memory store — replace with MongoDB/PostgreSQL in production
let leads = [
  {
    id: uuidv4(),
    fname: 'Sarah', lname: 'Johnson',
    email: 'sarah.j@techcorp.com', phone: '+1 415 555 0101',
    company: 'TechCorp', title: 'CTO',
    source: 'LinkedIn', status: 'qualified', score: 88,
    notes: 'Met at SaaStr. Very interested in enterprise plan.',
    added: '2024-05-01',
  },
  {
    id: uuidv4(),
    fname: 'Marcus', lname: 'Webb',
    email: 'mwebb@finova.io', phone: '+1 628 555 0172',
    company: 'Finova', title: 'VP Product',
    source: 'Referral', status: 'contacted', score: 72,
    notes: 'Referred by David. Looking to replace existing CRM.',
    added: '2024-05-03',
  },
  {
    id: uuidv4(),
    fname: 'James', lname: "O'Brien",
    email: 'jobs@nextstep.ai', phone: '+1 213 555 0143',
    company: 'NextStep AI', title: 'CEO',
    source: 'Cold email', status: 'converted', score: 95,
    notes: 'Closed deal — annual contract signed.',
    added: '2024-04-20',
  },
];

const getAll = () => leads;
const getById = (id) => leads.find(l => l.id === id);
const create = (data) => {
  const lead = { id: uuidv4(), ...data, added: new Date().toISOString().split('T')[0] };
  leads.unshift(lead);
  return lead;
};
const update = (id, data) => {
  const idx = leads.findIndex(l => l.id === id);
  if (idx === -1) return null;
  leads[idx] = { ...leads[idx], ...data, id };
  return leads[idx];
};
const remove = (id) => {
  const idx = leads.findIndex(l => l.id === id);
  if (idx === -1) return false;
  leads.splice(idx, 1);
  return true;
};

module.exports = { getAll, getById, create, update, remove };
