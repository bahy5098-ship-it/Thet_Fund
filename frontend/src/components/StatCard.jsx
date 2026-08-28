import React from 'react';

export default function StatCard({ label, value, icon: Icon, accent = false }) {
  return (
    <div className={`rounded-2xl p-5 shadow-card border ${accent ? 'bg-teal-900 border-teal-900 text-sand' : 'bg-white border-black/5'}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-medium uppercase tracking-wide ${accent ? 'text-gold-100' : 'text-teal-700/70'}`}>{label}</p>
          <p className={`mt-2 text-3xl font-display font-semibold tabular-nums ${accent ? 'text-white' : 'text-ink'}`}>{value}</p>
        </div>
        {Icon && (
          <div className={`p-2 rounded-xl ${accent ? 'bg-white/10' : 'bg-gold-100'}`}>
            <Icon size={20} className={accent ? 'text-gold-400' : 'text-gold-500'} />
          </div>
        )}
      </div>
    </div>
  );
}
