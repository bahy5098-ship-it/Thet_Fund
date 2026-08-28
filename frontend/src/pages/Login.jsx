import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { role: 'Administrator', email: 'admin@thetconnect.demo' },
  { role: 'Programme Officer', email: 'officer@thetconnect.demo' },
  { role: 'Institution Officer', email: 'institution@thetconnect.demo' },
  { role: 'Intern', email: 'intern@thetconnect.demo' },
];

export default function Login() {
  const { user, login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await login(email, password);
    if (ok) navigate('/dashboard');
  }

  return (
    <div className="min-h-screen bg-teal-950 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl">
        <div className="hidden md:flex flex-col justify-between bg-teal-900 p-10 text-sand">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gold-500/20">
              <GraduationCap size={22} className="text-gold-400" />
            </div>
            <span className="font-display font-bold text-lg text-white">THET Connect</span>
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold text-white leading-tight">
              Matching skills to opportunity, one placement at a time.
            </h2>
            <p className="mt-4 text-sand/60 text-sm leading-relaxed">
              A prototype internship &amp; skills placement platform — built to demonstrate
              authentication, role-based access, and skills-based opportunity matching.
            </p>
          </div>
          <p className="text-xs text-sand/40">Demonstration project. Not an official THET Fund system.</p>
        </div>

        <div className="bg-white p-10">
          <h1 className="font-display text-2xl font-semibold text-ink">Sign in</h1>
          <p className="mt-1 text-sm text-ink/60">Use one of the demo accounts below or your own credentials.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink/70 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@thetconnect.demo"
                className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm focus-ring focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink/70 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm focus-ring focus:border-teal-700"
              />
            </div>

            {error && <p className="text-sm text-rose-700 bg-rose-50 rounded-lg px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-teal-900 hover:bg-teal-800 text-white font-medium rounded-xl py-2.5 transition-colors disabled:opacity-60 focus-ring"
            >
              {loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-6 border-t border-black/5 pt-4">
            <p className="text-xs font-medium text-ink/50 uppercase tracking-wide mb-2">Demo accounts (password123)</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => setEmail(acc.email)}
                  className="text-left text-xs rounded-lg border border-black/10 px-2.5 py-2 hover:bg-sand transition-colors focus-ring"
                >
                  <span className="block font-medium text-ink">{acc.role}</span>
                  <span className="block text-ink/50">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
