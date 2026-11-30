'use client';

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Ban,
  Send,
} from 'lucide-react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import ConsentModal from '../../components/ConsentModal';
import DataTable from '../../components/DataTable';
import { useAuth, ROLE_LABELS } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';

function ConsentManagementContent() {
  const { currentUser } = useAuth();
  const {
    patients,
    consents,
    requestConsent,
    respondToConsent,
    revokeConsent,
  } = useHealth();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalPatient, setModalPatient] = useState(null);
  const [feedback, setFeedback] = useState('');

  const isPatient = currentUser?.role === 'patient';
  const isAdmin = currentUser?.role === 'admin';
  const isProvider = ['doctor', 'pharmacy', 'laboratory'].includes(currentUser?.role);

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

  const scopedConsents = useMemo(() => {
    if (!currentUser) return [];
    if (isPatient) {
      return consents.filter((c) => c.patientId === activePatientId);
    }
    if (isAdmin) {
      return consents;
    }
    return consents.filter((c) => c.requesterId === currentUser.entityId);
  }, [currentUser, consents, isPatient, isAdmin, activePatientId]);

  const pendingRequests = useMemo(
    () => scopedConsents.filter((c) => c.status === 'Pending'),
    [scopedConsents]
  );

  const activePermissions = useMemo(
    () => scopedConsents.filter((c) => c.status === 'Approved'),
    [scopedConsents]
  );

  const filteredConsents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedConsents.filter((c) => {
      const pt = patients.find((p) => p.id === c.patientId);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesQ =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.requesterName.toLowerCase().includes(q) ||
        c.organization.toLowerCase().includes(q) ||
        c.purpose.toLowerCase().includes(q) ||
        pt?.name.toLowerCase().includes(q) ||
        pt?.abhaId.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [scopedConsents, patients, searchQuery, statusFilter]);

  const handleRequestSubmit = ({ patientId, purpose, scope }) => {
    const res = requestConsent({
      patientId,
      requesterId: currentUser.entityId,
      requesterName: currentUser.name,
      requesterRole: currentUser.role,
      organization: currentUser.organization,
      purpose,
      scope,
    });
    setModalPatient(null);
    setFeedback(
      res.success
        ? 'Consent request created! Log in as that patient to Approve or Reject it.'
        : res.error
    );
  };

  return (
    <DashboardLayout
      title="ABHA Consent & Privacy Governance"
      subtitle={
        isPatient
          ? 'Review incoming data access requests, approve permissions, or revoke access anytime'
          : isAdmin
          ? 'Global consent audit ledger across all patients and providers'
          : 'Track your patient data access permissions and request new consent artifacts'
      }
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

      {/* Patient Pending Approval Cards */}
      {isPatient && (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <ShieldAlert size={19} style={{ color: 'var(--warning)' }} />
              Incoming Access Requests ({pendingRequests.length})
            </h2>
          </div>
          <div className="section-card-body">
            {pendingRequests.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                You have no pending access requests right now.
              </p>
            ) : (
              <div className="cards-grid">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="record-card"
                    style={{ borderColor: 'var(--warning-border)', background: '#fffdf7' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-info">
                        {ROLE_LABELS[req.requesterRole]}
                      </span>
                      <span className="badge badge-warning">Pending Approval</span>
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1.02rem' }}>{req.requesterName}</h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {req.organization}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-body)' }}>
                      <strong>Purpose:</strong> {req.purpose}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {req.scope.map((s) => (
                        <span key={s} className="badge badge-neutral">
                          {s}
                        </span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                      <button
                        type="button"
                        onClick={() => {
                          respondToConsent(req.id, 'Approved');
                          setFeedback(`Approved consent for ${req.requesterName}.`);
                        }}
                        className="btn btn-success btn-sm"
                        style={{ flex: 1 }}
                      >
                        <CheckCircle2 size={15} /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          respondToConsent(req.id, 'Rejected');
                          setFeedback(`Rejected consent request from ${req.requesterName}.`);
                        }}
                        className="btn btn-danger btn-sm"
                        style={{ flex: 1 }}
                      >
                        <XCircle size={15} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Patient Active Approved Permissions with Revoke */}
      {isPatient && (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <ShieldCheck size={19} style={{ color: 'var(--success)' }} />
              Active Approved Permissions ({activePermissions.length})
            </h2>
          </div>
          <div className="section-card-body">
            {activePermissions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                No providers currently hold active access to your health records.
              </p>
            ) : (
              <div className="cards-grid">
                {activePermissions.map((grant) => (
                  <div key={grant.id} className="record-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-info">
                        {ROLE_LABELS[grant.requesterRole]}
                      </span>
                      <span className="badge badge-success">Approved</span>
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1rem' }}>{grant.requesterName}</h4>
                      <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                        {grant.organization}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-body)' }}>
                      <strong>Granted Scopes:</strong> {grant.scope.join(', ')}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Approved: {grant.updatedAt} • Valid Until: {grant.validUntil}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        revokeConsent(grant.id);
                        setFeedback(
                          `Revoked health record access for ${grant.requesterName}. They immediately lose record visibility.`
                        );
                      }}
                      className="btn btn-outline btn-sm"
                      style={{ color: 'var(--danger)', borderColor: 'var(--danger-border)' }}
                    >
                      <Ban size={15} /> Revoke Access Permission
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Provider New Consent Request Launcher */}
      {isProvider && (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <Send size={18} style={{ color: 'var(--primary)' }} />
              Send New Patient Consent Request
            </h2>
          </div>
          <div className="section-card-body">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {patients.map((pt) => {
                const existing = consents.find(
                  (c) =>
                    c.patientId === pt.id &&
                    c.requesterId === currentUser.entityId &&
                    (c.status === 'Approved' || c.status === 'Pending')
                );
                return (
                  <div
                    key={pt.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 12,
                      padding: '12px 15px',
                      background: 'var(--bg-page)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{pt.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {pt.abhaId}
                      </div>
                    </div>
                    {existing ? (
                      <span
                        className={`badge ${
                          existing.status === 'Approved' ? 'badge-success' : 'badge-warning'
                        }`}
                      >
                        {existing.status}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setModalPatient(pt)}
                        className="btn btn-primary btn-sm"
                      >
                        Request Consent
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Complete Consent Ledger Table */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <ShieldCheck size={19} style={{ color: 'var(--primary)' }} />
            Consent Audit History
          </h2>
        </div>
        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search consent ledger by ID, provider, patient, or purpose..."
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterLabel="All Statuses"
            filterOptions={['Approved', 'Pending', 'Rejected', 'Revoked']}
          />

          <DataTable
            data={filteredConsents}
            columns={[
              { key: 'id', header: 'Consent ID' },
              {
                key: 'patientId',
                header: 'Patient',
                render: (c) =>
                  patients.find((p) => p.id === c.patientId)?.name || c.patientId,
              },
              {
                key: 'requesterName',
                header: 'Provider / Facility',
                render: (c) => (
                  <div>
                    <strong>{c.requesterName}</strong>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {ROLE_LABELS[c.requesterRole]} • {c.organization}
                    </div>
                  </div>
                ),
              },
              {
                key: 'scope',
                header: 'Scopes',
                render: (c) => c.scope.join(', '),
              },
              { key: 'purpose', header: 'Purpose' },
              {
                key: 'status',
                header: 'Status',
                render: (c) => (
                  <span
                    className={`badge ${
                      c.status === 'Approved'
                        ? 'badge-success'
                        : c.status === 'Pending'
                        ? 'badge-warning'
                        : 'badge-danger'
                    }`}
                  >
                    {c.status}
                  </span>
                ),
              },
              { key: 'updatedAt', header: 'Updated' },
            ]}
          />
        </div>
      </div>

      <ConsentModal
        isOpen={Boolean(modalPatient)}
        patient={modalPatient}
        defaultScopes={
          currentUser?.role === 'pharmacy'
            ? ['Prescriptions']
            : currentUser?.role === 'laboratory'
            ? ['Lab Reports']
            : ['Medical Records', 'Lab Reports']
        }
        onClose={() => setModalPatient(null)}
        onSubmit={handleRequestSubmit}
      />
    </DashboardLayout>
  );
}

export default function ConsentManagementPage() {
  return (
    <ProtectedRoute
      allowedRoles={['patient', 'doctor', 'pharmacy', 'laboratory', 'admin']}
    >
      <ConsentManagementContent />
    </ProtectedRoute>
  );
}
