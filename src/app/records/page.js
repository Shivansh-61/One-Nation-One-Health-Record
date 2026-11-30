'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  ShieldAlert,
  Lock,
  Clock,
  Pill,
  FlaskConical,
  Calendar,
  LayoutGrid,
} from 'lucide-react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import MedicalRecordCard from '../../components/MedicalRecordCard';
import ConsentModal from '../../components/ConsentModal';
import { useAuth } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';

function HealthRecordsContent() {
  const { currentUser } = useAuth();
  const {
    patients,
    records,
    prescriptions,
    labReports,
    appointments,
    hasConsent,
    requestConsent,
  } = useHealth();
  const router = useRouter();

  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'timeline'
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [timelineTypeFilter, setTimelineTypeFilter] = useState('All');
  const [timelineDoctorFilter, setTimelineDoctorFilter] = useState('All');
  const [timelineDateFilter, setTimelineDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [consentPatient, setConsentPatient] = useState(null);
  const [banner, setBanner] = useState('');

  const activePatientId = useMemo(() => {
    if (!currentUser || currentUser.role !== 'patient') return currentUser?.entityId;
    const matched = patients.find(
      (p) =>
        p.id === currentUser.entityId ||
        (currentUser.abhaId && p.abhaId === currentUser.abhaId) ||
        (currentUser.email && p.email?.toLowerCase() === currentUser.email.toLowerCase())
    );
    return matched?.id || currentUser.entityId;
  }, [currentUser, patients]);

  const visibleRecords = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'patient') {
      return records.filter((r) => r.patientId === activePatientId);
    }
    if (currentUser.role === 'admin') {
      return records;
    }
    return records.filter((r) =>
      hasConsent(r.patientId, currentUser.entityId, 'Medical Records')
    );
  }, [currentUser, records, hasConsent]);

  const unconsentedPatients = useMemo(() => {
    if (currentUser?.role !== 'doctor') return [];
    return patients.filter(
      (p) => !hasConsent(p.id, currentUser.entityId, 'Medical Records')
    );
  }, [currentUser, patients, hasConsent]);

  const categories = useMemo(
    () => Array.from(new Set(visibleRecords.map((r) => r.category))),
    [visibleRecords]
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = visibleRecords.filter((rec) => {
      const pt = patients.find((p) => p.id === rec.patientId);
      const matchesCat = categoryFilter === 'All' || rec.category === categoryFilter;
      const matchesQ =
        !q ||
        rec.title.toLowerCase().includes(q) ||
        rec.diagnosis.toLowerCase().includes(q) ||
        rec.doctorName.toLowerCase().includes(q) ||
        rec.hospitalName.toLowerCase().includes(q) ||
        pt?.name.toLowerCase().includes(q) ||
        pt?.abhaId.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
    return [...list].sort((a, b) =>
      sortOrder === 'newest'
        ? (b.date || '').localeCompare(a.date || '')
        : (a.date || '').localeCompare(b.date || '')
    );
  }, [visibleRecords, patients, searchQuery, categoryFilter, sortOrder]);

  // Unified Chronological Medical History Timeline
  const timelineEvents = useMemo(() => {
    if (!currentUser) return [];
    const events = [];

    visibleRecords.forEach((rec) => {
      const pt = patients.find((p) => p.id === rec.patientId);
      events.push({
        id: `TL-REC-${rec.id}`,
        date: rec.date,
        type: 'Medical Record',
        title: rec.title,
        subtitle: `${rec.doctorName} • ${rec.hospitalName}`,
        detail: `Diagnosis: ${rec.diagnosis}`,
        patientLabel: pt ? `${pt.name} (${pt.abhaId})` : rec.patientId,
        doctorName: rec.doctorName,
        badgeTone: 'badge-info',
        href: `/records/${rec.id}`,
      });
    });

    prescriptions
      .filter(
        (rx) =>
          currentUser.role === 'admin' ||
          (currentUser.role === 'patient' && rx.patientId === activePatientId) ||
          hasConsent(rx.patientId, currentUser.entityId, 'Prescriptions')
      )
      .forEach((rx) => {
        const pt = patients.find((p) => p.id === rx.patientId);
        events.push({
          id: `TL-RX-${rx.id}`,
          date: rx.date,
          type: 'Prescription',
          title: `E-Prescription ${rx.id}: ${rx.diagnosis}`,
          subtitle: `${rx.doctorName} • Status: ${rx.status}`,
          detail: rx.medicines.map((m) => `${m.name} (${m.dosage})`).join(', '),
          patientLabel: pt ? `${pt.name} (${pt.abhaId})` : rx.patientId,
          doctorName: rx.doctorName,
          badgeTone: 'badge-success',
        });
      });

    labReports
      .filter(
        (lab) =>
          currentUser.role === 'admin' ||
          (currentUser.role === 'patient' && lab.patientId === activePatientId) ||
          hasConsent(lab.patientId, currentUser.entityId, 'Lab Reports')
      )
      .forEach((lab) => {
        const pt = patients.find((p) => p.id === lab.patientId);
        events.push({
          id: `TL-LAB-${lab.id}`,
          date: lab.completedDate || lab.requestedDate,
          type: 'Lab Report',
          title: `${lab.testName} (${lab.id})`,
          subtitle: `${lab.labName} • Status: ${lab.status}`,
          detail: lab.summary,
          patientLabel: pt ? `${pt.name} (${pt.abhaId})` : lab.patientId,
          doctorName: '',
          badgeTone: lab.status === 'Completed' ? 'badge-success' : 'badge-warning',
        });
      });

    appointments
      .filter(
        (apt) =>
          currentUser.role === 'admin' ||
          (currentUser.role === 'patient' && apt.patientId === activePatientId) ||
          (currentUser.role === 'doctor' && apt.doctorId === currentUser.entityId)
      )
      .forEach((apt) => {
        const pt = patients.find((p) => p.id === apt.patientId);
        events.push({
          id: `TL-APT-${apt.id}`,
          date: apt.date,
          type: 'Appointment',
          title: `${apt.type} with ${apt.doctorName}`,
          subtitle: `${apt.hospitalName} • ${apt.time} • ${apt.status}`,
          detail: apt.reason,
          patientLabel: pt ? `${pt.name} (${pt.abhaId})` : apt.patientId,
          doctorName: apt.doctorName,
          badgeTone: 'badge-neutral',
        });
      });

    const q = searchQuery.trim().toLowerCase();
    return events
      .filter((ev) => {
        const matchesType = timelineTypeFilter === 'All' || ev.type === timelineTypeFilter;
        const matchesDoc =
          timelineDoctorFilter === 'All' || ev.doctorName === timelineDoctorFilter;
        const matchesDate = !timelineDateFilter || ev.date === timelineDateFilter;
        const matchesQ =
          !q ||
          ev.title.toLowerCase().includes(q) ||
          ev.detail.toLowerCase().includes(q) ||
          ev.patientLabel.toLowerCase().includes(q) ||
          ev.subtitle.toLowerCase().includes(q);
        return matchesType && matchesDoc && matchesDate && matchesQ;
      })
      .sort((a, b) =>
        sortOrder === 'newest'
          ? (b.date || '').localeCompare(a.date || '')
          : (a.date || '').localeCompare(b.date || '')
      );
  }, [
    currentUser,
    visibleRecords,
    prescriptions,
    labReports,
    appointments,
    patients,
    hasConsent,
    searchQuery,
    timelineTypeFilter,
    timelineDoctorFilter,
    timelineDateFilter,
    sortOrder,
  ]);

  const timelineDoctors = useMemo(
    () => Array.from(new Set(visibleRecords.map((r) => r.doctorName).filter(Boolean))),
    [visibleRecords]
  );

  const handleConsentSubmit = ({ patientId, purpose, scope }) => {
    const res = requestConsent({
      patientId,
      requesterId: currentUser.entityId,
      requesterName: currentUser.name,
      requesterRole: currentUser.role,
      organization: currentUser.organization,
      purpose,
      scope,
    });
    setConsentPatient(null);
    setBanner(res.success ? 'Consent request sent to patient.' : res.error);
  };

  const renderTimelineIcon = (type) => {
    if (type === 'Prescription') return <Pill size={16} style={{ color: 'var(--success)' }} />;
    if (type === 'Lab Report') return <FlaskConical size={16} style={{ color: 'var(--info)' }} />;
    if (type === 'Appointment') return <Calendar size={16} style={{ color: 'var(--warning)' }} />;
    return <FileText size={16} style={{ color: 'var(--primary)' }} />;
  };

  return (
    <DashboardLayout
      title="Medical Health Records & History Timeline"
      subtitle={
        currentUser?.role === 'patient'
          ? 'Your chronological digital medical history, prescriptions, lab reports & appointments'
          : currentUser?.role === 'admin'
          ? 'System-wide medical record index & chronological timeline'
          : 'Only records with active patient-approved consent are displayed'
      }
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`btn btn-sm ${viewMode === 'cards' ? 'btn-primary' : 'btn-outline'}`}
          >
            <LayoutGrid size={15} /> Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            className={`btn btn-sm ${viewMode === 'timeline' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Clock size={15} /> History Timeline
          </button>
          {currentUser?.role === 'doctor' && (
            <Link href="/records/new" className="btn btn-primary btn-sm">
              + Add New Patient Record
            </Link>
          )}
        </div>
      }
    >
      {banner && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            background: 'var(--info-bg)',
            borderColor: 'var(--info-border)',
            color: '#075985',
            fontWeight: 600,
            fontSize: '0.88rem',
          }}
        >
          {banner}
        </div>
      )}

      {viewMode === 'cards' ? (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <FileText size={19} style={{ color: 'var(--primary)' }} />
              Medical Records ({filteredRecords.length})
            </h2>
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort records"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by diagnosis, title, doctor, hospital, or ABHA ID..."
              filterValue={categoryFilter}
              onFilterChange={setCategoryFilter}
              filterLabel="All Categories"
              filterOptions={categories}
            />

            {filteredRecords.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                No authorized medical records found matching your filter.
              </div>
            ) : (
              <div className="cards-grid">
                {filteredRecords.map((rec) => {
                  const pt = patients.find((p) => p.id === rec.patientId);
                  return (
                    <MedicalRecordCard
                      key={rec.id}
                      record={rec}
                      patientName={currentUser?.role !== 'patient' ? pt?.name : null}
                      onViewDetails={(r) => router.push(`/records/${r.id}`)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <Clock size={19} style={{ color: 'var(--primary)' }} />
              Chronological Medical History Timeline ({timelineEvents.length})
            </h2>
          </div>
          <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <input
                type="text"
                className="form-control"
                style={{ flex: 1, minWidth: 200 }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search timeline events..."
              />
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={timelineTypeFilter}
                onChange={(e) => setTimelineTypeFilter(e.target.value)}
              >
                <option value="All">All Record Types</option>
                <option value="Medical Record">Consultations / Records</option>
                <option value="Prescription">Prescriptions</option>
                <option value="Lab Report">Lab Reports</option>
                <option value="Appointment">Appointments</option>
              </select>
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={timelineDoctorFilter}
                onChange={(e) => setTimelineDoctorFilter(e.target.value)}
              >
                <option value="All">All Doctors</option>
                {timelineDoctors.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={timelineDateFilter}
                onChange={(e) => setTimelineDateFilter(e.target.value)}
                aria-label="Filter by date"
              />
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {timelineEvents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                No timeline events match the selected filters.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {timelineEvents.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderLeft: '4px solid var(--primary)',
                      borderRadius: 12,
                      padding: '14px 16px',
                      background: 'var(--bg-page)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flex: 1 }}>
                      <div className="abha-mini-icon" style={{ marginTop: 2 }}>
                        {renderTimelineIcon(ev.type)}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                          <span className={`badge ${ev.badgeTone}`}>{ev.type}</span>
                          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                            {ev.date}
                          </span>
                          {currentUser?.role !== 'patient' && (
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                              • {ev.patientLabel}
                            </span>
                          )}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--text-navy)' }}>
                          {ev.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {ev.subtitle}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-body)', marginTop: 6 }}>
                          {ev.detail}
                        </div>
                      </div>
                    </div>
                    {ev.href && (
                      <Link href={ev.href} className="btn btn-soft btn-sm">
                        Open Record
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {unconsentedPatients.length > 0 && (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <ShieldAlert size={19} style={{ color: 'var(--warning)' }} />
              Restricted Patient Charts (Consent Not Yet Granted)
            </h2>
          </div>
          <div className="section-card-body">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {unconsentedPatients.map((pt) => (
                <div
                  key={pt.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 12,
                    padding: '12px 16px',
                    background: 'var(--bg-page)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <Lock size={16} style={{ color: 'var(--warning)' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{pt.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {pt.abhaId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConsentPatient(pt)}
                    className="btn btn-outline btn-sm"
                  >
                    Request Consent
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConsentModal
        isOpen={Boolean(consentPatient)}
        patient={consentPatient}
        onClose={() => setConsentPatient(null)}
        onSubmit={handleConsentSubmit}
      />
    </DashboardLayout>
  );
}

export default function HealthRecordsPage() {
  return (
    <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}>
      <HealthRecordsContent />
    </ProtectedRoute>
  );
}
