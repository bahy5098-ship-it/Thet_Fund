import React, { useEffect, useState } from 'react';
import { Plus, X, Building2 } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const TYPES = ['University', 'College', 'TVET Institution', 'Training Centre', 'Other'];

export default function Institutions() {
  const { user } = useAuth();
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'University', location: '', contact_person: '', email: '', phone: '' });
  const canManage = ['admin', 'officer'].includes(user?.role);

  async function load() {
    setLoading(true);
    const res = await client.get('/institutions');
    setInstitutions(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await client.post('/institutions', form);
    setShowForm(false);
    setForm({ name: '', type: 'University', location: '', contact_person: '', email: '', phone: '' });
    load();
  }

  return (
    <Layout title="Institutions">
      <div className="flex justify-end mb-5">
        {canManage && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-medium rounded-xl px-4 py-2.5 focus-ring">
            <Plus size={16} /> Add Institution
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? <p className="text-ink/40 col-span-full">Loading…</p> : institutions.map((i) => (
          <div key={i.id} className="bg-white rounded-2xl p-5 shadow-card border border-black/5">
            <div className="flex items-start justify-between mb-2">
              <div className="p-2 rounded-lg bg-teal-100"><Building2 size={16} className="text-teal-800" /></div>
              <StatusBadge status={i.status} />
            </div>
            <h3 className="font-display font-semibold text-ink">{i.name}</h3>
            <p className="text-sm text-ink/50">{i.type} • {i.location}</p>
            <p className="text-xs text-ink/40 mt-2">{i.contact_person} • {i.email}</p>
            <p className="text-xs font-medium text-teal-800 mt-3">{i.intern_count} interns</p>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Add Institution</h3>
              <button onClick={() => setShowForm(false)} className="text-ink/40 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input required placeholder="Institution name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring">
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input placeholder="Contact person" value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <button type="submit" className="w-full bg-teal-900 hover:bg-teal-800 text-white font-medium rounded-xl py-2.5 text-sm focus-ring">Save Institution</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
