import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const API = '/api';

const AVATAR_COLORS = [
  { bg: '#E1F5EE', text: '#0F6E56' }, { bg: '#E6F1FB', text: '#185FA5' },
  { bg: '#EEEDFE', text: '#3C3489' }, { bg: '#FAEEDA', text: '#854F0B' },
  { bg: '#FAECE7', text: '#993C1D' }, { bg: '#EAF3DE', text: '#3B6D11' },
];

const STATUSES = ['new', 'qualified', 'contacted', 'converted', 'lost'];
const SOURCES = ['Website', 'LinkedIn', 'Referral', 'Cold email', 'Event', 'Paid ad'];

function getScoreColor(s) {
  if (s >= 80) return '#1D9E75';
  if (s >= 60) return '#BA7517';
  return '#E24B4A';
}

function StatusBadge({ status }) {
  const cls = { new: 'badge-new', qualified: 'badge-qualified', contacted: 'badge-contacted', converted: 'badge-converted', lost: 'badge-lost' };
  return <span className={`badge ${cls[status] || 'badge-new'}`}>{status}</span>;
}

function Avatar({ lead, index }) {
  const c = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <div className="avatar" style={{ background: c.bg, color: c.text }}>
      {lead.fname[0]}{lead.lname[0]}
    </div>
  );
}

function ScoreBar({ score }) {
  return (
    <div className="score-bar">
      <div className="score-track">
        <div className="score-fill" style={{ width: `${score}%`, background: getScoreColor(score) }} />
      </div>
      <span className="score-num" style={{ color: getScoreColor(score) }}>{score}</span>
    </div>
  );
}

function AiPanel({ content, loading, title }) {
  if (!loading && !content) return null;
  return (
    <div className="ai-panel">
      <div className="ai-panel-title">✦ {title}</div>
      {loading
        ? <div className="ai-loading"><span /><span /><span /></div>
        : <div className="ai-response" dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br>') }} />
      }
    </div>
  );
}

// ── Lead Form Modal ────────────────────────────────────────────────────────────
function LeadModal({ lead, onClose, onSave }) {
  const blank = { fname: '', lname: '', email: '', phone: '', company: '', title: '', source: 'Website', status: 'new', notes: '' };
  const [form, setForm] = useState(lead ? { ...lead } : blank);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.fname || !form.lname || !form.email || !form.company) {
      alert('Please fill in name, email, and company.'); return;
    }
    onSave(form);
  };

  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span>{lead ? 'Edit lead' : 'Add new lead'}</span>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="form-row">
          <div className="form-group"><label>First name</label><input value={form.fname} onChange={e => set('fname', e.target.value)} placeholder="Jane" /></div>
          <div className="form-group"><label>Last name</label><input value={form.lname} onChange={e => set('lname', e.target.value)} placeholder="Smith" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@acme.com" /></div>
          <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 555 0100" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Company</label><input value={form.company} onChange={e => set('company', e.target.value)} placeholder="Acme Corp" /></div>
          <div className="form-group"><label>Job title</label><input value={form.title} onChange={e => set('title', e.target.value)} placeholder="VP of Engineering" /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Source</label>
            <select value={form.source} onChange={e => set('source', e.target.value)}>
              {SOURCES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group"><label>Notes</label>
          <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} placeholder="Additional context..." />
        </div>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit}>Save lead</button>
        </div>
      </div>
    </div>
  );
}

