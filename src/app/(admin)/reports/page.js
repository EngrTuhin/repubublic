"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePermission } from "@/hooks/usePermission";
import { ShieldAlert, Loader2 } from "lucide-react";

const allReports = [
  { type: "proposal", permission: "reports_proposal.view" },
  { type: "collection", permission: "reports_collection.view" },
  { type: "product", permission: "reports_product.view" },
  { type: "officer", permission: "reports_officer.view" },
  { type: "payment", permission: "reports_payment.view" },
  { type: "certificate", permission: "reports_certificate.view" },
  { type: "renewal", permission: "reports_renewal.view" },
  { type: "claim", permission: "reports_claim.view" },
];

export default function ReportsIndexPage() {
  const router = useRouter();
  const { can, isSuperAdmin, isLoading: isAuthLoading } = usePermission();

  const firstAllowed = allReports.find(
    (r) => isSuperAdmin || can(r.permission) || can("reports.view")
  );

  useEffect(() => {
    if (firstAllowed) {
      router.replace(`/reports/${firstAllowed.type}`);
    }
  }, [router, firstAllowed]);

  if (isAuthLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="text-sm text-slate-500 font-semibold">Loading reports...</span>
      </div>
    );
  }

  if (!firstAllowed) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-350">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-3 max-w-lg mx-auto mt-12 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center font-bold">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Access Restricted</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            You do not have permission to view any reports. Please contact your system administrator.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 text-center text-xs text-gray-500 font-medium">
      Redirecting to Reports Desk...
    </div>
  );
}
