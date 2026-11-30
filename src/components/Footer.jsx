import React from 'react';
import Link from 'next/link';
import { HeartPulse, ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: 14 }}>
              <div className="brand-mark">
                <HeartPulse size={20} />
              </div>
              <div className="brand-text-wrap">
                <span className="brand-title" style={{ color: '#ffffff' }}>
                  One Nation One Health Record
                </span>
                <span className="brand-subtitle" style={{ color: '#7dd3fc' }}>
                  ABHA Integrated Platform (Simulated)
                </span>
              </div>
            </div>
            <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.65 }}>
              A unified B.Tech Computer Science Engineering academic project demonstrating
              patient-centric electronic health records, role-based portals, and dynamic
              ABHA-style consent governance in Next.js &amp; React.js.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Platform Navigation</h4>
            <ul className="footer-links">
              <li>
                <Link href="/">Home Overview</Link>
              </li>
              <li>
                <Link href="/#features">Core Features</Link>
              </li>
              <li>
                <Link href="/#how-it-works">Consent Workflow</Link>
              </li>
              <li>
                <Link href="/login">Role-Based Login</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Demo Stakeholder Portals</h4>
            <ul className="footer-links">
              <li>
                <Link href="/login?role=patient">Patient Health Locker</Link>
              </li>
              <li>
                <Link href="/login?role=doctor">Doctor Clinical Console</Link>
              </li>
              <li>
                <Link href="/login?role=pharmacy">Pharmacy Dispensing Portal</Link>
              </li>
              <li>
                <Link href="/login?role=laboratory">Laboratory Diagnostics Hub</Link>
              </li>
              <li>
                <Link href="/login?role=admin">Administrator Governance</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Academic Disclaimer</h4>
            <div
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 12,
                padding: 14,
                fontSize: '0.8rem',
                color: '#cbd5e1',
                lineHeight: 1.55,
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
              }}
            >
              <ShieldAlert size={18} style={{ color: '#34d399', flexShrink: 0, marginTop: 2 }} />
              <span>
                All ABHA IDs, patient records, prescriptions, and lab reports are fictional
                sample data stored in React in-memory state. No real ABHA / ABDM APIs or
                databases are connected.
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 One Nation One Health Record – Academic Frontend Project (Next.js + React)
          </span>
          <span>Built with Next.js App Router, React 19 &amp; Lucide Icons</span>
        </div>
      </div>
    </footer>
  );
}
