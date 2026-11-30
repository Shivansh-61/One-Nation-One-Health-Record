'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Pill,
  FlaskConical,
  Calendar,
  ShieldCheck,
  AlertCircle,
  HeartPulse,
  Plus,
  ArrowRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import StatCard from '../../../components/StatCard';
import MedicalRecordCard from '../../../components/MedicalRecordCard';
import ConfirmModal from '../../../components/ConfirmModal';
import AbhaQrCode from '../../../components/AbhaQrCode';
import { useAuth } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';

function PatientDashboardContent() {
  const { currentUser } = useAuth();
  const {
    patients,
    doctors,
    records,
    prescriptions,
    labReports,
    appointments,
    consents,
    bookAppointment,
    updateAppointmentStatus,
  } = useHealth();
  const router = useRouter();

  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctors[0]?.id || '');
  const [aptDate, setAptDate] = useState('2026-12-15');
  const [aptTime, setAptTime] = useState('11:00 AM');
  const [aptType, setAptType] = useState('In-Person Consultation');
  const [aptReason, setAptReason] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');
  const [cancelTargetApt, setCancelTargetApt] = useState(null);

  const patient = useMemo(() => {
    const matched = patients.find(
      (p) =>
        p.id === currentUser?.entityId ||
        (currentUser?.abhaId && p.abhaId === currentUser.abhaId) ||
        (currentUser?.email && p.email?.toLowerCase() === currentUser.email.toLowerCase())
    );
    if (matched) return matched;
    if (currentUser) {
      return {
        id: currentUser.entityId,
        abhaId: currentUser.abhaId,
        abhaAddress: currentUser.abhaAddress,
        name: currentUser.name,
        age: 25,
        gender: 'Other',
        bloodGroup: 'O+',
        city: 'India',
        state: 'ABHA Network',
        allergies: ['None Known'],
        chronicConditions: [],
        vitals: {
          bloodPressure: '120/80 mmHg',
          heartRate: '74 bpm',
          spo2: '98%',
          fastingGlucose: '95 mg/dL',
        },
      };
    }
    return patients[0];
  }, [patients, currentUser]);

  const myRecords = useMemo(
    () => records.filter((r) => r.patientId === patient.id),
    [records, patient.id]
  );
  const myPrescriptions = useMemo(
    () => prescriptions.filter((rx) => rx.patientId === patient.id),
    [prescriptions, patient.id]
  );
  const myLabs = useMemo(
    () => labReports.filter((l) => l.patientId === patient.id),
    [labReports, patient.id]
  );
  const myAppointments = useMemo(
    () => appointments.filter((a) => a.patientId === patient.id),
    [appointments, patient.id]
  );
  const pendingConsents = useMemo(
    () => consents.filter((c) => c.patientId === patient.id && c.status === 'Pending'),
    [consents, patient.id]
  );

  const activeRxCount = myPrescriptions.filter((rx) => rx.status !== 'Fulfilled').length;
  const upcomingApts = myAppointments.filter(
    (a) => a.status === 'Upcoming' || a.status === 'Confirmed'
  );

  const handleBookAppointment = (e) => {
    e.preventDefault();
    if (!aptReason.trim()) return;
    const doc = doctors.find((d) => d.id === selectedDoctorId);
    if (!doc) return;

    bookAppointment({
      patientId: patient.id,
      doctorId: doc.id,
      doctorName: doc.name,
      hospitalName: doc.hospital,
      department: doc.specialization.split('&')[0].trim(),
      date: aptDate,
      time: aptTime,
      type: aptType,
      reason: aptReason.trim(),
    });
    setBookingMsg(`Appointment scheduled with ${doc.name} on ${aptDate}.`);
    setAptReason('');
    setShowBookModal(false);
  };

  const handleConfirmCancelApt = () => {
    if (!cancelTargetApt) return;
    updateAppointmentStatus(cancelTargetApt.id, 'Cancelled', 'patient');
    setBookingMsg(`Cancelled appointment ${cancelTargetApt.id} with ${cancelTargetApt.doctorName}.`);
    setCancelTargetApt(null);
  };

  return (
    <DashboardLayout
      title={`Welcome, ${patient.name}`}
      subtitle={`Simulated ABHA ID: ${patient.abhaId} • Personal Unified Health Locker`}
      actions={
        <button
          type="button"
          onClick={() => setShowBookModal(true)}
          className="btn btn-primary btn-sm"
        >
          <Plus size={15} /> Book Appointment
        </button>
      }
    >
      {bookingMsg && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            background: 'var(--success-bg)',
            borderColor: 'var(--success-border)',
            color: '#065f46',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600 }}>
            <CheckCircle2 size={17} /> {bookingMsg}
          </span>
          <button
            type="button"
            onClick={() => setBookingMsg('')}
            className="btn btn-ghost btn-sm"
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {pendingConsents.length > 0 && (
        <div
          className="card"
          style={{
            padding: '14px 18px',
            background: 'var(--warning-bg)',
            borderColor: 'var(--warning-border)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertCircle size={20} style={{ color: 'var(--warning)' }} />
            <div>
              <strong style={{ fontSize: '0.92rem' }}>
                {pendingConsents.length} Pending Health Record Consent Request(s)
              </strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-body)' }}>
                Providers are waiting for your approval before viewing your ABHA records.
              </div>
            </div>
          </div>
          <Link href="/consent" className="btn btn-primary btn-sm">
            Review Consent Requests <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard
          label="Total Medical Records"
          value={myRecords.length}
          trend="All verified in health locker"
          positive
          icon={FileText}
          tone="blue"
        />
        <StatCard
          label="Active Prescriptions"
          value={activeRxCount}
          trend={`${myPrescriptions.length} total digital Rx`}
          icon={Pill}
          tone="green"
        />
        <StatCard
          label="Laboratory Reports"
          value={myLabs.length}
          trend={`${myLabs.filter((l) => l.status === 'Completed').length} completed reports`}
          icon={FlaskConical}
          tone="sky"
        />
        <StatCard
          label="Upcoming Appointments"
          value={upcomingApts.length}
          trend="Next scheduled consultations"
          icon={Calendar}
          tone="amber"
        />
      </div>

      {/* Patient ABHA Profile & Vitals + Upcoming Appointments */}
      <div className="panel-grid-2">
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <HeartPulse size={19} style={{ color: 'var(--primary)' }} />
              Patient Profile &amp; Clinical Baseline
            </h2>
            <Link href="/profile" className="btn btn-soft btn-sm">
              Manage Profile
            </Link>
          </div>
          <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                background: 'linear-gradient(135deg, #0a2540 0%, #0f5ca8 100%)',
                color: '#ffffff',
                borderRadius: 14,
                padding: 18,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div>
                <div style={{ fontSize: '0.72rem', color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase' }}>
                  Simulated ABHA Health ID
                </div>
                <div style={{ fontSize: '1.22rem', fontFamily: 'Courier New, monospace', fontWeight: 700, marginTop: 2 }}>
                  {patient.abhaId}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#dbeafe', marginTop: 4 }}>
                  {patient.abhaAddress} • {patient.age} yrs, {patient.gender} • Blood Group: {patient.bloodGroup}
                </div>
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-success">ABHA Verified (Sim)</span>
                  <span style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                    {patient.city}, {patient.state}
                  </span>
                </div>
              </div>
              <AbhaQrCode value={patient.abhaId} size={74} />
            </div>

            <div className="grid-3" style={{ gap: 10 }}>
              <div style={{ background: 'var(--bg-soft-blue)', padding: 12, borderRadius: 10 }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Blood Pressure</div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{patient.vitals.bloodPressure}</div>
              </div>
              <div style={{ background: 'var(--bg-soft-blue)', padding: 12, borderRadius: 10 }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Heart Rate / SpO₂</div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                  {patient.vitals.heartRate} • {patient.vitals.spo2}
                </div>
              </div>
              <div style={{ background: 'var(--bg-soft-blue)', padding: 12, borderRadius: 10 }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Fasting Glucose</div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{patient.vitals.fastingGlucose}</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.84rem' }}>
              <div>
                <strong>Known Allergies:</strong>{' '}
                {patient.allergies.map((a) => (
                  <span key={a} className="badge badge-danger" style={{ marginLeft: 5 }}>
                    {a}
                  </span>
                ))}
              </div>
              <div>
                <strong>Chronic Conditions:</strong>{' '}
                {patient.chronicConditions.join(', ') || 'None'}
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <Calendar size={19} style={{ color: 'var(--primary)' }} />
              Upcoming Appointments
            </h2>
            <button
              type="button"
              onClick={() => setShowBookModal(true)}
              className="btn btn-outline btn-sm"
            >
              + Schedule
            </button>
          </div>
          <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {upcomingApts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                No upcoming consultations scheduled.
              </p>
            ) : (
              upcomingApts.map((apt) => (
                <div
                  key={apt.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 12,
                    padding: 13,
                    background: 'var(--bg-page)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{apt.doctorName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {apt.department} • {apt.hospitalName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-body)', marginTop: 4 }}>
                      {apt.reason}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
                    <span className={`badge ${apt.status === 'Confirmed' ? 'badge-success' : 'badge-info'}`}>
                      {apt.date} ({apt.status})
                    </span>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {apt.time} • {apt.type}
                    </div>
                    <button
                      type="button"
                      onClick={() => setCancelTargetApt(apt)}
                      className="btn btn-outline btn-sm"
                      style={{ padding: '4px 10px', fontSize: '0.74rem', color: 'var(--danger)', borderColor: 'var(--danger-border)' }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Medical Visits */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <FileText size={19} style={{ color: 'var(--primary)' }} />
            Recent Medical Visits &amp; Health Records
          </h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link href="/consent" className="btn btn-outline btn-sm">
              <ShieldCheck size={15} /> Consent Permissions
            </Link>
            <Link href="/records" className="btn btn-soft btn-sm">
              View All Records <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <div className="section-card-body">
          <div className="cards-grid">
            {myRecords.slice(0, 3).map((rec) => (
              <MedicalRecordCard
                key={rec.id}
                record={rec}
                onViewDetails={(r) => router.push(`/records/${r.id}`)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Book Appointment Modal */}
      {showBookModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.08rem' }}>Book Doctor Consultation</h3>
              <button
                type="button"
                onClick={() => setShowBookModal(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleBookAppointment}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Doctor</label>
                  <select
                    className="form-control"
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {d.specialization} ({d.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Preferred Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={aptDate}
                      onChange={(e) => setAptDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Time Slot</label>
                    <select
                      className="form-control"
                      value={aptTime}
                      onChange={(e) => setAptTime(e.target.value)}
                    >
                      <option>09:30 AM</option>
                      <option>11:00 AM</option>
                      <option>02:30 PM</option>
                      <option>04:30 PM</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Consultation Mode</label>
                  <select
                    className="form-control"
                    value={aptType}
                    onChange={(e) => setAptType(e.target.value)}
                  >
                    <option>In-Person Consultation</option>
                    <option>Teleconsultation</option>
                    <option>Follow-up Review</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Reason / Symptoms</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={aptReason}
                    onChange={(e) => setAptReason(e.target.value)}
                    placeholder="Briefly describe your consultation reason..."
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTargetApt)}
        title="Cancel Appointment"
        message={
          cancelTargetApt
            ? `Are you sure you want to cancel your ${cancelTargetApt.type} with ${cancelTargetApt.doctorName} on ${cancelTargetApt.date}?`
            : ''
        }
        confirmLabel="Cancel Appointment"
        onConfirm={handleConfirmCancelApt}
        onCancel={() => setCancelTargetApt(null)}
      />
    </DashboardLayout>
  );
}

export default function PatientDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <PatientDashboardContent />
    </ProtectedRoute>
  );
}
