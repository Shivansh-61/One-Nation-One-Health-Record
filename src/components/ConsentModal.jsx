'use client';

import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

const AVAILABLE_SCOPES = ['Medical Records', 'Prescriptions', 'Lab Reports'];

export default function ConsentModal({
  isOpen,
  patient,
  defaultScopes = ['Medical Records', 'Lab Reports'],
  onClose,
  onSubmit,
}) {
  const [purpose, setPurpose] = useState(
    'Clinical consultation and continuity of care review'
  );
  const [selectedScopes, setSelectedScopes] = useState(defaultScopes);
  const [error, setError] = useState('');

  if (!isOpen || !patient) return null;

  const toggleScope = (scope) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!purpose.trim()) {
      setError('Please enter a clinical or operational purpose for access.');
      return;
    }
    if (selectedScopes.length === 0) {
      setError('Select at least one health record scope.');
      return;
    }
    setError('');
    onSubmit({
      patientId: patient.id,
      purpose: purpose.trim(),
      scope: selectedScopes,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="abha-mini-icon">
              <ShieldCheck size={19} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem' }}>Request ABHA Consent Access</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Simulated Consent Artefact Request
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div
              style={{
                background: 'var(--bg-soft-blue)',
                border: '1px solid var(--border-light)',
                borderRadius: 12,
                padding: '12px 14px',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{patient.name}</div>
              <div style={{ fontSize: '0.8rem', fontFamily: 'Courier New, monospace', color: 'var(--primary)' }}>
                ABHA ID: {patient.abhaId} • Patient ID: {patient.id}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Requested Data Scopes</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {AVAILABLE_SCOPES.map((scope) => {
                  const checked = selectedScopes.includes(scope);
                  return (
                    <label
                      key={scope}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        padding: '8px 12px',
                        borderRadius: 8,
                        border: `1px solid ${checked ? 'var(--primary)' : 'var(--border-medium)'}`,
                        background: checked ? 'var(--bg-soft-blue)' : '#ffffff',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleScope(scope)}
                      />
                      {scope}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="consent-purpose">
                Purpose of Access
              </label>
              <textarea
                id="consent-purpose"
                rows={3}
                className="form-control"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Explain why patient health record access is required..."
              />
            </div>

            {error && <div className="form-error">{error}</div>}
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Send Consent Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
