import React from 'react';

export default function StatCard({ label, value, sub, icon: Icon, tone = 'navy' }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon ${tone}`}>
          <Icon size={21} />
        </div>
      )}
    </div>
  );
}
