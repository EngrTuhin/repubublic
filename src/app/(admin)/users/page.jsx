"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import PageBuilder from "@/components/setup/PageBuilder";
import { useGlobal } from "@/hooks/useGlobal";
import { usePermission } from "@/hooks/usePermission";
import apiClient from "@/lib/apiClient";
import {
  tableConfig,
  getFormFieldsConfig,
  transformUserSubmitData,
  transformUserEditData,
} from "@/features/users/config";
import { ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";

export default function UserManagementPage() {
  const { can, isSuperAdmin: contextSuperAdmin, currentUser, isLoading: isAuthLoading } = usePermission();

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [assignableRoles, setAssignableRoles] = useState([]);
  const [isApiSuperAdmin, setIsApiSuperAdmin] = useState(false);
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("");
  const [selectedDeptFilter, setSelectedDeptFilter] = useState("");

  const isSuper = Boolean(contextSuperAdmin || isApiSuperAdmin);

  // Fetch Lookups (Departments, Designations, Assignable Roles)
  useEffect(() => {
    async function fetchLookups() {
      try {
        const [deptRes, desigRes, roleRes] = await Promise.all([
          apiClient.get("v1/departments?all=1"),
          apiClient.get("v1/designations?all=1"),
          apiClient.get("v1/users/assignable-roles"),
        ]);
        const deptJson = await deptRes.json();
        const desigJson = await desigRes.json();
        const roleJson = await roleRes.json();

        const deptList = Array.isArray(deptJson?.data)
          ? deptJson.data
          : Array.isArray(deptJson)
          ? deptJson
          : [];
        const desigList = Array.isArray(desigJson?.data)
          ? desigJson.data
          : Array.isArray(desigJson)
          ? desigJson
          : [];

        setDepartments(deptList);
        setDesignations(desigList);
        if (roleJson?.success) {
          setAssignableRoles(roleJson.roles || []);
          setIsApiSuperAdmin(Boolean(roleJson.is_super_admin));
        }
      } catch (err) {
        console.error("Error loading lookups for users desk:", err);
      }
    }
    fetchLookups();
  }, []);

  // Scoped authorization checks
  const isCurrentUser = useCallback(
    (targetUser) => {
      if (!targetUser || !currentUser) return false;
      return (
        (currentUser.id && String(targetUser.id) === String(currentUser.id)) ||
        (currentUser.email && targetUser.email?.toLowerCase() === currentUser.email?.toLowerCase())
      );
    },
    [currentUser]
  );

  const canEditUser = useCallback(
    (targetUser) => {
      if (isSuper) return true;
      if (isCurrentUser(targetUser)) return true;
      if (targetUser?.role_names?.includes("super admin")) return false;
      return (
        Array.isArray(targetUser?.role_names) &&
        targetUser.role_names.some((r) => assignableRoles.includes(r))
      );
    },
    [isSuper, isCurrentUser, assignableRoles]
  );

  const canDeleteUser = useCallback(
    (targetUser) => {
      if (isCurrentUser(targetUser)) return false;
      if (isSuper) return true;
      if (targetUser?.role_names?.includes("super admin")) return false;
      return (
        Array.isArray(targetUser?.role_names) &&
        targetUser.role_names.some((r) => assignableRoles.includes(r))
      );
    },
    [isSuper, isCurrentUser, assignableRoles]
  );

  const state = useGlobal("v1/users", {
    queryParams: {
      has_roles: "1",
      role: selectedRoleFilter || undefined,
      department_id: selectedDeptFilter || undefined,
    },
    transformSubmitData: (data, isEditing) => transformUserSubmitData(data, isEditing),
    transformEditData: (item) => transformUserEditData(item),
  });

  const formFields = useMemo(() => {
    const isOwn = isCurrentUser(state.editingItem);
    return getFormFieldsConfig({
      editingItem: state.editingItem,
      departments,
      designations,
      assignableRoles,
      isCurrentUser: isOwn,
      isSuperAdmin: isSuper,
    });
  }, [state.editingItem, departments, designations, assignableRoles, isCurrentUser, isSuper]);

  if (isAuthLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="text-sm text-slate-500 font-semibold">Loading...</span>
      </div>
    );
  }

  const canView = isSuper || can("users.view");
  if (!canView) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-3 max-w-lg mx-auto mt-12 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center font-bold">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">Access Restricted</h2>
        <p className="text-xs text-slate-500 font-medium">
          You do not have permission to view User Management (users.view). Please contact your administrator.
        </p>
      </div>
    );
  }

  const enrichedState = {
    ...state,
    canEditUser,
    canDeleteUser,
    currentUser,
    isSuperAdmin: isSuper,
  };

  return (
    <PageBuilder
      tableConfig={tableConfig}
      formFieldsConfig={formFields}
      state={enrichedState}
      beforeTable={() => (
        <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-blue-900 shadow-2xs">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
          <div>
            <span className="font-bold">Delegated Role Scoping Active:</span> You can assign authorized roles:{" "}
            <span className="font-mono font-bold text-blue-700">
              {assignableRoles.length > 0 ? assignableRoles.join(", ") : "None"}
            </span>
            . Newly created users can only pass on roles they have received.
          </div>
        </div>
      )}
      filterControls={() => (
        <div className="flex items-center gap-1.5">
          <select
            value={selectedDeptFilter}
            onChange={(e) => {
              setSelectedDeptFilter(e.target.value);
              state.setPage(1);
            }}
            className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 cursor-pointer shadow-2xs"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={selectedRoleFilter}
            onChange={(e) => {
              setSelectedRoleFilter(e.target.value);
              state.setPage(1);
            }}
            className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 cursor-pointer shadow-2xs"
          >
            <option value="">All Roles</option>
            {["super admin", "admin", "it head", "underwritting", "claim", "motor", "omp", "pa"].map((r) => (
              <option key={r} value={r}>
                {r.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      )}
    />
  );
}
