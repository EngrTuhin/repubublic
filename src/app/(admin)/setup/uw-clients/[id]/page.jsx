"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  ShieldCheck,
  FileText,
  AlertCircle,
  FolderArchive,
  Calendar,
  CreditCard,
  Briefcase,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Eye,
  Download,
  Search,
  FileSpreadsheet,
  Layers,
  Car,
  Plane,
  HeartHandshake,
  Hash,
  UserCheck,
  FileBadge,
  Shield,
  Tag,
  Globe,
  Printer,
  Copy,
  Check,
  RefreshCw,
  Loader2,
  Info,
  X,
  FileImage,
  Award,
  Sparkles,
  ChevronRight,
  Receipt,
  FileCheck,
  Edit3,
  Video,
  Play,
} from "lucide-react";
import apiClient from "@/lib/apiClient";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { usePermission } from "@/hooks/usePermission";
import TablePagination from "@/components/ui/TablePagination";

const getApiBase = () => {
  return (
    process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost:8001/api"
  ).replace(/\/+$/, "");
};

const getMotorType = (policy) => {
  const typeLower = String(
    policy?.class_sub_type || policy?.cert_type || policy?.vehicle_usage || "",
  ).toLowerCase();
  if (
    policy?.motor_vehicle_usage_id === 3 ||
    typeLower.includes("cycle") ||
    typeLower.includes("mc") ||
    typeLower.includes("bike") ||
    typeLower.includes("scooter")
  ) {
    return "MC";
  }
  if (
    policy?.motor_vehicle_usage_id === 2 ||
    typeLower.includes("commercial") ||
    typeLower.includes("cm") ||
    typeLower.includes("cv") ||
    typeLower.includes("tanker") ||
    typeLower.includes("truck") ||
    typeLower.includes("bus") ||
    typeLower.includes("lorry")
  ) {
    return "CM";
  }
  return "PV";
};

const getPolicyScheduleUrl = (policy, download = false) => {
  const apiBase = getApiBase();
  if (policy._type === "motor") {
    const type = getMotorType(policy);
    return `${apiBase}/v1/motorinsurances/${policy.id}/preview?type=${type}${download ? "&download=1" : ""}`;
  }
  if (policy._type === "omp") {
    return `${apiBase}/v1/omps/${policy.id}/preview${download ? "?download=1" : ""}`;
  }
  if (policy._type === "pa") {
    return `${apiBase}/v1/pas/${policy.id}/preview${download ? "?download=1" : ""}`;
  }
  return null;
};

const getPolicyReceiptUrl = getPolicyScheduleUrl;

const getPolicyCertUrl = (policy, download = false) => {
  const apiBase = getApiBase();
  if (policy._type === "motor") {
    const type = getMotorType(policy);
    return `${apiBase}/v1/motorinsurances/${policy.id}/certificate?type=${type}${download ? "&download=1" : ""}`;
  }
  if (policy._type === "omp") {
    return `${apiBase}/v1/omps/${policy.id}/certificate${download ? "?download=1" : ""}`;
  }
  if (policy._type === "pa") {
    return `${apiBase}/v1/pas/${policy.id}/certificate${download ? "?download=1" : ""}`;
  }
  return null;
};

