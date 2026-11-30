'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  Stethoscope,
  Pill,
  FlaskConical,
  FileText,
  UserPlus,
  Edit3,
  Trash2,
  Power,
  Activity,
  BarChart3,
  RotateCcw,
  CalendarClock,
  Eye,
  X,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import StatCard from '../../../components/StatCard';
import SearchBar from '../../../components/SearchBar';
import DataTable from '../../../components/DataTable';
import ConfirmModal from '../../../components/ConfirmModal';
import AbhaQrCode from '../../../components/AbhaQrCode';
import { useAuth, ROLE_LABELS } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';
import { formatAbhaId } from '../../../utils/helpers';

function AdminDashboardContent() {
  const {
    users,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    currentUser,
    resetAuthStorage,
  } = useAuth();
  const {
    patients,
    records,
    prescriptions,
    labReports,
    appointments,
    consents,
    activityLogs,
    addActivityLog,
    registerPatient,
    updatePatientProfile,
    resetDemoData,
  } = useHealth();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [patientSearch, setPatientSearch] = useState('');
  const [banner, setBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Reset Demo Data Confirmation
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Add / Edit User Modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('demo123');
  const [formRole, setFormRole] = useState('patient');
  const [formOrg, setFormOrg] = useState('');
  const [formPhone, setFormPhone] = useState('');

  // Patient Management Modals
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [ptName, setPtName] = useState('');
  const [ptAbha, setPtAbha] = useState('');
  const [ptAge, setPtAge] = useState('30');
  const [ptGender, setPtGender] = useState('Male');
  const [ptBlood, setPtBlood] = useState('O+');
  const [ptPhone, setPtPhone] = useState('+91 98000 12345');
  const [ptCity, setPtCity] = useState('Pune');
  const [ptState, setPtState] = useState('Maharashtra');
  const [ptAllergies, setPtAllergies] = useState('');
  const [ptConditions, setPtConditions] = useState('');

  const [viewingPatient, setViewingPatient] = useState(null);

  const counts = useMemo(() => {
    return {
      patient: users.filter((u) => u.role === 'patient').length,
      doctor: users.filter((u) => u.role === 'doctor').length,
      pharmacy: users.filter((u) => u.role === 'pharmacy').length,
      laboratory: users.filter((u) => u.role === 'laboratory').length,
      admin: users.filter((u) => u.role === 'admin').length,
    };
  }, [users]);

  // Dynamic monthly consultations computed from records & appointments
  const monthlyConsultations = useMemo(() => {
    const map = {};
    records.forEach((r) => {
      if (!r.date) return;
      const month = r.date.slice(0, 7);
      map[month] = (map[month] || 0) + 1;
    });
    appointments.forEach((a) => {
      if (!a.date) return;
      const month = a.date.slice(0, 7);
      map[month] = (map[month] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-5);
  }, [records, appointments]);

  const maxMonthlyCount = Math.max(
    ...monthlyConsultations.map(([, c]) => c),
    1
  );

  const labCompletionRate = useMemo(() => {
    if (labReports.length === 0) return 0;
    const completed = labReports.filter((l) => l.status === 'Completed').length;
    return Math.round((completed / labReports.length) * 100);
  }, [labReports]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      const matchesQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.abhaId.toLowerCase().includes(q);
      return matchesRole && matchesQ;
    });
  }, [users, searchQuery, roleFilter]);

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.abhaId.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
    );
  }, [patients, patientSearch]);

  const openAddModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormPassword('demo123');
    setFormRole('patient');
    setFormOrg('');
    setFormPhone('+91 98000 12345');
    setErrorBanner('');
    setUserModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormPassword(user.password);
    setFormRole(user.role);
    setFormOrg(user.organization);
    setFormPhone(user.phone);
    setErrorBanner('');
    setUserModalOpen(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    setErrorBanner('');
    if (!formName.trim() || !formEmail.trim()) {
      setErrorBanner('Name and Email are required.');
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, {
        name: formName.trim(),
        email: formEmail.trim().toLowerCase(),
        role: formRole,
        organization: formOrg.trim(),
        phone: formPhone.trim(),
      });
      addActivityLog(
        currentUser?.name || 'Admin',
        'admin',
        'USER_UPDATED',
        `Updated user ${editingUser.id} (${formName}) with role ${formRole}`
      );
      setBanner(`Updated user profile for ${formName}.`);
      setUserModalOpen(false);
    } else {
      const res = addUser({
        name: formName,
        email: formEmail,
        password: formPassword,
        role: formRole,
        organization: formOrg,
        phone: formPhone,
      });
      if (!res.success) {
        setErrorBanner(res.error);
        return;
      }
      if (formRole === 'patient') {
        registerPatient({
          id: res.user.entityId,
          name: res.user.name,
          abhaId: res.user.abhaId,
          abhaAddress: res.user.abhaAddress,
          email: res.user.email,
          phone: res.user.phone,
          age: 30,
          gender: 'Other',
        });
      }
      addActivityLog(
        currentUser?.name || 'Admin',
        'admin',
        'USER_CREATED',
        `Created demo ${formRole} account ${res.user.email}`
      );
      setBanner(`Added new ${ROLE_LABELS[formRole]} account: ${res.user.email}`);
      setUserModalOpen(false);
    }
  };

  const handleToggleStatus = (u) => {
    const res = toggleUserStatus(u.id);
    if (!res.success) {
      setErrorBanner(res.error);
      return;
    }
    const nextState = u.status === 'active' ? 'deactivated' : 'activated';
    addActivityLog(
      currentUser?.name || 'Admin',
      'admin',
      'USER_STATUS_CHANGED',
      `Account ${u.email} ${nextState}`
    );
    setBanner(`Account ${u.email} has been ${nextState}.`);
  };

  const handleDeleteUser = (u) => {
    const res = deleteUser(u.id);
    if (!res.success) {
      setErrorBanner(res.error);
      return;
    }
    addActivityLog(
      currentUser?.name || 'Admin',
      'admin',
      'USER_DELETED',
      `Removed demo user ${u.email} (${u.id})`
    );
    setBanner(`Deleted demo user ${u.email}.`);
  };

  const openRegisterPatientModal = () => {
    setEditingPatient(null);
    setPtName('');
    setPtAbha('91-');
    setPtAge('30');
    setPtGender('Male');
    setPtBlood('O+');
    setPtPhone('+91 98000 12345');
    setPtCity('Pune');
    setPtState('Maharashtra');
    setPtAllergies('None Known');
    setPtConditions('');
    setErrorBanner('');
    setPatientModalOpen(true);
  };

  const openEditPatientModal = (pt) => {
    setEditingPatient(pt);
    setPtName(pt.name);
    setPtAbha(pt.abhaId);
    setPtAge(String(pt.age));
    setPtGender(pt.gender);
    setPtBlood(pt.bloodGroup);
    setPtPhone(pt.phone);
    setPtCity(pt.city);
    setPtState(pt.state);
    setPtAllergies((pt.allergies || []).join(', '));
    setPtConditions((pt.chronicConditions || []).join(', '));
    setErrorBanner('');
    setPatientModalOpen(true);
  };

  const handleSavePatient = (e) => {
    e.preventDefault();
    setErrorBanner('');
    if (!ptName.trim() || !ptAbha.trim()) {
      setErrorBanner('Patient Name and Simulated ABHA ID are required.');
      return;
    }
    if (editingPatient) {
      updatePatientProfile(
        editingPatient.id,
        {
          name: ptName.trim(),
          abhaId: ptAbha.trim(),
          age: Number(ptAge) || 30,
          gender: ptGender,
          bloodGroup: ptBlood,
          phone: ptPhone.trim(),
          city: ptCity.trim(),
          state: ptState.trim(),
          allergies: ptAllergies
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          chronicConditions: ptConditions
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        'admin'
      );
      setBanner(`Updated patient profile for ${ptName}.`);
      setPatientModalOpen(false);
    } else {
      const res = registerPatient({
        name: ptName,
        abhaId: ptAbha,
        age: ptAge,
        gender: ptGender,
        bloodGroup: ptBlood,
        phone: ptPhone,
        city: ptCity,
        state: ptState,
        allergies: ptAllergies,
        chronicConditions: ptConditions,
      });
      if (!res.success) {
        setErrorBanner(res.error);
        return;
      }
      setBanner(`Registered new patient ${res.patient.name} (${res.patient.id}).`);
      setPatientModalOpen(false);
    }
  };

  const handleConfirmReset = () => {
    resetDemoData();
    resetAuthStorage();
    setShowResetConfirm(false);
    setBanner('All demo data and localStorage state have been reset to factory defaults.');
  };

  const maxRoleCount = Math.max(...Object.values(counts), 1);

  return (
    <DashboardLayout
      title="Administrator Governance Console"
      subtitle="Manage Demo Users, Patients, Appointments, System Analytics & Audit Logs"
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="btn btn-outline btn-sm"
          >
            <RotateCcw size={15} /> Reset Demo Data
          </button>
          <button type="button" onClick={openAddModal} className="btn btn-primary btn-sm">
            <UserPlus size={15} /> Add Demo User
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
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} className="btn btn-ghost btn-sm">
            <X size={15} />
          </button>
        </div>
      )}

      {errorBanner && !userModalOpen && !patientModalOpen && (
        <div className="auth-error-banner">{errorBanner}</div>
      )}

      {/* Top 6 KPI Summary Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))' }}>
        <StatCard label="Registered Demo Users" value={users.length} icon={Users} tone="blue" />
        <StatCard label="Total Patients" value={patients.length} icon={Users} tone="sky" />
        <StatCard label="Doctors" value={counts.doctor} icon={Stethoscope} tone="blue" />
        <StatCard label="Pharmacies" value={counts.pharmacy} icon={Pill} tone="green" />
        <StatCard
          label="Laboratories"
          value={counts.laboratory}
          trend={`${labCompletionRate}% report completion rate`}
          icon={FlaskConical}
          tone="amber"
        />
        <StatCard
          label="Medical Records"
          value={records.length}
          icon={FileText}
          tone="green"
          positive
          trend={`${prescriptions.length} Rx • ${labReports.length} Labs • ${appointments.length} Apts`}
        />
      </div>

      {/* System Statistics Charts (Row 1) */}
      <div className="panel-grid-equal">
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <BarChart3 size={19} style={{ color: 'var(--primary)' }} />
              Stakeholder Distribution by Role
            </h2>
          </div>
          <div className="section-card-body">
            <div className="chart-bars">
              {[
                { label: 'Patients', count: counts.patient, color: '#0f5ca8' },
                { label: 'Doctors', count: counts.doctor, color: '#0284c7' },
                { label: 'Pharmacies', count: counts.pharmacy, color: '#059669' },
                { label: 'Laboratories', count: counts.laboratory, color: '#d97706' },
                { label: 'Administrators', count: counts.admin, color: '#0f2942' },
              ].map((item) => (
                <div className="chart-bar-row" key={item.label}>
                  <div className="chart-bar-label-row">
                    <span>{item.label}</span>
                    <span>
                      {item.count} {item.count === 1 ? 'account' : 'accounts'}
                    </span>
                  </div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{
                        width: `${Math.round((item.count / maxRoleCount) * 100)}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <Activity size={19} style={{ color: 'var(--success)' }} />
              Consent &amp; Clinical Data Volume
            </h2>
          </div>
          <div className="section-card-body">
            <div className="chart-bars">
              {[
                {
                  label: 'Approved Consents',
                  count: consents.filter((c) => c.status === 'Approved').length,
                  total: Math.max(consents.length, 1),
                  color: '#059669',
                },
                {
                  label: 'Pending Consents',
                  count: consents.filter((c) => c.status === 'Pending').length,
                  total: Math.max(consents.length, 1),
                  color: '#d97706',
                },
                {
                  label: 'Revoked / Rejected Consents',
                  count: consents.filter(
                    (c) => c.status === 'Revoked' || c.status === 'Rejected'
                  ).length,
                  total: Math.max(consents.length, 1),
                  color: '#dc2626',
                },
                {
                  label: 'Fulfilled Prescriptions',
                  count: prescriptions.filter((p) => p.status === 'Fulfilled').length,
                  total: Math.max(prescriptions.length, 1),
                  color: '#0f5ca8',
                },
                {
                  label: `Completed Lab Reports (${labCompletionRate}%)`,
                  count: labReports.filter((r) => r.status === 'Completed').length,
                  total: Math.max(labReports.length, 1),
                  color: '#0284c7',
                },
              ].map((row) => (
                <div className="chart-bar-row" key={row.label}>
                  <div className="chart-bar-label-row">
                    <span>{row.label}</span>
                    <span>
                      {row.count} / {row.total}
                    </span>
                  </div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{
                        width: `${Math.round((row.count / row.total) * 100)}%`,
                        background: row.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Consultations & Prescription Breakdown (Row 2) */}
      <div className="panel-grid-equal">
        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <CalendarClock size={19} style={{ color: 'var(--primary)' }} />
              Monthly Consultations &amp; Encounters
            </h2>
          </div>
          <div className="section-card-body">
            <div className="chart-bars">
              {monthlyConsultations.map(([month, count]) => (
                <div className="chart-bar-row" key={month}>
                  <div className="chart-bar-label-row">
                    <span>{month}</span>
                    <span>{count} consultations</span>
                  </div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{
                        width: `${Math.round((count / maxMonthlyCount) * 100)}%`,
                        background: '#0f5ca8',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="section-card-header">
            <h2 className="section-card-title">
              <Pill size={19} style={{ color: 'var(--success)' }} />
              Prescription Fulfillment Statistics
            </h2>
          </div>
          <div className="section-card-body">
            <div className="chart-bars">
              {[
                {
                  label: 'Pending Dispensing',
                  count: prescriptions.filter((p) => p.status === 'Pending').length,
                  color: '#d97706',
                },
                {
                  label: 'Partially Dispensed',
                  count: prescriptions.filter((p) => p.status === 'Partially Dispensed').length,
                  color: '#0284c7',
                },
                {
                  label: 'Fulfilled Orders',
                  count: prescriptions.filter((p) => p.status === 'Fulfilled').length,
                  color: '#059669',
                },
              ].map((row) => (
                <div className="chart-bar-row" key={row.label}>
                  <div className="chart-bar-label-row">
                    <span>{row.label}</span>
                    <span>
                      {row.count} / {prescriptions.length}
                    </span>
                  </div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{
                        width: `${Math.round((row.count / Math.max(prescriptions.length, 1)) * 100)}%`,
                        background: row.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Patient Management Section */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <Users size={19} style={{ color: 'var(--primary)' }} />
            Patient Registry &amp; Health Profiles ({patients.length})
          </h2>
          <button type="button" onClick={openRegisterPatientModal} className="btn btn-soft btn-sm">
            + Register Patient
          </button>
        </div>
        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <SearchBar
            value={patientSearch}
            onChange={setPatientSearch}
            placeholder="Search patient by Name, ABHA ID, Patient ID, or City..."
          />

          <DataTable
            data={filteredPatients}
            columns={[
              {
                key: 'name',
                header: 'Patient',
                render: (p) => (
                  <div>
                    <strong>{p.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {p.id} • {p.age} yrs, {p.gender} • {p.bloodGroup}
                    </div>
                  </div>
                ),
              },
              {
                key: 'abhaId',
                header: 'Simulated ABHA ID',
                render: (p) => (
                  <span style={{ fontFamily: 'Courier New, monospace', fontSize: '0.79rem' }}>
                    {p.abhaId}
                  </span>
                ),
              },
              { key: 'phone', header: 'Contact' },
              { key: 'city', header: 'Location', render: (p) => `${p.city}, ${p.state}` },
              {
                key: 'actions',
                header: 'Manage',
                render: (p) => (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => setViewingPatient(p)}
                      className="btn btn-soft btn-sm"
                      title="View full patient profile"
                    >
                      <Eye size={14} /> Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditPatientModal(p)}
                      className="btn btn-outline btn-sm"
                      title="Edit patient"
                    >
                      <Edit3 size={14} />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* All Appointments Overview */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <CalendarClock size={19} style={{ color: 'var(--primary)' }} />
            All Platform Appointments ({appointments.length})
          </h2>
        </div>
        <div className="section-card-body" style={{ padding: 0 }}>
          <DataTable
            data={appointments}
            columns={[
              { key: 'id', header: 'ID' },
              {
                key: 'patientId',
                header: 'Patient',
                render: (a) => patients.find((p) => p.id === a.patientId)?.name || a.patientId,
              },
              { key: 'doctorName', header: 'Doctor' },
              { key: 'date', header: 'Date & Time', render: (a) => `${a.date} • ${a.time}` },
              { key: 'type', header: 'Mode' },
              {
                key: 'status',
                header: 'Status',
                render: (a) => (
                  <span
                    className={`badge ${
                      a.status === 'Completed' || a.status === 'Confirmed'
                        ? 'badge-success'
                        : a.status === 'Rejected' || a.status === 'Cancelled'
                        ? 'badge-danger'
                        : 'badge-warning'
                    }`}
                  >
                    {a.status}
                  </span>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* User Directory CRUD Table */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <Users size={19} style={{ color: 'var(--primary)' }} />
            Demo Users &amp; Role Access Control
          </h2>
          <button type="button" onClick={openAddModal} className="btn btn-soft btn-sm">
            + New User
          </button>
        </div>
        <div className="section-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search user by name, email, or simulated ABHA/HPR/HFR ID..."
            filterValue={roleFilter}
            onFilterChange={setRoleFilter}
            filterLabel="All Roles"
            filterOptions={[
              { value: 'patient', label: 'Patient' },
              { value: 'doctor', label: 'Doctor' },
              { value: 'pharmacy', label: 'Pharmacy' },
              { value: 'laboratory', label: 'Laboratory' },
              { value: 'admin', label: 'Administrator' },
            ]}
          />

          <DataTable
            data={filteredUsers}
            columns={[
              {
                key: 'name',
                header: 'User',
                render: (u) => (
                  <div>
                    <strong>{u.name}</strong>
                    <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                      {u.email}
                    </div>
                  </div>
                ),
              },
              {
                key: 'role',
                header: 'Role',
                render: (u) => (
                  <span className="badge badge-info">{ROLE_LABELS[u.role]}</span>
                ),
              },
              {
                key: 'abhaId',
                header: 'Simulated ID',
                render: (u) => (
                  <span style={{ fontFamily: 'Courier New, monospace', fontSize: '0.79rem' }}>
                    {u.abhaId}
                  </span>
                ),
              },
              { key: 'organization', header: 'Organization' },
              {
                key: 'status',
                header: 'Status',
                render: (u) => (
                  <span
                    className={`badge ${
                      u.status === 'active' ? 'badge-success' : 'badge-danger'
                    }`}
                  >
                    {u.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Manage',
                render: (u) => (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => openEditModal(u)}
                      className="btn btn-soft btn-sm"
                      title="Edit user"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(u)}
                      className="btn btn-outline btn-sm"
                      title={u.status === 'active' ? 'Deactivate' : 'Activate'}
                    >
                      <Power size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(u)}
                      className="btn btn-outline btn-sm"
                      style={{ color: 'var(--danger)' }}
                      title="Delete user"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Platform Activity Logs */}
      <div className="card">
        <div className="section-card-header">
          <h2 className="section-card-title">
            <Activity size={19} style={{ color: 'var(--primary)' }} />
            Platform Activity &amp; Audit Logs
          </h2>
        </div>
        <div className="section-card-body" style={{ padding: 0 }}>
          <DataTable
            data={activityLogs}
            columns={[
              { key: 'timestamp', header: 'Timestamp' },
              { key: 'actor', header: 'Actor' },
              {
                key: 'role',
                header: 'Role',
                render: (l) => (
                  <span className="badge badge-neutral">{ROLE_LABELS[l.role] || l.role}</span>
                ),
              },
              { key: 'action', header: 'Action' },
              { key: 'details', header: 'Audit Details' },
            ]}
          />
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {userModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="modal-header">
              <h3>{editingUser ? 'Edit Demo User' : 'Add New Demo User'}</h3>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveUser}>
              <div className="modal-body">
                {errorBanner && <div className="auth-error-banner">{errorBanner}</div>}
                <div className="form-group">
                  <label className="form-label">Full Name / Facility Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                  />
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assigned Role</label>
                    <select
                      className="form-control"
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value)}
                    >
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                      <option value="pharmacy">Pharmacy</option>
                      <option value="laboratory">Laboratory</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                </div>
                {!editingUser && (
                  <div className="form-group">
                    <label className="form-label">Demo Password</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      required
                    />
                  </div>
                )}
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Organization / Facility</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formOrg}
                      onChange={(e) => setFormOrg(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register / Edit Patient Modal */}
      {patientModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3>{editingPatient ? 'Edit Patient Profile' : 'Register New Patient'}</h3>
              <button
                type="button"
                onClick={() => setPatientModalOpen(false)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSavePatient}>
              <div className="modal-body">
                {errorBanner && <div className="auth-error-banner">{errorBanner}</div>}
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Patient Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={ptName}
                      onChange={(e) => setPtName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Simulated ABHA ID *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={ptAbha}
                      onChange={(e) => setPtAbha(formatAbhaId(e.target.value))}
                      placeholder="91-XXXX-XXXX-XXXX"
                      maxLength={17}
                      required
                    />
                  </div>
                </div>
                <div className="grid-3" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Age</label>
                    <input
                      type="number"
                      className="form-control"
                      value={ptAge}
                      onChange={(e) => setPtAge(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select
                      className="form-control"
                      value={ptGender}
                      onChange={(e) => setPtGender(e.target.value)}
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Blood Group</label>
                    <select
                      className="form-control"
                      value={ptBlood}
                      onChange={(e) => setPtBlood(e.target.value)}
                    >
                      <option>O+</option>
                      <option>O-</option>
                      <option>A+</option>
                      <option>A-</option>
                      <option>B+</option>
                      <option>B-</option>
                      <option>AB+</option>
                      <option>AB-</option>
                    </select>
                  </div>
                </div>
                <div className="grid-3" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={ptPhone}
                      onChange={(e) => setPtPhone(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-control"
                      value={ptCity}
                      onChange={(e) => setPtCity(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input
                      type="text"
                      className="form-control"
                      value={ptState}
                      onChange={(e) => setPtState(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Allergies (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={ptAllergies}
                    onChange={(e) => setPtAllergies(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Chronic Conditions (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={ptConditions}
                    onChange={(e) => setPtConditions(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setPatientModalOpen(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingPatient ? 'Save Patient Updates' : 'Register Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Full Patient Profile Modal */}
      {viewingPatient && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 680 }}>
            <div className="modal-header">
              <h3>Patient Health Profile — {viewingPatient.name}</h3>
              <button
                type="button"
                onClick={() => setViewingPatient(null)}
                className="btn btn-ghost btn-sm"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  background: 'linear-gradient(135deg, #0a2540 0%, #0f5ca8 100%)',
                  color: '#ffffff',
                  borderRadius: 12,
                  padding: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#7dd3fc', fontWeight: 700 }}>
                    SIMULATED ABHA ID
                  </div>
                  <div style={{ fontFamily: 'Courier New, monospace', fontSize: '1.15rem', fontWeight: 700 }}>
                    {viewingPatient.abhaId}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#dbeafe', marginTop: 4 }}>
                    {viewingPatient.age} yrs • {viewingPatient.gender} • Blood Group: {viewingPatient.bloodGroup} • {viewingPatient.city}
                  </div>
                </div>
                <AbhaQrCode value={viewingPatient.abhaId} size={68} />
              </div>

              <div>
                <strong style={{ fontSize: '0.88rem' }}>
                  Medical Records ({records.filter((r) => r.patientId === viewingPatient.id).length})
                </strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {records
                    .filter((r) => r.patientId === viewingPatient.id)
                    .map((r) => (
                      <div
                        key={r.id}
                        style={{
                          padding: '8px 12px',
                          background: 'var(--bg-page)',
                          borderRadius: 8,
                          border: '1px solid var(--border-light)',
                          fontSize: '0.82rem',
                        }}
                      >
                        <strong>{r.title}</strong> ({r.date}) — {r.diagnosis}
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <strong style={{ fontSize: '0.88rem' }}>
                  Prescriptions ({prescriptions.filter((rx) => rx.patientId === viewingPatient.id).length})
                </strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {prescriptions
                    .filter((rx) => rx.patientId === viewingPatient.id)
                    .map((rx) => (
                      <div
                        key={rx.id}
                        style={{
                          padding: '8px 12px',
                          background: 'var(--bg-page)',
                          borderRadius: 8,
                          border: '1px solid var(--border-light)',
                          fontSize: '0.82rem',
                        }}
                      >
                        <strong>{rx.id}</strong>: {rx.diagnosis} — <span className="badge badge-info">{rx.status}</span>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <strong style={{ fontSize: '0.88rem' }}>
                  Laboratory Reports ({labReports.filter((l) => l.patientId === viewingPatient.id).length})
                </strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {labReports
                    .filter((l) => l.patientId === viewingPatient.id)
                    .map((l) => (
                      <div
                        key={l.id}
                        style={{
                          padding: '8px 12px',
                          background: 'var(--bg-page)',
                          borderRadius: 8,
                          border: '1px solid var(--border-light)',
                          fontSize: '0.82rem',
                        }}
                      >
                        <strong>{l.testName}</strong> ({l.id}) — <span className="badge badge-success">{l.status}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setViewingPatient(null)}
                className="btn btn-primary"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Demo Data Confirmation */}
      <ConfirmModal
        isOpen={showResetConfirm}
        title="Reset All Demo Data"
        message="This will clear all localStorage modifications and restore the original sample patients, medical records, prescriptions, lab reports, consents, and demo users."
        confirmLabel="Reset Demo Data"
        onConfirm={handleConfirmReset}
        onCancel={() => setShowResetConfirm(false)}
      />
    </DashboardLayout>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
