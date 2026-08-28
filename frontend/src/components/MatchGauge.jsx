import React from 'react';

// Signature element: a radial "match" gauge used across Matching, Intern, and Opportunity views.
function toneForScore(score) {
  if (score >= 80) return { ring: '#1C6459', text: 'text-teal-800', label: 'Excellent Match' };
  if (score >= 60) return { ring: '#C99A45', text: 'text-gold-500', label: 'Good Match' };
  if (score >= 40) return { ring: '#B57B2E', text: 'text-amber-700', label: 'Moderate Match' };
  return { ring: '#B34C4C', text: 'text-rose-700', label: 'Low Match' };
}

export default function MatchGauge({ score, size = 88, strokeWidth = 8, showLabel = true }) {
  const tone = toneForScore(score);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (Math.min(Math.max(score, 0), 100) / 100) * circumference;

  return (
    <div className="flex items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E7E4DB"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={tone.ring}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono font-semibold text-ink" style={{ fontSize: size * 0.24 }}>
            {score}%
          </span>
        </div>
      </div>
      {showLabel && (
        <div>
          <p className={`text-sm font-semibold ${tone.text}`}>{tone.label}</p>
        </div>
      )}
    </div>
  );
}
