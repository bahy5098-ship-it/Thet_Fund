import React, { useEffect, useState } from 'react';
import {
  Users, Activity, Briefcase, Building2, CheckCircle2, Clock,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
} from 'recharts';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import client from '../api/client';

const PIE_COLORS = ['#155048', '#C99A45', '#1C6459', '#B57B2E', '#0A2E2C', '#D9AE64'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Dashboard"><p className="text-ink/50">Loading dashboard…</p></Layout>;
  if (!data) return <Layout title="Dashboard"><p className="text-ink/50">Could not load dashboard data.</p></Layout>;

  const { stats, charts, recent_activities } = data;

  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <StatCard label="Total Interns" value={stats.total_interns} icon={Users} accent />
        <StatCard label="Active Internships" value={stats.active_internships} icon={Activity} />
        <StatCard label="Available Opportunities" value={stats.available_opportunities} icon={Briefcase} />
        <StatCard label="Partner Institutions" value={stats.partner_institutions} icon={Building2} />
        <StatCard label="Completed" value={stats.completed_internships} icon={CheckCircle2} />
        <StatCard label="Pending Placements" value={stats.pending_placements} icon={Clock} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-card border border-black/5">
          <h3 className="font-display font-semibold text-ink mb-4">Interns by Institution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.interns_by_institution} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E4DB" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#155048" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card border border-black/5">
          <h3 className="font-display font-semibold text-ink mb-4">Internship Status</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={charts.internship_status} dataKey="value" nameKey="label" innerRadius={55} outerRadius={85} paddingAngle={2}>
                {charts.internship_status.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card border border-black/5">
          <h3 className="font-display font-semibold text-ink mb-4">Opportunities by Sector</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.opportunities_by_sector} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E7E4DB" />
              <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
              <YAxis type="category" dataKey="label" tick={{ fontSize: 11 }} width={100} />
              <Tooltip />
              <Bar dataKey="value" fill="#C99A45" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card border border-black/5">
          <h3 className="font-display font-semibold text-ink mb-4">Monthly Placements</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={charts.monthly_placements}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E4DB" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#1C6459" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-card border border-black/5">
        <h3 className="font-display font-semibold text-ink mb-4">Recent Activity</h3>
        {recent_activities.length === 0 ? (
          <p className="text-sm text-ink/50">No recent activity yet.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {recent_activities.map((a, i) => (
              <li key={i} className="py-2.5 flex items-center justify-between text-sm">
                <span className="text-ink/80">{a.description}</span>
                <span className="text-ink/40 text-xs">{new Date(a.ts).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
}
