import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, Building, ShieldCheck, User, ChevronRight, Eye } from "lucide-react";
import { TableConfig } from "@/global-config/types/tableConfig";

export const tableConfig: TableConfig = {
  title: "Underwriting Clients Desk",
  description: "View and manage client registration records, policyholder accounts, and customer contact details.",
  searchPlaceholder: "Search clients by name, ID number, or phone...",
  addButtonVisibility: false,
  searchVisibility: true,
  emptyMessage: "No client registration records found matching your search.",
  columns: [
    {
      key: "idno",
      header: "Client ID",
      render: (row: any) => {
        const id = row.idno || row.id;
        return (
          <Link
            href={`/setup/uw-clients/${id}`}
            className="font-mono text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-50/80 hover:bg-blue-100 px-2.5 py-1 rounded-md border border-blue-200 transition-colors inline-block"
          >
            #{id || "—"}
          </Link>
        );
      },
    },
    {
      key: "clname",
      header: "Client / Organization",
      render: (row: any) => {
        const id = row.idno || row.id;
        return (
          <div className="max-w-xs">
            <Link
              href={`/setup/uw-clients/${id}`}
              className="font-bold text-xs text-slate-900 hover:text-blue-600 transition-colors leading-snug line-clamp-1"
            >
              {row.clname || "—"}
            </Link>
            {row.mail ? (
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">{row.mail}</span>
              </div>
            ) : null}
            {row.contact_person && row.contact_person !== row.clname ? (
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                <User className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">Attn: {row.contact_person}</span>
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "phone",
      header: "Contact Phone",
      render: (row: any) => {
        const phone = row.mobile || row.phone || row.contact_no;
        return phone ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{phone}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 font-mono">—</span>
        );
      },
    },
    {
      key: "add1",
      header: "Address",
      render: (row: any) => {
        const address = row.add1 || row.present_add;
        return address ? (
          <div className="flex items-start gap-1.5 max-w-sm text-xs text-slate-600" title={address}>
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span className="truncate">{address}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        );
      },
    },
    {
      key: "tinno",
      header: "TIN / VAT",
      render: (row: any) => {
        if (!row.tinno && !row.vatno) {
          return <span className="text-xs text-slate-400 font-mono">—</span>;
        }
        return (
          <div className="text-[11px] font-mono font-medium text-slate-600">
            {row.tinno ? <div>TIN: {row.tinno}</div> : null}
            {row.vatno ? <div>VAT: {row.vatno}</div> : null}
          </div>
        );
      },
    },
    {
      key: "client_status",
      header: "Status",
      render: (row: any) => {
        const rawStatus = row.client_status ?? row.status;
        const isActive =
          rawStatus === 1 ||
          rawStatus === "1" ||
          rawStatus === "Active" ||
          rawStatus === "active" ||
          rawStatus === true;

        return (
          <span
            className={`font-mono text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border inline-block ${
              isActive
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-slate-600 bg-slate-50 border-slate-200"
            }`}
          >
            {isActive ? "ACTIVE" : "INACTIVE"}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row: any) => {
        const id = row.idno || row.id;
        return (
          <div className="flex items-center justify-end">
            <Link
              href={`/setup/uw-clients/${id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
              <ChevronRight className="w-3 h-3 opacity-60" />
            </Link>
          </div>
        );
      },
    },
  ],
};
