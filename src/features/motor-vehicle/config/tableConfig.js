import React from "react";
import TableActions from "@/components/ui/TableActions";
import Badge from "@/components/ui/Badge";
import { Edit2, Trash2, Award, Eye } from "lucide-react";
import { formatAmount } from "@/lib/utils";

export const tableConfig = {
  title: "Motor Underwriting",
  description: "Manage and track motor vehicle underwriting policies.",
  searchPlaceholder: "Search by insured name, bill no, or reg no...",
  addButtonLabel: "New Motor Policy",
  addButtonVisibility: false,
  searchVisibility: true,
  emptyMessage: "No underwriting records found.",
  onClick: () => {
    if (typeof window !== "undefined") {
      window.location.href = "/underwriting/motor-vehicle/new";
    }
  },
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
            #{row.bill_no || row.billNo || row.id}
          </div>
          <div className="text-[9.5px] text-slate-400 font-medium">
            {row.bill_date || row.billDate || row.sdate || "—"}
          </div>
        </div>
      ),
    },
    {
      key: "clientcode",
      header: "Name",
      render: (row) => (
        <div className="font-semibold text-[11px] text-slate-700 truncate max-w-[140px]" title={row?.cl_name || row?.user?.name || row?.titlename || ""}>
          {row?.cl_name || row?.user?.name || row?.titlename || "—"}
        </div>
      ),
    },
    {
      key: "class_sub_type",
      header: "Class",
      render: (row) => (
        <span className="text-[11px] text-slate-700 font-medium truncate max-w-[130px] inline-block" title={row.class_sub_type || row.fname || row.motor_class_sub_type?.name || ""}>
          {row.class_sub_type ||
            row.fname ||
            row.motor_class_sub_type?.name ||
            "—"}
        </span>
      ),
    },
    {
      key: "vehicle_usage",
      header: "Usage",
      render: (row) => {
        let usage = row.vehicle_usage_name;
        if (!usage) {
          const val = row.vehicle_usage ?? row.motor_vehicle_usage_id;
          if (val === 2 || val === "2" || val === "commercial_use") {
            usage = "Commercial";
          } else if (val === 3 || val === "3" || val === "motor_cycle") {
            usage = "Motor Cycle";
          } else if (val === 1 || val === "1" || val === "private_use") {
            usage = "Private";
          } else {
            usage = val || "—";
          }
        }
        if (usage === "Commercial Use" || usage === "commercial_use") {
          usage = "Commercial";
        } else if (usage === "Private Use" || usage === "private_use") {
          usage = "Private";
        }
        return (
          <span className="text-[11px] text-slate-700 font-medium">{usage}</span>
        );
      },
    },
    {
      key: "cert_type",
      header: "Type",
      render: (row) => {
        const cert = Array.isArray(row.cert_type)
          ? row.cert_type[0]
          : row.cert_type || row.typeOfCertificate || "Standard";
        const isLiability =
          String(cert).toLowerCase().includes("liability") ||
          String(cert).toLowerCase().includes("act");
        const displayCert = isLiability ? "Liability" : cert;
        return (
          <Badge
            className="text-[10px] px-2 py-0.5"
            variant={
              cert === "Comprehensive" || cert === "Comprehensive Insurance"
                ? "primary"
                : "secondary"
            }
          >
            {displayCert}
          </Badge>
        );
      },
    },
    {
      key: "insamt",
      header: "Sum Insured",
      render: (row) => {
        if (
          row.insamt === null ||
          row.insamt === undefined ||
          row.insamt === ""
        ) {
          return <span className="text-[11px] text-slate-400 font-mono">—</span>;
        }
        const val = parseFloat(row.insamt);
        if (isNaN(val)) {
          return <span className="text-[11px] text-slate-400 font-mono">—</span>;
        }
        return (
          <span className="text-[11px] text-slate-700 font-mono font-medium">
            {formatAmount(val)}
          </span>
        );
      },
    },
    {
      key: "total",
      header: "Premium",
      render: (row) => {
        const val = parseFloat(row.total ?? row.grossPremium) || 0;
        return (
          <span className="text-[11px] text-slate-900 font-bold font-mono">
            {formatAmount(val)}
          </span>
        );
      },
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

        return <Badge className="text-[10px] px-2 py-0.5" variant={variant}>{displayStatus}</Badge>;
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
                const apiBase = process.env.NEXT_PUBLIC_LARAVEL_API_URL;
                const typeLower = String(
                  r?.class_sub_type || r?.cert_type || "",
                ).toLowerCase();
                let type = "PV";
                if (
                  typeLower.includes("commercial") ||
                  typeLower.includes("cv") ||
                  typeLower.includes("tanker") ||
                  typeLower.includes("truck")
                ) {
                  type = "CV";
                } else if (
                  typeLower.includes("cycle") ||
                  typeLower.includes("mc") ||
                  typeLower.includes("bike")
                ) {
                  type = "MC";
                }
                window.open(
                  `${apiBase}/v1/motorinsurances/${r.id}/preview?type=${type}`,
                  "_blank",
                );
              },
              show: () => true,
            },
            {
              key: "certificate",
              icon: Award,
              title: "Generate Insurance Certificate PDF",
              onClick: (r) => {
                const apiBase = process.env.NEXT_PUBLIC_LARAVEL_API_URL;
                const typeLower = String(
                  r?.class_sub_type || r?.cert_type || r?.vehicle_usage || "",
                ).toLowerCase();
                let type = "PV";
                if (
                  r?.motor_vehicle_usage_id === 3 ||
                  typeLower.includes("cycle") ||
                  typeLower.includes("mc") ||
                  typeLower.includes("bike") ||
                  typeLower.includes("scooter")
                ) {
                  type = "MC";
                } else if (
                  r?.motor_vehicle_usage_id === 2 ||
                  typeLower.includes("commercial") ||
                  typeLower.includes("cm") ||
                  typeLower.includes("cv") ||
                  typeLower.includes("tanker") ||
                  typeLower.includes("truck") ||
                  typeLower.includes("bus") ||
                  typeLower.includes("lorry")
                ) {
                  type = "CM";
                }
                window.open(
                  `${apiBase}/v1/motorinsurances/${r.id}/certificate?type=${type}`,
                  "_blank",
                );
              },
              show: (r) => {
                const s = String(
                  r?.status || r?.payment_status || r?.mr_status || "",
                ).toLowerCase();
                return s === "paid";
              },
            },

            {
              key: "edit",
              icon: Edit2,
              href: (r) => `/underwriting/motor-vehicle/${r.id}`,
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

export const motorUnderwritingTableConfig = tableConfig;
export default tableConfig;
