import React from "react";
import Badge from "@/components/ui/Badge";
import TableActions from "@/components/ui/TableActions";
import { Edit2, Trash2, Award, Eye } from "lucide-react";
import { formatAmount } from "@/lib/utils";

export const tableConfig = {
  title: "PA Underwriting",
  description: "Manage personal accident insurance proposals.",
  searchPlaceholder: "Search by occupation, bill no, or ID...",
  addButtonLabel: "New PA Policy",
  addButtonVisibility: false,
  onClick: () => {
    if (typeof window !== "undefined") {
      window.location.href = "/underwriting/personal-accident/new";
    }
  },
  searchVisibility: true,
  emptyMessage: "No PA proposals found.",
  columns: [
    {
      key: "sl",
      header: "SL",
      render: (row, helpers, idx) => {
        let index = idx;
        if (
          index === undefined &&
          Array.isArray(helpers?.displayItems || helpers?.items)
        ) {
          const list = helpers?.displayItems || helpers?.items;
          const found = list.findIndex(
            (r) => (r?.id && r.id === row?.id) || r === row,
          );
          if (found !== -1) index = found;
        }
        const page = Number(helpers?.page || 1);
        const perPage = Number(helpers?.perPage || 20);
        const serial =
          (page - 1) * perPage +
          (index !== undefined && index >= 0 ? index + 1 : 1);
        return (
          <span className="text-[11px] font-semibold text-slate-500 font-mono">
            {String(serial).padStart(2, "0")}
          </span>
        );
      },
    },
    {
      key: "id",
      header: "Tracking ID",
      render: (row) => (
        <span className="text-[11px] font-semibold text-slate-700 font-mono">
          {row.id}
        </span>
      ),
    },
    {
      key: "bill_no",
      header: "Policy No",
      render: (row) => (
        <div>
          <div className="font-bold text-[11px] text-slate-900 leading-tight">
            {row.bill_no || `PA-${row.id}`}
          </div>
          <div className="text-[9.5px] text-slate-400 font-medium">
            {row.created_at?.slice(0, 10) || ""}
          </div>
        </div>
      ),
    },
    {
      key: "risk_class",
      header: "Occupation / Class",
      render: (row) => {
        const rawRisk = String(row.risk_class || "").toLowerCase();
        const cleanRisk = rawRisk
          ? rawRisk.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
          : "—";
        const rawTable = String(row.table_type || "").toLowerCase();
        const tableMap = {
          table_a: "Accidental Death & Full Disability (Permanent & Temporary)",
          table_b: "Accidental Death & Permanent Disability",
          table_c: "Accidental Death Only",
        };
        const cleanTable =
          tableMap[rawTable] ||
          (row.table_type_option?.label || row.table_type || "")
            .replace(/_/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
        return (
          <div>
            <div
              className="font-semibold text-[11px] text-slate-700 truncate max-w-[150px]"
              title={cleanRisk}
            >
              {cleanRisk}
            </div>
            <div
              className="text-[9.5px] text-slate-400 truncate max-w-[150px]"
              title={cleanTable}
            >
              {cleanTable}
            </div>
          </div>
        );
      },
    },
    {
      key: "cert_type",
      header: "Certificate",
      render: (row) => (
        <Badge className="text-[10px] px-2 py-0.5" variant="secondary">
          {row.cert_type || "Individual PA"}
        </Badge>
      ),
    },
    {
      key: "insamt",
      header: "Sum Insured",
      render: (row) => (
        <span className="text-[11px] text-slate-700 font-mono">
          {formatAmount(row.insamt)}
        </span>
      ),
    },
    {
      key: "total",
      header: "Premium",
      render: (row) => (
        <span className="text-[11px] text-slate-900 font-bold font-mono">
          {formatAmount(row.total)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => {
        const rawStatus = row.status || "Pending Underwriting";
        const isPending =
          String(rawStatus).toLowerCase() === "pending underwriting" ||
          String(rawStatus).toLowerCase() === "pending";
        const displayStatus = isPending ? "Pending" : rawStatus;
        const variant =
          rawStatus === "Approved" || rawStatus === "Paid"
            ? "success"
            : rawStatus === "Rejected"
              ? "danger"
              : "warning";
        return (
          <Badge className="text-[10px] px-2 py-0.5" variant={variant}>
            {displayStatus}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      render: (row, helpers) => (
        <TableActions
          row={row}
          helpers={helpers}
          actions={[
            {
              key: "preview",
              icon: Eye,
              title: "Preview PDF Document",
              onClick: (r) => {
                const apiBase =
                  process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
                  "http://127.0.0.1:8000/api";
                window.open(`${apiBase}/v1/pas/${r.id}/preview`, "_blank");
              },
              show: () => true,
            },
            {
              key: "certificate",
              icon: Award,
              title: "Generate PA Insurance Certificate PDF",
              onClick: (r) => {
                const apiBase =
                  process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
                  "http://127.0.0.1:8000/api";
                window.open(`${apiBase}/v1/pas/${r.id}/certificate`, "_blank");
              },
              show: (r) => {
                const s = String(
                  r?.status || r?.payment_status || r?.mr_status || "",
                ).toLowerCase();
                return (
                  s === "paid" ||
                  s === "payed" ||
                  r?.is_paid === true ||
                  r?.is_paid === 1 ||
                  r?.is_paid === "1"
                );
              },
            },

            {
              key: "edit",
              icon: Edit2,
              href: (r) => `/underwriting/personal-accident/${r.id}`,
              show: (r) => {
                const s = String(
                  r?.status || r?.payment_status || r?.mr_status || "",
                ).toLowerCase();
                return !(
                  s === "approved" ||
                  s === "paid" ||
                  r?.is_paid === true ||
                  r?.is_paid === 1 ||
                  r?.is_paid === "1"
                );
              },
            },
            {
              key: "delete",
              icon: Trash2,
              onClick: (r, h) => h?.handleDelete && h.handleDelete(r.id),
              show: (r) => {
                const s = String(
                  r?.status || r?.payment_status || r?.mr_status || "",
                ).toLowerCase();
                return !(
                  s === "approved" ||
                  s === "paid" ||
                  r?.is_paid === true ||
                  r?.is_paid === 1 ||
                  r?.is_paid === "1"
                );
              },
            },
          ]}
        />
      ),
    },
  ],
};

export default tableConfig;
