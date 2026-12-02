import React from "react";
import Badge from "@/components/ui/Badge";
import TableActions from "@/components/ui/TableActions";
import { Edit2, Trash2, Award, Eye } from "lucide-react";
import { formatAmount } from "@/lib/utils";

export const tableConfig = {
  title: "OMP Underwriting",
  description: "Manage overseas mediclaim insurance proposals.",
  searchPlaceholder: "Search by insured name, passport, country or bill no...",
  addButtonLabel: "New OMP Policy",
  addButtonVisibility: false,
  onClick: () => {
    if (typeof window !== "undefined") {
      window.location.href = "/underwriting/omp/new";
    }
  },
  searchVisibility: true,
  emptyMessage: "No OMP proposals found.",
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
            {row.bill_no || `OMP-${row.id}`}
          </div>
          <div className="text-[9.5px] text-slate-400 font-medium">
            {row.created_at?.slice(0, 10) || ""}
          </div>
        </div>
      ),
    },
    {
      key: "insured_name",
      header: "Insured Name",
      render: (row) => (
        <div>
          <div
            className="font-semibold text-[11px] text-slate-700 truncate max-w-[140px]"
            title={row.insured_name || ""}
          >
            {row.insured_name || "—"}
          </div>
          <div className="text-[9.5px] text-slate-400">
            Age: {row.age || "—"}
          </div>
        </div>
      ),
    },
    {
      key: "cert_type",
      header: "Travel Type",
      render: (row) => (
        <Badge className="text-[10px] px-2 py-0.5" variant="secondary">
          {row.cert_type || "Comprehensive Travel"}
        </Badge>
      ),
    },
    {
      key: "country_of_visit",
      header: "Country",
      render: (row) => {
        const country =
          row.country_name ||
          row.country?.label ||
          (row.country_of_visit === "schengen_countries"
            ? "Schengen Countries"
            : row.country_of_visit === "worldwide_excluding_usa_canada"
              ? "Worldwide (Excl. USA & Canada)"
              : row.country_of_visit === "worldwide_including_usa_canada"
                ? "Worldwide (Incl. USA & Canada)"
                : row.country_of_visit || "—");
        return (
          <Badge className="text-[10px] px-2 py-0.5" variant="primary">
            {country}
          </Badge>
        );
      },
    },
    {
      key: "plan_type",
      header: "Plan",
      render: (row) => {
        const rawType = String(row.policy_type || "").toLowerCase();
        const typeMap = {
          business_holiday: "Business & Holiday",
          employment_study: "Employment & Study",
          holiday_travel: "Holiday Travel",
          holiday: "Holiday Travel",
          business: "Business Travel",
          study: "Study Travel",
          employment: "Employment Travel",
        };
        const cleanType =
          typeMap[rawType] ||
          rawType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        return (
          <div>
            <div
              className="text-[11px] text-slate-600 font-medium truncate max-w-[130px]"
              title={row.plan_type || ""}
            >
              {row.plan_type || "—"}
            </div>
            <div
              className="text-[9.5px] text-slate-400 truncate max-w-[130px]"
              title={cleanType}
            >
              {cleanType}
            </div>
          </div>
        );
      },
    },
    {
      key: "include_dental",
      header: "Dental Coverage",
      render: (row) => {
        const hasDental =
          row.include_dental === true ||
          row.include_dental === 1 ||
          row.include_dental === "1" ||
          row.include_dental === "true";
        return (
          <span className="text-[11px] text-slate-700 font-mono font-medium">
            {hasDental ? "Yes" : "No"}
          </span>
        );
      },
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
          rawStatus === "Approved" ||
          rawStatus === "Paid" ||
          rawStatus === "Confirmed"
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
                window.open(`${apiBase}/v1/omps/${r.id}/preview`, "_blank");
              },
              show: () => true,
            },
            {
              key: "certificate",
              icon: Award,
              title: "Generate OMP Insurance Certificate PDF",
              onClick: (r) => {
                const apiBase =
                  process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
                  "http://127.0.0.1:8000/api";
                window.open(`${apiBase}/v1/omps/${r.id}/certificate`, "_blank");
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
              href: (r) => `/underwriting/omp/${r.id}`,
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
