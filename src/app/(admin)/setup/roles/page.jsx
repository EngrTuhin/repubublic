"use client";

import React from "react";
import { Toaster } from "react-hot-toast";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Plus,
  Search,
  Check,
  Save,
  Trash2,
  Edit2,
  Lock,
  Unlock,
  ChevronRight,
  AlertTriangle,
  X,
  Copy,
  Layers,
  CheckCircle2,
  Users,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import Modal from "@/components/ui/Modal";
import { ACTION_BADGES, getPermissionInfo } from "./permissionConfig";
import { useRolesManager } from "@/hooks/useRolesManager";

export default function RolesAndPermissionsPage() {
  const {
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
    setEditingRole,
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
  } = useRolesManager();

  // Access Denied Screen (Super Admin Restriction)
  if (isForbidden) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 animate-in fade-in duration-300">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200/80 p-8 text-center shadow-lg space-y-5">
          <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-3xl mx-auto flex items-center justify-center shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Super Admin Access Only
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Managing security roles and granular system permissions requires
              root{" "}
              <strong className="text-rose-600 font-bold">Super Admin</strong>{" "}
              authority. Your account does not have sufficient permissions to
              view or edit this section.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-block w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-2xl transition-all shadow-sm"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-in fade-in duration-300">
      <Toaster position="top-right" />

      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Roles & Permissions
              </h1>
              <span className="bg-purple-100 text-purple-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-200">
                SUPER ADMIN EXCLUSIVE
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Create arbitrary roles and customize granular feature permissions
              across all system modules.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/setup/role-delegations"
            className="px-4 py-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Layers className="w-4 h-4 text-purple-600" />
            <span>Role Delegations</span>
          </Link>

          <button
            onClick={() => {
              setNewRoleName("");
              setCloneFromRoleId("");
              setIsCreateModalOpen(true);
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Role</span>
          </button>
        </div>
      </div>

      {/* 2-Panel Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= LEFT PANEL: ROLES DIRECTORY (STICKY SIDEBAR) ================= */}
        <div className="lg:col-span-4 lg:sticky lg:top-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col max-h-[calc(100vh-6rem)]">
          {/* Search Header */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search roles..."
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold placeholder-slate-400 text-slate-800 bg-white outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-all"
              />
            </div>
          </div>

          {/* Role List */}
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400 font-semibold">
                Loading roles...
              </div>
            ) : filteredRoles.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 font-semibold">
                No roles found matching "{roleSearch}".
              </div>
            ) : (
              filteredRoles.map((item) => {
                const isSelected = item.id === selectedRoleId;
                const permCount = (rolePermissionsMap[item.id] || new Set())
                  .size;

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedRoleId(item.id)}
                    className={`w-full p-4 text-left transition-all flex items-center justify-between cursor-pointer border-l-4 ${
                      isSelected
                        ? "bg-purple-50/70 border-purple-600 shadow-xs"
                        : "hover:bg-slate-50 border-transparent"
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-mono text-xs font-bold uppercase tracking-wide truncate ${
                            isSelected ? "text-purple-900" : "text-slate-800"
                          }`}
                        >
                          {item.name}
                        </span>
                        {item.is_super_admin && (
                          <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-700 border border-purple-200">
                            SUPER ADMIN
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3 text-slate-400" />
                          {item.users_count}{" "}
                          {item.users_count === 1 ? "user" : "users"}
                        </span>
                        <span>•</span>
                        <span>
                          {item.is_super_admin ? (
                            <span className="text-purple-700 font-bold">
                              All Permissions
                            </span>
                          ) : (
                            <span className="text-slate-600 font-medium">
                              {permCount} permissions
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    <ChevronRight
                      className={`w-4 h-4 transition-transform shrink-0 ${
                        isSelected
                          ? "text-purple-600 translate-x-0.5"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ================= RIGHT PANEL: ROLE PERMISSIONS CONFIGURATION ================= */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col space-y-6">
          {selectedRole ? (
            <>
              {/* Detail Header & Action Tools */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                      <Shield className="w-4 h-4" />
                    </span>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-black text-slate-900 uppercase font-mono tracking-tight">
                        {selectedRole.name}
                      </h2>
                      {!selectedRole.is_super_admin && (
                        <button
                          onClick={() => {
                            setEditingRole(selectedRole);
                            setEditRoleName(selectedRole.name);
                            setIsEditModalOpen(true);
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer"
                          title="Rename Role"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500 font-medium">
                      Configure granular action permissions assigned to this
                      role
                    </span>
                    {!selectedRole.is_super_admin && (
                      <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                        {currentRolePerms.size} enabled
                      </span>
                    )}
                  </div>
                </div>

                {/* Save, Reset & Delete */}
                <div className="flex items-center gap-2">
                  {!selectedRole.is_super_admin && (
                    <>
                      {isDirty && (
                        <button
                          onClick={handleResetCurrentRole}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      )}
                      <button
                        onClick={handleSavePermissions}
                        disabled={saving || !isDirty}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
                          isDirty
                            ? "bg-purple-600 hover:bg-purple-700 text-white active:scale-95 shadow-md"
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{saving ? "Saving..." : "Save Permissions"}</span>
                      </button>

                      <button
                        onClick={() => setDeleteConfirmRole(selectedRole)}
                        className="p-2 rounded-xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Delete Role"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Special Super Admin Callout */}
              {selectedRole.is_super_admin ? (
                <div className="bg-purple-50/80 border border-purple-200 rounded-3xl p-8 text-center space-y-3">
                  <div className="w-12 h-12 bg-purple-100 text-purple-700 rounded-2xl mx-auto flex items-center justify-center shadow-xs">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-purple-950">
                    Super Admin Possesses All Permissions
                  </h3>
                  <p className="text-xs text-purple-800 max-w-lg mx-auto leading-relaxed">
                    By design, Super Admin bypasses all authorization gates and
                    holds complete, unrestricted access to every capability
                    across the insurance application.
                  </p>
                </div>
              ) : (
                <>
                  {/* Search Permissions Bar */}
                  <div className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100 flex items-center justify-between gap-3">
                    <div className="relative w-full md:max-w-xs">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search permissions..."
                        value={permSearch}
                        onChange={(e) => setPermSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold placeholder-slate-400 bg-white outline-none focus:border-purple-500"
                      />
                    </div>

                    <div className="text-[11px] font-semibold text-slate-500">
                      Total System Permissions:{" "}
                      <span className="font-bold text-slate-800">
                        {modules.reduce(
                          (acc, m) => acc + (m.permissions?.length || 0),
                          0,
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Modules & Granular Permissions Accordions */}
                  <div className="space-y-5">
                    {modules.map((mod) => {
                      // Filter permissions if search active
                      const visiblePerms = mod.permissions.filter((p) => {
                        const info = getPermissionInfo(p);
                        const q = permSearch.toLowerCase().trim();
                        if (!q) return true;
                        return (
                          p.name.toLowerCase().includes(q) ||
                          p.label.toLowerCase().includes(q) ||
                          info.title.toLowerCase().includes(q) ||
                          info.description.toLowerCase().includes(q) ||
                          info.action.toLowerCase().includes(q)
                        );
                      });

                      if (permSearch.trim() && visiblePerms.length === 0)
                        return null;

                      const allModuleSelected = visiblePerms.every((p) =>
                        currentRolePerms.has(p.name),
                      );
                      const enabledCount = visiblePerms.filter((p) =>
                        currentRolePerms.has(p.name),
                      ).length;

                      return (
                        <div
                          key={mod.group}
                          className="border border-slate-200/80 rounded-2xl p-4.5 bg-slate-50/30 space-y-3.5"
                        >
                          {/* Module Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200/60">
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-slate-900 tracking-wide">
                                  {mod.group}
                                </h4>
                                <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                                  {enabledCount} of {visiblePerms.length}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {mod.description}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 text-[10px] font-bold">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleModuleGroup(visiblePerms, true)
                                }
                                className="text-purple-600 hover:underline cursor-pointer"
                              >
                                Select All
                              </button>
                              <span className="text-slate-300">•</span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleModuleGroup(visiblePerms, false)
                                }
                                className="text-slate-400 hover:underline cursor-pointer"
                              >
                                Clear All
                              </button>
                            </div>
                          </div>

                          {/* Permissions Interactive Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                            {visiblePerms.map((perm) => {
                              const isGranted = currentRolePerms.has(perm.name);
                              const info = getPermissionInfo(perm);

                              return (
                                <div
                                  key={perm.id}
                                  onClick={() =>
                                    handleTogglePermission(perm.name)
                                  }
                                  className={`px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 select-none group ${
                                    isGranted
                                      ? "bg-purple-50/80 border-purple-400 shadow-xs"
                                      : "bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/60"
                                  }`}
                                  title={`${info.title} (${perm.name})`}
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <span
                                      className={`text-xs truncate ${
                                        isGranted
                                          ? "font-bold text-purple-900"
                                          : "font-semibold text-slate-800"
                                      }`}
                                    >
                                      {info.title}
                                    </span>
                                    <span
                                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border shrink-0 ${
                                        ACTION_BADGES[info.action] ||
                                        "bg-slate-100 text-slate-600 border-slate-200"
                                      }`}
                                    >
                                      {info.action}
                                    </span>
                                  </div>

                                  <div
                                    className={`w-5 h-5 rounded-lg shrink-0 flex items-center justify-center transition-all ${
                                      isGranted
                                        ? "bg-purple-600 text-white shadow-xs"
                                        : "border-2 border-slate-300 bg-white group-hover:border-slate-400"
                                    }`}
                                  >
                                    {isGranted && (
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="p-16 text-center text-xs text-slate-400 font-semibold">
              Select a role from the left to view and configure its permissions.
            </div>
          )}
        </div>
      </div>

      {/* ================= MODAL: CREATE NEW ROLE ================= */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Role"
        icon={<Plus className="w-4 h-4" />}
        iconClassName="bg-purple-100 text-purple-700"
        size="md"
      >
        <form onSubmit={handleCreateRole} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Role Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. fire, marine, surveyor, accounts"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-all font-mono"
            />
            <p className="text-[11px] text-slate-400">
              Will be automatically lowercased and available across all
              assignment screens.
            </p>
          </div>

          {/* Optional Clone from existing role */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Initial Permissions Preset
            </label>
            <select
              value={cloneFromRoleId}
              onChange={(e) => setCloneFromRoleId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-purple-500 bg-white cursor-pointer"
            >
              <option value="">Start with blank permissions (0)</option>
              {roles
                .filter((r) => !r.is_super_admin)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    Clone from "{r.name}" (
                    {(rolePermissionsMap[r.id] || new Set()).size} permissions)
                  </option>
                ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              {creating ? "Creating..." : "Create Role"}
            </button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: EDIT ROLE NAME ================= */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Rename Role"
        size="sm"
      >
        <form onSubmit={handleUpdateRoleName} className="space-y-4">
          <input
            type="text"
            value={editRoleName}
            onChange={(e) => setEditRoleName(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:border-purple-500 font-mono"
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 cursor-pointer"
            >
              Update Name
            </button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: DELETE ROLE CONFIRMATION ================= */}
      <Modal
        isOpen={Boolean(deleteConfirmRole)}
        onClose={() => setDeleteConfirmRole(null)}
        size="md"
        showCloseButton={false}
      >
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl mx-auto flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-black text-slate-900">
              Delete Role "{deleteConfirmRole?.name}"?
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              This will permanently remove the role and any delegation rules
              configured for it.
              {deleteConfirmRole?.users_count > 0 && (
                <span className="block text-rose-600 font-bold mt-1">
                  Warning: {deleteConfirmRole.users_count} user(s) currently
                  hold this role.
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => setDeleteConfirmRole(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteRole}
              disabled={deleting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              {deleting ? "Deleting..." : "Yes, Delete Role"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
