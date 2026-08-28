import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, X } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['Registered', 'Pending Placement', 'Placed', 'Active', 'Completed', 'Cancelled'];

export default function Interns() {
  const { user } = useAuth();
  const [interns, setInterns] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', institution_id: '', programme: '', academic_level: '', gender: 'Other', skill_ids: [] });

  const canManage = ['admin', 'officer'].includes(user?.role);

  async function load() {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (status) params.status = status;
    const [internsRes, instRes, skillsRes] = await Promise.all([
      client.get('/interns', { params }),
      client.get('/institutions'),
      client.get('/skills'),
    ]);
    setInterns(internsRes.data);
    setInstitutions(instRes.data);
    setSkills(skillsRes.data);
    setLoading(false);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [search, status]);

  async function handleCreate(e) {
    e.preventDefault();
    await client.post('/interns', form);
    setShowForm(false);
    setForm({ full_name: '', email: '', phone: '', institution_id: '', programme: '', academic_level: '', gender: 'Other', skill_ids: [] });
    load();
  }

  function toggleSkill(id) {
    setForm((f) => ({
      ...f,
      skill_ids: f.skill_ids.includes(id) ? f.skill_ids.filter((s) => s !== id) : [...f.skill_ids, id],
    }));
  }

  return (
    <Layout title="Interns">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search interns by name or email…"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-black/10 text-sm bg-white focus-ring"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-black/10 text-sm px-3 py-2.5 bg-white focus-ring"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {canManage && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-medium rounded-xl px-4 py-2.5 focus-ring"
          >
            <Plus size={16} /> Add Intern
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-black/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand text-ink/60 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Name</th>
              <th className="text-left px-5 py-3 font-medium">Institution</th>
              <th className="text-left px-5 py-3 font-medium">Programme</th>
              <th className="text-left px-5 py-3 font-medium">Skills</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-ink/40">Loading…</td></tr>
            ) : interns.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-ink/40">No interns found.</td></tr>
            ) : interns.map((i) => (
              <tr key={i.id} className="hover:bg-sand/60 transition-colors">
                <td className="px-5 py-3">
                  <Link to={`/interns/${i.id}`} className="font-medium text-teal-800 hover:underline">{i.full_name}</Link>
                  <p className="text-xs text-ink/40">{i.email}</p>
                </td>
                <td className="px-5 py-3 text-ink/70">{i.institution_name || '—'}</td>
                <td className="px-5 py-3 text-ink/70">{i.programme || '—'}</td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {i.skills.slice(0, 3).map((s) => (
                      <span key={s.id} className="text-[11px] bg-teal-100 text-teal-800 rounded-full px-2 py-0.5">{s.name}</span>
                    ))}
                    {i.skills.length > 3 && <span className="text-[11px] text-ink/40">+{i.skills.length - 3}</span>}
                  </div>
                </td>
                <td className="px-5 py-3"><StatusBadge status={i.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Add Intern</h3>
              <button onClick={() => setShowForm(false)} className="text-ink/40 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <select value={form.institution_id} onChange={(e) => setForm({ ...form, institution_id: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring">
                <option value="">Select institution</option>
                {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
              <input placeholder="Programme" value={form.programme} onChange={(e) => setForm({ ...form, programme: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input placeholder="Academic level" value={form.academic_level} onChange={(e) => setForm({ ...form, academic_level: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <div>
                <p className="text-xs font-medium text-ink/60 mb-1.5">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => toggleSkill(s.id)}
                      className={`text-xs rounded-full px-2.5 py-1 border ${form.skill_ids.includes(s.id) ? 'bg-teal-900 text-white border-teal-900' : 'border-black/10 text-ink/60'}`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full bg-teal-900 hover:bg-teal-800 text-white font-medium rounded-xl py-2.5 text-sm focus-ring">Save Intern</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
