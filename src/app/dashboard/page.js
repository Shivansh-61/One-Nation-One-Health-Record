'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, ROLE_ROUTES } from '../../context/AuthContext';

export default function DashboardRedirectPage() {
  const { isAuthenticated, currentUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      router.replace(ROLE_ROUTES[currentUser.role] || '/');
    } else {
      router.replace('/login');
    }
  }, [isAuthenticated, currentUser, router]);

  return null;
}
