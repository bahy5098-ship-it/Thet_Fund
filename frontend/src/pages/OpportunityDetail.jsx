import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Users2 } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import MatchGauge from '../components/MatchGauge';
import client from '../api/client';

export default function OpportunityDetail() {
  const { id } = useParams();
  const [opp, setOpp] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      client.get(`/opportunities/${id}`),
      client.get(`/matching/opportunity/${id}`),
    ]).then(([oppRes, matchRes]) => {
      setOpp(oppRes.data);
      setCandidates(matchRes.data.candidates.slice(0, 5));
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Layout title="Opportunity"><p className="text-ink/50">Loading…</p></Layout>;
  if (!opp) return <Layout title="Opportunity"><p className="text-ink/50">Opportunity not found.</p></Layout>;

  return (
    <Layout title="Opportunity">
      <Link to="/opportunities" className="inline-flex items-center gap-1.5 text-sm text-teal-800 hover:underline mb-4">
        <ArrowLeft size={15} /> Back to opportunities
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-card border border-black/5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">{opp.title}</h2>
                <p className="text-sm text-ink/50">{opp.organisation} • {opp.sector}</p>
              </div>
              <StatusBadge status={opp.status} />
            </div>
            <p className="text-sm text-ink/40 flex items-center gap-1 mt-3"><MapPin size={13} /> {opp.location || 'Location TBD'}</p>
            <p className="mt-4 text-sm text-ink/70 leading-relaxed">{opp.description}</p>
            <dl className="grid grid-cols-2 gap-4 mt-5 text-sm">
              <div><dt className="text-ink/40">Positions</dt><dd className="font-medium text-ink">{opp.positions}</dd></div>
              <div><dt className="text-ink/40">Application Deadline</dt><dd className="font-medium text-ink">{opp.deadline ? new Date(opp.deadline).toLocaleDateString() : '—'}</dd></div>
            </dl>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-card border border-black/5">
            <h3 className="font-display font-semibold text-ink mb-3">Required Skills</h3>
            <div className="flex flex-wrap gap-2">
              {opp.required_skills.map((s) => (
                <span key={s.id} className="text-xs bg-teal-100 text-teal-800 rounded-full px-3 py-1">{s.name}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-black/5 h-fit">
          <div className="flex items-center gap-2 mb-4">
            <Users2 size={18} className="text-gold-500" />
            <h3 className="font-display font-semibold text-ink">Top Candidate Interns</h3>
          </div>
          <div className="space-y-4">
            {candidates.length === 0 ? <p className="text-sm text-ink/40">No candidates to match yet.</p> : candidates.map((c) => (
              <div key={c.intern.id} className="flex items-center gap-3 border border-black/5 rounded-xl p-3">
                <MatchGauge score={c.score} size={56} strokeWidth={6} showLabel={false} />
                <div className="min-w-0">
                  <Link to={`/interns/${c.intern.id}`} className="font-medium text-sm text-teal-800 hover:underline block truncate">{c.intern.full_name}</Link>
                  <p className="text-xs text-ink/50 truncate">{c.matchedCount}/{c.requiredCount} skills matched</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
