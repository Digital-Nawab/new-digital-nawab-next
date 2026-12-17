'use client';

import React, { createContext, useContext } from 'react';
import { isSuperAdminUser, hasPermission, hasAnyPermission } from '@/lib/rbac';

const AdminAuthContext = createContext({
  user: null,
  isSuperAdmin: false,
  can: () => false,
  canAny: () => false,
  refreshUser: async () => {},
});

export function AdminAuthProvider({ user, refreshUser, children }) {
  const superAdmin = isSuperAdminUser(user);

  const value = {
    user,
    isSuperAdmin: superAdmin,
    can: (perm) => hasPermission(user, perm),
    canAny: (perms) => hasAnyPermission(user, perms),
    refreshUser,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
