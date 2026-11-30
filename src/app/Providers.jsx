'use client';

import React from 'react';
import { AuthProvider } from '../context/AuthContext';
import { HealthProvider } from '../context/HealthContext';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <HealthProvider>
        {children}
      </HealthProvider>
    </AuthProvider>
  );
}
