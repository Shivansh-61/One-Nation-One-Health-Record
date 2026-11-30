'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { HeartPulse, ShieldCheck, LogIn, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth, ROLE_ROUTES } from '../context/AuthContext';

export default function Navbar() {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <>
      <div className="academic-disclaimer-bar">
        <ShieldCheck size={14} />
        <span>
          <strong>Academic Demonstration Mode:</strong> Simulated ABHA Health Record Platform using
          frontend React state only — no real ABHA / government API integration.
        </span>
      </div>
      <header className="top-navbar">
        <div className="container top-navbar-inner">
          <Link href="/" className="brand-logo">
            <div className="brand-mark">
              <HeartPulse size={22} />
              <span className="brand-mark-dot" />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-title">One Nation One Health Record</span>
              <span className="brand-subtitle">ABHA Integrated Digital Health Portal</span>
            </div>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            <Link href="/#features" className="nav-link">
              Features
            </Link>
            <Link href="/#how-it-works" className="nav-link">
              How It Works
            </Link>
            <Link href="/#roles" className="nav-link">
              Ecosystem Roles
            </Link>
            <Link href="/#benefits" className="nav-link">
              Benefits
            </Link>
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <Link
                  href={ROLE_ROUTES[currentUser.role]}
                  className="btn btn-primary btn-sm"
                >
                  <LayoutDashboard size={16} />
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline btn-sm"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                {pathname !== '/login' && (
                  <Link href="/login" className="btn btn-primary">
                    <LogIn size={16} />
                    Role-Based Login
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
