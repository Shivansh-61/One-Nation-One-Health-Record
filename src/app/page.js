import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  FileHeart,
  Stethoscope,
  Pill,
  FlaskConical,
  UserCog,
  ArrowRight,
  Lock,
  Activity,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  QrCode,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function HomePage() {
  const features = [
    {
      icon: FileHeart,
      title: 'Unified Longitudinal Health Locker',
      desc: 'Consolidate outpatient consultations, diagnoses, prescriptions, and lab diagnostics into one structured patient timeline.',
    },
    {
      icon: Lock,
      title: 'Granular ABHA-Style Consent Control',
      desc: 'Doctors, pharmacies, and diagnostic labs cannot view records without explicit patient-approved consent artifacts.',
      green: true,
    },
    {
      icon: Stethoscope,
      title: 'Clinician Care Continuity',
      desc: 'Authorized doctors search patients by simulated ABHA ID, review verified histories, record notes, and issue e-prescriptions.',
    },
    {
      icon: Pill,
      title: 'Digital Pharmacy Dispensing',
      desc: 'Pharmacies verify authorized prescriptions, toggle individual medicine fulfillment, and update status in real time.',
    },
    {
      icon: FlaskConical,
      title: 'Diagnostic Lab Integration',
      desc: 'Laboratories track test requisitions, publish structured numeric parameter panels, and notify clinicians immediately.',
      green: true,
    },
    {
      icon: UserCog,
      title: 'Platform Governance & Audit Logs',
      desc: 'Administrators manage demo user accounts, role assignments, account activation, and real-time audit event trails.',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Simulated ABHA Identity',
      desc: 'Each citizen holds a 14-digit simulated ABHA ID (e.g., 91-4820-7315-2094) linking all health encounters across facilities.',
    },
    {
      num: '02',
      title: 'Provider Requests Access',
      desc: 'A doctor, pharmacy, or laboratory submits a scoped consent request specifying the clinical purpose and record categories.',
    },
    {
      num: '03',
      title: 'Patient Approves or Rejects',
      desc: 'The patient receives an instant notification and chooses to Approve, Reject, or later Revoke permissions anytime.',
    },
    {
      num: '04',
      title: 'Coordinated Care Updates',
      desc: 'Authorized updates—new prescriptions, lab panels, or clinical notes—immediately reflect across permitted dashboards.',
    },
  ];

  const roles = [
    {
      role: 'patient',
      title: 'Patient',
      icon: FileHeart,
      color: '#0f5ca8',
      desc: 'Manage personal ABHA profile, view records & lab reports, and approve or revoke consent.',
      cred: 'patient@demo.com',
    },
    {
      role: 'doctor',
      title: 'Doctor',
      icon: Stethoscope,
      color: '#0284c7',
      desc: 'Search ABHA IDs, request consent, view approved charts, add notes, and prescribe.',
      cred: 'doctor@demo.com',
    },
    {
      role: 'pharmacy',
      title: 'Pharmacy',
      icon: Pill,
      color: '#059669',
      desc: 'Verify authorized e-prescriptions, dispense medicines, and mark orders fulfilled.',
      cred: 'pharmacy@demo.com',
    },
    {
      role: 'laboratory',
      title: 'Laboratory',
      icon: FlaskConical,
      color: '#0369a1',
      desc: 'Process test requisitions, upload structured diagnostic values, and update statuses.',
      cred: 'lab@demo.com',
    },
    {
      role: 'admin',
      title: 'Administrator',
      icon: UserCog,
      color: '#0f2942',
      desc: 'Govern demo users, assign roles, toggle account status, and audit system logs.',
      cred: 'admin@demo.com',
    },
  ];

  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-pill">
              <Sparkles size={15} />
              Academic Prototype • Ayushman Bharat Health Account Concept
            </div>
            <h1 className="hero-title">
              One Nation, <span>One Health Record</span> — Unified &amp; Consent-Driven
            </h1>
            <p className="hero-desc">
              A multi-role digital healthcare demonstration platform connecting patients,
              doctors, pharmacies, diagnostic laboratories, and administrators under a
              simulated ABHA identity and dynamic consent-governance architecture.
            </p>

            <div className="hero-cta-row">
              <Link href="/login" className="btn btn-primary btn-lg">
                Login to Platform
                <ArrowRight size={18} />
              </Link>
              <a href="#how-it-works" className="btn btn-outline btn-lg">
                Explore Platform
              </a>
            </div>

            <div className="hero-trust-row">
              <div className="hero-trust-item">
                <CheckCircle2 size={17} style={{ color: 'var(--success)' }} />
                5 Interactive Role Portals
              </div>
              <div className="hero-trust-item">
                <CheckCircle2 size={17} style={{ color: 'var(--success)' }} />
                Live React Consent Engine
              </div>
              <div className="hero-trust-item">
                <CheckCircle2 size={17} style={{ color: 'var(--success)' }} />
                100% Frontend In-Memory Demo
              </div>
            </div>
          </div>

          {/* ABHA-Inspired Healthcare Illustration */}
          <div className="hero-illustration-wrap">
            <div className="abha-preview-card">
              <div className="abha-card-banner">
                <div className="abha-chip-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ShieldCheck size={18} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                      ABHA DIGITAL HEALTH CARD
                    </span>
                  </div>
                  <span className="abha-sim-tag">SIMULATED DEMO</span>
                </div>

                <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>
                  Ayushman Bharat Health Account Number
                </div>
                <div className="abha-number-display">91-4820-7315-2094</div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    marginTop: 14,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 700 }}>Aarav Sharma</div>
                    <div style={{ fontSize: '0.76rem', opacity: 0.88 }}>
                      29 Yrs • Male • Blood Group B+ • Pune
                    </div>
                  </div>
                  <div
                    style={{
                      background: 'rgba(255,255,255,0.16)',
                      padding: 8,
                      borderRadius: 10,
                      display: 'flex',
                    }}
                  >
                    <QrCode size={28} />
                  </div>
                </div>
              </div>

              <div className="abha-mini-grid">
                <div className="abha-mini-tile">
                  <div className="abha-mini-icon">
                    <ClipboardList size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Linked Records
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      12 Verified Visits
                    </div>
                  </div>
                </div>

                <div className="abha-mini-tile">
                  <div className="abha-mini-icon green">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Consent Ledger
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--success)' }}>
                      Patient Controlled
                    </div>
                  </div>
                </div>

                <div className="abha-mini-tile">
                  <div className="abha-mini-icon">
                    <Pill size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      E-Prescriptions
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      Live Pharmacy Sync
                    </div>
                  </div>
                </div>

                <div className="abha-mini-tile">
                  <div className="abha-mini-icon green">
                    <Activity size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Lab Diagnostics
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      Structured Reports
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="section-block soft-bg">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Platform Capabilities</span>
            <h2 className="section-title">
              Built for Connected, Privacy-First Healthcare Delivery
            </h2>
            <p className="section-subtitle">
              Every module enforces role-based access control and patient consent checks
              using reactive frontend state management.
            </p>
          </div>

          <div className="grid-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div className="feature-card" key={feat.title}>
                  <div className={`feature-icon-box ${feat.green ? 'green' : ''}`}>
                    <Icon size={23} />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="section-block">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Consent Architecture</span>
            <h2 className="section-title">How the Simulated ABHA Consent Workflow Works</h2>
            <p className="section-subtitle">
              No clinician, pharmacy, or diagnostic lab can inspect sensitive patient data
              until an explicit consent grant is approved.
            </p>
          </div>

          <div className="grid-4">
            {steps.map((step) => (
              <div className="step-card" key={step.num}>
                <div className="step-num">{step.num}</div>
                <h3 style={{ fontSize: '1.02rem', marginBottom: 8 }}>{step.title}</h3>
                <p style={{ fontSize: '0.87rem', color: 'var(--text-muted)' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Showcase */}
      <section id="roles" className="section-block soft-bg">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">5 Stakeholder Dashboards</span>
            <h2 className="section-title">Explore Role-Specific Portals</h2>
            <p className="section-subtitle">
              Log in with any predefined demo account to test tailored permissions and
              cross-role data updates.
            </p>
          </div>

          <div className="role-showcase-grid">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <div className="role-showcase-card" key={r.role}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 11,
                      background: 'var(--bg-soft-blue)',
                      color: r.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={21} />
                  </div>
                  <h3 style={{ fontSize: '1rem' }}>{r.title}</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', flex: 1 }}>
                    {r.desc}
                  </p>
                  <div style={{ fontSize: '0.75rem', fontFamily: 'Courier New, monospace', color: 'var(--primary)' }}>
                    {r.cred}
                  </div>
                  <Link
                    href={`/login?role=${r.role}`}
                    className="btn btn-soft btn-sm"
                    style={{ width: '100%' }}
                  >
                    Login as {r.title}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="section-block">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Ecosystem Value</span>
            <h2 className="section-title">Benefits for Citizens &amp; Healthcare Providers</h2>
          </div>

          <div className="grid-2">
            <div className="card card-padding">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div className="feature-icon-box green" style={{ marginBottom: 0 }}>
                  <FileHeart size={22} />
                </div>
                <h3 style={{ fontSize: '1.15rem' }}>For Patients &amp; Citizens</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-body)', display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem' }}>
                <li>Eliminates lost paper prescriptions and fragmented hospital folders.</li>
                <li>Provides complete visibility into who requested access and for what purpose.</li>
                <li>Instant one-click approval, rejection, or revocation of previously granted consent.</li>
                <li>Seamless tracking of upcoming appointments and lab report availability.</li>
              </ul>
            </div>

            <div className="card card-padding">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div className="feature-icon-box" style={{ marginBottom: 0 }}>
                  <Stethoscope size={22} />
                </div>
                <h3 style={{ fontSize: '1.15rem' }}>For Doctors, Pharmacies &amp; Labs</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-body)', display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem' }}>
                <li>Quickly locate patient profiles via simulated 14-digit ABHA ID lookup.</li>
                <li>Prevent duplicate diagnostic tests by inspecting consented lab report history.</li>
                <li>Reduce prescription transcription errors with structured digital medicine orders.</li>
                <li>Maintain transparent compliance logs monitored by system administrators.</li>
              </ul>
            </div>
          </div>

          <div
            className="card card-padding"
            style={{
              marginTop: 28,
              background: 'linear-gradient(135deg, #0a2540 0%, #0f5ca8 100%)',
              color: '#ffffff',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div>
              <h3 style={{ color: '#ffffff', fontSize: '1.3rem', marginBottom: 6 }}>
                Ready to test the ABHA Consent &amp; Health Record Workflow?
              </h3>
              <p style={{ color: '#dbeafe', fontSize: '0.92rem' }}>
                Use the built-in one-click demo accounts or simulated ABHA ID sign-in.
              </p>
            </div>
            <Link href="/login" className="btn btn-lg" style={{ background: '#ffffff', color: '#0f5ca8' }}>
              Launch Demo Portal
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
