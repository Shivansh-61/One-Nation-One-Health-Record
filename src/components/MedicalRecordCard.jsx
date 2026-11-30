'use client';

import React from 'react';
import { Calendar, Building2, Stethoscope, Eye } from 'lucide-react';

export default function MedicalRecordCard({ record, patientName, onViewDetails }) {
  return (
    <div className="record-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div>
          <span className="badge badge-info" style={{ marginBottom: 8 }}>
            {record.category}
          </span>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.3 }}>
            {record.title}
          </h4>
        </div>
        <span className="badge badge-success">{record.status}</span>
      </div>

      {patientName && (
        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary)' }}>
          Patient: {patientName} ({record.patientId})
        </div>
      )}

      <div className="record-card-meta">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Stethoscope size={14} /> {record.doctorName}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Calendar size={14} /> {record.date}
        </span>
      </div>

      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <Building2 size={14} style={{ flexShrink: 0 }} />
        <span>{record.hospitalName}</span>
      </div>

      <div
        style={{
          background: 'var(--bg-soft-blue)',
          padding: '10px 12px',
          borderRadius: 10,
          fontSize: '0.83rem',
          color: 'var(--text-navy)',
        }}
      >
        <strong>Diagnosis:</strong> {record.diagnosis}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 4 }}>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-light)', fontFamily: 'Courier New, monospace' }}>
          {record.id}
        </span>
        <button
          type="button"
          onClick={() => onViewDetails(record)}
          className="btn btn-soft btn-sm"
        >
          <Eye size={15} />
          View Record Details
        </button>
      </div>
    </div>
  );
}
