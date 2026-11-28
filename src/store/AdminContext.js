"use client";

import React, { createContext, useContext, useState } from "react";
import { useSession, signOut } from "next-auth/react";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const { data: session, status } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const currentUser = session?.user
    ? {
        id: session.user.id,
        name: session.user.name || "Admin User",
        email: session.user.email,
        role: session.user.role || "super_admin",
        roles:
          session.user.roles || (session.user.role ? [session.user.role] : []),
        permissions: session.user.permissions || [],
      }
    : null;

  const isSuperAdmin = Boolean(
    currentUser?.role === "super admin" ||
    currentUser?.role === "super_admin" ||
    currentUser?.roles?.includes("super admin"),
  );

  const can = (permission) => {
    if (!permission) return true;
    if (isSuperAdmin) return true;
    const userPerms = currentUser?.permissions || [];
    return userPerms.includes(permission);
  };

  const state = {
    currentUser,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
    isSuperAdmin,
    can,
  };

  const logout = () => {
    signOut({ callbackUrl: "/" });
  };

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <AdminContext.Provider
      value={{
        state,
        logout,
        isSidebarOpen,
        toggleSidebar,
        closeSidebar,
        can,
        isSuperAdmin,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
