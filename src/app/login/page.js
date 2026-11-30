'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  KeyRound,
  CreditCard,
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth, ROLE_ROUTES, ROLE_LABELS } from '../../context/AuthContext';

const DEMO_ACCOUNTS = [
  {
    role: 'patient',
    label: 'Patient (Aarav Sharma)',
    email: 'patient@demo.com',
    pass: 'patient123',
    abhaId: '91-4820-7315-2094',
  },
  {
    role: 'doctor',
    label: 'Doctor (Dr. Ananya Deshmukh)',
    email: 'doctor@demo.com',
    pass: 'doctor123',
    abhaId: 'HPR-27-8841-3029',
  },
  {
    role: 'pharmacy',
    label: 'Pharmacy (MedPlus Wellness)',
    email: 'pharmacy@demo.com',
    pass: 'pharmacy123',
    abhaId: 'HFR-PHM-4410-908',
  },
  {
    role: 'laboratory',
    label: 'Laboratory (SRL Diagnostics)',
    email: 'lab@demo.com',
    pass: 'lab123',
    abhaId: 'HFR-LAB-8820-519',
  },
  {
    role: 'admin',
    label: 'Administrator (Siddharth Verma)',
    email: 'admin@demo.com',
    pass: 'admin123',
    abhaId: 'ABDM-ADM-0001-99',
  },
];

function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated, currentUser, loginWithCredentials, loginWithAbhaId } = useAuth();

  const [loginMode, setLoginMode] = useState('credentials'); // 'credentials' | 'abha'
  const [email, setEmail] = useState('patient@demo.com');
  const [password, setPassword] = useState('patient123');
  const [abhaId, setAbhaId] = useState('91-4820-7315-2094');
  const [simulatedOtp, setSimulatedOtp] = useState('123456');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      router.replace(ROLE_ROUTES[currentUser.role]);
    }
  }, [isAuthenticated, currentUser, router]);

  useEffect(() => {
    const requestedRole = searchParams.get('role');
    if (requestedRole) {
      const matched = DEMO_ACCOUNTS.find((a) => a.role === requestedRole);
      if (matched) {
        setEmail(matched.email);
        setPassword(matched.pass);
        setAbhaId(matched.abhaId);
      }
    }
  }, [searchParams]);

  const handleCredentialLogin = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email address and password.');
      return;
    }
    const result = loginWithCredentials(email, password);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push(ROLE_ROUTES[result.user.role]);
  };

  const handleAbhaLogin = (e) => {
    e.preventDefault();
    setError('');
    const result = loginWithAbhaId(abhaId, simulatedOtp);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push(ROLE_ROUTES[result.user.role]);
  };

  const handleQuickFill = (acc, signInImmediately = false) => {
    setError('');
    setEmail(acc.email);
    setPassword(acc.pass);
    setAbhaId(acc.abhaId);
    setSimulatedOtp('123456');

    if (signInImmediately) {
      const result = loginWithCredentials(acc.email, acc.pass);
      if (result.success) {
        router.push(ROLE_ROUTES[result.user.role]);
      } else {
        setError(result.error);
      }
    }
  };

  return (
    <div>
      <Navbar />

      <main className="auth-page">
        <div className="auth-container">
          {/* Left Login Form Card */}
          <div className="auth-card">
            <div>
              <span className="badge badge-info" style={{ marginBottom: 10 }}>
                Role-Based Portal Access
              </span>
              <h1 style={{ fontSize: '1.65rem', marginBottom: 6 }}>
                Sign in to Health Platform
              </h1>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Choose simulated ABHA ID verification or predefined academic demo credentials.
              </p>
            </div>

            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={loginMode === 'credentials'}
                className={`auth-tab-btn ${loginMode === 'credentials' ? 'active' : ''}`}
                onClick={() => {
                  setLoginMode('credentials');
                  setError('');
                }}
              >
                <KeyRound size={16} />
                Demo Credentials
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={loginMode === 'abha'}
                className={`auth-tab-btn ${loginMode === 'abha' ? 'active' : ''}`}
                onClick={() => {
                  setLoginMode('abha');
                  setError('');
                }}
              >
                <CreditCard size={16} />
                Simulated ABHA ID
              </button>
            </div>

            <div className="auth-sim-notice">
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Simulated Authentication Notice:</strong> ABHA ID login is strictly
                simulated against local React state for academic demonstration and does not
                authenticate against real government ABHA / ABDM servers.
              </div>
            </div>

            {error && (
              <div className="auth-error-banner" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {loginMode === 'credentials' ? (
              <form
                onSubmit={handleCredentialLogin}
                style={{ display: 'flex', flexDirection: 'column', gap: 15 }}
              >
                <div className="form-group">
                  <label className="form-label" htmlFor="login-email">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g., patient@demo.com"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="login-password">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter demo password"
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 4 }}>
                  Sign In with Demo Credentials
                  <ArrowRight size={17} />
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleAbhaLogin}
                style={{ display: 'flex', flexDirection: 'column', gap: 15 }}
              >
                <div className="form-group">
                  <label className="form-label" htmlFor="abha-id-input">
                    Simulated ABHA / HPR / HFR ID or Address
                  </label>
                  <input
                    id="abha-id-input"
                    type="text"
                    className="form-control"
                    value={abhaId}
                    onChange={(e) => setAbhaId(e.target.value)}
                    placeholder="e.g., 91-4820-7315-2094"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="sim-otp-input">
                    Simulated Verification OTP (Use: <code>123456</code>)
                  </label>
                  <input
                    id="sim-otp-input"
                    type="text"
                    className="form-control"
                    value={simulatedOtp}
                    onChange={(e) => setSimulatedOtp(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 4 }}>
                  Verify Simulated ABHA &amp; Sign In
                  <ArrowRight size={17} />
                </button>
              </form>
            )}
          </div>

          {/* Right Demo Accounts Reference Card */}
          <div className="demo-accounts-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <h2 style={{ fontSize: '1.15rem' }}>Predefined Demo Accounts</h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Click any stakeholder below to autofill or enter that dashboard directly.
                </p>
              </div>
              <span className="badge badge-success">
                <UserCheck size={13} /> 5 Roles
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {DEMO_ACCOUNTS.map((acc) => (
                <div className="demo-account-btn" key={acc.role}>
                  <div onClick={() => handleQuickFill(acc, false)} style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-navy)' }}>
                        {ROLE_LABELS[acc.role]}
                      </strong>
                      <span className="badge badge-info" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                        {acc.abhaId}
                      </span>
                    </div>
                    <div className="demo-cred-code">
                      {acc.email} / {acc.pass}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickFill(acc, true)}
                    className="btn btn-soft btn-sm"
                  >
                    Enter
                  </button>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 'auto',
                background: 'var(--success-bg)',
                border: '1px solid var(--success-border)',
                borderRadius: 12,
                padding: '12px 14px',
                fontSize: '0.8rem',
                color: '#065f46',
                display: 'flex',
                gap: 9,
                alignItems: 'flex-start',
              }}
            >
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Tip for Evaluation:</strong> Try logging in as <strong>Doctor</strong> to
                request consent for <em>Sneha Banerjee (PAT-104)</em>, then switch to{' '}
                <strong>Admin</strong> or <strong>Patient</strong> to observe live state &amp;
                audit logs.
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>Loading sign-in portal...</div>}>
      <LoginContent />
    </Suspense>
  );
}
