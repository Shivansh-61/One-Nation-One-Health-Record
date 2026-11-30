'use client';

import React, { useState, useMemo } from 'react';
import { Pill, Printer } from 'lucide-react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import PrescriptionCard from '../../components/PrescriptionCard';
import { useAuth } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';

function PrescriptionsContent() {
  const { currentUser } = useAuth();
  const {
    patients,
    prescriptions,
    hasConsent,
    toggleMedicineDispensed,
    markPrescriptionFulfilled,
  } = useHealth();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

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

  const visiblePrescriptions = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'patient') {
      return prescriptions.filter((rx) => rx.patientId === activePatientId);
    }
    if (currentUser.role === 'admin') {
      return prescriptions;
    }
    return prescriptions.filter((rx) =>
      hasConsent(rx.patientId, currentUser.entityId, 'Prescriptions')
    );
  }, [currentUser, prescriptions, hasConsent]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visiblePrescriptions.filter((rx) => {
      const pt = patients.find((p) => p.id === rx.patientId);
      const matchesStatus = statusFilter === 'All' || rx.status === statusFilter;
      const matchesQ =
        !q ||
        rx.id.toLowerCase().includes(q) ||
        rx.diagnosis.toLowerCase().includes(q) ||
        rx.doctorName.toLowerCase().includes(q) ||
        pt?.name.toLowerCase().includes(q) ||
        pt?.abhaId.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [visiblePrescriptions, patients, searchQuery, statusFilter]);

  return (
    <DashboardLayout
      title="Digital Prescriptions"
      subtitle={
        currentUser?.role === 'pharmacy'
          ? 'Dispense authorized e-prescriptions and mark fulfillment status'
          : 'Consent-verified digital prescriptions and dispensing status'
      }
      actions={
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-outline btn-sm"
        >
          <Printer size={15} /> Print All / PDF
        </button>
      }
    >
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <Pill size={19} style={{ color: 'var(--primary)' }} />
            Prescriptions ({filtered.length})
          </h2>
        </div>

        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by RX ID, diagnosis, doctor, patient name, or ABHA ID..."
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterLabel="All Statuses"
            filterOptions={['Pending', 'Partially Dispensed', 'Fulfilled']}
          />

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
              No authorized prescriptions match your filter.
            </div>
          ) : (
            <div className="cards-grid">
              {filtered.map((rx) => {
                const pt = patients.find((p) => p.id === rx.patientId);
                return (
                  <PrescriptionCard
                    key={rx.id}
                    prescription={rx}
                    patientName={currentUser?.role !== 'patient' ? pt?.name : null}
                    canDispense={currentUser?.role === 'pharmacy'}
                    canPrint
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
    </DashboardLayout>
  );
}

export default function PrescriptionsPage() {
  return (
    <ProtectedRoute allowedRoles={['patient', 'doctor', 'pharmacy', 'admin']}>
      <PrescriptionsContent />
    </ProtectedRoute>
  );
}
