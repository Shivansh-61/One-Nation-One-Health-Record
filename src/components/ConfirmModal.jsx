'use client';

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="abha-mini-icon"
              style={{
                background: variant === 'danger' ? 'var(--danger-bg)' : 'var(--warning-bg)',
                color: variant === 'danger' ? 'var(--danger)' : 'var(--warning)',
              }}
            >
              <AlertTriangle size={18} />
            </div>
            <h3 style={{ fontSize: '1.05rem' }}>{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-ghost btn-sm"
            aria-label="Close confirmation dialog"
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: '0.9rem', color: 'var(--text-body)', lineHeight: 1.55 }}>
            {message}
          </p>
        </div>
        <div className="modal-footer">
          <button type="button" onClick={onCancel} className="btn btn-outline">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
