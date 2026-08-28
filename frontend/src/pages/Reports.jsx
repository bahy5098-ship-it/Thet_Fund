import React, { useEffect, useState } from 'react';
import { FileDown } from 'lucide-react';
import Layout from '../components/Layout';
import client from '../api/client';

const REPORTS = [
  { key: 'internships', label: 'Internship Report' },
  { key: 'institutions', label: 'Institution Report' },
  { key: 'skills', label: 'Skills Report' },
  { key: 'placements', label: 'Placement Report' },
];

function toCsv(rows) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(',')];
  rows.forEach((r) => lines.push(headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')));
  return lines.join('\n');
}

export default function Reports() {
  const [active, setActive] = useState('internships');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    client.get(`/reports/${active}`).then((res) => setRows(res.data)).finally(() => setLoading(false));
  }, [active]);

  function download() {
    const csv = toCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const headers = rows[0] ? Object.keys(rows[0]) : [];

  return (
    <Layout title="Reports">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="flex gap-2 flex-wrap">
          {REPORTS.map((r) => (
            <button
              key={r.key}
              onClick={() => setActive(r.key)}
              className={`text-sm font-medium rounded-xl px-4 py-2 border focus-ring ${active === r.key ? 'bg-teal-900 text-white border-teal-900' : 'bg-white text-ink/70 border-black/10'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <button onClick={download} disabled={rows.length === 0} className="sm:ml-auto flex items-center gap-1.5 text-sm font-medium text-teal-800 border border-teal-800/30 rounded-xl px-4 py-2 hover:bg-teal-50 focus-ring disabled:opacity-40">
          <FileDown size={15} /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-black/5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-sand text-ink/60 text-xs uppercase tracking-wide">
            <tr>
              {headers.map((h) => <th key={h} className="text-left px-5 py-3 font-medium whitespace-nowrap">{h.replace(/_/g, ' ')}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {loading ? (
              <tr><td colSpan={headers.length || 1} className="px-5 py-6 text-center text-ink/40">Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={headers.length || 1} className="px-5 py-6 text-center text-ink/40">No data available.</td></tr>
            ) : rows.map((row, i) => (
              <tr key={i} className="hover:bg-sand/60">
                {headers.map((h) => <td key={h} className="px-5 py-2.5 text-ink/70 whitespace-nowrap">{String(row[h] ?? '—')}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
