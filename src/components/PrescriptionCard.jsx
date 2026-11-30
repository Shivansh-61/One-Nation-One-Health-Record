'use client';

import React from 'react';
import { Pill, Calendar, CheckCircle2, Clock, Stethoscope, Printer } from 'lucide-react';

export default function PrescriptionCard({
  prescription,
  patientName,
  canDispense = false,
  canPrint = false,
  onToggleMedicine,
  onMarkFulfilled,
  onPrint,
}) {
  const statusTone =
    prescription.status === 'Fulfilled'
      ? 'badge-success'
      : prescription.status === 'Partially Dispensed'
      ? 'badge-info'
      : 'badge-warning';

  return (
    <div className="record-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontFamily: 'Courier New, monospace', fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary)' }}>
              {prescription.id}
            </span>
            <span className={`badge ${statusTone}`}>{prescription.status}</span>
          </div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{prescription.diagnosis}</h4>
        </div>

        {canPrint && (
          <button
            type="button"
            onClick={() => (onPrint ? onPrint(prescription) : window.print())}
            className="btn btn-outline btn-sm"
            title="Print or Save Prescription as PDF"
          >
            <Printer size={14} /> Print
          </button>
        )}
      </div>

      {patientName && (
        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-navy)' }}>
          Patient: {patientName} ({prescription.patientId})
        </div>
      )}

      <div className="record-card-meta">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Stethoscope size={14} /> {prescription.doctorName}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Calendar size={14} /> Issued: {prescription.date}
        </span>
        {prescription.expiryDate && (
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Valid Until: {prescription.expiryDate}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {prescription.medicines.map((med, idx) => (
          <div
            key={`${prescription.id}-med-${idx}`}
            style={{
              background: med.dispensed ? 'var(--success-bg)' : 'var(--bg-page)',
              border: `1px solid ${med.dispensed ? 'var(--success-border)' : 'var(--border-light)'}`,
              borderRadius: 10,
              padding: '10px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--text-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Pill size={14} style={{ color: 'var(--primary)' }} />
                {med.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {med.dosage} • {med.frequency} • {med.duration}
              </div>
              {med.instructions && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-body)', marginTop: 2 }}>
                  Note: {med.instructions}
                </div>
              )}
            </div>

            {canDispense ? (
              <button
                type="button"
                onClick={() => onToggleMedicine && onToggleMedicine(prescription.id, idx)}
                className={`btn btn-sm ${med.dispensed ? 'btn-success' : 'btn-outline'}`}
              >
                {med.dispensed ? 'Dispensed' : 'Mark Dispensed'}
              </button>
            ) : (
              <span className={`badge ${med.dispensed ? 'badge-success' : 'badge-neutral'}`}>
                {med.dispensed ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                {med.dispensed ? 'Dispensed' : 'Pending'}
              </span>
            )}
          </div>
        ))}
      </div>

      {prescription.notes && (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <strong>Pharmacist / Clinical Note:</strong> {prescription.notes}
        </div>
      )}

      {canDispense && prescription.status !== 'Fulfilled' && (
        <button
          type="button"
          onClick={() => onMarkFulfilled && onMarkFulfilled(prescription.id)}
          className="btn btn-success btn-sm"
          style={{ marginTop: 4 }}
        >
          <CheckCircle2 size={15} />
          Mark Complete Prescription as Fulfilled
        </button>
      )}
    </div>
  );
}
