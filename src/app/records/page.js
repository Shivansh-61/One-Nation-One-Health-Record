'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileText, ShieldAlert, Lock } from 'lucide-react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import MedicalRecordCard from '../../components/MedicalRecordCard';
import ConsentModal from '../../components/ConsentModal';
import { useAuth } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';

function HealthRecordsContent() {
  const { currentUser } = useAuth();
  const { patients, records, hasConsent, requestConsent } = useHealth();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [consentPatient, setConsentPatient] = useState(null);
  const [banner, setBanner] = useState('');

  const visibleRecords = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'patient') {
      return records.filter((r) => r.patientId === currentUser.entityId);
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
    return visibleRecords.filter((rec) => {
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
  }, [visibleRecords, patients, searchQuery, categoryFilter]);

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

  return (
    <DashboardLayout
      title="Medical Health Records"
      subtitle={
        currentUser?.role === 'patient'
          ? 'Your chronological digital medical history and visit summaries'
          : currentUser?.role === 'admin'
          ? 'System-wide medical record index (Demo Sandbox)'
          : 'Only records with active patient-approved consent are displayed'
      }
      actions={
        currentUser?.role === 'doctor' ? (
          <Link href="/records/new" className="btn btn-primary btn-sm">
            + Add New Patient Record
          </Link>
        ) : null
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

      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <FileText size={19} style={{ color: 'var(--primary)' }} />
            Medical Records ({filteredRecords.length})
          </h2>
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