// ── Lead Detail Modal ──────────────────────────────────────────────────────────
function DetailModal({ lead, index, onClose, onEdit, onDelete, onScoreUpdate }) {
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const scoreLead = async () => {
    setAiLoading(true); setAiText('');
    const res = await fetch(`${API}/ai/score/${lead.id}`, { method: 'POST' });
    const data = await res.json();
    setAiText(data.response);
    setAiLoading(false);
    onScoreUpdate(lead.id);
  };

  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span>{lead.fname} {lead.lname}</span>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="detail-hero">
          <Avatar lead={lead} index={index} />
          <div>
            <div className="detail-name">{lead.fname} {lead.lname}</div>
            <div className="detail-sub">{lead.title} at {lead.company}</div>
          </div>
          <div style={{ marginLeft: 'auto' }}><StatusBadge status={lead.status} /></div>
        </div>
        <div className="detail-grid">
          <div className="metric-card"><div className="metric-label">Email</div><div className="detail-val blue">{lead.email}</div></div>
          <div className="metric-card"><div className="metric-label">Phone</div><div className="detail-val">{lead.phone || '—'}</div></div>
          <div className="metric-card"><div className="metric-label">Source</div><div className="detail-val">{lead.source}</div></div>
          <div className="metric-card"><div className="metric-label">Score</div><div className="detail-score" style={{ color: getScoreColor(lead.score) }}>{lead.score}</div></div>
        </div>
        {lead.notes && <p className="detail-notes">{lead.notes}</p>}
        <AiPanel content={aiText} loading={aiLoading} title="AI score & recommendation" />
        <div className="modal-actions" style={{ marginTop: 16 }}>
          <button className="btn-ai" onClick={scoreLead}>✦ AI score</button>
          <button className="btn-secondary" onClick={onEdit}>Edit</button>
          <button className="btn-danger" onClick={() => { if(window.confirm('Delete this lead?')) onDelete(lead.id); }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [leads, setLeads] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [detailLead, setDetailLead] = useState(null);

  // AI states
  const [pipelineAi, setPipelineAi] = useState({ text: '', loading: false });
  const [outreachAi, setOutreachAi] = useState({ text: '', loading: false });
  const [questionAi, setQuestionAi] = useState({ text: '', loading: false });
  const [selectedOutreachId, setSelectedOutreachId] = useState('');
  const [aiQuestion, setAiQuestion] = useState('');

  const fetchLeads = useCallback(async () => {
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('status', filter);
    if (search) params.set('search', search);
    const res = await fetch(`${API}/leads?${params}`);
    const data = await res.json();
    setLeads(data);
  }, [filter, search]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const saveLead = async (form) => {
    if (editLead) {
      await fetch(`${API}/leads/${editLead.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    } else {
      await fetch(`${API}/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    }
    setShowAdd(false); setEditLead(null);
    fetchLeads();
  };

  const deleteLead = async (id) => {
    await fetch(`${API}/leads/${id}`, { method: 'DELETE' });
    setDetailLead(null); fetchLeads();
  };

  const metrics = {
    total: leads.length,
    qualified: leads.filter(l => l.status === 'qualified').length,
    converted: leads.filter(l => l.status === 'converted').length,
    avg: leads.length ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length) : 0,
  };

  const stageCounts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: leads.filter(l => l.status === s).length }), {});
  const stageColors = { new: '#378ADD', qualified: '#1D9E75', contacted: '#BA7517', converted: '#639922', lost: '#E24B4A' };
  const maxCount = Math.max(...Object.values(stageCounts), 1);

  const sourceCounts = leads.reduce((acc, l) => { acc[l.source] = (acc[l.source] || 0) + 1; return acc; }, {});
  const sortedSources = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]);
  const srcColors = ['#1D9E75', '#5DCAA5', '#185FA5', '#534AB7', '#D85A30', '#BA7517'];

  const analyzePipeline = async () => {
    setPipelineAi({ text: '', loading: true });
    const res = await fetch(`${API}/ai/pipeline`, { method: 'POST' });
    const data = await res.json();
    setPipelineAi({ text: data.response, loading: false });
  };

  const generateOutreach = async () => {
    if (!selectedOutreachId) { alert('Select a lead first.'); return; }
    setOutreachAi({ text: '', loading: true });
    const res = await fetch(`${API}/ai/outreach/${selectedOutreachId}`, { method: 'POST' });
    const data = await res.json();
    setOutreachAi({ text: data.response, loading: false });
  };

  const askAI = async () => {
    if (!aiQuestion.trim()) return;
    setQuestionAi({ text: '', loading: true });
    const res = await fetch(`${API}/ai/ask`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: aiQuestion }) });
    const data = await res.json();
    setQuestionAi({ text: data.response, loading: false });
  };

  const detailIndex = detailLead ? leads.findIndex(l => l.id === detailLead.id) : 0;

  return (
    <div className="app">
      <header className="header">
        <div className="logo"><span className="logo-dot" />LeadFlow</div>
        <nav className="nav">
          {['dashboard', 'leads', 'ai'].map(t => (
            <button key={t} className={`nav-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
              {t === 'ai' ? 'AI Insights' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </nav>
        <button className="btn-primary" onClick={() => { setEditLead(null); setShowAdd(true); }}>+ Add Lead</button>
      </header>

      <main className="main">

        {/* ── Dashboard ── */}
        {tab === 'dashboard' && (
          <>
            <div className="metrics-grid">
              <div className="metric-card"><div className="metric-label">Total Leads</div><div className="metric-value">{metrics.total}</div></div>
              <div className="metric-card"><div className="metric-label">Qualified</div><div className="metric-value">{metrics.qualified}</div></div>
              <div className="metric-card"><div className="metric-label">Converted</div><div className="metric-value">{metrics.converted}</div></div>
              <div className="metric-card"><div className="metric-label">Avg Score</div><div className="metric-value">{metrics.avg}</div></div>
            </div>
            <div className="funnel-wrap">
              <div className="card">
                <div className="card-title">Lead funnel</div>
                {STATUSES.map(s => (
                  <div className="funnel-stage" key={s}>
                    <span className="funnel-label">{s.charAt(0).toUpperCase() + s.slice(1)}</span>
                    <div className="funnel-track"><div className="funnel-fill" style={{ width: `${(stageCounts[s] / maxCount) * 100}%`, background: stageColors[s] }} /></div>
                    <span className="funnel-count">{stageCounts[s]}</span>
                  </div>
                ))}
              </div>
              <div className="card">
                <div className="card-title">Source breakdown</div>
                {sortedSources.map(([src, cnt], i) => (
                  <div className="funnel-stage" key={src}>
                    <span className="funnel-label" style={{ fontSize: 12 }}>{src}</span>
                    <div className="funnel-track"><div className="funnel-fill" style={{ width: `${(cnt / sortedSources[0][1]) * 100}%`, background: srcColors[i % srcColors.length] }} /></div>
                    <span className="funnel-count">{cnt}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="table-card">
              <div className="table-header"><span className="card-title">Recent leads</span><button className="btn-link" onClick={() => setTab('leads')}>View all →</button></div>
              <table className="table">
                <thead><tr><th>Name</th><th>Company</th><th>Score</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {leads.slice(0, 5).map((l, i) => (
                    <tr key={l.id}>
                      <td><div className="name-cell"><Avatar lead={l} index={i} /><div><div className="lead-name">{l.fname} {l.lname}</div><div className="lead-email">{l.email}</div></div></div></td>
                      <td>{l.company}</td>
                      <td><ScoreBar score={l.score} /></td>
                      <td><StatusBadge status={l.status} /></td>
                      <td><button className="btn-link" onClick={() => setDetailLead(l)}>View</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── Leads ── */}
        {tab === 'leads' && (
          <>
            <div className="leads-toolbar">
              <div className="filters">
                {['all', ...STATUSES].map(s => (
                  <button key={s} className={`filter-btn${filter === s ? ' active' : ''}`} onClick={() => setFilter(s)}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
              <input className="search-input" placeholder="🔍  Search leads..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="table-card">
              <table className="table">
                <thead><tr><th>Name</th><th>Company</th><th>Source</th><th>Score</th><th>Status</th><th>Added</th><th></th></tr></thead>
                <tbody>
                  {leads.length === 0
                    ? <tr><td colSpan={7} className="empty">No leads found</td></tr>
                    : leads.map((l, i) => (
                      <tr key={l.id}>
                        <td><div className="name-cell"><Avatar lead={l} index={i} /><div><div className="lead-name">{l.fname} {l.lname}</div><div className="lead-email">{l.email}</div></div></div></td>
                        <td>{l.company}<div className="lead-email">{l.title}</div></td>
                        <td><span className="source-tag">{l.source}</span></td>
                        <td><ScoreBar score={l.score} /></td>
                        <td><StatusBadge status={l.status} /></td>
                        <td className="date-cell">{l.added}</td>
                        <td><button className="btn-link" onClick={() => setDetailLead(l)}>View →</button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── AI Insights ── */}
        {tab === 'ai' && (
          <>
            <div className="ai-grid">
              <div className="card">
                <div className="card-title">Pipeline analysis</div>
                <p className="card-desc">Analyze your entire pipeline and get strategic recommendations.</p>
                <button className="btn-primary" onClick={analyzePipeline} style={{ width: '100%', justifyContent: 'center' }}>✦ Analyze pipeline</button>
                <AiPanel content={pipelineAi.text} loading={pipelineAi.loading} title="Pipeline analysis" />
              </div>
              <div className="card">
                <div className="card-title">Generate outreach</div>
                <p className="card-desc">Write a personalized email for any lead in your pipeline.</p>
                <select className="form-select" value={selectedOutreachId} onChange={e => setSelectedOutreachId(e.target.value)}>
                  <option value="">Select a lead...</option>
                  {leads.map(l => <option key={l.id} value={l.id}>{l.fname} {l.lname} — {l.company}</option>)}
                </select>
                <button className="btn-primary" onClick={generateOutreach} style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}>✉ Generate outreach</button>
                <AiPanel content={outreachAi.text} loading={outreachAi.loading} title="Outreach email" />
              </div>
            </div>
            <div className="card" style={{ marginTop: 16 }}>
              <div className="card-title">Ask about your pipeline</div>
              <div className="ask-row">
                <input className="search-input" style={{ flex: 1 }} placeholder="e.g. Which leads should I prioritize this week?" value={aiQuestion} onChange={e => setAiQuestion(e.target.value)} onKeyDown={e => e.key === 'Enter' && askAI()} />
                <button className="btn-primary" onClick={askAI}>Ask →</button>
              </div>
              <AiPanel content={questionAi.text} loading={questionAi.loading} title="Answer" />
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      {(showAdd || editLead) && (
        <LeadModal lead={editLead} onClose={() => { setShowAdd(false); setEditLead(null); }} onSave={saveLead} />
      )}
      {detailLead && (
        <DetailModal
          lead={detailLead}
          index={detailIndex}
          onClose={() => setDetailLead(null)}
          onEdit={() => { setEditLead(detailLead); setDetailLead(null); setShowAdd(true); }}
          onDelete={deleteLead}
          onScoreUpdate={async (id) => {
            await fetchLeads();
            const updated = leads.find(l => l.id === id);
            if (updated) setDetailLead(updated);
          }}
        />
      )}
    </div>
  );
}
