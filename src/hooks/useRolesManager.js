"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import apiClient from "@/lib/apiClient";
import toast from "react-hot-toast";
import { sortModulesBySidebar } from "@/app/(admin)/setup/roles/permissionConfig";
import { sortRolesHierarchically } from "@/lib/roleHierarchy";

/**
 * Custom Hook: Manages state, API interactions, and business logic
 * for the Roles & Permissions management module.
 */
export function useRolesManager() {
  const [roles, setRoles] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isForbidden, setIsForbidden] = useState(false);
  const [saving, setSaving] = useState(false);

  // Search filters
  const [roleSearch, setRoleSearch] = useState("");
  const [permSearch, setPermSearch] = useState("");

  // Role permissions edit state: map of roleId -> Set of permission names
  const [rolePermissionsMap, setRolePermissionsMap] = useState({});
  const [originalPermissionsMap, setOriginalPermissionsMap] = useState({});

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [cloneFromRoleId, setCloneFromRoleId] = useState("");
  const [creating, setCreating] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editRoleName, setEditRoleName] = useState("");
  const [editingRole, setEditingRole] = useState(null);

  const [deleteConfirmRole, setDeleteConfirmRole] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch roles and grouped permissions
  const fetchRolesData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("v1/roles");
      if (res.status === 403) {
        setIsForbidden(true);
        setLoading(false);
        return;
      }

      const json = await res.json();
      if (json?.success) {
        const fetchedRoles = json.roles || [];
        const fetchedModules = sortModulesBySidebar(json.modules || []);

        // Sort roles hierarchically: parent role, followed directly by its assigned child roles
        const sortedRoles = sortRolesHierarchically(fetchedRoles);

        setRoles(sortedRoles);
        setModules(fetchedModules);
        setIsForbidden(false);

        // Build permissions maps
        const permMap = {};
        sortedRoles.forEach((r) => {
          permMap[r.id] = new Set(r.permissions || []);
        });
        setRolePermissionsMap(permMap);
        setOriginalPermissionsMap(
          JSON.parse(
            JSON.stringify(permMap, (key, value) => {
              if (value instanceof Set) return Array.from(value);
              return value;
            })
          )
        );

        // Select top role (Super Admin) by default if nothing selected
        setSelectedRoleId((prev) => (prev !== null ? prev : sortedRoles[0]?.id || null));
      } else {
        toast.error(json?.message || "Failed to load roles and permissions");
      }
    } catch (err) {
      console.error("fetchRolesData error:", err);
      toast.error("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRolesData();
  }, [fetchRolesData]);

  // Selected role object
  const selectedRole = useMemo(() => {
    return roles.find((r) => r.id === selectedRoleId) || null;
  }, [roles, selectedRoleId]);

  // Filtered roles in left panel (hierarchically sorted: parents followed by children)
  const filteredRoles = useMemo(() => {
    const hierarchicalList = sortRolesHierarchically(roles);
    if (!roleSearch.trim()) return hierarchicalList;

    return hierarchicalList.filter((r) =>
      r.name.toLowerCase().includes(roleSearch.toLowerCase().trim())
    );
  }, [roles, roleSearch]);

  // Current permissions for the selected role
  const currentRolePerms = useMemo(() => {
    if (!selectedRoleId || !rolePermissionsMap[selectedRoleId]) return new Set();
    return rolePermissionsMap[selectedRoleId];
  }, [selectedRoleId, rolePermissionsMap]);

  // Check if current role has unsaved permission changes
  const isDirty = useMemo(() => {
    if (!selectedRoleId || !selectedRole || selectedRole.is_super_admin) return false;
    const current = Array.from(rolePermissionsMap[selectedRoleId] || []).sort();
    const original = (originalPermissionsMap[selectedRoleId] || []).slice().sort();
    if (current.length !== original.length) return true;
    for (let i = 0; i < current.length; i++) {
      if (current[i] !== original[i]) return true;
    }
    return false;
  }, [selectedRoleId, selectedRole, rolePermissionsMap, originalPermissionsMap]);

  // Toggle single permission for current role
  const handleTogglePermission = (permName) => {
    if (!selectedRole || selectedRole.is_super_admin) return;

    setRolePermissionsMap((prev) => {
      const currentSet = new Set(prev[selectedRoleId] || []);
      if (currentSet.has(permName)) {
        currentSet.delete(permName);
      } else {
        currentSet.add(permName);
      }
      return {
        ...prev,
        [selectedRoleId]: currentSet,
      };
    });
  };

  // Toggle all permissions within a module group
  const handleToggleModuleGroup = (modulePermissions, selectAll) => {
    if (!selectedRole || selectedRole.is_super_admin) return;

    setRolePermissionsMap((prev) => {
      const currentSet = new Set(prev[selectedRoleId] || []);
      modulePermissions.forEach((p) => {
        if (selectAll) {
          currentSet.add(p.name);
        } else {
          currentSet.delete(p.name);
        }
      });
      return {
        ...prev,
        [selectedRoleId]: currentSet,
      };
    });
  };

  // Save permissions for selected role
  const handleSavePermissions = async () => {
    if (!selectedRole || selectedRole.is_super_admin) return;

    setSaving(true);
    try {
      const payload = {
        name: selectedRole.name,
        permissions: Array.from(currentRolePerms),
      };

      const res = await apiClient.put(`v1/roles/${selectedRole.id}`, payload);
      const json = await res.json();

      if (res.ok && json.success) {
        toast.success(`Permissions for '${selectedRole.name}' saved!`);
        // Update original map
        setOriginalPermissionsMap((prev) => ({
          ...prev,
          [selectedRoleId]: Array.from(currentRolePerms),
        }));
      } else {
        toast.error(json?.message || "Failed to save permissions");
      }
    } catch (err) {
      toast.error("Error saving permissions");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Create new role
  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      toast.error("Role name is required");
      return;
    }

    setCreating(true);
    try {
      let initialPerms = [];
      if (cloneFromRoleId && rolePermissionsMap[cloneFromRoleId]) {
        initialPerms = Array.from(rolePermissionsMap[cloneFromRoleId]);
      }

      const res = await apiClient.post("v1/roles", {
        name: newRoleName.trim().toLowerCase(),
        permissions: initialPerms,
      });
      const json = await res.json();

      if (res.ok && json.success) {
        toast.success(json.message || "Role created successfully!");
        setIsCreateModalOpen(false);
        setNewRoleName("");
        setCloneFromRoleId("");
        await fetchRolesData();
        if (json.role?.id) {
          setSelectedRoleId(json.role.id);
        }
      } else {
        toast.error(json?.message || "Failed to create role");
      }
    } catch (err) {
      toast.error("Error creating role");
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  // Edit role name
  const handleUpdateRoleName = async (e) => {
    e.preventDefault();
    if (!editingRole || !editRoleName.trim()) return;

    try {
      const res = await apiClient.put(`v1/roles/${editingRole.id}`, {
        name: editRoleName.trim().toLowerCase(),
        permissions: Array.from(rolePermissionsMap[editingRole.id] || []),
      });
      const json = await res.json();

      if (res.ok && json.success) {
        toast.success("Role name updated!");
        setIsEditModalOpen(false);
        await fetchRolesData();
      } else {
        toast.error(json?.message || "Failed to update role name");
      }
    } catch (err) {
      toast.error("Error updating role");
      console.error(err);
    }
  };

  // Delete role
  const handleDeleteRole = async () => {
    if (!deleteConfirmRole) return;

    setDeleting(true);
    try {
      const res = await apiClient.delete(`v1/roles/${deleteConfirmRole.id}`);
      const json = await res.json();

      if (res.ok && json.success) {
        toast.success(json.message || "Role deleted!");
        setDeleteConfirmRole(null);
        if (selectedRoleId === deleteConfirmRole.id) {
          setSelectedRoleId(null);
        }
        await fetchRolesData();
      } else {
        toast.error(json?.message || "Failed to delete role");
      }
    } catch (err) {
      toast.error("Error deleting role");
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  // Reset unsaved changes
  const handleResetCurrentRole = () => {
    if (!selectedRoleId || !originalPermissionsMap[selectedRoleId]) return;
    setRolePermissionsMap((prev) => ({
      ...prev,
      [selectedRoleId]: new Set(originalPermissionsMap[selectedRoleId]),
    }));
  };

  const openEditModal = (role) => {
    setEditingRole(role);
    setEditRoleName(role.name);
    setIsEditModalOpen(true);
  };

  return {
    roles,
    modules,
    selectedRoleId,
    setSelectedRoleId,
    selectedRole,
    loading,
    isForbidden,
    saving,
    roleSearch,
    setRoleSearch,
    permSearch,
    setPermSearch,
    rolePermissionsMap,
    currentRolePerms,
    filteredRoles,
    isDirty,
    // Modals & Handlers
    isCreateModalOpen,
    setIsCreateModalOpen,
    newRoleName,
    setNewRoleName,
    cloneFromRoleId,
    setCloneFromRoleId,
    creating,
    handleCreateRole,
    isEditModalOpen,
    setIsEditModalOpen,
    editRoleName,
    setEditRoleName,
    editingRole,
    setEditingRole,
    openEditModal,
    handleUpdateRoleName,
    deleteConfirmRole,
    setDeleteConfirmRole,
    deleting,
    handleDeleteRole,
    handleTogglePermission,
    handleToggleModuleGroup,
    handleSavePermissions,
    handleResetCurrentRole,
    fetchRolesData,
  };
}

export default useRolesManager;
