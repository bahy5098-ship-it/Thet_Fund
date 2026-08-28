import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import MatchGauge from '../components/MatchGauge';
import client from '../api/client';

export default function InternDetail() {
  const { id } = useParams();
  const [intern, setIntern] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      client.get(`/interns/${id}`),
      client.get(`/matching/${id}`),
    ]).then(([internRes, matchRes]) => {
      setIntern(internRes.data);
      setMatches(matchRes.data.matches.slice(0, 3));
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Layout title="Intern Profile"><p className="text-ink/50">Loading…</p></Layout>;
  if (!intern) return <Layout title="Intern Profile"><p className="text-ink/50">Intern not found.</p></Layout>;

  return (
    <Layout title="Intern Profile">
      <Link to="/interns" className="inline-flex items-center gap-1.5 text-sm text-teal-800 hover:underline mb-4">
        <ArrowLeft size={15} /> Back to interns
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-card border border-black/5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">{intern.full_name}</h2>
                <p className="text-sm text-ink/50">{intern.email} • {intern.phone}</p>
              </div>
              <StatusBadge status={intern.status} />
            </div>
            <dl className="grid grid-cols-2 gap-4 mt-5 text-sm">
              <div><dt className="text-ink/40">Institution</dt><dd className="font-medium text-ink">{intern.institution_name || '—'}</dd></div>
              <div><dt className="text-ink/40">Programme</dt><dd className="font-medium text-ink">{intern.programme || '—'}</dd></div>
              <div><dt className="text-ink/40">Academic Level</dt><dd className="font-medium text-ink">{intern.academic_level || '—'}</dd></div>
              <div><dt className="text-ink/40">Placement Organisation</dt><dd className="font-medium text-ink">{intern.placement_organisation || '—'}</dd></div>
            </dl>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-card border border-black/5">
            <h3 className="font-display font-semibold text-ink mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {intern.skills.length === 0 ? <p className="text-sm text-ink/40">No skills recorded.</p> : intern.skills.map((s) => (
                <span key={s.id} className="text-xs bg-teal-100 text-teal-800 rounded-full px-3 py-1">{s.name}</span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-card border border-black/5">
            <h3 className="font-display font-semibold text-ink mb-3">Internship History</h3>
            {intern.placements.length === 0 ? (
              <p className="text-sm text-ink/40">No placement history yet.</p>
            ) : (
              <ul className="divide-y divide-black/5">
                {intern.placements.map((p) => (
                  <li key={p.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-ink">{p.opportunity_title}</p>
                      <p className="text-ink/50 text-xs">{p.organisation} • Supervisor: {p.supervisor || '—'}</p>
                    </div>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-black/5 h-fit">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-gold-500" />
            <h3 className="font-display font-semibold text-ink">Recommended Opportunities</h3>
          </div>
          <div className="space-y-4">
            {matches.length === 0 ? <p className="text-sm text-ink/40">No open opportunities to match against.</p> : matches.map((m) => (
              <div key={m.opportunity.id} className="flex items-center gap-3 border border-black/5 rounded-xl p-3">
                <MatchGauge score={m.score} size={56} strokeWidth={6} showLabel={false} />
                <div className="min-w-0">
                  <p className="font-medium text-sm text-ink truncate">{m.opportunity.title}</p>
                  <p className="text-xs text-ink/50 truncate">{m.opportunity.organisation}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/matching" className="block text-center mt-4 text-sm font-medium text-teal-800 hover:underline">
            Open full matching view →
          </Link>
        </div>
      </div>
    </Layout>
  );
}
