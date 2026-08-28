import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, X, MapPin, Briefcase } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['Open', 'Closing Soon', 'Closed', 'Filled'];

export default function Opportunities() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', organisation: '', sector: '', description: '', location: '', positions: 1, skill_ids: [] });

  const canManage = ['admin', 'officer'].includes(user?.role);

  async function load() {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (status) params.status = status;
    const [oppRes, skillsRes] = await Promise.all([
      client.get('/opportunities', { params }),
      client.get('/skills'),
    ]);
    setOpportunities(oppRes.data);
    setSkills(skillsRes.data);
    setLoading(false);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [search, status]);

  async function handleCreate(e) {
    e.preventDefault();
    await client.post('/opportunities', form);
    setShowForm(false);
    setForm({ title: '', organisation: '', sector: '', description: '', location: '', positions: 1, skill_ids: [] });
    load();
  }

  function toggleSkill(id) {
    setForm((f) => ({
      ...f,
      skill_ids: f.skill_ids.includes(id) ? f.skill_ids.filter((s) => s !== id) : [...f.skill_ids, id],
    }));
  }

  return (
    <Layout title="Internship Opportunities">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search opportunities by title or organisation…"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-black/10 text-sm bg-white focus-ring"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-black/10 text-sm px-3 py-2.5 bg-white focus-ring">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {canManage && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-medium rounded-xl px-4 py-2.5 focus-ring">
            <Plus size={16} /> Add Opportunity
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p className="text-ink/40 col-span-full">Loading…</p>
        ) : opportunities.length === 0 ? (
          <p className="text-ink/40 col-span-full">No opportunities found.</p>
        ) : opportunities.map((o) => (
          <Link key={o.id} to={`/opportunities/${o.id}`} className="bg-white rounded-2xl p-5 shadow-card border border-black/5 hover:border-teal-700/30 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <div className="p-2 rounded-lg bg-gold-100"><Briefcase size={16} className="text-gold-500" /></div>
              <StatusBadge status={o.status} />
            </div>
            <h3 className="font-display font-semibold text-ink">{o.title}</h3>
            <p className="text-sm text-ink/50">{o.organisation}</p>
            <p className="text-xs text-ink/40 flex items-center gap-1 mt-2"><MapPin size={12} /> {o.location || 'Location TBD'}</p>
            <div className="flex flex-wrap gap-1 mt-3">
              {o.required_skills.slice(0, 3).map((s) => (
                <span key={s.id} className="text-[11px] bg-teal-100 text-teal-800 rounded-full px-2 py-0.5">{s.name}</span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Add Opportunity</h3>
              <button onClick={() => setShowForm(false)} className="text-ink/40 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input required placeholder="Position title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input required placeholder="Organisation" value={form.organisation} onChange={(e) => setForm({ ...form, organisation: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input placeholder="Sector (e.g. IT, Finance)" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input type="number" min={1} placeholder="Number of positions" value={form.positions} onChange={(e) => setForm({ ...form, positions: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <div>
                <p className="text-xs font-medium text-ink/60 mb-1.5">Required skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <button type="button" key={s.id} onClick={() => toggleSkill(s.id)}
                      className={`text-xs rounded-full px-2.5 py-1 border ${form.skill_ids.includes(s.id) ? 'bg-teal-900 text-white border-teal-900' : 'border-black/10 text-ink/60'}`}>
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full bg-teal-900 hover:bg-teal-800 text-white font-medium rounded-xl py-2.5 text-sm focus-ring">Save Opportunity</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
