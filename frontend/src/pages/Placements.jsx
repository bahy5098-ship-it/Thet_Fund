import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import client from '../api/client';

const STATUSES = ['Pending', 'Approved', 'Active', 'Completed', 'Cancelled'];

export default function Placements() {
  const [placements, setPlacements] = useState([]);
  const [interns, setInterns] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ intern_id: '', opportunity_id: '', supervisor: '', start_date: '', end_date: '' });

  async function load() {
    setLoading(true);
    const [pRes, iRes, oRes] = await Promise.all([
      client.get('/placements'),
      client.get('/interns'),
      client.get('/opportunities'),
    ]);
    setPlacements(pRes.data);
    setInterns(iRes.data);
    setOpportunities(oRes.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await client.post('/placements', form);
    setShowForm(false);
    setForm({ intern_id: '', opportunity_id: '', supervisor: '', start_date: '', end_date: '' });
    load();
  }

  async function updateStatus(id, status) {
    await client.put(`/placements/${id}`, { status });
    load();
  }

  return (
    <Layout title="Placements">
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-medium rounded-xl px-4 py-2.5 focus-ring">
          <Plus size={16} /> Create Placement
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-black/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand text-ink/60 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Intern</th>
              <th className="text-left px-5 py-3 font-medium">Opportunity</th>
              <th className="text-left px-5 py-3 font-medium">Supervisor</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-right px-5 py-3 font-medium">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-ink/40">Loading…</td></tr>
            ) : placements.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-ink/40">No placements yet.</td></tr>
            ) : placements.map((p) => (
              <tr key={p.id} className="hover:bg-sand/60 transition-colors">
                <td className="px-5 py-3 font-medium text-ink">{p.intern_name}</td>
                <td className="px-5 py-3 text-ink/70">{p.opportunity_title} <span className="text-ink/40">• {p.organisation}</span></td>
                <td className="px-5 py-3 text-ink/70">{p.supervisor || '—'}</td>
                <td className="px-5 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-5 py-3 text-right">
                  <select
                    value={p.status}
                    onChange={(e) => updateStatus(p.id, e.target.value)}
                    className="rounded-lg border border-black/10 text-xs px-2 py-1.5 focus-ring"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Create Placement</h3>
              <button onClick={() => setShowForm(false)} className="text-ink/40 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <select required value={form.intern_id} onChange={(e) => setForm({ ...form, intern_id: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring">
                <option value="">Select intern</option>
                {interns.map((i) => <option key={i.id} value={i.id}>{i.full_name}</option>)}
              </select>
              <select required value={form.opportunity_id} onChange={(e) => setForm({ ...form, opportunity_id: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring">
                <option value="">Select opportunity</option>
                {opportunities.map((o) => <option key={o.id} value={o.id}>{o.title} — {o.organisation}</option>)}
              </select>
              <input placeholder="Supervisor" value={form.supervisor} onChange={(e) => setForm({ ...form, supervisor: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
                <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              </div>
              <button type="submit" className="w-full bg-teal-900 hover:bg-teal-800 text-white font-medium rounded-xl py-2.5 text-sm focus-ring">Create Placement</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