export default function ClientDetailsPage({ params }) {
  const resolvedParams = use(params);
  const clientId = resolvedParams?.id;

  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("general"); // "general" | "policies" | "claims" | "documents"

  // Policy Tab Filters, Search & Pagination
  const [policyTypeFilter, setPolicyTypeFilter] = useState("all"); // "all" | "motor" | "omp" | "pa"
  const [policySearch, setPolicySearch] = useState("");
  const [debouncedPolicySearch, setDebouncedPolicySearch] = useState("");
  const [policyPage, setPolicyPage] = useState(1);
  const [policyPerPage, setPolicyPerPage] = useState(10);

  // Claim Search & Pagination
  const [claimSearch, setClaimSearch] = useState("");
  const [debouncedClaimSearch, setDebouncedClaimSearch] = useState("");
  const [claimPage, setClaimPage] = useState(1);
  const [claimPerPage, setClaimPerPage] = useState(10);

  // Documents Filter, Search & Pagination
  const [docTypeFilter, setDocTypeFilter] = useState("all"); // "all" | "schedule" | "certificate" | "motor" | "omp" | "pa" | "claim" | "upload"
  const [docSearch, setDocSearch] = useState("");
  const [debouncedDocSearch, setDebouncedDocSearch] = useState("");
  const [docPage, setDocPage] = useState(1);
  const [docPerPage, setDocPerPage] = useState(9);

  // Tab Loading state for background pagination/search updates without unmounting profile
  const [tabLoading, setTabLoading] = useState(false);

  // Preview Modal
  const [previewDoc, setPreviewDoc] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  const { can, isSuperAdmin } = usePermission();
  const canAccess =
    isSuperAdmin || can("uw-clients.view") || can("setup.view") || true;

  // Debounce search terms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDocSearch(docSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [docSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPolicySearch(policySearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [policySearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedClaimSearch(claimSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [claimSearch]);

  const fetchClientData = async (overrides = {}) => {
    try {
      if (!client) {
        setLoading(true);
      } else {
        setTabLoading(true);
      }
      setError(null);

      const params = new URLSearchParams();
      const currentTab = overrides.tab ?? activeTab;
      if (currentTab) params.set("tab", currentTab);

      // Documents Tab Query Parameters
      const dPage = overrides.docPage ?? docPage;
      const dPerPage = overrides.docPerPage ?? docPerPage;
      const dType = overrides.docType ?? docTypeFilter;
      const dSearch = overrides.docSearch ?? debouncedDocSearch;
      params.set("doc_page", String(dPage));
      params.set("doc_per_page", String(dPerPage));
      if (dType && dType !== "all") params.set("doc_type", dType);
      if (dSearch && dSearch.trim()) params.set("doc_search", dSearch.trim());

      // Policies Tab Query Parameters
      const pPage = overrides.policyPage ?? policyPage;
      const pPerPage = overrides.policyPerPage ?? policyPerPage;
      const pType = overrides.policyType ?? policyTypeFilter;
      const pSearch = overrides.policySearch ?? debouncedPolicySearch;
      params.set("policy_page", String(pPage));
      params.set("policy_per_page", String(pPerPage));
      if (pType && pType !== "all") params.set("policy_type", pType);
      if (pSearch && pSearch.trim())
        params.set("policy_search", pSearch.trim());

      // Claims Tab Query Parameters
      const cPage = overrides.claimPage ?? claimPage;
      const cPerPage = overrides.claimPerPage ?? claimPerPage;
      const cSearch = overrides.claimSearch ?? debouncedClaimSearch;
      params.set("claim_page", String(cPage));
      params.set("claim_per_page", String(cPerPage));
      if (cSearch && cSearch.trim()) params.set("claim_search", cSearch.trim());

      const res = await apiClient.get(
        `v1/uw-clients/${clientId}?${params.toString()}`,
      );
      if (!res.ok) {
        throw new Error(`Failed to load client details (HTTP ${res.status})`);
      }
      const json = await res.json();
      if (json.data) {
        setClient((prev) => ({
          ...prev,
          ...json.data,
          policies: {
            ...(prev?.policies || {}),
            ...(json.data.policies || {}),
          },
        }));
      } else {
        throw new Error(json.message || "Invalid client response received");
      }
    } catch (err) {
      console.error("Client fetch error:", err);
      setError(err.message || "Failed to retrieve client profile.");
    } finally {
      setLoading(false);
      setTabLoading(false);
    }
  };

  useEffect(() => {
    if (clientId) {
      fetchClientData();
    }
  }, [clientId]);

  // Reactive backend updates on Documents tab filter/search/page changes
  useEffect(() => {
    if (!client) return;
    if (activeTab === "documents") {
      fetchClientData({
        tab: "documents",
        docPage,
        docPerPage,
        docType: docTypeFilter,
        docSearch: debouncedDocSearch,
      });
    }
  }, [docPage, docPerPage, docTypeFilter, debouncedDocSearch]);

  // Reactive backend updates on Policies tab filter/search/page changes
  useEffect(() => {
    if (!client) return;
    if (activeTab === "policies") {
      fetchClientData({
        tab: "policies",
        policyPage,
        policyPerPage,
        policyType: policyTypeFilter,
        policySearch: debouncedPolicySearch,
      });
    }
  }, [policyPage, policyPerPage, policyTypeFilter, debouncedPolicySearch]);

  // Reactive backend updates on Claims tab search/page changes
  useEffect(() => {
    if (!client) return;
    if (activeTab === "claims") {
      fetchClientData({
        tab: "claims",
        claimPage,
        claimPerPage,
        claimSearch: debouncedClaimSearch,
      });
    }
  }, [claimPage, claimPerPage, debouncedClaimSearch]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setPreviewDoc(null);
      }
    };
    if (previewDoc) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewDoc]);

  const handleCopyId = () => {
    if (!client) return;
    const idToCopy = String(client.idno || client.cust_id || clientId);
    navigator.clipboard?.writeText(idToCopy);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <span className="text-sm font-semibold text-slate-600">
          Loading client profile & records...
        </span>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="max-w-2xl mx-auto mt-12 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-900">
          Unable to Load Client
        </h3>
        <p className="text-slate-500 text-sm">
          {error || "The requested client record could not be found."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={fetchClientData}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition"
          >
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
          <Link
            href="/setup/uw-clients"
            className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Clients List
          </Link>
        </div>
      </div>
    );
  }

  // Pre-calculate counts and lists
  const motorPolicies = client.policies?.motor || [];
  const ompPolicies = client.policies?.omp || [];
  const paPolicies = client.policies?.pa || [];
  const totalPoliciesCount =
    client.policies?.total_count ??
    motorPolicies.length + ompPolicies.length + paPolicies.length;

  const claimsList = client.claims || [];
  const claimsPagination = client.claims_pagination || null;
  const claimsTotalCount =
    client.claims_total_count ?? claimsPagination?.total ?? claimsList.length;

  const documentsList = client.documents || [];
  const documentsPagination = client.documents_pagination || null;
  const documentsCounts = client.documents_counts || {};

  const policiesPagination = client.policies?.pagination || null;

  // Policies List
  const allPoliciesList = [
    ...motorPolicies.map((p) => ({ ...p, _type: "motor" })),
    ...ompPolicies.map((p) => ({ ...p, _type: "omp" })),
    ...paPolicies.map((p) => ({ ...p, _type: "pa" })),
  ];

  const filteredPolicies = allPoliciesList.filter((policy) => {
    if (policyTypeFilter !== "all" && policy._type !== policyTypeFilter) {
      return false;
    }
    if (policySearch.trim()) {
      const q = policySearch.toLowerCase();
      const matchBill = policy.bill_no?.toLowerCase().includes(q);
      const matchReg = (
        policy.reg_mark ||
        policy.reg_no ||
        policy.registration_no
      )
        ?.toLowerCase()
        .includes(q);
      const matchMakeModel = `${policy.make || ""} ${policy.model || ""}`
        .toLowerCase()
        .includes(q);
      const matchChassis = (
        policy.chessisno ||
        policy.chasis_no ||
        policy.chassis_no
      )
        ?.toLowerCase()
        .includes(q);
      const matchName = (
        policy.cl_name ||
        policy.insured_name ||
        policy.traveller_name ||
        policy.user?.name
      )
        ?.toLowerCase()
        .includes(q);
      const matchPassport = policy.passport_no?.toLowerCase().includes(q);
      const matchCountry = (
        policy.country_option?.label ||
        policy.country_name ||
        policy.country_of_visit
      )
        ?.toLowerCase()
        .includes(q);
      const matchPlan = (
        policy.plan_option?.label ||
        policy.plan_type ||
        policy.plan
      )
        ?.toLowerCase()
        .includes(q);
      return (
        matchBill ||
        matchReg ||
        matchMakeModel ||
        matchChassis ||
        matchName ||
        matchPassport ||
        matchCountry ||
        matchPlan
      );
    }
    return true;
  });

  // Filtered Claims
  const filteredClaims = claimsList.filter((claim) => {
    if (!claimSearch.trim()) return true;
    const q = claimSearch.toLowerCase();
    return (
      claim.claim_no?.toLowerCase().includes(q) ||
      claim.policy_no?.toLowerCase().includes(q) ||
      claim.insured_name?.toLowerCase().includes(q) ||
      claim.status?.toLowerCase().includes(q)
    );
  });

  // Generated Official Policy Documents (Money Receipts & Certificates)
  const policyGeneratedDocs = allPoliciesList.flatMap((policy) => {
    // Only approved policies have official generated documents (schedules & certificates)
    if (String(policy.status || "").toLowerCase().trim() !== "approved") {
      return [];
    }
    const isMotor = policy._type === "motor";
    const isOmp = policy._type === "omp";
    const isPa = policy._type === "pa";

    const typeName = isMotor
      ? "Motor Vehicle"
      : isOmp
        ? "Overseas Mediclaim"
        : "Personal Accident";

    const billRef = policy.bill_no || `ID-${policy.id}`;
    const policyDate = policy.sdate || policy.created_at || policy.issue_date;
    const premium =
      policy.total ||
      policy.totprem ||
      policy.total_premium ||
      policy.premium ||
      0;
    const scheduleUrl = getPolicyScheduleUrl(policy, false);
    const scheduleDlUrl = getPolicyScheduleUrl(policy, true);
    const certUrl = getPolicyCertUrl(policy, false);
    const certDlUrl = getPolicyCertUrl(policy, true);

    const docs = [];

    // 1. Policy Schedule (Matches View Policy icon on Policy page)
    if (scheduleUrl) {
      docs.push({
        id: `schedule-${policy._type}-${policy.id}`,
        title: `Policy Schedule — ${typeName} #${billRef}`,
        file_name: `${policy._type}_policy_schedule_${billRef}.pdf`,
        file_url: scheduleUrl,
        download_url: scheduleDlUrl,
        file_type: "application/pdf",
        category: "schedule",
        documentable_type: "Policy Schedule",
        documentable_id: policy.id,
        policy_type: policy._type,
        policy_ref: billRef,
        premium: premium,
        status: policy.status || "Active",
        created_at: policyDate,
        is_schedule: true,
        is_pdf: true,
      });
    }

    // 2. Official Insurance Certificate
    if (certUrl) {
      docs.push({
        id: `cert-${policy._type}-${policy.id}`,
        title: `Insurance Certificate — ${typeName} #${policy.cert_no || billRef}`,
        file_name: `${policy._type}_certificate_${policy.id}.pdf`,
        file_url: certUrl,
        download_url: certDlUrl,
        file_type: "application/pdf",
        category: "certificate",
        documentable_type: "Official Certificate",
        documentable_id: policy.id,
        policy_type: policy._type,
        policy_ref: billRef,
        premium: premium,
        status: "Certified",
        created_at: policyDate,
        is_certificate: true,
        is_pdf: true,
      });
    }

    return docs;
  });

  // Lookup map for claims
  const claimsMap = new Map((claimsList || []).map((c) => [Number(c.id), c]));

  // Map uploaded documents, enriching any belonging to claims with claim_id and claim_no (only approved documents)
  const enrichedUploadedDocs = (documentsList || [])
    .filter((d) => String(d.status || "").toLowerCase().trim() === "approved")
    .map((d) => {
    const isDocClaim =
      Boolean(d.claim_id || d.claim_no) ||
      String(d.documentable_type || "")
        .toLowerCase()
        .includes("claim");

    const claimId = d.claim_id || (isDocClaim ? d.documentable_id : null);
    const matchedClaim = claimId ? claimsMap.get(Number(claimId)) : null;
    const claimNo =
      d.claim_no ||
      matchedClaim?.claim_no ||
      (d.file_name?.match(/CLM-[\w-]+/i)?.[0] ?? null);

    const isVideo =
      Boolean(d.is_video) ||
      d.file_type?.toLowerCase().includes("video") ||
      Boolean(d.file_name?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i)) ||
      Boolean(d.file_url?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i));

    const isMotor =
      d.policy_type === "motor" ||
      (d.documentable_type || "").toLowerCase().includes("prembill") ||
      (d.documentable_type || "").toLowerCase().includes("motor") ||
      motorPolicies.some((mp) => String(mp.id) === String(d.documentable_id)) ||
      (matchedClaim && motorPolicies.some((mp) => mp.bill_no && mp.bill_no === matchedClaim.policy_no));

    return {
      ...d,
      policy_type: d.policy_type || (isMotor ? "motor" : null),
      category: isDocClaim ? "claim" : "upload",
      is_claim: isDocClaim,
      is_video: isVideo,
      thumbnail_url: d.thumbnail_url || null,
      claim_id: claimId,
      claim_no: claimNo,
      policy_ref:
        d.policy_ref || d.policy_no || matchedClaim?.policy_no || null,
      is_pdf:
        !isVideo &&
        (d.file_type?.toLowerCase().includes("pdf") ||
          d.file_name?.toLowerCase().endsWith(".pdf") ||
          d.file_url?.toLowerCase().endsWith(".pdf")),
    };
  });

  // Also include any documents attached directly to claims that were not in documentsList
  const existingDocIds = new Set(enrichedUploadedDocs.map((d) => String(d.id)));
  const additionalClaimDocs = [];
  (claimsList || []).forEach((c) => {
    const isClaimApproved = String(c.status || "").toLowerCase().trim() === "approved";
    const isClaimPolicyApproved =
      motorPolicies.some((mp) => mp.bill_no && mp.bill_no === c.policy_no && String(mp.status || "").toLowerCase().trim() === "approved") ||
      ompPolicies.some((op) => op.bill_no && op.bill_no === c.policy_no && String(op.status || "").toLowerCase().trim() === "approved") ||
      paPolicies.some((pp) => pp.bill_no && pp.bill_no === c.policy_no && String(pp.status || "").toLowerCase().trim() === "approved");

    if (!isClaimApproved && !isClaimPolicyApproved) return;

    const claimRelDocs = c.documentsRelation || c.documents_relation || [];
    if (Array.isArray(claimRelDocs)) {
      claimRelDocs.forEach((cd) => {
        if (String(cd.status || "").toLowerCase().trim() !== "approved") return;
        if (!existingDocIds.has(String(cd.id))) {
          existingDocIds.add(String(cd.id));
          const isClaimVideo =
            Boolean(cd.is_video) ||
            cd.file_type?.toLowerCase().includes("video") ||
            Boolean(cd.file_name?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i)) ||
            Boolean(cd.file_url?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i));
          const isClaimMotor =
            cd.policy_type === "motor" ||
            motorPolicies.some((mp) => mp.bill_no && mp.bill_no === c.policy_no);

          additionalClaimDocs.push({
            ...cd,
            category: "claim",
            is_claim: true,
            is_video: isClaimVideo,
            thumbnail_url: cd.thumbnail_url || null,
            policy_type: cd.policy_type || (isClaimMotor ? "motor" : null),
            claim_id: c.id,
            claim_no: c.claim_no,
            policy_ref: cd.policy_ref || c.policy_no || null,
            is_pdf:
              !isClaimVideo &&
              (cd.file_type?.toLowerCase().includes("pdf") ||
                cd.file_name?.toLowerCase().endsWith(".pdf") ||
                cd.file_url?.toLowerCase().endsWith(".pdf")),
          });
        }
      });
    }
  });

  // Combined documents: Uploaded & Claim Files first, then Policy Generated (Schedules & Certificates)
  const allAvailableDocs = [
    ...enrichedUploadedDocs,
    ...additionalClaimDocs,
    ...policyGeneratedDocs,
  ];

  // Enforce deduplication: a motor policy can have at most 1 file and 1 video.
  const seenDocSlots = new Set();
  const dedupedAvailableDocs = allAvailableDocs.filter((doc) => {
    if (doc.is_schedule || doc.is_certificate || doc.is_claim) {
      const k = `${doc.is_schedule ? "sched_" : doc.is_certificate ? "cert_" : "claim_"}${doc.policy_ref || doc.documentable_id}_${doc.id || doc.file_name}`;
      if (seenDocSlots.has(k)) return false;
      seenDocSlots.add(k);
      return true;
    }

    const pType = doc.policy_type || "general";
    const pRef = String(doc.policy_ref || doc.documentable_id || "").toLowerCase().trim();
    const slot = doc.is_video ? "video" : "file";
    const slotKey = `${pType}_${pRef}_${slot}`;
    if (seenDocSlots.has(slotKey)) return false;
    seenDocSlots.add(slotKey);
    return true;
  });

  // Filtered Documents & Receipts
  const filteredDocuments = dedupedAvailableDocs.filter((doc) => {
    // Type Filter
    if (
      (docTypeFilter === "schedule" || docTypeFilter === "receipt") &&
      !doc.is_schedule &&
      !doc.is_receipt
    )
      return false;
    if (docTypeFilter === "certificate" && !doc.is_certificate) return false;
    if (
      docTypeFilter === "upload" &&
      (doc.is_schedule || doc.is_certificate)
    )
      return false;
    if (docTypeFilter === "claim" && !doc.is_claim) return false;

    if (docTypeFilter === "motor") {
      const isMotorDoc =
        doc.policy_type === "motor" ||
        (doc.documentable_type || "").toLowerCase().includes("prembill") ||
        (doc.documentable_type || "").toLowerCase().includes("motor") ||
        motorPolicies.some((mp) => String(mp.id) === String(doc.documentable_id)) ||
        (doc.title || "").toLowerCase().includes("inspection_video") ||
        (doc.title || "").toLowerCase().includes("inspection video") ||
        (doc.title || "").toLowerCase().includes("registration");
      if (!isMotorDoc) return false;
    }
    if (docTypeFilter === "omp") {
      const isOmpDoc =
        doc.policy_type === "omp" ||
        (doc.documentable_type || "").toLowerCase().includes("omp") ||
        ompPolicies.some((op) => String(op.id) === String(doc.documentable_id)) ||
        (doc.title || "").toLowerCase().includes("passport");
      if (!isOmpDoc) return false;
    }
    if (docTypeFilter === "pa") {
      const isPaDoc =
        doc.policy_type === "pa" ||
        (doc.documentable_type || "").toLowerCase().includes("pa") ||
        paPolicies.some((pp) => String(pp.id) === String(doc.documentable_id));
      if (!isPaDoc) return false;
    }

    // Text Search Filter - Supports searching with Claim ID, Claim No, or Policy Ref!
    if (docSearch.trim()) {
      const q = docSearch.toLowerCase();
      const matchTitle = (doc.title || "").toLowerCase().includes(q);
      const matchName = (doc.file_name || "").toLowerCase().includes(q);
      const matchRef = (doc.policy_ref || "").toLowerCase().includes(q);
      const matchClaimId = doc.claim_id
        ? String(doc.claim_id).toLowerCase().includes(q)
        : false;
      const matchClaimNo = doc.claim_no
        ? String(doc.claim_no).toLowerCase().includes(q)
        : false;
      const matchType = (doc.documentable_type || "").toLowerCase().includes(q);
      return (
        matchTitle ||
        matchName ||
        matchRef ||
        matchClaimId ||
        matchClaimNo ||
        matchType
      );
    }

    return true;
  });

  // Displayed items prioritized by backend pagination results
  const displayedPolicies = policiesPagination
    ? client.policies?.data || []
    : filteredPolicies;
  const displayedClaims = claimsPagination ? claimsList : filteredClaims;
  const displayedDocuments = documentsPagination
    ? documentsList
    : filteredDocuments;

  const appUser = client.associated_user;

  // Resolved user profile fields provided by the app client
  const displayName = appUser?.name || client.clname || client.name || "Client";
  const userPhone =
    appUser?.phone || client.mobile || client.phone || client.tel || "";
  const userEmail = appUser?.email || client.mail || client.email || "";
  const userNid =
    appUser?.nid_passport ||
    client.nid_no ||
    client.pass_no ||
    client.nid ||
    "";
  const userAddress =
    appUser?.address ||
    client.present_add ||
    client.add1 ||
    client.address1 ||
    "";
  const userCity = appUser?.city || "";
  const userPostCode = appUser?.post_code || "";
  const userFullAddress = [
    userAddress,
    userCity,
    userPostCode ? `(${userPostCode})` : null,
  ]
    .filter(Boolean)
    .join(", ");
  const emergencyContact = appUser?.emergency_contact || "";
  const registeredDate =
    appUser?.created_at || client.open_date || client.created_at;
  const updatedDate = appUser?.updated_at || client.updated_at;

  // Active status badge
  const isActive =
    appUser?.status === "active" ||
    client.client_status === 1 ||
    client.client_status === "1" ||
    client.client_status === "Active" ||
    client.client_status === "active" ||
    client.client_status === "A";

  // Initials for avatar
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "CL";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-in fade-in duration-300">
      {/* 1. TOP BREADCRUMB & BACK ACTION */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/setup/uw-clients"
            className="p-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all shadow-xs"
            title="Back to Underwriting Clients"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Link href="/setup" className="hover:text-blue-600 transition">
                Setup
              </Link>
              <span>/</span>
              <Link
                href="/setup/uw-clients"
                className="hover:text-blue-600 transition"
              >
                Underwriting Clients
              </Link>
              <span>/</span>
              <span className="text-slate-800 font-semibold font-mono">
                #{client.idno || clientId}
              </span>
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2 mt-0.5">
              Client Details & Profile
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchClientData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
            title="Refresh Client Records"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. CLIENT OVERVIEW HERO CARD */}
      <div className="relative overflow-hidden bg-gradient-to-br from-white via-slate-50 to-blue-50/40 p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Avatar + Main Details */}
          <div className="flex items-start sm:items-center gap-5">
            <div className="relative shrink-0">
              <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-sky-500 text-white flex items-center justify-center font-extrabold text-2xl sm:text-3xl shadow-md border-2 border-white ring-4 ring-blue-100">
                {initials}
              </div>
              <span
                className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center ${
                  isActive ? "bg-emerald-500" : "bg-slate-400"
                }`}
                title={isActive ? "Active Client" : "Inactive Client"}
              >
                <Check className="w-3 h-3 text-white" />
              </span>
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight truncate">
                  {displayName}
                </h2>
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 border border-blue-200">
                  ID: #{client.idno || clientId}
                </span>
                <span
                  className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                    isActive
                      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                      : "text-slate-600 bg-slate-100 border-slate-300"
                  }`}
                >
                  {isActive ? "ACTIVE" : "INACTIVE"}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  App Customer
                </span>
              </div>

              {/* Quick Contacts Row */}
              <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-slate-600 pt-1">
                {userPhone && (
                  <a
                    href={`tel:${userPhone}`}
                    className="flex items-center gap-1.5 hover:text-blue-600 transition font-medium"
                  >
                    <Phone className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{userPhone}</span>
                  </a>
                )}
                {userEmail && (
                  <a
                    href={`mailto:${userEmail}`}
                    className="flex items-center gap-1.5 hover:text-blue-600 transition font-medium"
                  >
                    <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>{userEmail}</span>
                  </a>
                )}
                {userFullAddress && (
                  <span
                    className="flex items-center gap-1.5 text-slate-500 max-w-sm truncate"
                    title={userFullAddress}
                  >
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span className="truncate">{userFullAddress}</span>
                  </span>
                )}
                {registeredDate && (
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Since {formatDate(registeredDate)}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-3 shrink-0 pt-2 lg:pt-0">
            {/* Policies Stat */}
            <div
              onClick={() => setActiveTab("policies")}
              className="p-3.5 bg-white rounded-2xl border border-slate-200/80 hover:border-blue-300 shadow-xs hover:shadow-sm transition cursor-pointer text-center group"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-1.5 group-hover:bg-blue-600 group-hover:text-white transition">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-xl font-black text-slate-900">
                {totalPoliciesCount}
              </div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Policies
              </div>
            </div>

            {/* Claims Stat */}
            <div
              onClick={() => setActiveTab("claims")}
              className="p-3.5 bg-white rounded-2xl border border-slate-200/80 hover:border-amber-300 shadow-xs hover:shadow-sm transition cursor-pointer text-center group"
            >
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-1.5 group-hover:bg-amber-600 group-hover:text-white transition">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div className="text-xl font-black text-slate-900">
                {claimsList.length}
              </div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Claims
              </div>
            </div>

            {/* Documents Stat */}
            <div
              onClick={() => setActiveTab("documents")}
              className="p-3.5 bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-300 shadow-xs hover:shadow-sm transition cursor-pointer text-center group"
            >
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-1.5 group-hover:bg-indigo-600 group-hover:text-white transition">
                <FolderArchive className="w-4 h-4" />
              </div>
              <div className="text-xl font-black text-slate-900">
                {allAvailableDocs.length}
              </div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Documents & MR
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MODERN TAB NAVIGATION BAR */}
      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="flex space-x-2 sm:space-x-4 overflow-x-auto no-scrollbar">
          {/* TAB 1: GENERAL INFO */}
          <button
            onClick={() => setActiveTab("general")}
            className={cn(
              "flex items-center gap-2 py-3.5 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap cursor-pointer",
              activeTab === "general"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300",
            )}
          >
            <User className="w-4 h-4" />
            <span>General Info</span>
          </button>

          {/* TAB 2: POLICIES */}
          <button
            onClick={() => setActiveTab("policies")}
            className={cn(
              "flex items-center gap-2 py-3.5 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap cursor-pointer",
              activeTab === "policies"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300",
            )}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Policies</span>
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-xs font-mono font-bold transition",
                activeTab === "policies"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-slate-100 text-slate-600",
              )}
            >
              {totalPoliciesCount}
            </span>
          </button>

          {/* TAB 3: CLAIMS */}
          <button
            onClick={() => setActiveTab("claims")}
            className={cn(
              "flex items-center gap-2 py-3.5 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap cursor-pointer",
              activeTab === "claims"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300",
            )}
          >
            <AlertCircle className="w-4 h-4" />
            <span>Claims</span>
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-xs font-mono font-bold transition",
                activeTab === "claims"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-slate-100 text-slate-600",
              )}
            >
              {claimsTotalCount}
            </span>
          </button>

          {/* TAB 4: DOCUMENTS */}
          <button
            onClick={() => setActiveTab("documents")}
            className={cn(
              "flex items-center gap-2 py-3.5 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap cursor-pointer",
              activeTab === "documents"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300",
            )}
          >
            <FolderArchive className="w-4 h-4" />
            <span>Documents & Receipts</span>
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-xs font-mono font-bold transition",
                activeTab === "documents"
                  ? "bg-indigo-100 text-indigo-700"
                  : "bg-slate-100 text-slate-600",
              )}
            >
              {documentsCounts.total ??
                documentsPagination?.total ??
                documentsList.length}
            </span>
          </button>
        </div>
      </div>

      {/* 4. TAB CONTENTS */}
      <div>
        {/* ========================================================= */}
        {/* TAB 1: GENERAL INFO (CLIENT APP PROFILE) */}
        {/* ========================================================= */}
        {activeTab === "general" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CARD 1: PERSONAL & CONTACT INFORMATION */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-sm transition space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">
                      Personal & Contact Profile
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Account contact details registered in the app
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <InfoRow label="Full Name" value={displayName} />
                  <InfoRow
                    label="Mobile Phone"
                    value={
                      userPhone ? (
                        <a
                          href={`tel:${userPhone}`}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          {userPhone}
                        </a>
                      ) : null
                    }
                  />
                  <InfoRow
                    label="Email Address"
                    value={
                      userEmail ? (
                        <a
                          href={`mailto:${userEmail}`}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          {userEmail}
                        </a>
                      ) : null
                    }
                  />
                  <InfoRow
                    label="Emergency Contact"
                    value={
                      emergencyContact ? (
                        <a
                          href={`tel:${emergencyContact}`}
                          className="text-slate-800 font-mono font-semibold hover:text-blue-600 transition"
                        >
                          {emergencyContact}
                        </a>
                      ) : null
                    }
                  />
                  <InfoRow
                    label="Account Status"
                    value={
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                          isActive
                            ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                            : "text-slate-600 bg-slate-100 border-slate-300"
                        }`}
                      >
                        {isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    }
                  />
                </div>
              </div>

              {/* CARD 2: IDENTITY & RESIDENTIAL LOCATION */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-sm transition space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">
                      Identity & Location
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Identification and residential address records
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <InfoRow
                    label="National ID"
                    value={
                      userNid ? (
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-800">
                            {userNid}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            On Record
                          </span>
                        </div>
                      ) : null
                    }
                  />
                  <InfoRow label="Street Address" value={userAddress} />
                  <InfoRow label="City" value={userCity} />
                  <InfoRow label="Postal Code" value={userPostCode} />
                  <InfoRow label="Full Address" value={userFullAddress} />
                  <InfoRow
                    label="Registered On"
                    value={formatDate(registeredDate)}
                  />
                  <InfoRow
                    label="Last Profile Update"
                    value={formatDate(updatedDate)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: POLICIES */}
        {/* ========================================================= */}
        {activeTab === "policies" && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              {/* Product Line Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setPolicyTypeFilter("all");
                    setPolicyPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer",
                    policyTypeFilter === "all"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  All ({totalPoliciesCount})
                </button>
                <button
                  onClick={() => {
                    setPolicyTypeFilter("motor");
                    setPolicyPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
                    policyTypeFilter === "motor"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  <Car className="w-3.5 h-3.5" />
                  <span>Motor ({motorPolicies.length})</span>
                </button>
                <button
                  onClick={() => {
                    setPolicyTypeFilter("omp");
                    setPolicyPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
                    policyTypeFilter === "omp"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  <Plane className="w-3.5 h-3.5" />
                  <span>OMP / Travel ({ompPolicies.length})</span>
                </button>
                <button
                  onClick={() => {
                    setPolicyTypeFilter("pa");
                    setPolicyPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
                    policyTypeFilter === "pa"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  <HeartHandshake className="w-3.5 h-3.5" />
                  <span>Personal Accident ({paPolicies.length})</span>
                </button>
              </div>

              {/* Policy Search */}
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={policySearch}
                  onChange={(e) => {
                    setPolicySearch(e.target.value);
                    setPolicyPage(1);
                  }}
                  placeholder="Search by Bill # or Reg..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            {/* Policy Cards Grid */}
            {displayedPolicies.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
                <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">
                  No Policies Found
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {policySearch
                    ? "No policies matched your search criteria."
                    : "No insurance policies are currently registered under this client."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {displayedPolicies.map((policy) => {
                  const isMotor = policy._type === "motor";
                  const isOmp = policy._type === "omp";
                  const isPa = policy._type === "pa";

                  const detailLink = isMotor
                    ? `/underwriting/motor-vehicle/${policy.id}`
                    : isOmp
                      ? `/underwriting/omp/${policy.id}`
                      : `/underwriting/personal-accident/${policy.id}`;

                  const typeName = isMotor
                    ? "Motor Vehicle"
                    : isOmp
                      ? "Overseas Mediclaim"
                      : "Personal Accident";

                  const typeIcon = isMotor ? (
                    <Car className="w-4 h-4 text-blue-600" />
                  ) : isOmp ? (
                    <Plane className="w-4 h-4 text-sky-600" />
                  ) : (
                    <HeartHandshake className="w-4 h-4 text-emerald-600" />
                  );

                  const billRef = policy.bill_no || `ID-${policy.id}`;
                  const premium =
                    policy.total ||
                    policy.totprem ||
                    policy.total_premium ||
                    policy.premium ||
                    0;

                  const statusLower = String(policy.status || "").toLowerCase();
                  const isPending =
                    statusLower.includes("pending") ||
                    statusLower.includes("draft") ||
                    statusLower === "submitted" ||
                    statusLower === "new" ||
                    !(
                      statusLower.includes("approved") ||
                      statusLower.includes("paid") ||
                      statusLower.includes("issued") ||
                      policy.is_paid === true ||
                      policy.is_paid === 1 ||
                      policy.is_paid === "1"
                    );

                  return (
                    <div
                      key={`${policy._type}-${policy.id}`}
                      className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between space-y-4"
                    >
                      {/* Policy Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                            {typeIcon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">
                                {typeName}
                              </span>
                              <span className="font-mono text-xs font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                                #{policy.bill_no || `ID-${policy.id}`}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400">
                              Issued:{" "}
                              {formatDate(
                                policy.sdate ||
                                  policy.created_at ||
                                  policy.issue_date,
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <span
                          className={cn(
                            "text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border",
                            !isPending
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : policy.status?.toLowerCase().includes("reject")
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-amber-50 text-amber-700 border-amber-200",
                          )}
                        >
                          {policy.status ||
                            (isPending
                              ? "Pending Underwriting"
                              : "Approved / Issued")}
                        </span>
                      </div>

                      {/* Policy Summary Attributes */}
                      <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 text-xs space-y-2">
                        {isMotor && (
                          <>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500">
                                Vehicle Reg:
                              </span>
                              <strong className="text-slate-900 font-mono font-bold bg-slate-100/90 px-2 py-0.5 rounded border border-slate-200 text-xs">
                                {policy.reg_mark ||
                                  policy.reg_no ||
                                  policy.registration_no ||
                                  "—"}
                              </strong>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500">Vehicle:</span>
                              <span className="text-slate-900 font-semibold truncate max-w-[220px]">
                                {[policy.make, policy.model]
                                  .filter(Boolean)
                                  .join(" ") ||
                                  policy.vehicle_name ||
                                  "Motor Vehicle"}
                                {policy.year ? ` (${policy.year})` : ""}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-[11px]">
                              <span className="text-slate-500">
                                Class & Usage:
                              </span>
                              <span className="text-slate-700 font-medium truncate max-w-[220px]">
                                {policy.class_sub_type || "Standard"}
                                {policy.vehicle_usage
                                  ? ` (${policy.vehicle_usage})`
                                  : ""}
                              </span>
                            </div>
                          </>
                        )}

                        {isOmp && (
                          <>
                            {/* Traveller / Insured */}
                            {(policy.insured_name ||
                              policy.user?.name ||
                              policy.traveller_name ||
                              client.clname) && (
                              <div className="flex justify-between items-center">
                                <span className="text-slate-500">
                                  Traveller:
                                </span>
                                <div className="text-right truncate max-w-[220px]">
                                  <strong className="text-slate-900 font-semibold truncate block">
                                    {policy.insured_name ||
                                      policy.user?.name ||
                                      policy.traveller_name ||
                                      client.clname}
                                  </strong>
                                  {policy.age ? (
                                    <span className="text-[10px] text-slate-400 font-normal">
                                      Age: {policy.age}{" "}
                                      {policy.dob
                                        ? `(${formatDate(policy.dob)})`
                                        : ""}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            )}

                            {/* Passport */}
                            {policy.passport_no && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-500">
                                  Passport:
                                </span>
                                <div className="text-right truncate max-w-[220px]">
                                  <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                    {policy.passport_no}
                                  </span>
                                  {policy.passport_expiry_date ? (
                                    <span className="text-[10px] text-slate-400 block mt-0.5">
                                      Exp:{" "}
                                      {formatDate(policy.passport_expiry_date)}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            )}

                            {/* Destination */}
                            {(policy.country_option?.label ||
                              policy.country_name ||
                              policy.country_of_visit) && (
                              <div className="flex justify-between items-center">
                                <span className="text-slate-500">
                                  Destination:
                                </span>
                                <div className="flex items-center gap-1.5 truncate max-w-[220px]">
                                  <span className="text-slate-800 font-semibold truncate">
                                    {policy.country_option?.label ||
                                      policy.country_name ||
                                      policy.country_of_visit}
                                  </span>
                                  {policy.country_option?.region ? (
                                    <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-sky-50 text-sky-700 border border-sky-200 shrink-0">
                                      {policy.country_option.region}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            )}

                            {/* Plan Option */}
                            {(policy.plan_option?.label ||
                              policy.plan_type ||
                              policy.plan) && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-500">Plan:</span>
                                <span
                                  className="text-slate-800 font-medium truncate max-w-[220px]"
                                  title={
                                    policy.plan_option?.label ||
                                    policy.plan_type ||
                                    policy.plan
                                  }
                                >
                                  {policy.plan_option?.label ||
                                    policy.plan_type ||
                                    policy.plan}
                                </span>
                              </div>
                            )}

                            {/* Policy Type / Purpose */}
                            {policy.policy_type && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-500">
                                  Trip Purpose:
                                </span>
                                <span className="text-slate-700 font-medium capitalize">
                                  {policy.policy_type === "business_holiday"
                                    ? "Business & Holiday"
                                    : policy.policy_type === "employment_study"
                                      ? "Employment & Study"
                                      : policy.policy_type.replace(/_/g, " ")}
                                </span>
                              </div>
                            )}

                            {/* Travel Period & Duration */}
                            {(policy.duration_days ||
                              (policy.sdate && policy.edate)) && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-500">
                                  Period & Days:
                                </span>
                                <div className="text-right">
                                  {policy.duration_days ? (
                                    <span className="font-semibold text-slate-800">
                                      {policy.duration_days} Days
                                    </span>
                                  ) : null}
                                  {policy.sdate && policy.edate ? (
                                    <span className="text-slate-400 text-[10px] block">
                                      {formatDate(policy.sdate)} –{" "}
                                      {formatDate(policy.edate)}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            )}

                            {/* Medical & Dental Coverage */}
                            {policy.insamt && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-500">
                                  Medical Cover:
                                </span>
                                <span className="text-slate-700 font-mono font-medium truncate max-w-[220px]">
                                  {policy.insamt}
                                </span>
                              </div>
                            )}
                          </>
                        )}

                        {isPa && (
                          <>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500">Insured:</span>
                              <strong className="text-slate-900 font-medium truncate max-w-[220px]">
                                {policy.insured_name ||
                                  policy.user?.name ||
                                  client.clname ||
                                  "—"}
                              </strong>
                            </div>
                            {(policy.table_type || policy.risk_class) && (
                              <div className="flex justify-between items-center">
                                <span className="text-slate-500">
                                  Table & Risk:
                                </span>
                                <span className="text-slate-800 font-medium truncate max-w-[220px]">
                                  {[policy.table_type, policy.risk_class]
                                    .filter(Boolean)
                                    .join(" • ")}
                                </span>
                              </div>
                            )}
                            {(policy.insamt || policy.sum_insured) && (
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-500">
                                  Sum Insured:
                                </span>
                                <span className="text-slate-800 font-mono font-bold">
                                  {formatCurrency(
                                    policy.insamt || policy.sum_insured,
                                  )}
                                </span>
                              </div>
                            )}
                          </>
                        )}

                        <div className="flex justify-between pt-2 border-t border-slate-200/60 font-semibold items-center">
                          <span className="text-slate-600">Total Premium:</span>
                          <span className="text-blue-700 font-bold font-mono text-sm">
                            {formatCurrency(premium)}
                          </span>
                        </div>
                      </div>

                      {/* Policy Card Actions */}
                      <div className="pt-2 border-t border-slate-100 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>
                            {policy.edate
                              ? `Valid thru ${formatDate(policy.edate)}`
                              : "Underwriting Proposal"}
                          </span>
                          <span className="font-mono text-slate-500 text-[11px]">
                            MR #{policy.mr_no || policy.bill_no || policy.id}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
                          {isPending ? (
                            /* PENDING POLICY: Compact Edit button + View Draft Policy Schedule */
                            <>
                              <Link
                                href={detailLink}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs transition shadow-2xs"
                                title="Edit Policy Details"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit Policy</span>
                                <ChevronRight className="w-3 h-3 opacity-60" />
                              </Link>

                              <button
                                onClick={() => {
                                  const scheduleDoc = {
                                    title: `Policy Schedule (Draft) — ${typeName} #${billRef}`,
                                    file_name: `${policy._type}_policy_schedule_${billRef}.pdf`,
                                    file_url: getPolicyScheduleUrl(
                                      policy,
                                      false,
                                    ),
                                    download_url: getPolicyScheduleUrl(
                                      policy,
                                      true,
                                    ),
                                    is_pdf: true,
                                    is_schedule: true,
                                    policy_ref: billRef,
                                    premium: premium,
                                    created_at:
                                      policy.sdate || policy.created_at,
                                  };
                                  setPreviewDoc(scheduleDoc);
                                }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-xs transition border border-slate-200 cursor-pointer"
                                title="Preview Draft Policy Schedule"
                              >
                                <Eye className="w-3 h-3 text-slate-500" />
                                <span>View Policy</span>
                              </button>
                            </>
                          ) : (
                            /* APPROVED / COMPLETED POLICY: View Policy (Schedule) + Certificate */
                            <>
                              {/* 1. View Policy Schedule (Matches View Icon on policy page) */}
                              <div className="inline-flex items-center">
                                <button
                                  onClick={() => {
                                    const scheduleDoc = {
                                      title: `Policy Schedule — ${typeName} #${billRef}`,
                                      file_name: `${policy._type}_policy_schedule_${billRef}.pdf`,
                                      file_url: getPolicyScheduleUrl(
                                        policy,
                                        false,
                                      ),
                                      download_url: getPolicyScheduleUrl(
                                        policy,
                                        true,
                                      ),
                                      is_pdf: true,
                                      is_schedule: true,
                                      policy_ref: billRef,
                                      premium: premium,
                                      created_at:
                                        policy.sdate || policy.created_at,
                                    };
                                    setPreviewDoc(scheduleDoc);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs transition shadow-2xs cursor-pointer"
                                  title="View Policy Schedule (PDF)"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>View Policy</span>
                                </button>
                                <a
                                  href={getPolicyScheduleUrl(policy, true)}
                                  target="_blank"
                                  rel="noreferrer"
                                  download
                                  className="ml-1 p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg border border-blue-200 transition"
                                  title="Download Policy Schedule PDF"
                                >
                                  <Download className="w-3 h-3" />
                                </a>
                              </div>

                              {/* 2. Insurance Certificate (Matches Certificate Icon on policy page) */}
                              <div className="inline-flex items-center">
                                <button
                                  onClick={() => {
                                    const certDoc = {
                                      title: `Insurance Certificate — ${typeName} #${policy.cert_no || billRef}`,
                                      file_name: `${policy._type}_certificate_${policy.id}.pdf`,
                                      file_url: getPolicyCertUrl(policy, false),
                                      download_url: getPolicyCertUrl(
                                        policy,
                                        true,
                                      ),
                                      is_pdf: true,
                                      is_certificate: true,
                                      policy_ref: billRef,
                                      premium: premium,
                                      created_at:
                                        policy.sdate || policy.created_at,
                                    };
                                    setPreviewDoc(certDoc);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-semibold rounded-lg text-xs transition border border-indigo-200 cursor-pointer"
                                  title="View Insurance Certificate (PDF)"
                                >
                                  <Award className="w-3 h-3 text-indigo-600" />
                                  <span>Certificate</span>
                                </button>
                                <a
                                  href={getPolicyCertUrl(policy, true)}
                                  target="_blank"
                                  rel="noreferrer"
                                  download
                                  className="ml-1 p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg border border-indigo-200 transition"
                                  title="Download Insurance Certificate PDF"
                                >
                                  <Download className="w-3 h-3" />
                                </a>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Policies Backend Pagination */}
            {policiesPagination && policiesPagination.total > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs mt-4">
                <TablePagination
                  page={policyPage}
                  setPage={setPolicyPage}
                  perPage={policyPerPage}
                  setPerPage={(val) => {
                    setPolicyPerPage(val);
                    setPolicyPage(1);
                  }}
                  totalItems={policiesPagination.total}
                  totalPages={policiesPagination.last_page}
                  displayCount={displayedPolicies.length}
                  loading={tabLoading}
                  syncWithUrl={false}
                />
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: CLAIMS */}
        {/* ========================================================= */}
        {activeTab === "claims" && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">
                  Total Claims:
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-mono font-bold text-xs border border-amber-200">
                  {claimsTotalCount}
                </span>
              </div>

              {/* Claims Search */}
              <div className="relative min-w-[260px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={claimSearch}
                  onChange={(e) => {
                    setClaimSearch(e.target.value);
                    setClaimPage(1);
                  }}
                  placeholder="Search by Claim # or Policy #..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            {displayedClaims.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
                <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">
                  No Claims Recorded
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {claimSearch
                    ? "No claims match your search query."
                    : "No insurance claim proposals or incidents have been submitted for this client."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {displayedClaims.map((claim) => {
                  const statusLower = String(claim.status || "").toLowerCase();
                  const isPending =
                    statusLower.includes("pending") ||
                    statusLower.includes("inspect") ||
                    statusLower === "new" ||
                    statusLower === "draft" ||
                    statusLower === "submitted" ||
                    (!statusLower.includes("approved") &&
                      !statusLower.includes("settled") &&
                      !statusLower.includes("paid") &&
                      !statusLower.includes("rejected") &&
                      !statusLower.includes("closed"));

                  return (
                    <div
                      key={claim.id}
                      className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-amber-300 transition-all flex flex-col justify-between space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100">
                            <AlertCircle className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">
                                Claim #{claim.claim_no || claim.id}
                              </span>
                              {claim.policy_no && (
                                <span className="font-mono text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                  Policy: {claim.policy_no}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">
                              Filed: {formatDate(claim.created_at)}
                            </span>
                          </div>
                        </div>

                        {/* Claim Status Badge */}
                        <span
                          className={cn(
                            "text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border",
                            claim.status === "Approved" ||
                              claim.status === "Settled"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : claim.status === "Rejected"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-amber-50 text-amber-700 border-amber-200",
                          )}
                        >
                          {claim.status || "Pending Review"}
                        </span>
                      </div>

                      {/* Claim Details Body */}
                      <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 text-xs space-y-2">
                        {claim.insured_name && (
                          <div className="flex justify-between">
                            <span className="text-slate-500">
                              Insured Person:
                            </span>
                            <strong className="text-slate-800 font-medium">
                              {claim.insured_name}
                            </strong>
                          </div>
                        )}
                        {claim.incident_date && (
                          <div className="flex justify-between">
                            <span className="text-slate-500">
                              Incident Date:
                            </span>
                            <span className="text-slate-800 font-medium">
                              {formatDate(claim.incident_date)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-slate-500">Claim Amount:</span>
                          <span className="text-slate-900 font-mono font-bold">
                            {claim.claim_amount
                              ? formatCurrency(claim.claim_amount)
                              : "Under Assessment"}
                          </span>
                        </div>
                        {claim.approval_amount && (
                          <div className="flex justify-between text-emerald-700 font-semibold pt-1 border-t border-slate-200/60">
                            <span>Approved Settlement:</span>
                            <span className="font-mono font-bold">
                              {formatCurrency(claim.approval_amount)}
                            </span>
                          </div>
                        )}
                        {claim.description && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 pt-1 border-t border-slate-200/40 italic">
                            &quot;{claim.description}&quot;
                          </p>
                        )}
                      </div>

                      {/* Claim Footer - inspect button only rendered if claim is pending */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-slate-400">
                          {claim.claim_type
                            ? `Type: ${claim.claim_type}`
                            : "Claims Department"}
                        </span>
                        {isPending && (
                          <Link
                            href={`/claims/${claim.id}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-xl text-xs transition border border-amber-200 shadow-2xs"
                            title="Inspect Pending Claim"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-600" />
                            <span>Inspect Claim</span>
                            <ChevronRight className="w-3 h-3 opacity-60" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Claims Backend Pagination */}
            {claimsPagination && claimsPagination.total > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs mt-4">
                <TablePagination
                  page={claimPage}
                  setPage={setClaimPage}
                  perPage={claimPerPage}
                  setPerPage={(val) => {
                    setClaimPerPage(val);
                    setClaimPage(1);
                  }}
                  totalItems={claimsPagination.total}
                  totalPages={claimsPagination.last_page}
                  displayCount={displayedClaims.length}
                  loading={tabLoading}
                  syncWithUrl={false}
                />
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* ========================================================= */}
        {/* TAB 4: DOCUMENTS */}
        {/* ========================================================= */}
        {activeTab === "documents" && (
          <div className="space-y-6">
            {/* Filter Pills & Search Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setDocTypeFilter("all");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer",
                    docTypeFilter === "all"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  All Files (
                  {documentsCounts.total ??
                    documentsPagination?.total ??
                    documentsList.length}
                  )
                </button>
                <button
                  onClick={() => {
                    setDocTypeFilter("upload");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
                    docTypeFilter === "upload"
                      ? "bg-purple-600 text-white shadow-xs"
                      : "bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200",
                  )}
                >
                  <FileImage className="w-3.5 h-3.5" />
                  <span>
                    Uploaded Files ({documentsCounts.upload ?? 0})
                  </span>
                </button>
                <button
                  onClick={() => {
                    setDocTypeFilter("schedule");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
                    docTypeFilter === "schedule"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200",
                  )}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>
                    Policy Schedules ({documentsCounts.schedule ?? 0})
                  </span>
                </button>
                <button
                  onClick={() => {
                    setDocTypeFilter("certificate");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
                    docTypeFilter === "certificate"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200",
                  )}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Certificates ({documentsCounts.certificate ?? 0})</span>
                </button>
                <button
                  onClick={() => {
                    setDocTypeFilter("motor");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer",
                    docTypeFilter === "motor"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  Motor Files ({documentsCounts.motor ?? 0})
                </button>
                <button
                  onClick={() => {
                    setDocTypeFilter("omp");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer",
                    docTypeFilter === "omp"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  OMP / Travel ({documentsCounts.omp ?? 0})
                </button>
                <button
                  onClick={() => {
                    setDocTypeFilter("pa");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer",
                    docTypeFilter === "pa"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  PA Files ({documentsCounts.pa ?? 0})
                </button>
                <button
                  onClick={() => {
                    setDocTypeFilter("claim");
                    setDocPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
                    docTypeFilter === "claim"
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200",
                  )}
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Claim Files ({documentsCounts.claim ?? 0})</span>
                </button>
              </div>

              {/* Document Search - explicitly mentions claim ID and debounce indicator */}
              <div className="relative min-w-[260px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => {
                    setDocSearch(e.target.value);
                    setDocPage(1);
                  }}
                  placeholder="Search file, claim ID (e.g. 45), policy ref..."
                  className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
                {tabLoading && (
                  <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
                )}
              </div>
            </div>

            {/* App Client Credentials & Verification */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Client App Profile Verification
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Verification status of client profile credentials provided
                    in the app
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                {/* NID / Passport */}
                <DocStatusCard
                  title="National ID"
                  value={userNid}
                  status={userNid ? "On Record" : "Not Provided"}
                  verified={Boolean(userNid)}
                />
                {/* Mobile Phone */}
                <DocStatusCard
                  title="Registered Mobile"
                  value={userPhone}
                  status="Verified"
                  verified={Boolean(userPhone)}
                />
                {/* Email Address */}
                <DocStatusCard
                  title="Email Address"
                  value={userEmail}
                  status={userEmail ? "On Record" : "Not Provided"}
                  verified={Boolean(userEmail)}
                />
                {/* Emergency Contact */}
                <DocStatusCard
                  title="Emergency Contact"
                  value={emergencyContact}
                  status={emergencyContact ? "On Record" : "Not Provided"}
                  verified={Boolean(emergencyContact)}
                />
              </div>
            </div>

            {/* Documents & Receipts Grid */}
            {displayedDocuments.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
                <FolderArchive className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">
                  No Files Found
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {docSearch
                    ? "No receipts or documents matched your search term."
                    : "No files found for the selected category."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayedDocuments.map((doc) => {
                  const isVideo =
                    Boolean(doc.is_video) ||
                    doc.file_type?.toLowerCase().includes("video") ||
                    Boolean(doc.file_name?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i)) ||
                    Boolean(doc.file_url?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i)) ||
                    Boolean(doc.title?.toLowerCase().includes("video")) ||
                    Boolean(doc.title?.toLowerCase().includes("inspection_video"));

                  const isImage =
                    !isVideo &&
                    (doc.file_type?.includes("image") ||
                      doc.file_name?.match(/\.(jpg|jpeg|png|webp|gif)$/i) ||
                      doc.file_url?.match(/\.(jpg|jpeg|png|webp|gif)$/i));

                  const isPdf =
                    !isVideo &&
                    (doc.is_pdf ||
                      doc.file_type?.includes("pdf") ||
                      doc.file_name?.endsWith(".pdf") ||
                      doc.file_url?.endsWith(".pdf") ||
                      doc.file_url?.includes("/preview") ||
                      doc.file_url?.includes("/certificate"));

                  const formattedSize = doc.file_size
                    ? `${(doc.file_size / 1024).toFixed(1)} KB`
                    : null;

                  return (
                    <div
                      key={doc.id}
                      className={cn(
                        "bg-white p-5 rounded-3xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4",
                        doc.is_schedule
                          ? "border-blue-200/90 hover:border-blue-400 bg-gradient-to-br from-white via-white to-blue-50/20"
                          : doc.is_certificate
                            ? "border-indigo-200/90 hover:border-indigo-400 bg-gradient-to-br from-white via-white to-indigo-50/20"
                            : "border-slate-200/90 hover:border-slate-400",
                      )}
                    >
                      {/* File Icon + Title */}
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "p-3 rounded-2xl shrink-0 flex items-center justify-center",
                            doc.is_schedule
                              ? "bg-blue-100 text-blue-700"
                              : doc.is_certificate
                                ? "bg-indigo-100 text-indigo-700"
                                : isVideo
                                  ? "bg-rose-100 text-rose-700"
                                  : isImage
                                    ? "bg-purple-50 text-purple-600"
                                    : isPdf
                                      ? "bg-rose-50 text-rose-600"
                                      : "bg-indigo-50 text-indigo-600",
                          )}
                        >
                          {doc.is_schedule ? (
                            <FileText className="w-5 h-5" />
                          ) : doc.is_certificate ? (
                            <Award className="w-5 h-5" />
                          ) : isVideo ? (
                            <Video className="w-5 h-5" />
                          ) : isImage ? (
                            <FileImage className="w-5 h-5" />
                          ) : isPdf ? (
                            <FileSpreadsheet className="w-5 h-5" />
                          ) : (
                            <FileText className="w-5 h-5" />
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <h4
                            className="font-bold text-sm text-slate-900 truncate"
                            title={doc.title || doc.file_name}
                          >
                            {doc.title || doc.file_name || "Document"}
                          </h4>
                          <p className="text-[11px] text-slate-400 truncate">
                            {doc.file_name
                              ? doc.documentable_id && !doc.file_name.startsWith(`tracking_${doc.documentable_id}_`)
                                ? `tracking_${doc.documentable_id}_${doc.file_name}`
                                : doc.file_name
                              : "Official Document"}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <span
                              className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded",
                                doc.is_receipt
                                  ? "bg-emerald-100 text-emerald-800"
                                  : doc.is_certificate
                                    ? "bg-indigo-100 text-indigo-800"
                                    : doc.is_claim
                                      ? "bg-amber-100 text-amber-900"
                                      : "bg-slate-100 text-slate-600 font-mono",
                              )}
                            >
                              {doc.is_claim
                                ? "Claim Document"
                                : doc.documentable_type
                                  ? doc.documentable_type.split("\\").pop()
                                  : "Attachment"}
                            </span>

                            {doc.documentable_id && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                                Tracking ID: #{doc.documentable_id}
                              </span>
                            )}

                            {isVideo && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 flex items-center gap-1">
                                <Play className="w-2.5 h-2.5 fill-rose-800" />
                                <span>Video File</span>
                              </span>
                            )}

                            {/* Prominent Claim ID badge for claim documents */}
                            {(doc.claim_id || doc.claim_no) && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1">
                                <span>
                                  Claim ID: #{doc.claim_id || doc.claim_no}
                                </span>
                                {doc.claim_no &&
                                  doc.claim_id &&
                                  !String(doc.claim_no).includes(
                                    String(doc.claim_id),
                                  ) && (
                                    <span className="text-amber-700 font-normal">
                                      ({doc.claim_no})
                                    </span>
                                  )}
                              </span>
                            )}

                            {doc.policy_ref && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                Ref: {doc.policy_ref}
                              </span>
                            )}
                            {formattedSize && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                {formattedSize}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Info & Status Row */}
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
                        <span>{formatDate(doc.created_at)}</span>
                        {doc.premium ? (
                          <span className="font-mono font-bold text-emerald-700">
                            {formatCurrency(doc.premium)}
                          </span>
                        ) : doc.is_claim ? null : (
                          <span
                            className={cn(
                              "text-[10px] font-black uppercase px-2 py-0.5 rounded-full border",
                              doc.status === "Approved" ||
                                doc.status?.toLowerCase().includes("paid")
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : doc.status === "Rejected"
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200",
                            )}
                          >
                            {doc.status || "Verified"}
                          </span>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        {doc.file_url && (
                          <>
                            <button
                              onClick={() => setPreviewDoc(doc)}
                              className={cn(
                                "flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-bold rounded-xl text-xs transition border cursor-pointer",
                                doc.is_schedule
                                  ? "bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200"
                                  : doc.is_certificate
                                    ? "bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200"
                                    : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200",
                              )}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Preview</span>
                            </button>
                            <a
                              href={
                                doc.download_url ||
                                (doc.file_url.includes("?")
                                  ? `${doc.file_url}&download=1`
                                  : `${doc.file_url}?download=1`)
                              }
                              target="_blank"
                              rel="noreferrer"
                              download
                              className="inline-flex items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition border border-slate-200"
                              title="Download File"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Documents Backend Pagination */}
            {documentsPagination && documentsPagination.total > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs mt-4">
                <TablePagination
                  page={docPage}
                  setPage={setDocPage}
                  perPage={docPerPage}
                  setPerPage={(val) => {
                    setDocPerPage(val);
                    setDocPage(1);
                  }}
                  totalItems={documentsPagination.total}
                  totalPages={documentsPagination.last_page}
                  displayCount={displayedDocuments.length}
                  loading={tabLoading}
                  syncWithUrl={false}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. DOCUMENT & RECEIPT PREVIEW MODAL */}
      {previewDoc && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewDoc(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 animate-in fade-in duration-200"
        >
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
            {/* Modal Header - strictly non-wrapping so close button stays top right */}
            <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50 shrink-0">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className={cn(
                    "p-2.5 rounded-2xl shrink-0",
                    previewDoc.is_certificate
                      ? "bg-indigo-50 text-indigo-600"
                      : "bg-blue-50 text-blue-600",
                  )}
                >
                  {previewDoc.is_certificate ? (
                    <Award className="w-5 h-5 text-indigo-600" />
                  ) : (
                    <FileText className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3
                    className="font-extrabold text-sm sm:text-base text-slate-900 truncate"
                    title={previewDoc.title || previewDoc.file_name}
                  >
                    {previewDoc.title || previewDoc.file_name}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap">
                    <span className="shrink-0">
                      {previewDoc.created_at
                        ? formatDate(previewDoc.created_at)
                        : "Official Document"}
                    </span>
                    {previewDoc.documentable_id && (
                      <>
                        <span className="shrink-0">•</span>
                        <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 shrink-0">
                          Tracking ID: #{previewDoc.documentable_id}
                        </span>
                      </>
                    )}
                    {previewDoc.policy_ref && (
                      <>
                        <span className="shrink-0">•</span>
                        <span className="font-mono font-medium truncate">
                          Ref: {previewDoc.policy_ref}
                        </span>
                      </>
                    )}
                    {(previewDoc.claim_id || previewDoc.claim_no) && (
                      <>
                        <span className="shrink-0">•</span>
                        <span className="font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 shrink-0">
                          Claim ID: #
                          {previewDoc.claim_id || previewDoc.claim_no}
                          {previewDoc.claim_no &&
                          previewDoc.claim_id &&
                          !String(previewDoc.claim_no).includes(
                            String(previewDoc.claim_id),
                          )
                            ? ` (${previewDoc.claim_no})`
                            : ""}
                        </span>
                      </>
                    )}
                    {previewDoc.premium ? (
                      <>
                        <span className="shrink-0">•</span>
                        <span className="font-mono font-bold text-emerald-700 shrink-0">
                          {formatCurrency(previewDoc.premium)}
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Action Buttons in Modal Header - ALWAYS pinned at top right */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
                {/* Download */}
                <a
                  href={
                    previewDoc.download_url ||
                    (previewDoc.file_url?.includes("?")
                      ? `${previewDoc.file_url}&download=1`
                      : `${previewDoc.file_url}?download=1`)
                  }
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>

                {/* Open Full in New Tab */}
                <a
                  href={previewDoc.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full</span>
                </a>

                {/* Close Button - permanently pinned at top right */}
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 rounded-xl transition cursor-pointer shrink-0 ml-1"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-2 sm:p-4 overflow-auto flex-1 flex items-center justify-center bg-slate-900/90 min-h-[500px]">
              {(() => {
                const isVid =
                  Boolean(previewDoc.is_video) ||
                  previewDoc.file_type?.toLowerCase().includes("video") ||
                  Boolean(previewDoc.file_name?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i)) ||
                  Boolean(previewDoc.file_url?.match(/\.(mp4|mov|avi|mkv|webm|m4v|3gp|flv)$/i)) ||
                  Boolean(previewDoc.title?.toLowerCase().includes("video")) ||
                  Boolean(previewDoc.title?.toLowerCase().includes("inspection_video"));

                const isPdfDoc =
                  !isVid &&
                  (previewDoc.is_pdf ||
                    previewDoc.file_url?.includes("/preview") ||
                    previewDoc.file_url?.includes("/certificate") ||
                    previewDoc.file_type?.toLowerCase().includes("pdf") ||
                    previewDoc.file_name?.toLowerCase().endsWith(".pdf") ||
                    previewDoc.file_url?.toLowerCase().endsWith(".pdf"));

                if (isVid) {
                  return (
                    <div className="w-full h-full flex flex-col items-center justify-center p-2">
                      <video
                        key={previewDoc.file_url}
                        poster={previewDoc.thumbnail_url || undefined}
                        controls
                        autoPlay
                        muted
                        playsInline
                        preload="auto"
                        className="max-h-[72vh] max-w-full rounded-2xl shadow-2xl bg-black border border-slate-800"
                      >
                        <source src={previewDoc.file_url} type="video/mp4" />
                        <source src={previewDoc.file_url} type="video/webm" />
                        <source src={previewDoc.file_url} type="video/quicktime" />
                        Your browser does not support HTML5 video preview.
                      </video>
                    </div>
                  );
                }

                if (isPdfDoc) {
                  return (
                    <iframe
                      src={previewDoc.file_url}
                      title={previewDoc.title || "Document Preview"}
                      className="w-full h-[72vh] rounded-2xl border border-slate-200 bg-white shadow-xs"
                    />
                  );
                }

                return (
                  <img
                    src={previewDoc.file_url}
                    alt={previewDoc.title || "Document Preview"}
                    className="max-h-[72vh] max-w-full rounded-2xl object-contain shadow-xs border border-slate-200 bg-white"
                  />
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Reusable Info Row Component for General Info Cards
 */
function InfoRow({ label, value }) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-1 border-b border-slate-100 last:border-none">
      <span className="text-slate-400 font-medium shrink-0 text-[11px]">
        {label}:
      </span>
      <span className="text-slate-800 font-semibold text-right break-words text-xs">
        {value}
      </span>
    </div>
  );
}

/**
 * Reusable KYC / Statutory Document Status Card
 */
function DocStatusCard({ title, value, status, verified }) {
  return (
    <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide truncate">
        {title}
      </div>
      <div className="font-mono text-xs font-bold text-slate-800 truncate">
        {value || "Not Provided"}
      </div>
      <div className="flex items-center gap-1.5 pt-0.5">
        <span
          className={cn(
            "w-2 h-2 rounded-full",
            verified
              ? "bg-emerald-500"
              : value
                ? "bg-amber-500"
                : "bg-slate-300",
          )}
        />
        <span
          className={cn(
            "text-[10px] font-bold",
            verified
              ? "text-emerald-700"
              : value
                ? "text-amber-700"
                : "text-slate-400",
          )}
        >
          {value ? status : "Unregistered"}
        </span>
      </div>
    </div>
  );
}
