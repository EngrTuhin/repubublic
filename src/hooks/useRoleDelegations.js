"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import apiClient from "@/lib/apiClient";
import toast from "react-hot-toast";
import { sortRolesHierarchically } from "@/lib/roleHierarchy";

/**
 * Custom Hook: Manages state, API interactions, and business logic
 * for the Role Delegations management module.
 */
export function useRoleDelegations() {
  const [roles, setRoles] = useState([]);
  const [matrix, setMatrix] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirtyMap, setDirtyMap] = useState({});
  const [isForbidden, setIsForbidden] = useState(false);

  // Search filters
  const [parentSearch, setParentSearch] = useState("");
  const [childSearch, setChildSearch] = useState("");

  // Fetch delegations matrix
  const fetchMatrix = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("v1/role-delegations");
      if (res.status === 403) {
        setIsForbidden(true);
        setLoading(false);
        return;
      }

      const json = await res.json();

      if (json?.success) {
        const fetchedRoles = json.roles || [];
        const rawMatrix = json.matrix || [];

        // Sort roles hierarchically: parent role, followed directly by its assigned child roles
        const sortedMatrix = sortRolesHierarchically(rawMatrix);

        setRoles(fetchedRoles);
        setMatrix(sortedMatrix);
        setDirtyMap({});
        setIsForbidden(false);

        // Default to first role (Super Admin pinned at top) if none selected
        setSelectedRoleId((prev) => (prev !== null ? prev : sortedMatrix[0]?.role_id || null));
      } else {
        toast.error(json?.message || "Failed to load role delegations");
      }
    } catch (err) {
      toast.error("Error connecting to server");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMatrix();
  }, [fetchMatrix]);

  // Selected row data
  const selectedRow = useMemo(() => {
    return matrix.find((r) => r.role_id === selectedRoleId) || null;
  }, [matrix, selectedRoleId]);

  // Filtered parent roles in left sidebar (hierarchically sorted: parents followed by children)
  const filteredParentRoles = useMemo(() => {
    const hierarchicalList = sortRolesHierarchically(matrix);
    if (!parentSearch.trim()) return hierarchicalList;

    return hierarchicalList.filter((row) =>
      row.role_name.toLowerCase().includes(parentSearch.toLowerCase().trim())
    );
  }, [matrix, parentSearch]);

  // Available target roles for assignment (excludes super admin - super admin cannot be delegated)
  const assignableTargetRoles = useMemo(() => {
    return roles.filter((r) => r.name !== "super admin");
  }, [roles]);

  // Filtered target roles in right panel
  const filteredTargetRoles = useMemo(() => {
    if (!childSearch.trim()) return assignableTargetRoles;
    return assignableTargetRoles.filter((r) =>
      r.name.toLowerCase().includes(childSearch.toLowerCase().trim())
    );
  }, [assignableTargetRoles, childSearch]);

  // Toggle permission for active parent role
  const handleToggle = (childRoleId) => {
    if (!selectedRow || selectedRow.is_super_admin) return;

    setMatrix((prev) =>
      prev.map((row) => {
        if (row.role_id !== selectedRoleId) return row;

        const currentIds = row.assignable_role_ids || [];
        const hasIt = currentIds.includes(childRoleId);
        const newIds = hasIt
          ? currentIds.filter((id) => id !== childRoleId)
          : [...currentIds, childRoleId];

        return {
          ...row,
          assignable_role_ids: newIds,
        };
      })
    );

    setDirtyMap((prev) => ({ ...prev, [selectedRoleId]: true }));
  };

  // Quick Action: Select All
  const handleSelectAll = () => {
    if (!selectedRow || selectedRow.is_super_admin) return;

    const allIds = assignableTargetRoles.map((r) => r.id);
    setMatrix((prev) =>
      prev.map((row) =>
        row.role_id === selectedRoleId ? { ...row, assignable_role_ids: allIds } : row
      )
    );
    setDirtyMap((prev) => ({ ...prev, [selectedRoleId]: true }));
  };

  // Quick Action: Clear All
  const handleClearAll = () => {
    if (!selectedRow || selectedRow.is_super_admin) return;

    setMatrix((prev) =>
      prev.map((row) =>
        row.role_id === selectedRoleId ? { ...row, assignable_role_ids: [] } : row
      )
    );
    setDirtyMap((prev) => ({ ...prev, [selectedRoleId]: true }));
  };

  // Clone delegations from another role
  const handleCloneFrom = (sourceRoleId) => {
    if (!sourceRoleId || !selectedRow || selectedRow.is_super_admin) return;

    const source = matrix.find((r) => String(r.role_id) === String(sourceRoleId));
    if (!source) return;

    setMatrix((prev) =>
      prev.map((row) =>
        row.role_id === selectedRoleId
          ? { ...row, assignable_role_ids: [...(source.assignable_role_ids || [])] }
          : row
      )
    );
    setDirtyMap((prev) => ({ ...prev, [selectedRoleId]: true }));
    toast.success(`Copied delegations from "${source.role_name}"`);
  };

  // Save active role's delegations
  const handleSaveActiveRole = async () => {
    if (!selectedRow || selectedRow.is_super_admin) return;

    setSaving(true);
    try {
      const payload = {
        role_id: selectedRow.role_id,
        assignable_role_ids: selectedRow.assignable_role_ids || [],
      };

      const res = await apiClient.post("v1/role-delegations", payload);
      const json = await res.json();

      if (res.ok && json.success) {
        toast.success(`Delegations for "${selectedRow.role_name}" saved!`);
        setDirtyMap((prev) => {
          const next = { ...prev };
          delete next[selectedRow.role_id];
          return next;
        });
      } else {
        toast.error(json?.message || "Failed to save delegations");
      }
    } catch (err) {
      toast.error("Error saving role delegations");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const isCurrentDirty = Boolean(dirtyMap[selectedRoleId]);
  const hasAnyDirty = Object.keys(dirtyMap).length > 0;
  const currentAssignedCount = selectedRow ? (selectedRow.assignable_role_ids || []).length : 0;

  return {
    roles,
    matrix,
    selectedRoleId,
    setSelectedRoleId,
    selectedRow,
    loading,
    saving,
    dirtyMap,
    isForbidden,
    parentSearch,
    setParentSearch,
    childSearch,
    setChildSearch,
    filteredParentRoles,
    assignableTargetRoles,
    filteredTargetRoles,
    handleToggle,
    handleSelectAll,
    handleClearAll,
    handleCloneFrom,
    handleSaveActiveRole,
    isCurrentDirty,
    hasAnyDirty,
    currentAssignedCount,
    fetchMatrix,
  };
}

export default useRoleDelegations;
