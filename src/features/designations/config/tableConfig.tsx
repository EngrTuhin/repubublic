import React from "react";
import TableActions from "@/components/ui/TableActions";
import { Edit2, Trash2, CheckCircle2, XCircle, Users } from "lucide-react";

export const tableConfig = {
  title: "Designations Setup",
  description: "Configure job titles and designations assigned to company employees.",
  searchPlaceholder: "Search designation title or code...",
  addButtonLabel: "Add Designation",
  addButtonVisibility: true,
  searchVisibility: true,
  emptyMessage: "No matching designations found in database.",
  columns: [
    {
      key: "name",
      header: "Designation Title",
      render: (row: any) => (
        <div className="font-bold text-xs text-slate-900">{row.name}</div>
      ),
    },
    {
      key: "department",
      header: "Department",
      render: (row: any) =>
        row.department ? (
          <span className="font-semibold text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
            {row.department.name}
          </span>
        ) : (
          <span className="text-slate-400 text-xs italic">General / Unassigned</span>
        ),
    },
    {
      key: "code",
      header: "Code",
      render: (row: any) => (
        <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
          {row.code || "—"}
        </span>
      ),
    },
    {
      key: "users_count",
      header: "Assigned Employees",
      render: (row: any) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          {row.users_count ?? 0} staff
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row: any) => {
        const isActive = row.status === "active" || row.status === 1 || row.status === true;
        return (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              isActive
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-slate-500 bg-slate-100 border-slate-200"
            }`}
          >
            {isActive ? (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> ACTIVE
              </>
            ) : (
              <>
                <XCircle className="w-3 h-3 text-slate-400" /> INACTIVE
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
              onClick: (r: any, h: any) => h?.openEditModal && h.openEditModal(r),
            },
            {
              key: "delete",
              icon: Trash2,
              onClick: (r: any, h: any) => h?.handleDelete && h.handleDelete(r.id),
            },
          ]}
        />
      ),
    },
  ],
};

export default tableConfig;
