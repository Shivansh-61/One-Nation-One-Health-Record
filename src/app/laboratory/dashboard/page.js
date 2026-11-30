'use client';

import React, { useState, useMemo } from 'react';
import {
  FlaskConical,
  Clock,
  CheckCircle2,
  Upload,
  ShieldAlert,
  Lock,
  Plus,
  Paperclip,
  X,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import StatCard from '../../../components/StatCard';
import SearchBar from '../../../components/SearchBar';
import ConsentModal from '../../../components/ConsentModal';
import DataTable from '../../../components/DataTable';
import { useAuth } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';

function LaboratoryDashboardContent() {
  const { currentUser } = useAuth();
  const {
    patients,
    doctors,
    labReports,
    hasConsent,
    requestConsent,
    updateLabReport,
    addLabReportEntry,
  } = useHealth();

  const labId = currentUser?.entityId || 'LAB-401';
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [consentPatient, setConsentPatient] = useState(null);
  const [activeReport, setActiveReport] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [banner, setBanner] = useState('');

  // Result entry modal state
  const [paramName, setParamName] = useState('Fasting Total Cholesterol');
  const [paramValue, setParamValue] = useState('184');
  const [paramUnit, setParamUnit] = useState('mg/dL');
  const [paramRef, setParamRef] = useState('< 200');
  const [paramFlag, setParamFlag] = useState('Normal');
  const [resultSummary, setResultSummary] = useState('');
  const [resultAttachment, setResultAttachment] = useState('');
  const [nextStatus, setNextStatus] = useState('Completed');

  // Upload simulated report modal state
  const [uploadPatientId, setUploadPatientId] = useState('PAT-101');
  const [uploadTestName, setUploadTestName] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Biochemistry');
  const [uploadSummary, setUploadSummary] = useState('');
  const [uploadAttachment, setUploadAttachment] = useState('Lab_Report_Simulated.pdf');

  // New test request modal state
  const [reqPatientId, setReqPatientId] = useState('PAT-101');
  const [reqTestName, setReqTestName] = useState('');
  const [reqCategory, setReqCategory] = useState('Hematology');
  const [reqPriority, setReqPriority] = useState('Routine');
  const [reqDetails, setReqDetails] = useState('');

  const authorizedReports = useMemo(
    () =>
      labReports.filter((rep) => hasConsent(rep.patientId, labId, 'Lab Reports')),
    [labReports, labId, hasConsent]
  );

  const lockedPatients = useMemo(
    () => patients.filter((p) => !hasConsent(p.id, labId, 'Lab Reports')),
    [patients, labId, hasConsent]
  );

  const consentedPatients = useMemo(
    () => patients.filter((p) => hasConsent(p.id, labId, 'Lab Reports')),
    [patients, labId, hasConsent]
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return authorizedReports.filter((rep) => {
      const pt = patients.find((p) => p.id === rep.patientId);
      const matchesStatus = statusFilter === 'All' || rep.status === statusFilter;
      const matchesQuery =
        !q ||
        rep.id.toLowerCase().includes(q) ||
        rep.testName.toLowerCase().includes(q) ||
        rep.patientId.toLowerCase().includes(q) ||
        pt?.name.toLowerCase().includes(q) ||
        pt?.abhaId.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [authorizedReports, patients, searchQuery, statusFilter]);

  const pendingTests = authorizedReports.filter((r) => r.status !== 'Completed');
  const completedTests = authorizedReports.filter((r) => r.status === 'Completed');

  const handleOpenResultModal = (report) => {
    setActiveReport(report);
    setResultSummary(report.summary || '');
    setResultAttachment(report.attachmentName || `${report.id}_Verified_Report.pdf`);
    setNextStatus('Completed');
  };

  const handleSaveResults = (e) => {
    e.preventDefault();
    if (!activeReport) return;

    const newResults = [
      ...(activeReport.results || []),
      {
        parameter: paramName.trim(),
        value: paramValue.trim(),
        unit: paramUnit.trim(),
        referenceRange: paramRef.trim(),
        flag: paramFlag,
      },
    ];

    updateLabReport(
      activeReport.id,
      {
        status: nextStatus,
        summary: resultSummary.trim() || 'Diagnostic assay verified by laboratory pathologist.',
        attachmentName: resultAttachment.trim() || null,
        results: newResults,
      },
      currentUser?.name
    );

    setBanner(`Updated ${activeReport.id} (${activeReport.testName}) to ${nextStatus}.`);
    setActiveReport(null);
  };

  const handleUploadSimulatedReport = (e) => {
    e.preventDefault();
    if (!uploadTestName.trim()) return;

    const created = addLabReportEntry(
      {
        patientId: uploadPatientId,
        doctorId: doctors[0]?.id || 'DOC-201',
        labId,
        labName: currentUser?.name || 'SRL Diagnostics & Pathology',
        testName: uploadTestName.trim(),
        category: uploadCategory,
        status: 'Completed',
        technician: 'Automated Lab Gateway (Sim)',
        attachmentName: uploadAttachment.trim() || 'Simulated_Lab_Report.pdf',
        summary:
          uploadSummary.trim() ||
          'Simulated laboratory report uploaded and published to patient ABHA locker.',
        results: [
          {
            parameter: 'Primary Biomarker',
            value: 'Within Reference',
            unit: 'Qualitative',
            referenceRange: 'Normal',
            flag: 'Normal',
          },
        ],
      },
      currentUser?.name
    );

    setBanner(`Uploaded simulated report ${created.id} for patient ${uploadPatientId}.`);
    setUploadTestName('');
    setUploadSummary('');
    setShowUploadModal(false);
  };

  const handleCreateTestRequest = (e) => {
    e.preventDefault();
    if (!reqTestName.trim()) return;

    const created = addLabReportEntry(
      {
        patientId: reqPatientId,
        doctorId: doctors[0]?.id || 'DOC-201',
        labId,
        labName: currentUser?.name || 'SRL Diagnostics & Pathology',
        testName: reqTestName.trim(),
        category: reqCategory,
        priority: reqPriority,
        status: 'Pending',
        technician: 'Pending Sample Processing',
        summary:
          reqDetails.trim() ||
          'Diagnostic test requisition queued for laboratory sample analysis.',
        results: [],
      },
      currentUser?.name
    );

    setBanner(`Created lab test request ${created.id} (${created.testName}).`);
    setReqTestName('');
    setReqDetails('');
    setShowRequestModal(false);
  };

  const handleConsentSubmit = ({ patientId, purpose, scope }) => {
    const res = requestConsent({
      patientId,
      requesterId: labId,
      requesterName: currentUser?.name || 'Laboratory Partner',
      requesterRole: 'laboratory',
      organization: currentUser?.organization || 'ABHA Diagnostic Partner',
      purpose,
      scope,
    });
    setConsentPatient(null);
    setBanner(res.success ? 'Lab report consent request sent to patient.' : res.error);
  };

  return (
    <DashboardLayout
      title={`Laboratory Workbench — ${currentUser?.name || 'SRL Diagnostics'}`}
      subtitle={`Facility ID: ${currentUser?.abhaId || 'HFR-LAB-8820-519'} • Authorized Diagnostic Reporting`}
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              if (consentedPatients[0]) setReqPatientId(consentedPatients[0].id);
              setShowRequestModal(true);
            }}
            className="btn btn-outline btn-sm"
          >
            <Plus size={15} /> New Test Request
          </button>
          <button
            type="button"
            onClick={() => {
              if (consentedPatients[0]) setUploadPatientId(consentedPatients[0].id);
              setShowUploadModal(true);
            }}
            className="btn btn-primary btn-sm"
          >
            <Upload size={15} /> Upload Simulated Report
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
            fontSize: '0.88rem',
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} className="btn btn-ghost btn-sm">
            <X size={15} />
          </button>
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Total Authorized Reports"
          value={authorizedReports.length}
          trend="Consent-verified patients"
          icon={FlaskConical}
          tone="blue"
        />
        <StatCard
          label="Pending / In Progress"
          value={pendingTests.length}
          trend="Awaiting lab results"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Completed Tests"
          value={completedTests.length}
          trend="Published to patient locker"
          positive
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Consented Patients"
          value={consentedPatients.length}
          trend="Active diagnostic access"
          icon={ShieldAlert}
          tone="sky"
        />
      </div>

      {/* Test Requisitions & Report History */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <FlaskConical size={19} style={{ color: 'var(--primary)' }} />
            Authorized Test Requests &amp; Report History
          </h2>
        </div>
        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by Test Name, Report ID, Patient ID, or ABHA ID..."
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterLabel="All Statuses"
            filterOptions={['Pending', 'In Progress', 'Completed']}
          />

          <DataTable
            data={filteredReports}
            columns={[
              { key: 'id', header: 'Report ID' },
              {
                key: 'patientId',
                header: 'Patient & ABHA',
                render: (row) => {
                  const pt = patients.find((p) => p.id === row.patientId);
                  return (
                    <div>
                      <strong>{pt?.name || row.patientId}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {pt?.abhaId}
                      </div>
                    </div>
                  );
                },
              },
              {
                key: 'testName',
                header: 'Requested Test',
                render: (row) => (
                  <div>
                    <div>{row.testName}</div>
                    {row.attachmentName && (
                      <div style={{ fontSize: '0.73rem', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Paperclip size={11} /> {row.attachmentName}
                      </div>
                    )}
                  </div>
                ),
              },
              { key: 'category', header: 'Category' },
              { key: 'requestedDate', header: 'Requested' },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <span
                    className={`badge ${
                      row.status === 'Completed'
                        ? 'badge-success'
                        : row.status === 'In Progress'
                        ? 'badge-info'
                        : 'badge-warning'
                    }`}
                  >
                    {row.status}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {row.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateLabReport(row.id, { status: 'In Progress' }, currentUser?.name)
                        }
                        className="btn btn-outline btn-sm"
                      >
                        Start Assay
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleOpenResultModal(row)}
                      className="btn btn-soft btn-sm"
                    >
                      {row.status === 'Completed' ? 'Add Parameter' : 'Enter Results'}
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Consent Requests Needed */}
      {lockedPatients.length > 0 && (
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <Lock size={18} style={{ color: 'var(--warning)' }} />
              Unconsented Patients (Request Lab Access)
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
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{pt.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {pt.id} • {pt.abhaId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConsentPatient(pt)}
                    className="btn btn-outline btn-sm"
                  >
                    Request Access
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Enter Lab Results Modal */}
      {activeReport && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3>Add Test Results — {activeReport.id}</h3>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveResults}>
              <div className="modal-body">
                <div style={{ fontWeight: 700 }}>{activeReport.testName}</div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Parameter Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={paramName}
                      onChange={(e) => setParamName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Observed Value</label>
                    <input
                      type="text"
                      className="form-control"
                      value={paramValue}
                      onChange={(e) => setParamValue(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="grid-3" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <input
                      type="text"
                      className="form-control"
                      value={paramUnit}
                      onChange={(e) => setParamUnit(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Reference Range</label>
                    <input
                      type="text"
                      className="form-control"
                      value={paramRef}
                      onChange={(e) => setParamRef(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Flag</label>
                    <select
                      className="form-control"
                      value={paramFlag}
                      onChange={(e) => setParamFlag(e.target.value)}
                    >
                      <option>Normal</option>
                      <option>Borderline</option>
                      <option>High</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Update Status</label>
                    <select
                      className="form-control"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                    >
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Simulated Attachment File</label>
                    <input
                      type="text"
                      className="form-control"
                      value={resultAttachment}
                      onChange={(e) => setResultAttachment(e.target.value)}
                      placeholder="e.g., Report_LBR3002.pdf"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Pathologist Summary</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={resultSummary}
                    onChange={(e) => setResultSummary(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-success">
                  Publish Results
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Test Request Modal */}
      {showRequestModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3>Log New Lab Test Request</h3>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateTestRequest}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Consented Patient</label>
                  <select
                    className="form-control"
                    value={reqPatientId}
                    onChange={(e) => setReqPatientId(e.target.value)}
                  >
                    {consentedPatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.abhaId})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Test Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={reqTestName}
                    onChange={(e) => setReqTestName(e.target.value)}
                    placeholder="e.g., Serum Creatinine & eGFR"
                    required
                  />
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={reqCategory}
                      onChange={(e) => setReqCategory(e.target.value)}
                    >
                      <option>Hematology</option>
                      <option>Biochemistry</option>
                      <option>Endocrinology</option>
                      <option>Cardiology Diagnostics</option>
                      <option>Microbiology</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select
                      className="form-control"
                      value={reqPriority}
                      onChange={(e) => setReqPriority(e.target.value)}
                    >
                      <option>Routine</option>
                      <option>Priority</option>
                      <option>STAT / Urgent</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Sample / Clinical Details</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={reqDetails}
                    onChange={(e) => setReqDetails(e.target.value)}
                    placeholder="Fasting requirements, sample tube type, or clinical notes..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Test Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Simulated Report Modal */}
      {showUploadModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3>Upload Simulated Lab Report Entry</h3>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUploadSimulatedReport}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Consented Patient</label>
                  <select
                    className="form-control"
                    value={uploadPatientId}
                    onChange={(e) => setUploadPatientId(e.target.value)}
                  >
                    {consentedPatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.abhaId})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Diagnostic Test / Panel Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={uploadTestName}
                    onChange={(e) => setUploadTestName(e.target.value)}
                    placeholder="e.g., Liver Function Test (LFT)"
                    required
                  />
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                    >
                      <option>Biochemistry</option>
                      <option>Hematology</option>
                      <option>Endocrinology</option>
                      <option>Cardiology Diagnostics</option>
                      <option>Microbiology</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Simulated PDF Attachment</label>
                    <input
                      type="text"
                      className="form-control"
                      value={uploadAttachment}
                      onChange={(e) => setUploadAttachment(e.target.value)}
                      placeholder="e.g., LFT_Report.pdf"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Simulated Report Findings Summary</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={uploadSummary}
                    onChange={(e) => setUploadSummary(e.target.value)}
                    placeholder="Summarize test impressions..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Report Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConsentModal
        isOpen={Boolean(consentPatient)}
        patient={consentPatient}
        defaultScopes={['Lab Reports']}
        onClose={() => setConsentPatient(null)}
        onSubmit={handleConsentSubmit}
      />
    </DashboardLayout>
  );
}

export default function LaboratoryDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['laboratory']}>
      <LaboratoryDashboardContent />
    </ProtectedRoute>
  );
}
