'use client';

import React from 'react';
import { User, ShieldCheck, ShieldAlert, Lock, MapPin, Droplets } from 'lucide-react';

export default function PatientCard({
  patient,
  consentStatus = 'None',
  onViewRecords,
  onRequestConsent,
}) {
  const isApproved = consentStatus === 'Approved';
  const isPending = consentStatus === 'Pending';

  return (
    <div className="record-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'var(--bg-soft-blue)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            <User size={21} />
          </div>
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{patient.name}</h4>
            <div style={{ fontSize: '0.78rem', fontFamily: 'Courier New, monospace', color: 'var(--primary)', fontWeight: 600 }}>
              ABHA: {patient.abhaId}
            </div>
          </div>
        </div>

        {isApproved ? (
          <span className="badge badge-success">
            <ShieldCheck size={13} /> Consent Active
          </span>
        ) : isPending ? (
          <span className="badge badge-warning">
            <ShieldAlert size={13} /> Pending Approval
          </span>
        ) : (
          <span className="badge badge-neutral">
            <Lock size={13} /> Consent Required
          </span>
        )}
      </div>

      <div className="record-card-meta">
        <span>
          {patient.age} yrs • {patient.gender}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Droplets size={13} /> {patient.bloodGroup}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <MapPin size={13} /> {patient.city}
        </span>
      </div>

      <div style={{ fontSize: '0.82rem', color: 'var(--text-body)' }}>
        <strong>Conditions:</strong>{' '}
        {patient.chronicConditions?.length ? patient.chronicConditions.join(', ') : 'None recorded'}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
        {isApproved ? (
          <button
            type="button"
            onClick={() => onViewRecords && onViewRecords(patient)}
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
          >
            Open Patient Chart
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onRequestConsent && onRequestConsent(patient)}
            disabled={isPending}
            className="btn btn-outline btn-sm"
            style={{ flex: 1 }}
          >
            {isPending ? 'Awaiting Patient Consent' : 'Request Consent Access'}
          </button>
        )}
      </div>
    </div>
  );
}
