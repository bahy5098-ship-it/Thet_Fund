import React from 'react';

const TONES = {
  // Intern / general statuses
  Registered: 'bg-slate-100 text-slate-700',
  'Pending Placement': 'bg-amber-100 text-amber-800',
  Placed: 'bg-teal-100 text-teal-800',
  Active: 'bg-emerald-100 text-emerald-800',
  Completed: 'bg-indigo-100 text-indigo-800',
  Cancelled: 'bg-rose-100 text-rose-700',
  // Opportunity statuses
  Open: 'bg-emerald-100 text-emerald-800',
  'Closing Soon': 'bg-amber-100 text-amber-800',
  Closed: 'bg-slate-100 text-slate-600',
  Filled: 'bg-indigo-100 text-indigo-800',
  // Placement statuses
  Pending: 'bg-amber-100 text-amber-800',
  Approved: 'bg-teal-100 text-teal-800',
  // Institution / user statuses
  active: 'bg-emerald-100 text-emerald-800',
  inactive: 'bg-slate-100 text-slate-600',
};

export default function StatusBadge({ status }) {
  const tone = TONES[status] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tone}`}>
      {status}
    </span>
  );
}
