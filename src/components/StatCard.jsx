import React from 'react';

export default function StatCard({
  label,
  value,
  trend,
  positive = false,
  icon: Icon,
  tone = 'blue',
}) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {trend && (
          <div className={`stat-trend ${positive ? 'positive' : ''}`}>{trend}</div>
        )}
      </div>
      {Icon && (
        <div className={`stat-icon-wrap ${tone}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
