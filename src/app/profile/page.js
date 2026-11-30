'use client';

import React, { useState } from 'react';
import { UserCircle, ShieldCheck, Save, CheckCircle2 } from 'lucide-react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import AbhaQrCode from '../../components/AbhaQrCode';
import { useAuth, ROLE_LABELS } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';

function ProfileContent() {
  const { currentUser, updateUser } = useAuth();
  const { patients, updatePatientProfile } = useHealth();

  const patientRecord =
    currentUser?.role === 'patient'
      ? patients.find((p) => p.id === currentUser.entityId)
      : null;

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(patientRecord?.phone || currentUser?.phone || '');
  const [city, setCity] = useState(patientRecord?.city || '');
  const [stateName, setStateName] = useState(patientRecord?.state || '');
  const [emergencyContact, setEmergencyContact] = useState(
    patientRecord?.emergencyContact || ''
  );
  const [allergiesText, setAllergiesText] = useState(
    patientRecord?.allergies?.join(', ') || ''
  );
  const [savedMsg, setSavedMsg] = useState('');

  if (!currentUser) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateUser(currentUser.id, {
      name: name.trim() || currentUser.name,
      phone: phone.trim(),
    });

    if (patientRecord) {
      updatePatientProfile(patientRecord.id, {
        name: name.trim() || patientRecord.name,
        phone: phone.trim(),
        city: city.trim(),
        state: stateName.trim(),
        emergencyContact: emergencyContact.trim(),
        allergies: allergiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
    }

    setSavedMsg('Profile settings saved to localStorage.');
  };

  return (
    <DashboardLayout
      title="Account Profile & Simulated ABHA Identity"
      subtitle={`Logged in as ${ROLE_LABELS[currentUser.role]} (${currentUser.email})`}
    >
      {savedMsg && (
        <div
          className="card"
          style={{
            padding: '12px 16px',
            background: 'var(--success-bg)',
            borderColor: 'var(--success-border)',
            color: '#065f46',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={17} /> {savedMsg}
        </div>
      )}

      <div className="panel-grid-2">
        <div className="card card-padding">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserCircle size={20} style={{ color: 'var(--primary)' }} />
            Edit Personal / Facility Details
          </h2>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Display Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Email Address (Read-only)</label>
                <input
                  type="email"
                  className="form-control"
                  value={currentUser.email}
                  disabled
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            {patientRecord && (
              <>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-control"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input
                      type="text"
                      className="form-control"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Emergency Contact</label>
                  <input
                    type="text"
                    className="form-control"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Known Allergies (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={allergiesText}
                    onChange={(e) => setAllergiesText(e.target.value)}
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              <Save size={16} /> Save Profile Updates
            </button>
          </form>
        </div>

        <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={20} style={{ color: 'var(--success)' }} />
            Simulated ABHA / Registry Card
          </h2>

          <div
            style={{
              background: 'linear-gradient(135deg, #0a2540 0%, #0f5ca8 100%)',
              color: '#ffffff',
              borderRadius: 16,
              padding: 22,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase' }}>
                {ROLE_LABELS[currentUser.role]} Registry Identifier
              </div>
              <div style={{ fontFamily: 'Courier New, monospace', fontSize: '1.3rem', fontWeight: 700, margin: '6px 0' }}>
                {currentUser.abhaId}
              </div>
              <div style={{ fontSize: '0.84rem', color: '#dbeafe' }}>
                ABHA Address: {currentUser.abhaAddress}
              </div>
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.16)', fontSize: '0.82rem' }}>
                <div>Organization: {currentUser.organization}</div>
                <div>Member Since: {currentUser.joinedDate}</div>
              </div>
            </div>
            <AbhaQrCode value={currentUser.abhaId} size={86} />
          </div>

          <div
            style={{
              background: 'var(--info-bg)',
              border: '1px solid var(--info-border)',
              borderRadius: 12,
              padding: 14,
              fontSize: '0.82rem',
              color: '#075985',
            }}
          >
            This ABHA card &amp; QR code are simulated for B.Tech academic demonstration.
            Changes are persisted in browser localStorage and can be reset anytime by an administrator.
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute
      allowedRoles={['patient', 'doctor', 'pharmacy', 'laboratory', 'admin']}
    >
      <ProfileContent />
    </ProtectedRoute>
  );
}
