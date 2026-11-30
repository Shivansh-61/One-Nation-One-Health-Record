'use client';

import React, { useState, useMemo } from 'react';
import { FlaskConical, CheckCircle2, Clock, Printer, Paperclip } from 'lucide-react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import { useAuth } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';

function LabReportsContent() {
  const { currentUser } = useAuth();
  const { patients, labReports, hasConsent } = useHealth();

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

  const visibleReports = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'patient') {
      return labReports.filter((r) => r.patientId === activePatientId);
    }
    if (currentUser.role === 'admin') {
      return labReports;
    }
    return labReports.filter((r) =>
      hasConsent(r.patientId, currentUser.entityId, 'Lab Reports')
    );
  }, [currentUser, labReports, hasConsent]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleReports.filter((rep) => {
      const pt = patients.find((p) => p.id === rep.patientId);
      const matchesStatus = statusFilter === 'All' || rep.status === statusFilter;
      const matchesQ =
        !q ||
        rep.id.toLowerCase().includes(q) ||
        rep.testName.toLowerCase().includes(q) ||
        rep.labName.toLowerCase().includes(q) ||
        pt?.name.toLowerCase().includes(q) ||
        pt?.abhaId.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [visibleReports, patients, searchQuery, statusFilter]);

  return (
    <DashboardLayout
      title="Laboratory Diagnostics & Reports"
      subtitle="Structured diagnostic panels, reference ranges, and live status tracking"
      actions={
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-outline btn-sm"
        >
          <Printer size={15} /> Print / PDF
        </button>
      }
    >
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <FlaskConical size={19} style={{ color: 'var(--primary)' }} />
            Authorized Lab Reports ({filteredReports.length})
          </h2>
        </div>

        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by test name, lab facility, report ID, or patient..."
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterLabel="All Statuses"
            filterOptions={['Pending', 'In Progress', 'Completed']}
          />

          {filteredReports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
              No authorized laboratory reports match your search.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {filteredReports.map((rep) => {
                const pt = patients.find((p) => p.id === rep.patientId);
                return (
                  <div className="record-card" key={rep.id}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                          <span style={{ fontFamily: 'Courier New, monospace', fontWeight: 700, color: 'var(--primary)' }}>
                            {rep.id}
                          </span>
                          <span className="badge badge-info">{rep.category}</span>
                          <span
                            className={`badge ${
                              rep.status === 'Completed'
                                ? 'badge-success'
                                : rep.status === 'In Progress'
                                ? 'badge-info'
                                : 'badge-warning'
                            }`}
                          >
                            {rep.status === 'Completed' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                            {rep.status}
                          </span>
                          {rep.attachmentName && (
                            <span className="badge badge-neutral">
                              <Paperclip size={11} /> {rep.attachmentName}
                            </span>
                          )}
                        </div>
                        <h3 style={{ fontSize: '1.08rem' }}>{rep.testName}</h3>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                          {rep.labName} • Technician: {rep.technician}
                          {currentUser?.role !== 'patient' && pt ? ` • Patient: ${pt.name} (${pt.abhaId})` : ''}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <div>Requested: {rep.requestedDate}</div>
                        <div>Completed: {rep.completedDate || 'Pending'}</div>
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-soft-blue)',
                        padding: '10px 14px',
                        borderRadius: 10,
                        fontSize: '0.85rem',
                        color: 'var(--text-navy)',
                      }}
                    >
                      <strong>Clinical Summary:</strong> {rep.summary}
                    </div>

                    {rep.results && rep.results.length > 0 && (
                      <DataTable
                        rowKey="parameter"
                        data={rep.results}
                        columns={[
                          { key: 'parameter', header: 'Parameter' },
                          {
                            key: 'value',
                            header: 'Observed Value',
                            render: (r) => <strong>{r.value} {r.unit}</strong>,
                          },
                          { key: 'referenceRange', header: 'Reference Range' },
                          {
                            key: 'flag',
                            header: 'Flag',
                            render: (r) => (
                              <span
                                className={`badge ${
                                  r.flag === 'Normal'
                                    ? 'badge-success'
                                    : r.flag === 'Borderline'
                                    ? 'badge-warning'
                                    : 'badge-danger'
                                }`}
                              >
                                {r.flag}
                              </span>
                            ),
                          },
                        ]}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function LabReportsPage() {
  return (
    <ProtectedRoute allowedRoles={['patient', 'doctor', 'laboratory', 'admin']}>
      <LabReportsContent />
    </ProtectedRoute>
  );
}
