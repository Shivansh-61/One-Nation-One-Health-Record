'use client';

import React, { useState, useMemo } from 'react';
import {
  Pill,
  Clock,
  CheckCircle2,
  ClipboardList,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import StatCard from '../../../components/StatCard';
import SearchBar from '../../../components/SearchBar';
import PrescriptionCard from '../../../components/PrescriptionCard';
import ConsentModal from '../../../components/ConsentModal';
import DataTable from '../../../components/DataTable';
import { useAuth } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';

function PharmacyDashboardContent() {
  const { currentUser } = useAuth();
  const {
    patients,
    prescriptions,
    activityLogs,
    hasConsent,
    requestConsent,
    toggleMedicineDispensed,
    markPrescriptionFulfilled,
  } = useHealth();

  const pharmacyId = currentUser?.entityId || 'PHM-301';
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [consentPatient, setConsentPatient] = useState(null);
  const [feedback, setFeedback] = useState('');

  const authorizedPrescriptions = useMemo(
    () =>
      prescriptions.filter((rx) =>
        hasConsent(rx.patientId, pharmacyId, 'Prescriptions')
      ),
    [prescriptions, pharmacyId, hasConsent]
  );

  const lockedPatients = useMemo(
    () =>
      patients.filter((p) => !hasConsent(p.id, pharmacyId, 'Prescriptions')),
    [patients, pharmacyId, hasConsent]
  );

  const filteredPrescriptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return authorizedPrescriptions.filter((rx) => {
      const patient = patients.find((p) => p.id === rx.patientId);
      const matchesStatus = statusFilter === 'All' || rx.status === statusFilter;
      const matchesQuery =
        !q ||
        rx.id.toLowerCase().includes(q) ||
        rx.patientId.toLowerCase().includes(q) ||
        patient?.name.toLowerCase().includes(q) ||
        patient?.abhaId.toLowerCase().includes(q) ||
        rx.diagnosis.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [authorizedPrescriptions, patients, searchQuery, statusFilter]);

  const pendingCount = authorizedPrescriptions.filter(
    (rx) => rx.status !== 'Fulfilled'
  ).length;
  const completedCount = authorizedPrescriptions.filter(
    (rx) => rx.status === 'Fulfilled'
  ).length;
  const pharmacyLogs = activityLogs.filter((l) => l.role === 'pharmacy');

  const handleConsentSubmit = ({ patientId, purpose, scope }) => {
    const res = requestConsent({
      patientId,
      requesterId: pharmacyId,
      requesterName: currentUser?.name || 'Pharmacy Partner',
      requesterRole: 'pharmacy',
      organization: currentUser?.organization || 'ABHA Partner Pharmacy',
      purpose,
      scope,
    });
    setConsentPatient(null);
    setFeedback(
      res.success
        ? 'Prescription consent request dispatched to patient.'
        : res.error
    );
  };

  return (
    <DashboardLayout
      title={`Pharmacy Desk — ${currentUser?.name || 'MedPlus Wellness'}`}
      subtitle={`Facility ID: ${currentUser?.abhaId || 'HFR-PHM-4410-908'} • Consent-Verified E-Prescription Dispensing`}
    >
      {feedback && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            background: 'var(--success-bg)',
            borderColor: 'var(--success-border)',
            color: '#065f46',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          {feedback}
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Authorized Prescriptions"
          value={authorizedPrescriptions.length}
          trend="Active patient consent"
          icon={Pill}
          tone="blue"
        />
        <StatCard
          label="Pending Prescriptions"
          value={pendingCount}
          trend="Awaiting dispensing"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Completed Orders"
          value={completedCount}
          trend="Fully dispensed"
          positive
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Pharmacy Activities"
          value={pharmacyLogs.length}
          trend="Recent dispense events"
          icon={ClipboardList}
          tone="sky"
        />
      </div>

      {/* Authorized Prescription Queue */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <Pill size={19} style={{ color: 'var(--primary)' }} />
            Authorized Digital Prescriptions
          </h2>
        </div>
        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by Patient ID (PAT-101), ABHA ID, Patient Name, or RX ID..."
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterLabel="All Statuses"
            filterOptions={['Pending', 'Partially Dispensed', 'Fulfilled']}
          />

          {filteredPrescriptions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
              No authorized prescriptions match your search criteria.
            </div>
          ) : (
            <div className="cards-grid">
              {filteredPrescriptions.map((rx) => {
                const pt = patients.find((p) => p.id === rx.patientId);
                return (
                  <PrescriptionCard
                    key={rx.id}
                    prescription={rx}
                    patientName={pt?.name}
                    canDispense
                    onToggleMedicine={(id, idx) =>
                      toggleMedicineDispensed(id, idx, currentUser?.name)
                    }
                    onMarkFulfilled={(id) =>
                      markPrescriptionFulfilled(id, currentUser?.name)
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Unconsented Patients Request Section */}
      {lockedPatients.length > 0 && (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <ShieldAlert size={19} style={{ color: 'var(--warning)' }} />
              Patients Requiring Pharmacy Consent
            </h2>
          </div>
          <div className="section-card-body">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {lockedPatients.map((pt) => (
                <div
                  key={pt.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 12,
                    padding: '12px 16px',
                    background: 'var(--bg-page)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <Lock size={17} style={{ color: 'var(--text-muted)' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{pt.name}</div>
                    <div style={{ fontSize: '0.76rem', fontFamily: 'Courier New, monospace', color: 'var(--text-muted)' }}>
                      {pt.id} • {pt.abhaId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConsentPatient(pt)}
                    className="btn btn-outline btn-sm"
                  >
                    Request Rx Consent
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Pharmacy Activities */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">Recent Pharmacy Dispensing History</h2>
        </div>
        <div className="section-card-body" style={{ padding: 0 }}>
          <DataTable
            data={pharmacyLogs}
            emptyMessage="No pharmacy activity recorded yet."
            columns={[
              { key: 'timestamp', header: 'Timestamp' },
              { key: 'action', header: 'Event' },
              { key: 'details', header: 'Details' },
            ]}
          />
        </div>
      </div>

      <ConsentModal
        isOpen={Boolean(consentPatient)}
        patient={consentPatient}
        defaultScopes={['Prescriptions']}
        onClose={() => setConsentPatient(null)}
        onSubmit={handleConsentSubmit}
      />
    </DashboardLayout>
  );
}

export default function PharmacyDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['pharmacy']}>
      <PharmacyDashboardContent />
    </ProtectedRoute>
  );
}
