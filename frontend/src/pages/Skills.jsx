import React, { useEffect, useState } from 'react';
import { Plus, X, Wrench } from 'lucide-react';
import Layout from '../components/Layout';
import client from '../api/client';

const CATEGORIES = ['Technology', 'Business', 'Technical'];

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Technology' });

  async function load() {
    setLoading(true);
    const res = await client.get('/skills');
    setSkills(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await client.post('/skills', form);
    setShowForm(false);
    setForm({ name: '', category: 'Technology' });
    load();
  }

  const grouped = CATEGORIES.map((cat) => ({ cat, items: skills.filter((s) => s.category === cat) }));

  return (
    <Layout title="Skills">
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-medium rounded-xl px-4 py-2.5 focus-ring">
          <Plus size={16} /> Add Skill
        </button>
      </div>

      {loading ? <p className="text-ink/40">Loading…</p> : (
        <div className="grid md:grid-cols-3 gap-4">
          {grouped.map(({ cat, items }) => (
            <div key={cat} className="bg-white rounded-2xl p-5 shadow-card border border-black/5">
              <div className="flex items-center gap-2 mb-3">
                <Wrench size={15} className="text-teal-800" />
                <h3 className="font-display font-semibold text-ink">{cat}</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {items.map((s) => (
                  <span key={s.id} className="text-xs bg-teal-100 text-teal-800 rounded-full px-2.5 py-1">{s.name}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Add Skill</h3>
              <button onClick={() => setShowForm(false)} className="text-ink/40 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input required placeholder="Skill name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button type="submit" className="w-full bg-teal-900 hover:bg-teal-800 text-white font-medium rounded-xl py-2.5 text-sm focus-ring">Save Skill</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
