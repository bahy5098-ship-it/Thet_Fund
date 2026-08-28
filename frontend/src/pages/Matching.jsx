import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import Layout from '../components/Layout';
import MatchGauge from '../components/MatchGauge';
import client from '../api/client';

export default function Matching() {
  const [interns, setInterns] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    client.get('/interns').then((res) => {
      setInterns(res.data);
      if (res.data.length > 0) setSelectedId(String(res.data[0].id));
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    client.get(`/matching/${selectedId}`).then((res) => setResult(res.data)).finally(() => setLoading(false));
  }, [selectedId]);

  return (
    <Layout title="Opportunity Matching">
      <div className="bg-teal-950 rounded-2xl p-6 mb-6 text-sand">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={18} className="text-gold-400" />
          <h2 className="font-display font-semibold text-white">Skills-based Opportunity Matching</h2>
        </div>
        <p className="text-sm text-sand/60 max-w-2xl">
          Match Score = Matched Skills ÷ Required Skills × 100. Select an intern to see
          how their recorded skills compare against every open opportunity.
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-xs font-medium text-ink/60 mb-1.5">Select intern</label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full sm:w-96 rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm focus-ring"
        >
          {interns.map((i) => <option key={i.id} value={i.id}>{i.full_name} — {i.institution_name || 'No institution'}</option>)}
        </select>
      </div>

      {loading || !result ? (
        <p className="text-ink/50">Calculating matches…</p>
      ) : (
        <div className="grid gap-4">
          {result.matches.map((m) => (
            <div key={m.opportunity.id} className="bg-white rounded-2xl p-5 shadow-card border border-black/5 flex flex-col sm:flex-row sm:items-center gap-4">
              <MatchGauge score={m.score} />
              <div className="flex-1 min-w-0">
                <Link to={`/opportunities/${m.opportunity.id}`} className="font-display font-semibold text-ink hover:underline">{m.opportunity.title}</Link>
                <p className="text-sm text-ink/50">{m.opportunity.organisation} • {m.opportunity.sector}</p>
                <p className="text-xs text-ink/40 mt-1">{m.matchedCount} of {m.requiredCount} required skills matched</p>
              </div>
              <div className="flex sm:flex-col gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-emerald-700"><CheckCircle2 size={13} /> {m.matchedCount} matched</span>
                <span className="inline-flex items-center gap-1 text-rose-600"><XCircle size={13} /> {m.requiredCount - m.matchedCount} missing</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
