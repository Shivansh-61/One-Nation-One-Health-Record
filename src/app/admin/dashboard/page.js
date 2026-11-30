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
  X,
} from 'lucide-react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import DashboardLayout from '../../../components/DashboardLayout';
import StatCard from '../../../components/StatCard';
import SearchBar from '../../../components/SearchBar';
import DataTable from '../../../components/DataTable';
import { useAuth, ROLE_LABELS } from '../../../context/AuthContext';
import { useHealth } from '../../../context/HealthContext';

function AdminDashboardContent() {
  const { users, addUser, updateUser, deleteUser, toggleUserStatus, currentUser } = useAuth();
  const { records, prescriptions, labReports, consents, activityLogs, addActivityLog } =
    useHealth();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [banner, setBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Add / Edit User Modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('demo123');
  const [formRole, setFormRole] = useState('patient');
  const [formOrg, setFormOrg] = useState('');
  const [formPhone, setFormPhone] = useState('');

  const counts = useMemo(() => {
    const byRole = {
      patient: users.filter((u) => u.role === 'patient').length,
      doctor: users.filter((u) => u.role === 'doctor').length,
      pharmacy: users.filter((u) => u.role === 'pharmacy').length,
      laboratory: users.filter((u) => u.role === 'laboratory').length,
      admin: users.filter((u) => u.role === 'admin').length,
    };
    return byRole;
  }, [users]);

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

  const maxRoleCount = Math.max(...Object.values(counts), 1);

  return (
    <DashboardLayout
      title="Administrator Governance Console"
      subtitle="Manage Demo Users, Role Assignments, Account Status & System Audit Logs"
      actions={
        <button type="button" onClick={openAddModal} className="btn btn-primary btn-sm">
          <UserPlus size={15} /> Add Demo User
        </button>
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

      {errorBanner && !userModalOpen && (
        <div className="auth-error-banner">{errorBanner}</div>
      )}

      {/* Top 6 KPI Summary Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))' }}>
        <StatCard label="Registered Demo Users" value={users.length} icon={Users} tone="blue" />
        <StatCard label="Patients" value={counts.patient} icon={Users} tone="sky" />
        <StatCard label="Doctors" value={counts.doctor} icon={Stethoscope} tone="blue" />
        <StatCard label="Pharmacies" value={counts.pharmacy} icon={Pill} tone="green" />
        <StatCard label="Laboratories" value={counts.laboratory} icon={FlaskConical} tone="amber" />
        <StatCard label="Medical Records" value={records.length} icon={FileText} tone="green" positive trend={`${prescriptions.length} Rx • ${labReports.length} Labs`} />
      </div>

      {/* System Statistics Charts */}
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
                  label: 'Completed Lab Reports',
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
