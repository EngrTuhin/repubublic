import React from "react";
import TableActions from "@/components/ui/TableActions";
import { Edit2, Trash2, CheckCircle2, XCircle, Send, BellRing, Sparkles } from "lucide-react";

export const tableConfig = {
  title: "Notification Broadcast Setup",
  description: "Create, schedule, and push commercial campaigns and general announcements to mobile app users via Firebase Cloud Messaging and Expo Push.",
  searchPlaceholder: "Search notifications by title, description...",
  addButtonLabel: "Create Notification",
  addButtonVisibility: true,
  searchVisibility: true,
  emptyMessage: "No matching broadcast notifications found in database.",
  modalWidth: "max-w-4xl",
  columns: [
    {
      key: "id",
      header: "ID",
      render: (row: any) => (
        <span className="font-mono text-xs font-bold text-slate-500">
          #{row.id}
        </span>
      ),
    },
    {
      key: "title",
      header: "Notification",
      render: (row: any) => (
        <div className="max-w-md">
          <div className="font-bold text-xs text-slate-900 leading-snug line-clamp-1">
            {row.title || "—"}
          </div>
          <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
            {row.description ? row.description.replace(/<[^>]*>/g, "").trim() : "—"}
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row: any) => {
        const cat = (row.category || "motor").toLowerCase();
        let badgeStyle = "text-blue-700 bg-blue-50 border-blue-200";
        let label = "MOTOR";

        if (cat === "omp") {
          badgeStyle = "text-purple-700 bg-purple-50 border-purple-200";
          label = "OMP";
        } else if (cat === "pa") {
          badgeStyle = "text-emerald-700 bg-emerald-50 border-emerald-200";
          label = "PA";
        }

        return (
          <span className={`font-mono text-[11px] font-bold uppercase px-2 py-0.5 rounded border ${badgeStyle}`}>
            {label}
          </span>
        );
      },
    },
    {
      key: "type",
      header: "Type",
      render: (row: any) => {
        const isCommercial = (row.type || "commercial").toLowerCase() === "commercial";
        return (
          <span
            className={`inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded border ${
              isCommercial
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : "bg-sky-50 text-sky-800 border-sky-200"
            }`}
          >
            {isCommercial ? (
              <>
                <Sparkles className="w-3 h-3 text-amber-600" /> Commercial
              </>
            ) : (
              <>
                <BellRing className="w-3 h-3 text-sky-600" /> General
              </>
            )}
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (row: any) => (
        <span
          className={`inline-flex items-center gap-1 font-bold text-[11px] px-2.5 py-0.5 rounded-full ${
            row.status
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-slate-100 text-slate-500 border border-slate-200"
          }`}
        >
          {row.status ? (
            <>
              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
            </>
          ) : (
            <>
              <XCircle className="w-3 h-3 text-slate-400" /> Inactive
            </>
          )}
        </span>
      ),
    },
    {
      key: "delivery",
      header: "Delivery",
      render: (row: any) => {
        if (row.is_sent) {
          const sentDate = row.sent_at
            ? new Date(row.sent_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "Recently";

          return (
            <div className="flex flex-col">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 w-fit">
                Sent ({row.sent_count ?? 0})
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5">{sentDate}</span>
            </div>
          );
        }

        return (
          <span className="inline-flex items-center text-[11px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded px-2 py-0.5 w-fit">
            Draft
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
              key: "push",
              title: row.status ? "Push Notification to Users" : "Cannot push inactive notification",
              icon: Send,
              className: `p-1 rounded transition-colors ${
                row.status
                  ? "text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 cursor-pointer"
                  : "text-slate-300 cursor-not-allowed"
              }`,
              onClick: (r: any, h: any) => {
                if (h?.handlePushNotification) {
                  h.handlePushNotification(r);
                }
              },
            },
            {
              key: "edit",
              title: "Edit Notification",
              icon: Edit2,
              onClick: (r: any, h: any) => h?.openEditModal && h.openEditModal(r),
            },
            {
              key: "delete",
              title: "Delete Notification",
              icon: Trash2,
              onClick: (r: any, h: any) => h?.handleDelete && h.handleDelete(r.id),
            },
          ]}
        />
      ),
    },
  ],
};
