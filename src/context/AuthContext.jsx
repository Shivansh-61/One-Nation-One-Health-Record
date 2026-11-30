'use client';

import React, { createContext, useContext, useState } from 'react';
import { INITIAL_USERS } from '../data/users';

const AuthContext = createContext(null);

export const ROLE_ROUTES = {
  patient: '/patient/dashboard',
  doctor: '/doctor/dashboard',
  pharmacy: '/pharmacy/dashboard',
  laboratory: '/laboratory/dashboard',
  admin: '/admin/dashboard',
};

export const ROLE_LABELS = {
  patient: 'Patient',
  doctor: 'Doctor',
  pharmacy: 'Pharmacy',
  laboratory: 'Laboratory',
  admin: 'Administrator',
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(null);

  const loginWithCredentials = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!matched) {
      return { success: false, error: 'No account found with this email address.' };
    }
    if (matched.password !== password) {
      return { success: false, error: 'Incorrect password. Please verify your demo credentials.' };
    }
    if (matched.status !== 'active') {
      return {
        success: false,
        error: 'This account has been deactivated by an administrator. Please contact admin@demo.com.',
      };
    }

    setCurrentUser(matched);
    return { success: true, user: matched };
  };

  const loginWithAbhaId = (abhaInput, simulatedOtp) => {
    const cleaned = abhaInput.trim().toLowerCase().replace(/\s+/g, '');
    if (!cleaned) {
      return { success: false, error: 'Please enter a valid simulated ABHA ID or ABHA address.' };
    }
    if (simulatedOtp.trim() !== '123456') {
      return {
        success: false,
        error: 'Invalid simulated OTP. Use 123456 for this academic ABHA sandbox demonstration.',
      };
    }

    const matched = users.find((u) => {
      const idNorm = u.abhaId.toLowerCase().replace(/[-\s]/g, '');
      const inputNoDash = cleaned.replace(/[-\s]/g, '');
      return (
        u.abhaId.toLowerCase() === cleaned ||
        idNorm === inputNoDash ||
        u.abhaAddress.toLowerCase() === cleaned
      );
    });

    if (!matched) {
      return {
        success: false,
        error: 'Simulated ABHA ID not found in local demo registry. Try one of the quick-fill ABHA IDs below.',
      };
    }
    if (matched.status !== 'active') {
      return {
        success: false,
        error: 'This ABHA profile is currently deactivated by the platform administrator.',
      };
    }

    setCurrentUser(matched);
    return { success: true, user: matched };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addUser = (newUser) => {
    const emailExists = users.some(
      (u) => u.email.toLowerCase() === newUser.email.trim().toLowerCase()
    );
    if (emailExists) {
      return { success: false, error: 'A user with this email already exists.' };
    }

    const prefixMap = {
      patient: 'PAT',
      doctor: 'DOC',
      pharmacy: 'PHM',
      laboratory: 'LAB',
      admin: 'ADM',
    };
    const nextNum = 100 + users.length + 1;
    const prefix = prefixMap[newUser.role] || 'USR';
    const created = {
      id: `USR-${nextNum}`,
      entityId: `${prefix}-${nextNum}`,
      name: newUser.name.trim(),
      email: newUser.email.trim().toLowerCase(),
      password: newUser.password || 'demo123',
      role: newUser.role,
      abhaId:
        newUser.abhaId?.trim() ||
        `91-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      abhaAddress:
        newUser.abhaAddress?.trim() ||
        `${newUser.name.trim().toLowerCase().replace(/\s+/g, '.')}@abdm.sim`,
      phone: newUser.phone?.trim() || '+91 98000 00000',
      organization: newUser.organization?.trim() || 'ABHA Demo Network',
      status: newUser.status || 'active',
      joinedDate: new Date().toISOString().split('T')[0],
    };

    setUsers((prev) => [created, ...prev]);
    return { success: true, user: created };
  };

  const updateUser = (userId, updates) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }
  };

  const deleteUser = (userId) => {
    if (currentUser?.id === userId) {
      return { success: false, error: 'You cannot delete the currently logged-in administrator account.' };
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    return { success: true };
  };

  const toggleUserStatus = (userId) => {
    if (currentUser?.id === userId) {
      return { success: false, error: 'Cannot deactivate your own active session account.' };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' }
          : u
      )
    );
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        users,
        currentUser,
        isAuthenticated: Boolean(currentUser),
        loginWithCredentials,
        loginWithAbhaId,
        logout,
        addUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
