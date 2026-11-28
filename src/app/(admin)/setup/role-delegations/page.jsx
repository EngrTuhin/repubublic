"use client";

import React from "react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import {
  Shield,
  Check,
  Save,
  Sliders,
  Lock,
  Search,
  Copy,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useRoleDelegations } from "@/hooks/useRoleDelegations";

export default function MasterDetailRoleDelegationsPage() {
  const {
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
  } = useRoleDelegations();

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
              Configuring delegated role assignment rules requires root{" "}
              <strong className="text-rose-600 font-bold">Super Admin</strong> authority. Your account does not have sufficient permissions to view or edit this section.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-block w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-2xl transition-all shadow-sm text-center"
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

      {/* Page Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-sm">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Role Delegation Settings
              </h1>
              <span className="bg-purple-100 text-purple-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-200">
                DYNAMIC PERMISSIONS
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Select a parent role on the left to configure which roles it can assign to users.
            </p>
          </div>
        </div>

        {/* Global Save Indicator */}
        {hasAnyDirty && (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              Unsaved changes on {Object.keys(dirtyMap).length} role(s)
            </span>
            <button
              onClick={handleSaveActiveRole}
              disabled={saving}
              className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              {saving ? "Saving..." : "Save Active Role"}
            </button>
          </div>
        )}
      </div>

      {/* 2-Panel Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= LEFT PANEL: MASTER ROLE LIST (STICKY SIDEBAR) ================= */}
        <div className="lg:col-span-4 lg:sticky lg:top-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col max-h-[calc(100vh-6rem)]">
          {/* Search Parent Roles */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search parent roles..."
                value={parentSearch}
                onChange={(e) => setParentSearch(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold placeholder-slate-400 text-slate-800 bg-white outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-all"
              />
            </div>
          </div>

          {/* Parent Role List */}
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400 font-semibold">
                Loading roles...
              </div>
            ) : filteredParentRoles.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 font-semibold">
                No matching roles found.
              </div>
            ) : (
              filteredParentRoles.map((item) => {
                const isSelected = item.role_id === selectedRoleId;
                const isSuper = item.is_super_admin;
                const count = (item.assignable_role_ids || []).length;
                const isDirty = Boolean(dirtyMap[item.role_id]);
                const permCount = item.permissions_count ?? 0;

                return (
                  <button
                    key={item.role_id}
                    onClick={() => setSelectedRoleId(item.role_id)}
                    className={`w-full p-4 text-left transition-all flex items-center justify-between cursor-pointer border-l-4 ${
                      isSelected
                        ? "bg-purple-50/70 border-purple-600 shadow-xs"
                        : "hover:bg-slate-50 border-transparent"
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-mono text-xs font-bold uppercase truncate ${
                            isSelected ? "text-purple-900" : "text-slate-800"
                          }`}
                        >
                          {item.role_name}
                        </span>
                        {isSuper && (
                          <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-700 border border-purple-200">
                            SUPER ADMIN
                          </span>
                        )}
                        {isDirty && (
                          <span
                            className="w-2 h-2 rounded-full bg-amber-500"
                            title="Unsaved edits"
                          />
                        )}
                      </div>

                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                        {isSuper ? (
                          <span className="text-purple-700 font-semibold">
                            Super Admin (All Access)
                          </span>
                        ) : count === 0 ? (
                          <span className="text-slate-400">Cannot assign any roles</span>
                        ) : (
                          <span className="text-slate-600 font-medium">
                            {count} role{count > 1 ? "s" : ""} assignable
                          </span>
                        )}
                        {!isSuper && permCount > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-purple-700 font-medium font-mono text-[10px]">
                              {permCount} perms
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!isSuper && (
                        <span
                          className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            count > 0
                              ? "bg-purple-100 text-purple-700 border-purple-200"
                              : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          isSelected ? "text-purple-600 translate-x-0.5" : "text-slate-300"
                        }`}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ================= RIGHT PANEL: DELEGATIONS DETAIL ================= */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 flex flex-col space-y-6">
          {selectedRow ? (
            <>
              {/* Detail Header & Tools */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                      <Shield className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-lg font-black text-slate-900 uppercase font-mono tracking-tight">
                        {selectedRow.role_name}
                      </h2>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-500 font-medium">
                          Delegation permissions for users holding this role
                        </span>
                        {!selectedRow.is_super_admin && (
                          <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                            {currentAssignedCount} of {assignableTargetRoles.length} roles allowed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save & Reset buttons for active role */}
                {!selectedRow.is_super_admin && (
                  <div className="flex items-center gap-2">
                    {isCurrentDirty && (
                      <button
                        onClick={fetchMatrix}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      onClick={handleSaveActiveRole}
                      disabled={saving || !isCurrentDirty}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
                        isCurrentDirty
                          ? "bg-purple-600 hover:bg-purple-700 text-white active:scale-95 shadow-md"
                          : "bg-slate-100 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{saving ? "Saving..." : "Save Delegations"}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Special Super Admin Callout */}
              {selectedRow.is_super_admin ? (
                <div className="bg-purple-50/80 border border-purple-200 rounded-2xl p-8 text-center space-y-3">
                  <div className="w-12 h-12 bg-purple-100 text-purple-700 rounded-2xl mx-auto flex items-center justify-center shadow-xs">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-purple-950">
                    Super Admin Has Unrestricted Authority
                  </h3>
                  <p className="text-xs text-purple-800 max-w-lg mx-auto leading-relaxed">
                    By definition, Super Admin can create and assign any role across the entire system.
                    Delegation limits do not apply to this role.
                  </p>
                </div>
              ) : (
                <>
                  {/* Tools Bar: Filter & Quick Presets */}
                  <div className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-3">
                    {/* Search Target Roles */}
                    <div className="relative w-full md:max-w-xs">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search roles to grant..."
                        value={childSearch}
                        onChange={(e) => setChildSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold placeholder-slate-400 bg-white outline-none focus:border-purple-500"
                      />
                    </div>

                    {/* Quick Selection Actions */}
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
                      {/* Clone from another role */}
                      <div className="flex items-center gap-1.5">
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            handleCloneFrom(e.target.value);
                            e.target.value = "";
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 bg-white outline-none focus:border-purple-500 cursor-pointer"
                        >
                          <option value="" disabled>
                            Clone from another role...
                          </option>
                          {matrix
                            .filter(
                              (r) => !r.is_super_admin && r.role_id !== selectedRow.role_id
                            )
                            .map((r) => (
                              <option key={r.role_id} value={r.role_id}>
                                {r.role_name}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="h-4 w-px bg-slate-200 hidden md:block" />

                      <button
                        type="button"
                        onClick={handleSelectAll}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-purple-700 hover:bg-purple-100/60 cursor-pointer transition-colors"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-500 hover:bg-slate-200/60 cursor-pointer transition-colors"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>

                  {/* Information Banner */}
                  <div className="flex items-start gap-2.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl p-3.5 text-blue-900">
                    <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs leading-relaxed">
                      Check any roles below that users with the{" "}
                      <strong className="font-bold text-blue-950 uppercase font-mono">
                        "{selectedRow.role_name}"
                      </strong>{" "}
                      role should be allowed to grant when creating or editing other users. Any unselected role will be restricted.
                    </p>
                  </div>

                  {/* Completely Flexible Dynamic Role Grid */}
                  {filteredTargetRoles.length === 0 ? (
                    <div className="p-12 text-center text-xs text-slate-400 font-semibold border border-dashed border-slate-200 rounded-2xl">
                      No roles match "{childSearch}".
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filteredTargetRoles.map((target) => {
                        const isChecked = (selectedRow.assignable_role_ids || []).includes(
                          target.id
                        );

                        return (
                          <div
                            key={target.id}
                            onClick={() => handleToggle(target.id)}
                            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between select-none ${
                              isChecked
                                ? "bg-purple-50/80 border-purple-400 shadow-xs"
                                : "bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/60"
                            }`}
                          >
                            <div className="space-y-1">
                              <div
                                className={`font-mono text-xs font-bold uppercase tracking-wide ${
                                  isChecked ? "text-purple-900" : "text-slate-800"
                                }`}
                              >
                                {target.name}
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px]">
                                {isChecked ? (
                                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    Can assign
                                  </span>
                                ) : (
                                  <span className="text-slate-400 flex items-center gap-1">
                                    <XCircle className="w-3 h-3 text-slate-300" />
                                    Restricted
                                  </span>
                                )}
                              </div>
                            </div>

                            <div
                              className={`w-6 h-6 rounded-xl flex items-center justify-center transition-all ${
                                isChecked
                                  ? "bg-purple-600 text-white shadow-xs"
                                  : "border-2 border-slate-300 bg-white"
                              }`}
                            >
                              {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <div className="p-16 text-center text-xs text-slate-400 font-semibold">
              Select a parent role from the left to view and configure its delegation settings.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
