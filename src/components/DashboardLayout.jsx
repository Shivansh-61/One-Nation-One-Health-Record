'use client';

import React, { useState } from 'react';
import { Menu, ShieldCheck } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import NotificationPanel from '../components/NotificationPanel';
import { useAuth, ROLE_LABELS } from '../context/AuthContext';

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser } = useAuth();

  return (
    <div className="dashboard-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="topbar-title">{title}</h1>
              {subtitle && <div className="topbar-subtitle">{subtitle}</div>}
            </div>
          </div>

          <div className="topbar-right">
            {actions}
            <span className="badge badge-success" title="Simulated ABHA Session">
              <ShieldCheck size={13} />
              {currentUser ? ROLE_LABELS[currentUser.role] : 'Guest'}
            </span>
            <NotificationPanel />
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
