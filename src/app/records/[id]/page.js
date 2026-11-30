'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Building2,
  Stethoscope,
  Pill,
  FileText,
  Lock,
  Activity,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';

function MedicalRecordDetailsContent() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { currentUser } = useAuth();
  const { records, patients, prescriptions, hasConsent } = useHealth();

  const record = records.find((r) => r.id === id);

  if (!record) {
    return (
      <DashboardLayout title="Record Not Found">
        <div className="card card-padding">
          <p style={{ marginBottom: 14 }}>No medical record exists with ID {id}.</p>
          <button
            type="button"
            onClick={() => router.push('/records')}
            className="btn btn-primary btn-sm"
          >
            <ArrowLeft size={15} /> Back to Records
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const patient = patients.find((p) => p.id === record.patientId);
  const linkedRx = record.prescriptionId
    ? prescriptions.find((rx) => rx.id === record.prescriptionId)
    : null;

  const isAuthorized =
    currentUser?.role === 'admin' ||
    (currentUser?.role === 'patient' && currentUser.entityId === record.patientId) ||
    hasConsent(record.patientId, currentUser?.entityId, 'Medical Records');

  return (
    <DashboardLayout
      title="Medical Record Details"
      subtitle={`Record Reference: ${record.id} • ${record.category}`}
      actions={
        <button
          type="button"
          onClick={() => router.back()}
          className="btn btn-outline btn-sm"
        >
          <ArrowLeft size={15} /> Back
        </button>
      }
    >
      {!isAuthorized ? (
        <div className="consent-lock-box">
          <Lock size={30} style={{ color: 'var(--warning)' }} />
          <h3>Access Denied — Active Patient Consent Required</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-body)', maxWidth: 480 }}>
            You do not currently hold approved ABHA consent from this patient to inspect
            record {record.id}.
          </p>
          <button
            type="button"
            onClick={() => router.push('/records')}
            className="btn btn-primary btn-sm"
          >
            Return to Authorized Records
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <span className="badge badge-info" style={{ marginBottom: 8 }}>
                  {record.category}
                </span>
                <h2 style={{ fontSize: '1.45rem' }}>{record.title}</h2>
                {patient && (
                  <div style={{ fontSize: '0.86rem', color: 'var(--primary)', fontWeight: 600, marginTop: 4 }}>
                    Patient: {patient.name} • ABHA ID: {patient.abhaId}
                  </div>
                )}
              </div>
              <span className="badge badge-success">{record.status}</span>
            </div>

            <div
              className="grid-3"
              style={{
                background: 'var(--bg-soft-blue)',
                padding: 16,
                borderRadius: 12,
                border: '1px solid var(--border-light)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Stethoscope size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Doctor Name</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{record.doctorName}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Building2 size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Hospital Name</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{record.hospitalName}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Calendar size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Consultation Date</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{record.date}</div>
                </div>
              </div>
            </div>

            <div className="panel-grid-equal">
              <div
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Diagnosis
                </div>
                <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-navy)' }}>
                  {record.diagnosis}
                </div>
                {record.symptoms && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 6 }}>
                    <strong>Symptoms:</strong> {record.symptoms}
                  </div>
                )}
              </div>

              <div
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Pill size={14} /> Prescription Summary
                </div>
                <div style={{ fontSize: '0.92rem', color: 'var(--text-body)' }}>
                  {record.prescriptionSummary || 'No medication prescribed during this visit.'}
                </div>
                {record.followUpDate && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 6 }}>
                    <strong>Follow-up Date:</strong> {record.followUpDate}
                  </div>
                )}
              </div>
            </div>

            {record.vitals && (
              <div>
                <h3 style={{ fontSize: '0.96rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Activity size={17} style={{ color: 'var(--primary)' }} />
                  Recorded Vitals at Visit
                </h3>
                <div className="grid-4" style={{ gap: 10 }}>
                  <div style={{ background: 'var(--bg-page)', padding: 11, borderRadius: 10, border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Blood Pressure</div>
                    <div style={{ fontWeight: 700 }}>{record.vitals.bp}</div>
                  </div>
                  <div style={{ background: 'var(--bg-page)', padding: 11, borderRadius: 10, border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Pulse</div>
                    <div style={{ fontWeight: 700 }}>{record.vitals.pulse}</div>
                  </div>
                  <div style={{ background: 'var(--bg-page)', padding: 11, borderRadius: 10, border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Temperature</div>
                    <div style={{ fontWeight: 700 }}>{record.vitals.temp}</div>
                  </div>
                  <div style={{ background: 'var(--bg-page)', padding: 11, borderRadius: 10, border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>SpO₂</div>
                    <div style={{ fontWeight: 700 }}>{record.vitals.spo2}</div>
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                background: 'var(--bg-page)',
                border: '1px solid var(--border-light)',
                borderRadius: 12,
                padding: 16,
              }}
            >
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-navy)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FileText size={15} /> Clinical Medical Notes
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-body)', lineHeight: 1.65 }}>
                {record.notes}
              </p>
            </div>
          </div>

          {linkedRx && (
            <div className="card card-padding">
              <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>
                Linked Digital Prescription ({linkedRx.id}) —{' '}
                <span className="badge badge-info">{linkedRx.status}</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {linkedRx.medicines.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-light)',
                      background: 'var(--bg-page)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <div>
                      <strong>{m.name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {m.dosage} • {m.frequency} • {m.duration}
                      </div>
                    </div>
                    <span className={`badge ${m.dispensed ? 'badge-success' : 'badge-warning'}`}>
                      {m.dispensed ? 'Dispensed' : 'Pending Dispense'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

export default function MedicalRecordDetailsPage() {
  return (
    <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}>
      <MedicalRecordDetailsContent />
    </ProtectedRoute>
  );
}
