'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  Stethoscope,
  CalendarClock,
  FileText,
  Lock,
  ShieldCheck,
  PlusCircle,
  Pill,
  CheckCircle2,
  X,
  Plus,
  Trash2,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import StatCard from '../../../components/StatCard';
import SearchBar from '../../../components/SearchBar';
import PatientCard from '../../../components/PatientCard';
import MedicalRecordCard from '../../../components/MedicalRecordCard';
import ConsentModal from '../../../components/ConsentModal';
import DataTable from '../../../components/DataTable';
import { useAuth } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';

function DoctorDashboardContent() {
  const { currentUser } = useAuth();
  const {
    patients,
    doctors,
    records,
    appointments,
    hasConsent,
    getConsentForPair,
    requestConsent,
    addMedicalRecord,
    createPrescription,
    updateAppointmentStatus,
  } = useHealth();
  const router = useRouter();

  const doctor = useMemo(
    () => doctors.find((d) => d.id === currentUser?.entityId) || doctors[0],
    [doctors, currentUser]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [consentTargetPatient, setConsentTargetPatient] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');

  // Consultation note form modal
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('Consultation');
  const [noteDiagnosis, setNoteDiagnosis] = useState('');
  const [noteDetails, setNoteDetails] = useState('');

  // Multi-medicine Prescription form modal
  const [showRxModal, setShowRxModal] = useState(false);
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxNotes, setRxNotes] = useState('');
  const [rxExpiryDate, setRxExpiryDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
  );
  const [rxMedicines, setRxMedicines] = useState([
    {
      name: '',
      dosage: '1 tablet',
      frequency: 'Twice daily after meals',
      duration: '7 days',
      instructions: 'Follow clinician instructions',
    },
  ]);

  const assignedPatients = useMemo(
    () => patients.filter((p) => doctor.assignedPatientIds.includes(p.id)),
    [patients, doctor]
  );

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.abhaId.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  const authorizedRecords = useMemo(
    () =>
      records.filter((r) => hasConsent(r.patientId, doctor.id, 'Medical Records')),
    [records, doctor.id, hasConsent]
  );

  const myAppointments = useMemo(
    () => appointments.filter((a) => a.doctorId === doctor.id),
    [appointments, doctor.id]
  );
  const pendingAppointments = myAppointments.filter(
    (a) => a.status === 'Upcoming' || a.status === 'Confirmed'
  );

  const selectedPatientRecords = useMemo(() => {
    if (!selectedPatient) return [];
    if (!hasConsent(selectedPatient.id, doctor.id, 'Medical Records')) return [];
    return records.filter((r) => r.patientId === selectedPatient.id);
  }, [selectedPatient, records, doctor.id, hasConsent]);

  const handleRequestConsentSubmit = ({ patientId, purpose, scope }) => {
    const res = requestConsent({
      patientId,
      requesterId: doctor.id,
      requesterName: doctor.name,
      requesterRole: 'doctor',
      organization: doctor.hospital,
      purpose,
      scope,
    });
    setConsentTargetPatient(null);
    if (res.success) {
      setStatusBanner(
        `Consent request sent to ${
          patients.find((p) => p.id === patientId)?.name
        }. Records stay locked until the patient approves.`
      );
    } else {
      setStatusBanner(res.error);
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!selectedPatient || !noteTitle.trim() || !noteDiagnosis.trim()) return;
    addMedicalRecord({
      patientId: selectedPatient.id,
      doctorId: doctor.id,
      doctorName: doctor.name,
      hospitalName: doctor.hospital,
      department: doctor.specialization.split('&')[0].trim(),
      title: noteTitle.trim(),
      category: noteCategory,
      diagnosis: noteDiagnosis.trim(),
      prescriptionSummary: 'See linked consultation notes',
      notes: noteDetails.trim() || 'Clinical evaluation recorded via Doctor Console.',
    });
    setStatusBanner(`Consultation record added for ${selectedPatient.name}.`);
    setNoteTitle('');
    setNoteDiagnosis('');
    setNoteDetails('');
    setShowNoteModal(false);
  };

  const handleAddRxMedicineRow = () => {
    setRxMedicines((prev) => [
      ...prev,
      {
        name: '',
        dosage: '1 tablet',
        frequency: 'Once daily',
        duration: '7 days',
        instructions: 'Follow clinician instructions',
      },
    ]);
  };

  const handleUpdateRxMedicine = (idx, field, val) => {
    setRxMedicines((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: val } : m))
    );
  };

  const handleRemoveRxMedicine = (idx) => {
    setRxMedicines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateRx = (e) => {
    e.preventDefault();
    const validMeds = rxMedicines.filter((m) => m.name.trim());
    if (!selectedPatient || !rxDiagnosis.trim() || validMeds.length === 0) return;

    createPrescription({
      patientId: selectedPatient.id,
      doctorId: doctor.id,
      doctorName: doctor.name,
      diagnosis: rxDiagnosis.trim(),
      expiryDate: rxExpiryDate,
      notes: rxNotes.trim() || 'Issued digitally through ABHA Doctor Console.',
      medicines: validMeds.map((m) => ({
        name: m.name.trim(),
        dosage: m.dosage.trim() || '1 tablet',
        frequency: m.frequency.trim() || 'Once daily',
        duration: m.duration.trim() || '7 days',
        instructions: m.instructions.trim() || 'Follow clinician instructions',
        dispensed: false,
      })),
    });
    setStatusBanner(
      `Digital prescription with ${validMeds.length} medicine(s) issued for ${selectedPatient.name}.`
    );
    setRxDiagnosis('');
    setRxNotes('');
    setRxMedicines([
      {
        name: '',
        dosage: '1 tablet',
        frequency: 'Twice daily after meals',
        duration: '7 days',
        instructions: 'Follow clinician instructions',
      },
    ]);
    setShowRxModal(false);
  };

  return (
    <DashboardLayout
      title={`Clinical Console — ${doctor.name}`}
      subtitle={`${doctor.specialization} • ${doctor.hospital} (${doctor.hprId})`}
      actions={
        <Link href="/records/new" className="btn btn-primary btn-sm">
          + Add New Patient Record
        </Link>
      }
    >
      {statusBanner && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            background: 'var(--info-bg)',
            borderColor: 'var(--info-border)',
            color: '#075985',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600 }}>
            <CheckCircle2 size={17} /> {statusBanner}
          </span>
          <button
            type="button"
            onClick={() => setStatusBanner('')}
            className="btn btn-ghost btn-sm"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Assigned Patients"
          value={assignedPatients.length}
          trend="Active clinical panel"
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="Total Consultations"
          value={myAppointments.length}
          trend="Scheduled & completed"
          icon={Stethoscope}
          tone="sky"
        />
        <StatCard
          label="Pending Appointments"
          value={pendingAppointments.length}
          trend="Awaiting clinical visit"
          icon={CalendarClock}
          tone="amber"
        />
        <StatCard
          label="Authorized Records"
          value={authorizedRecords.length}
          trend="Consent-verified charts"
          positive
          icon={FileText}
          tone="green"
        />
      </div>

      {/* Patient ABHA Search & Consent Directory */}
      <div className="card">
        <div className="section-card-header">
          <div>
            <h2 className="section-card-title">
              <ShieldCheck size={19} style={{ color: 'var(--primary)' }} />
              ABHA Patient Directory &amp; Consent-Gated Access
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Search any patient by simulated ABHA ID (e.g., 91-4820-7315-2094) or name. Patient consent is mandatory to inspect charts.
            </p>
          </div>
        </div>
        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search patient by simulated ABHA ID (91-...), Patient ID, or Name..."
          />

          <div className="cards-grid">
            {filteredPatients.map((pt) => {
              const consent = getConsentForPair(pt.id, doctor.id);
              return (
                <PatientCard
                  key={pt.id}
                  patient={pt}
                  consentStatus={consent?.status || 'None'}
                  onViewRecords={(p) => setSelectedPatient(p)}
                  onRequestConsent={(p) => setConsentTargetPatient(p)}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Patient Authorized Clinical View */}
      {selectedPatient && (
        <div className="card">
          <div className="section-card-header">
            <div>
              <h2 className="section-card-title">
                Authorized Patient Chart: {selectedPatient.name} ({selectedPatient.abhaId})
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Blood Group: {selectedPatient.bloodGroup} • Allergies:{' '}
                {selectedPatient.allergies.join(', ')}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {hasConsent(selectedPatient.id, doctor.id, 'Medical Records') && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowNoteModal(true)}
                    className="btn btn-primary btn-sm"
                  >
                    <PlusCircle size={15} /> Add Consultation Note
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRxModal(true)}
                    className="btn btn-success btn-sm"
                  >
                    <Pill size={15} /> Create Prescription
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="btn btn-outline btn-sm"
              >
                Close Chart
              </button>
            </div>
          </div>

          <div className="section-card-body">
            {!hasConsent(selectedPatient.id, doctor.id, 'Medical Records') ? (
              <div className="consent-lock-box">
                <Lock size={28} style={{ color: 'var(--warning)' }} />
                <h4>Access Blocked — Patient Consent Required</h4>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-body)', maxWidth: 460 }}>
                  Per ABHA privacy rules, you cannot view {selectedPatient.name}&apos;s medical
                  history until they approve a consent request.
                </p>
                <button
                  type="button"
                  onClick={() => setConsentTargetPatient(selectedPatient)}
                  className="btn btn-primary btn-sm"
                >
                  Request Access Consent
                </button>
              </div>
            ) : (
              <div className="cards-grid">
                {selectedPatientRecords.map((rec) => (
                  <MedicalRecordCard
                    key={rec.id}
                    record={rec}
                    onViewDetails={(r) => router.push(`/records/${r.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Appointments Table */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <CalendarClock size={19} style={{ color: 'var(--primary)' }} />
            Doctor Appointment Schedule
          </h2>
        </div>
        <div className="section-card-body" style={{ padding: 0 }}>
          <DataTable
            data={myAppointments}
            columns={[
              { key: 'id', header: 'ID' },
              {
                key: 'patientId',
                header: 'Patient',
                render: (row) =>
                  patients.find((p) => p.id === row.patientId)?.name || row.patientId,
              },
              { key: 'date', header: 'Date & Time', render: (row) => `${row.date} • ${row.time}` },
              { key: 'type', header: 'Mode' },
              { key: 'reason', header: 'Clinical Reason' },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <span
                    className={`badge ${
                      row.status === 'Completed' || row.status === 'Confirmed'
                        ? 'badge-success'
                        : row.status === 'Rejected' || row.status === 'Cancelled'
                        ? 'badge-danger'
                        : 'badge-warning'
                    }`}
                  >
                    {row.status}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Action',
                render: (row) =>
                  row.status === 'Upcoming' ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          updateAppointmentStatus(row.id, 'Confirmed', 'doctor');
                          setStatusBanner(`Accepted appointment ${row.id}.`);
                        }}
                        className="btn btn-success btn-sm"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateAppointmentStatus(row.id, 'Rejected', 'doctor');
                          setStatusBanner(`Rejected appointment ${row.id}.`);
                        }}
                        className="btn btn-outline btn-sm"
                        style={{ color: 'var(--danger)' }}
                      >
                        Reject
                      </button>
                    </div>
                  ) : row.status === 'Confirmed' ? (
                    <button
                      type="button"
                      onClick={() => {
                        updateAppointmentStatus(row.id, 'Completed', 'doctor');
                        setStatusBanner(`Marked appointment ${row.id} as Completed.`);
                      }}
                      className="btn btn-soft btn-sm"
                    >
                      Mark Completed
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                      {row.status}
                    </span>
                  ),
              },
            ]}
          />
        </div>
      </div>

      {/* Consent Request Modal */}
      <ConsentModal
        isOpen={Boolean(consentTargetPatient)}
        patient={consentTargetPatient}
        onClose={() => setConsentTargetPatient(null)}
        onSubmit={handleRequestConsentSubmit}
      />

      {/* Add Consultation Note Modal */}
      {showNoteModal && selectedPatient && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3>Add Consultation Record — {selectedPatient.name}</h3>
              <button
                type="button"
                onClick={() => setShowNoteModal(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddNote}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Record Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="e.g., Follow-up Respiratory Assessment"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Visit Category</label>
                  <select
                    className="form-control"
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value)}
                  >
                    <option>Consultation</option>
                    <option>Follow-up</option>
                    <option>Diagnostic Review</option>
                    <option>Preventive Checkup</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Primary Diagnosis</label>
                  <input
                    type="text"
                    className="form-control"
                    value={noteDiagnosis}
                    onChange={(e) => setNoteDiagnosis(e.target.value)}
                    placeholder="e.g., Acute Bronchitis — Resolving"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Clinical Examination &amp; Notes</label>
                  <textarea
                    rows={4}
                    className="form-control"
                    value={noteDetails}
                    onChange={(e) => setNoteDetails(e.target.value)}
                    placeholder="Enter clinical findings, vitals interpretation, and follow-up plan..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Record to ABHA Locker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Multi-Medicine Prescription Modal */}
      {showRxModal && selectedPatient && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 640 }}>
            <div className="modal-header">
              <h3>Issue E-Prescription — {selectedPatient.name}</h3>
              <button
                type="button"
                onClick={() => setShowRxModal(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateRx}>
              <div className="modal-body">
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Indication / Diagnosis *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={rxDiagnosis}
                      onChange={(e) => setRxDiagnosis(e.target.value)}
                      placeholder="e.g., Seasonal Allergic Rhinitis"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Prescription Expiry Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={rxExpiryDate}
                      onChange={(e) => setRxExpiryDate(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Prescribed Medicines ({rxMedicines.length})</label>
                  <button
                    type="button"
                    onClick={handleAddRxMedicineRow}
                    className="btn btn-soft btn-sm"
                  >
                    <Plus size={14} /> Add Medicine
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {rxMedicines.map((med, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 10,
                        padding: 12,
                        background: 'var(--bg-page)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <input
                          type="text"
                          className="form-control"
                          value={med.name}
                          onChange={(e) => handleUpdateRxMedicine(idx, 'name', e.target.value)}
                          placeholder={`Medicine #${idx + 1} Name & Strength`}
                          required
                        />
                        {rxMedicines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRxMedicine(idx)}
                            className="btn btn-outline btn-sm"
                            style={{ color: 'var(--danger)' }}
                            title="Remove medicine"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <div className="grid-3" style={{ gap: 8 }}>
                        <input
                          type="text"
                          className="form-control"
                          value={med.dosage}
                          onChange={(e) => handleUpdateRxMedicine(idx, 'dosage', e.target.value)}
                          placeholder="Dosage"
                        />
                        <input
                          type="text"
                          className="form-control"
                          value={med.frequency}
                          onChange={(e) => handleUpdateRxMedicine(idx, 'frequency', e.target.value)}
                          placeholder="Frequency"
                        />
                        <input
                          type="text"
                          className="form-control"
                          value={med.duration}
                          onChange={(e) => handleUpdateRxMedicine(idx, 'duration', e.target.value)}
                          placeholder="Duration"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="form-group">
                  <label className="form-label">Pharmacist / Patient Instructions</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={rxNotes}
                    onChange={(e) => setRxNotes(e.target.value)}
                    placeholder="Special dispensing or dietary notes..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowRxModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-success">
                  Issue Digital Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default function DoctorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['doctor']}>
      <DoctorDashboardContent />
    </ProtectedRoute>
  );
}
