import React from "react";
import TableActions from "@/components/ui/TableActions";
import { Mail, Edit2, Trash2, CheckCircle2, XCircle } from "lucide-react";

export const ROLE_BADGES: Record<string, string> = {
  "super admin": "bg-purple-100 text-purple-800 border-purple-200",
  admin: "bg-indigo-100 text-indigo-800 border-indigo-200",
  "it head": "bg-blue-100 text-blue-800 border-blue-200",
  underwritting: "bg-emerald-100 text-emerald-800 border-emerald-200",
  claim: "bg-amber-100 text-amber-800 border-amber-200",
  motor: "bg-cyan-100 text-cyan-800 border-cyan-200",
  omp: "bg-teal-100 text-teal-800 border-teal-200",
  pa: "bg-rose-100 text-rose-800 border-rose-200",
};

export const tableConfig = {
  title: "User Management",
  description: "Create employees, assign departments & designations, and delegate scoped roles.",
  searchPlaceholder: "Search by name, email...",
  addButtonLabel: "Create New User",
  addButtonVisibility: true,
  searchVisibility: true,
  emptyMessage: "No users found matching your criteria.",
  columns: [
    {
      key: "name",
      header: "User Details",
      render: (row: any, helpers: any) => {
        const currentUser = helpers?.currentUser;
        const isCurrent =
          Boolean(currentUser?.id && String(row.id) === String(currentUser.id)) ||
          Boolean(currentUser?.email && row.email?.toLowerCase() === currentUser.email?.toLowerCase());

        return (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0">
              {row.name ? row.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div>
              <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <span>{row.name}</span>
                {isCurrent && (
                  <span className="text-[9px] font-bold bg-blue-100 text-blue-700 px-1 py-0.2 rounded border border-blue-200">
                    You
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{row.email || "No email"}</span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "department",
      header: "Department",
      render: (row: any) =>
        row.department ? (
          <span className="font-semibold text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
            {row.department.name}
          </span>
        ) : (
          <span className="text-slate-400 text-xs">—</span>
        ),
    },
    {
      key: "designation",
      header: "Designation",
      render: (row: any) =>
        row.designation ? (
          <span className="font-semibold text-xs text-slate-800">
            {row.designation.name}
          </span>
        ) : (
          <span className="text-slate-400 text-xs">—</span>
        ),
    },
    {
      key: "roles",
      header: "Assigned Role",
      render: (row: any) => {
        const roleNames: string[] =
          Array.isArray(row.role_names) && row.role_names.length > 0
            ? row.role_names
            : Array.isArray(row.roles)
            ? row.roles.map((r: any) => (typeof r === "string" ? r : r.name))
            : [];

        return (
          <div className="flex flex-col gap-0.5">
            <div className="flex flex-wrap gap-1">
              {roleNames.length > 0 ? (
                roleNames.map((r: string) => (
                  <span
                    key={r}
                    className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                      ROLE_BADGES[r.toLowerCase()] || "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {r}
                  </span>
                ))
              ) : (
                <span className="text-slate-400 text-xs font-mono">No Role</span>
              )}
            </div>
            {row.permissions_count !== undefined && (
              <span className="text-[9px] font-mono text-slate-400 font-semibold mt-0.5">
                {row.is_super_admin ? (
                  <span className="text-purple-700 font-bold">All Permissions ({row.permissions_count})</span>
                ) : (
                  <span>{row.permissions_count} permissions</span>
                )}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "creator",
      header: "Created By",
      render: (row: any) => (
        <span className="text-xs text-slate-600 font-medium">
          {row.creator ? row.creator.name : "System / Self"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row: any) => {
        const isActive = row.status === "active" || row.status === 1 || row.status === true;
        return (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
              isActive
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-slate-500 bg-slate-100 border-slate-200"
            }`}
          >
            {isActive ? (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
              </>
            ) : (
              <>
                <XCircle className="w-3 h-3 text-slate-400" /> Inactive
              </>
            )}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      render: (row: any, helpers: any) => (
        <TableActions
          row={row}
          helpers={helpers}
          actions={[
            {
              key: "edit",
              icon: Edit2,
              show: (r: any) => (helpers?.canEditUser ? helpers.canEditUser(r) : true),
              onClick: (r: any, h: any) => h?.openEditModal && h.openEditModal(r),
            },
            {
              key: "delete",
              icon: Trash2,
              show: (r: any) => (helpers?.canDeleteUser ? helpers.canDeleteUser(r) : true),
              onClick: (r: any, h: any) => h?.handleDelete && h.handleDelete(r.id),
            },
          ]}
        />
      ),
    },
  ],
};

export default tableConfig;
