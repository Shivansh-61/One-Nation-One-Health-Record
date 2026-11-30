'use client';

import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';

export default function NotificationPanel() {
  const { currentUser } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useHealth();
  const [open, setOpen] = useState(false);

  if (!currentUser) return null;

  const userNotifications = notifications.filter(
    (n) => n.targetEntityId === currentUser.entityId || n.targetRole === currentUser.role
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        className="notif-trigger-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle notifications"
      >
        <Bell size={19} />
        {unreadCount > 0 && <span className="notif-count-dot">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <strong style={{ fontSize: '0.9rem' }}>
              Notifications ({unreadCount} unread)
            </strong>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  markAllNotificationsRead(currentUser.entityId, currentUser.role)
                }
                className="btn btn-ghost btn-sm"
                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {userNotifications.length === 0 ? (
              <div style={{ padding: 20, textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No notifications yet.
              </div>
            ) : (
              userNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => markNotificationRead(notif.id)}
                  className={`notif-item ${notif.read ? '' : 'unread'}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: '0.83rem', color: 'var(--text-navy)' }}>
                      {notif.title}
                    </strong>
                    {!notif.read && (
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: 'var(--primary)',
                          marginTop: 5,
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </div>
                  <p style={{ fontSize: '0.79rem', color: 'var(--text-body)' }}>
                    {notif.message}
                  </p>
                  <span style={{ fontSize: '0.71rem', color: 'var(--text-light)' }}>
                    {notif.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
