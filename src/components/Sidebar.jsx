'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HeartPulse,
  LayoutDashboard,
  FileText,
  Pill,
  FlaskConical,
  ShieldCheck,
  UserCircle,
  Users,
  Stethoscope,
  Activity,
  Home,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth, ROLE_LABELS } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { currentUser, logout } = useAuth();
  const { patients, consents } = useHealth();
  const pathname = usePathname();
  const router = useRouter();

  if (!currentUser) return null;

  const matchedPatient =
    currentUser.role === 'patient'
      ? patients.find(
          (p) =>
            p.id === currentUser.entityId ||
            (currentUser.abhaId && p.abhaId === currentUser.abhaId) ||
            (currentUser.email && p.email?.toLowerCase() === currentUser.email.toLowerCase())
        )
      : null;
  const activePatientId = matchedPatient?.id || currentUser.entityId;

  const pendingConsentCount =
    currentUser.role === 'patient'
      ? consents.filter(
          (c) => c.patientId === activePatientId && c.status === 'Pending'
        ).length
      : 0;

  const navByRole = {
    patient: [
      { to: '/patient/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/records', label: 'Health Records', icon: FileText },
      { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
      { to: '/lab-reports', label: 'Lab Reports', icon: FlaskConical },
      {
        to: '/consent',
        label: 'Consent Manager',
        icon: ShieldCheck,
        badge: pendingConsentCount > 0 ? pendingConsentCount : null,
      },
      { to: '/profile', label: 'My Profile & ABHA', icon: UserCircle },
    ],
    doctor: [
      { to: '/doctor/dashboard', label: 'Doctor Console', icon: LayoutDashboard },
      { to: '/records', label: 'Patient Records', icon: FileText },
      { to: '/prescriptions', label: 'E-Prescriptions', icon: Pill },
      { to: '/lab-reports', label: 'Lab Reports', icon: FlaskConical },
      { to: '/consent', label: 'Consent Requests', icon: ShieldCheck },
      { to: '/profile', label: 'Clinician Profile', icon: Stethoscope },
    ],
    pharmacy: [
      { to: '/pharmacy/dashboard', label: 'Pharmacy Desk', icon: LayoutDashboard },
      { to: '/prescriptions', label: 'Dispense Queue', icon: Pill },
      { to: '/consent', label: 'Consent Status', icon: ShieldCheck },
      { to: '/profile', label: 'Facility Profile', icon: UserCircle },
    ],
    laboratory: [
      { to: '/laboratory/dashboard', label: 'Lab Workbench', icon: LayoutDashboard },
      { to: '/lab-reports', label: 'Tests & Reports', icon: FlaskConical },
      { to: '/consent', label: 'Consent Status', icon: ShieldCheck },
      { to: '/profile', label: 'Lab Profile', icon: UserCircle },
    ],
    admin: [
      { to: '/admin/dashboard', label: 'System Overview', icon: LayoutDashboard },
      { to: '/records', label: 'All Health Records', icon: FileText },
      { to: '/prescriptions', label: 'All Prescriptions', icon: Pill },
      { to: '/lab-reports', label: 'All Lab Reports', icon: FlaskConical },
      { to: '/consent', label: 'Consent Ledger', icon: Activity },
      { to: '/profile', label: 'Admin Profile', icon: Users },
    ],
  };

  const links = navByRole[currentUser.role] || [];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`dashboard-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-mark" style={{ width: 36, height: 36 }}>
              <HeartPulse size={19} />
            </div>
            <div>
              <div className="sidebar-brand-title">One Nation Health</div>
              <div className="sidebar-brand-sub">ABHA Sandbox</div>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-role-pill">
          <div className="sidebar-role-label">{ROLE_LABELS[currentUser.role]} Portal</div>
          <div className="sidebar-user-name">{currentUser.name}</div>
          <div className="sidebar-user-id">{currentUser.abhaId}</div>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard Sidebar">
          {links.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.to ||
              (item.to !== '/' && pathname.startsWith(`${item.to}/`));
            return (
              <Link
                key={item.to}
                href={item.to}
                onClick={onClose}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="sidebar-nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {item.badge ? <span className="sidebar-badge">{item.badge}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-sim-note">
            Simulated Academic Mode: State changes update live in memory.
          </div>
          <Link href="/" className="sidebar-nav-item" onClick={onClose}>
            <span className="sidebar-nav-item-left">
              <Home size={17} />
              <span>Public Home</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-nav-item"
            style={{
              background: 'rgba(239,68,68,0.12)',
              color: '#fca5a5',
              border: 'none',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
            }}
          >
            <span className="sidebar-nav-item-left">
              <LogOut size={17} />
              <span>Sign Out</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
