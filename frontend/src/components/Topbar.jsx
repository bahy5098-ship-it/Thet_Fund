import React from 'react';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  admin: 'Administrator',
  officer: 'Programme Officer',
  institution: 'Institution Officer',
  intern: 'Intern',
};

export default function Topbar({ title }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-black/5 bg-white/70 backdrop-blur sticky top-0 z-10">
      <h1 className="text-xl font-display font-semibold text-ink">{title}</h1>
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 text-sm text-ink/70">
          <div className="p-1.5 rounded-full bg-teal-100">
            <User size={16} className="text-teal-800" />
          </div>
          <div className="leading-tight">
            <p className="font-medium text-ink">{user?.name}</p>
            <p className="text-xs text-ink/50">{ROLE_LABELS[user?.role] || user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-rose-700 transition-colors focus-ring rounded-lg px-2 py-1.5"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </header>
  );
}
