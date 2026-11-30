'use client';

import React, { useState } from 'react';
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
  Edit3,
  Trash2,
  Printer,
  X,
  CheckCircle2,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import ConfirmModal from '../../../components/ConfirmModal';
import { useAuth } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';

function MedicalRecordDetailsContent() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { currentUser } = useAuth();
  const {
    records,
    patients,
    prescriptions,
    hasConsent,
    updateMedicalRecord,
    deleteMedicalRecord,
  } = useHealth();

  const record = records.find((r) => r.id === id);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDiagnosis, setEditDiagnosis] = useState('');
  const [editSymptoms, setEditSymptoms] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState('Verified');
  const [editFollowUp, setEditFollowUp] = useState('');
  const [banner, setBanner] = useState('');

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

  const isDoctor = currentUser?.role === 'doctor';

  const openEditModal = () => {
    setEditTitle(record.title || '');
    setEditDiagnosis(record.diagnosis || '');
    setEditSymptoms(record.symptoms || '');
    setEditNotes(record.notes || '');
    setEditStatus(record.status || 'Verified');
    setEditFollowUp(record.followUpDate || '');
    setShowEditModal(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editDiagnosis.trim()) return;
    updateMedicalRecord(
      record.id,
      {
        title: editTitle.trim(),
        diagnosis: editDiagnosis.trim(),
        symptoms: editSymptoms.trim(),
        notes: editNotes.trim(),
        status: editStatus,
        followUpDate: editFollowUp || null,
      },
      currentUser?.name
    );
    setShowEditModal(false);
    setBanner('Medical record updated and saved to localStorage.');
  };

  const handleConfirmDelete = () => {
    deleteMedicalRecord(record.id, currentUser?.name);
    setShowDeleteConfirm(false);
    router.replace('/records');
  };

  return (
    <DashboardLayout
      title="Medical Record Details"
      subtitle={`Record Reference: ${record.id} • ${record.category}`}
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {isAuthorized && (
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-soft btn-sm"
            >
              <Printer size={15} /> Print / PDF
            </button>
          )}
          {isAuthorized && isDoctor && (
            <>
              <button
                type="button"
                onClick={openEditModal}
                className="btn btn-outline btn-sm"
              >
                <Edit3 size={15} /> Edit Record
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="btn btn-outline btn-sm"
                style={{ color: 'var(--danger)', borderColor: 'var(--danger-border)' }}
              >
                <Trash2 size={15} /> Delete
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-outline btn-sm"
          >
            <ArrowLeft size={15} /> Back
          </button>
        </div>
      }
    >
      {banner && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            background: 'var(--success-bg)',
            borderColor: 'var(--success-border)',
            color: '#065f46',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={17} /> {banner}
        </div>
      )}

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
                {record.observations && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    <strong>Observations:</strong> {record.observations}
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

      {/* Edit Record Modal */}
      {showEditModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3>Edit Medical Record — {record.id}</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Record Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Diagnosis</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editDiagnosis}
                    onChange={(e) => setEditDiagnosis(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Symptoms</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editSymptoms}
                    onChange={(e) => setEditSymptoms(e.target.value)}
                  />
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Record Status</label>
                    <select
                      className="form-control"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      <option value="Verified">Verified</option>
                      <option value="Active">Active</option>
                      <option value="Under Observation">Under Observation</option>
                      <option value="Discharged">Discharged</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Follow-up Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={editFollowUp}
                      onChange={(e) => setEditFollowUp(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Clinical Medical Notes</label>
                  <textarea
                    rows={4}
                    className="form-control"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Record Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete Medical Record"
        message={`Are you sure you want to permanently delete "${record.title}" (${record.id})? This action cannot be undone.`}
        confirmLabel="Delete Record"
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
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
