'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, ROLE_ROUTES } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, currentUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      router.replace('/login');
      return;
    }
    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
      router.replace(ROLE_ROUTES[currentUser.role] || '/');
    }
  }, [isAuthenticated, currentUser, allowedRoles, router]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return null;
  }

  return children;
}
