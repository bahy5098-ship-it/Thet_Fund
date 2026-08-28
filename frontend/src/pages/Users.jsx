import React, { useEffect, useState } from 'react';
import { Plus, X, UserCog } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import client from '../api/client';

const ROLES = ['admin', 'officer', 'institution', 'intern'];
const ROLE_LABELS = { admin: 'Administrator', officer: 'Programme Officer', institution: 'Institution Officer', intern: 'Intern' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'officer' });

  async function load() {
    setLoading(true);
    const res = await client.get('/users');
    setUsers(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await client.post('/users', form);
    setShowForm(false);
    setForm({ name: '', email: '', password: '', role: 'officer' });
    load();
  }

  async function toggleStatus(u) {
    await client.put(`/users/${u.id}`, { name: u.name, role: u.role, status: u.status === 'active' ? 'inactive' : 'active' });
    load();
  }

  return (
    <Layout title="Users &amp; Roles">
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-medium rounded-xl px-4 py-2.5 focus-ring">
          <Plus size={16} /> Add User
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-black/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand text-ink/60 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Name</th>
              <th className="text-left px-5 py-3 font-medium">Role</th>
              <th className="text-left px-5 py-3 font-medium">Last Login</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-right px-5 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-ink/40">Loading…</td></tr>
            ) : users.map((u) => (
              <tr key={u.id} className="hover:bg-sand/60">
                <td className="px-5 py-3">
                  <p className="font-medium text-ink">{u.name}</p>
                  <p className="text-xs text-ink/40">{u.email}</p>
                </td>
                <td className="px-5 py-3 text-ink/70">{ROLE_LABELS[u.role] || u.role}</td>
                <td className="px-5 py-3 text-ink/50 text-xs">{u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'}</td>
                <td className="px-5 py-3"><StatusBadge status={u.status} /></td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => toggleStatus(u)} className="text-xs font-medium text-teal-800 hover:underline">
                    {u.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2"><UserCog size={18} /> Add User</h3>
              <button onClick={() => setShowForm(false)} className="text-ink/40 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <input required type="password" placeholder="Temporary password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring" />
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm focus-ring">
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
              <button type="submit" className="w-full bg-teal-900 hover:bg-teal-800 text-white font-medium rounded-xl py-2.5 text-sm focus-ring">Create User</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
