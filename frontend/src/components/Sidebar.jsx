import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Briefcase, Building2, Handshake,
  Sparkles, Wrench, FileBarChart, UserCog, GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'officer', 'institution', 'intern'] },
  { to: '/interns', label: 'Interns', icon: Users, roles: ['admin', 'officer', 'institution'] },
  { to: '/opportunities', label: 'Opportunities', icon: Briefcase, roles: ['admin', 'officer', 'intern'] },
  { to: '/institutions', label: 'Institutions', icon: Building2, roles: ['admin', 'officer'] },
  { to: '/placements', label: 'Placements', icon: Handshake, roles: ['admin', 'officer'] },
  { to: '/matching', label: 'Matching', icon: Sparkles, roles: ['admin', 'officer', 'intern'] },
  { to: '/skills', label: 'Skills', icon: Wrench, roles: ['admin', 'officer'] },
  { to: '/reports', label: 'Reports', icon: FileBarChart, roles: ['admin', 'officer'] },
  { to: '/users', label: 'Users', icon: UserCog, roles: ['admin'] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const items = ITEMS.filter((i) => i.roles.includes(user?.role));

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-teal-950 text-sand min-h-screen">
      <div className="flex items-center gap-2 px-6 py-6">
        <div className="p-2 rounded-xl bg-gold-500/20">
          <GraduationCap size={22} className="text-gold-400" />
        </div>
        <div>
          <p className="font-display font-bold text-lg leading-tight text-white">THET Connect</p>
          <p className="text-[11px] text-sand/50 tracking-wide">Prototype demo</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors focus-ring ${
                isActive ? 'bg-teal-800 text-white' : 'text-sand/70 hover:bg-teal-900 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-5 text-[11px] text-sand/40 border-t border-white/10">
        Demonstration prototype only.<br />Not an official THET Fund system.
      </div>
    </aside>
  );
}
