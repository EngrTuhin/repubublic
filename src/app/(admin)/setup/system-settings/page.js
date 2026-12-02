"use client";

import React, { useState, useEffect, Suspense } from "react";
import PageHeader from "@/components/layout/PageHeader";
import {
  useGetSystemSettingsQuery,
  useUpdateSystemSettingsMutation,
} from "@/features/api/systemSettingsApi";
import {
  Building2,
  Phone,
  Mail,
  Globe,
  MapPin,
  FileText,
  Upload,
  Save,
  CheckCircle,
  RefreshCw,
  Hash,
  Layers,
  HelpCircle,
  ShieldAlert,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { usePermission } from "@/hooks/usePermission";

function SystemSettingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { can, isSuperAdmin, isLoading: isAuthLoading } = usePermission();

  const canCompanyView = isSuperAdmin || can("company_settings.view");
  const canCompanyEdit = isSuperAdmin || can("company_settings.edit");
  const canProductView = isSuperAdmin || can("product_settings.view");
  const canProductEdit = isSuperAdmin || can("product_settings.edit");
  const canNumberingView = isSuperAdmin || can("numbering_settings.view");
  const canNumberingEdit = isSuperAdmin || can("numbering_settings.edit");

  const tabFromUrl = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(() => {
    if (tabFromUrl === "product") return "product";
    if (tabFromUrl === "numbering") return "numbering";
    if (tabFromUrl === "company") return "company";
    if (canCompanyView) return "company";
    if (canProductView) return "product";
    if (canNumberingView) return "numbering";
    return "company";
  });

  useEffect(() => {
    if (
      tabFromUrl &&
      ["company", "product", "numbering"].includes(tabFromUrl)
    ) {
      if (tabFromUrl === "company" && canCompanyView) setActiveTab("company");
      if (tabFromUrl === "product" && canProductView) setActiveTab("product");
      if (tabFromUrl === "numbering" && canNumberingView)
        setActiveTab("numbering");
    }
  }, [tabFromUrl, canCompanyView, canProductView, canNumberingView]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    router.push(`/setup/system-settings?tab=${tab}`);
  };

  const canEditCurrentTab =
    (activeTab === "company" && canCompanyEdit) ||
    (activeTab === "product" && canProductEdit) ||
    (activeTab === "numbering" && canNumberingEdit);

  const { data: apiResponse, isLoading, refetch } = useGetSystemSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] =
    useUpdateSystemSettingsMutation();

  const settings = apiResponse?.data || {};
  const examples = apiResponse?.examples || {};

  // Company Settings State
  const [companyName, setCompanyName] = useState("");
  const [address, setAddress] = useState("");
  const [hotline, setHotline] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [certificateFooter, setCertificateFooter] = useState("");

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [sealFile, setSealFile] = useState(null);
  const [sealPreview, setSealPreview] = useState("");

  // Product Settings State (Enable/Disable Toggles)
  const [enableMotor, setEnableMotor] = useState(true);
  const [enableOmp, setEnableOmp] = useState(true);
  const [enablePa, setEnablePa] = useState(true);

  // Unified Proposal Initial Prefix (e.g. RIPLC/KAK) & Format Pattern
  const [proposalInitialPrefix, setProposalInitialPrefix] =
    useState("RIPLC/KAK");
  const [proposalFormat, setProposalFormat] = useState(
    "{PREFIX}/{polici}/{TYPE}/{SEQ:7}",
  );

  const [policyPrefix, setPolicyPrefix] = useState("POL");
  const [policyFormat, setPolicyFormat] = useState("POL-{YEAR}-{SEQ:5}");

  // Certificate Numbering Settings
  const [certPrefix, setCertPrefix] = useState("RIPLC");
  const [certFormat, setCertFormat] = useState(
    "RIPLC/KAK/{polici}/{TYPE}/CERT-{SEQ:5}",
  );
  const [companyCode, setCompanyCode] = useState("RIPLC");

  const [claimPrefix, setClaimPrefix] = useState("CLM");
  const [claimFormat, setClaimFormat] = useState("CLM-{YEAR}-{SEQ:5}");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (apiResponse?.data) {
      // Company
      setCompanyName(settings.company_name || "");
      setAddress(settings.address || "");
      setHotline(settings.hotline || "");
      setEmail(settings.email || "");
      setWebsite(settings.website || "");
      setCertificateFooter(settings.certificate_footer || "");
      if (settings.logo) setLogoPreview(settings.logo);
      if (settings.signature_seal_image)
        setSealPreview(settings.signature_seal_image);

      // Product Toggles
      setEnableMotor(settings.enable_motor_insurance !== "false");
      setEnableOmp(settings.enable_omp_insurance !== "false");
      setEnablePa(settings.enable_pa_insurance !== "false");

      // Unified Proposal Initial Prefix & Format
      const pPrefix =
        settings.proposal_number_prefix &&
        settings.proposal_number_prefix !== "PROP"
          ? settings.proposal_number_prefix
          : settings.motor_proposal_number_prefix
            ? settings.motor_proposal_number_prefix
                .split("/")
                .slice(0, 2)
                .join("/")
            : "RIPLC/KAK";
      setProposalInitialPrefix(pPrefix || "RIPLC/KAK");
      setProposalFormat(
        settings.proposal_number_format &&
          settings.proposal_number_format !== "PROP-{YEAR}-{SEQ:5}"
          ? settings.proposal_number_format
          : "{PREFIX}/{polici}/{TYPE}/{SEQ:7}",
      );

      setPolicyPrefix(settings.policy_number_prefix || "POL");
      setPolicyFormat(settings.policy_number_format || "POL-{YEAR}-{SEQ:5}");

      const fmt =
        settings.certificate_number_format ||
        settings.motor_certificate_number_format ||
        "RIPLC/KAK/{polici}/{TYPE}/CERT-{SEQ:5}";
      const comp =
        settings.motor_cert_company_code ||
        settings.certificate_number_prefix ||
        "RIPLC";
      setCertPrefix(comp);
      setCompanyCode(comp);
      setCertFormat(fmt);

      setClaimPrefix(settings.claim_number_prefix || "CLM");
      setClaimFormat(settings.claim_number_format || "CLM-{YEAR}-{SEQ:5}");
    }
  }, [apiResponse]);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSealChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSealFile(file);
      setSealPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");

    const formData = new FormData();
    // Company
    formData.append("company_name", companyName);
    formData.append("address", address);
    formData.append("hotline", hotline);
    formData.append("email", email);
    formData.append("website", website);
    formData.append("certificate_footer", certificateFooter);

    if (logoFile) formData.append("logo", logoFile);
    if (sealFile) formData.append("signature_seal_image", sealFile);

    // Products
    formData.append("enable_motor_insurance", enableMotor ? "true" : "false");
    formData.append("enable_omp_insurance", enableOmp ? "true" : "false");
    formData.append("enable_pa_insurance", enablePa ? "true" : "false");

    // Unified Proposal Numbering
    const cleanPrefix = (proposalInitialPrefix || "RIPLC/KAK")
      .trim()
      .replace(/\/+$/, "");
    const cleanProposalFormat = (
      proposalFormat || "{PREFIX}/{polici}/{TYPE}/{SEQ:7}"
    ).trim();
    formData.append("proposal_number_prefix", cleanPrefix);
    formData.append("proposal_number_format", cleanProposalFormat);
    formData.append("motor_proposal_number_prefix", `${cleanPrefix}/MV/`);
    formData.append("pa_proposal_number_prefix", `${cleanPrefix}/PAP/`);
    formData.append("omp_proposal_number_prefix", `${cleanPrefix}/OMP/`);

    formData.append("policy_number_prefix", policyPrefix);
    formData.append("policy_number_format", policyFormat);

    formData.append("certificate_number_prefix", companyCode);
    formData.append("certificate_number_format", certFormat);
    formData.append("motor_certificate_number_prefix", companyCode);
    formData.append("motor_certificate_number_format", certFormat);
    formData.append("motor_cert_company_code", companyCode);

    formData.append("claim_number_prefix", claimPrefix);
    formData.append("claim_number_format", claimFormat);

    try {
      await updateSettings(formData).unwrap();
      setSuccessMessage("System configuration settings updated successfully!");
      refetch();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      console.error("Failed to save system settings:", err);
    }
  };

  // Helper function for local live example preview calculation
  const getPreviewExample = (prefix, format, sampleNum = 1, extra = {}) => {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, "0");
    const rawPolicy = extra.policy || extra.polici || "MV";
    const policyCode =
      rawPolicy === "PA" || rawPolicy === "PAP"
        ? "PAP"
        : rawPolicy === "OMP"
          ? "OMP"
          : "MV";
    let res = (format || "")
      .replace(/{YEAR}/gi, year)
      .replace(/{MONTH}/gi, month)
      .replace(/{PREFIX}/gi, prefix || "")
      .replace(/{INITIAL}/gi, prefix || "")
      .replace(/{COMPANY}/gi, extra.company || companyCode || prefix || "RIPLC")
      .replace(/{BRANCH}/gi, extra.branch || "KAK")
      .replace(/{policy}/gi, policyCode)
      .replace(/{polici}/gi, policyCode)
      .replace(/{dept}/gi, policyCode);

    if (res.includes("/MV/") && policyCode !== "MV") {
      res = res.replace("/MV/", `/${policyCode}/`);
    }

    // Type: PV, CV (omp and PAP will not generate these)
    const isNoTypePolicy = policyCode === "PAP" || policyCode === "OMP";
    const typeVal = isNoTypePolicy ? "" : extra.type || "";

    if (typeVal) {
      res = res.replace(/{TYPE}/gi, typeVal);
    } else {
      res = res
        .replace(/\/\{TYPE\}\//gi, "/")
        .replace(/\/\{TYPE\}/gi, "")
        .replace(/\{TYPE\}\//gi, "")
        .replace(/{TYPE}/gi, "");
    }

    if (/{SEQ(?::(\d+))?}/i.test(res)) {
      res = res.replace(/{SEQ(?::(\d+))?}/i, (_, len) => {
        const padLen = len ? parseInt(len) : 0;
        return padLen > 0
          ? String(sampleNum).padStart(padLen, "0")
          : String(sampleNum);
      });
    } else {
      const delimiter = res.endsWith("/") ? "" : "-";
      res += `${delimiter}${String(sampleNum).padStart(5, "0")}`;
    }
    return res.replace(/(?<!:)\/\/+/g, "/");
  };

  if (isAuthLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="text-sm text-slate-500 font-semibold">
          Loading settings...
        </span>
      </div>
    );
  }

  if (!canCompanyView && !canProductView && !canNumberingView) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto pb-12 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-3 max-w-lg mx-auto mt-12 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center font-bold">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            Access Restricted
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            You do not have permission to view System Settings. Please contact
            your administrator.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Standard Corporate Page Header */}
      <PageHeader
        title="System Settings"
        description="Configure corporate entity identity, insurance product toggles, and document numbering sequence formats."
        actions={
          <button
            onClick={refetch}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-300 rounded text-xs font-medium text-gray-700 shadow-xs cursor-pointer transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-blue-600" : ""}`}
            />
            <span>Reload Settings</span>
          </button>
        }
      />

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Configuration Tabs Header */}
      <div className="flex items-center gap-2 border-b border-gray-200 bg-white p-2 rounded-lg shadow-xs">
        {canCompanyView && (
          <button
            type="button"
            onClick={() => handleTabChange("company")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer ${
              activeTab === "company"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>A. Company Settings</span>
          </button>
        )}

        {canProductView && (
          <button
            type="button"
            onClick={() => handleTabChange("product")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer ${
              activeTab === "product"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>B. Product Settings</span>
          </button>
        )}

        {canNumberingView && (
          <button
            type="button"
            onClick={() => handleTabChange("numbering")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer ${
              activeTab === "numbering"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Hash className="w-4 h-4" />
            <span>C. Numbering Settings</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-xs text-gray-500 flex items-center justify-center gap-2 bg-white border border-gray-200 rounded-lg">
          <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
          <span>Loading system configuration...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* TAB 1: COMPANY SETTINGS */}
          {activeTab === "company" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-6 shadow-xs space-y-5">
                <h3 className="text-sm font-bold text-gray-900 border-b border-gray-200 pb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>Company Identity & Contact Configuration</span>
                </h3>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-gray-900 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="e.g. Republic Insurance PLC"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-500" />
                    <span>Head Office Address</span>
                  </label>
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-gray-900 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Full corporate street address..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-500" />
                      <span>Hotline / Phone</span>
                    </label>
                    <input
                      type="text"
                      value={hotline}
                      onChange={(e) => setHotline(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-gray-900 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="+880 2-48317777"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-gray-500" />
                      <span>Corporate Email</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-gray-900 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="info@republicinsurancebd.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-gray-500" />
                    <span>Website URL</span>
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-gray-900 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="https://republicinsurancebd.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-gray-500" />
                    <span>Certificate Footer Notice</span>
                  </label>
                  <textarea
                    rows={3}
                    value={certificateFooter}
                    onChange={(e) => setCertificateFooter(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-gray-900 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Notice printed at bottom of policy certificates..."
                  />
                </div>
              </div>

              {/* Logo & Seal Upload Side Panel */}
              <div className="space-y-6">
                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-blue-600" />
                    <span>Company Logo</span>
                  </h4>

                  <div className="p-4 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-center space-y-3">
                    {logoPreview ? (
                      <div className="flex justify-center">
                        <img
                          src={logoPreview}
                          alt="Company Logo Preview"
                          className="max-h-24 object-contain rounded border border-gray-200 bg-white p-2"
                        />
                      </div>
                    ) : (
                      <div className="p-4 text-gray-400 text-xs">
                        No Logo Uploaded
                      </div>
                    )}

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Logo File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-indigo-600" />
                    <span>Signature / Seal Image</span>
                  </h4>

                  <div className="p-4 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-center space-y-3">
                    {sealPreview ? (
                      <div className="flex justify-center">
                        <img
                          src={sealPreview}
                          alt="Official Seal Preview"
                          className="max-h-24 object-contain rounded border border-gray-200 bg-white p-2"
                        />
                      </div>
                    ) : (
                      <div className="p-4 text-gray-400 text-xs">
                        No Seal Uploaded
                      </div>
                    )}

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Seal Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSealChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCT SETTINGS (ENABLE/DISABLE) */}
          {activeTab === "product" && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-xs space-y-6">
              <h3 className="text-sm font-bold text-gray-900 border-b border-gray-200 pb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Insurance Product Enable/Disable Configuration</span>
              </h3>

              <div className="space-y-4 max-w-2xl">
                {/* Motor Insurance Toggle */}
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">
                      Motor Insurance
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Comprehensive & Act Only Vehicle Coverages
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableMotor}
                      onChange={(e) => setEnableMotor(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Overseas Mediclaim OMP Toggle */}
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">
                      Overseas Mediclaim (OMP)
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      International Travel Medical Policies
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableOmp}
                      onChange={(e) => setEnableOmp(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Personal Accident PA Toggle */}
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">
                      Personal Accident (PA)
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Individual & Group Accidental Protection
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enablePa}
                      onChange={(e) => setEnablePa(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NUMBERING SETTINGS (PREFIXES & FORMATS) */}
          {activeTab === "numbering" && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Hash className="w-4 h-4 text-blue-600" />
                  <span>Document Sequence Numbering Formats</span>
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>
                    Tokens: <strong>{"{YEAR}"}</strong>,{" "}
                    <strong>{"{MONTH}"}</strong>, <strong>{"{SEQ:5}"}</strong>,{" "}
                    <strong>{"{COMPANY}"}</strong>,{" "}
                    <strong>{"{polici}"}</strong>, <strong>{"{TYPE}"}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Unified Proposal Sequence Numbering */}
                <div className="col-span-1 md:col-span-2 p-5 border border-blue-200 rounded-xl space-y-4 bg-gradient-to-br from-blue-50/40 via-white to-indigo-50/30 shadow-xs">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <span>Proposal Sequence Numbering</span>
                        <span className="text-2xs bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full border border-blue-200">
                          Unified
                        </span>
                      </h4>
                      <p className="text-2xs text-gray-500 mt-0.5">
                        Base initial prefix for all proposals. Department and
                        vehicle usage are dynamically generated on policy
                        creation.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50 px-3 py-1 rounded-md border border-blue-200 font-mono font-bold">
                      <span>Base Prefix:</span>
                      <span>
                        {(proposalInitialPrefix || "RIPLC/KAK")
                          .trim()
                          .replace(/\/+$/, "")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <label className="block text-2xs font-bold text-gray-700 mb-1">
                        Initial Prefix{" "}
                        <span className="text-gray-400 font-normal">
                          (Company / Branch)
                        </span>
                      </label>
                      <input
                        type="text"
                        value={proposalInitialPrefix}
                        onChange={(e) =>
                          setProposalInitialPrefix(e.target.value)
                        }
                        placeholder="RIPLC/KAK"
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none shadow-xs"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-2xs font-bold text-gray-700 mb-1">
                        Format Pattern{" "}
                        <span className="text-gray-400 font-normal">
                          (Tokens: {"{PREFIX}"}, {"{polici}"}, {"{TYPE}"},{" "}
                          {"{SEQ:7}"})
                        </span>
                      </label>
                      <input
                        type="text"
                        value={proposalFormat}
                        onChange={(e) => setProposalFormat(e.target.value)}
                        placeholder="{PREFIX}/{polici}/{TYPE}/{SEQ:7}"
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none shadow-xs"
                      />
                    </div>
                  </div>

                  {/* Auto-Generated Variations Previews */}
                  <div className="pt-1">
                    <label className="block text-2xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Auto-Generated Proposal Variations on Creation
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {/* Motor Private */}
                      <div className="bg-white border border-blue-200 rounded-lg p-3 shadow-2xs hover:border-blue-300 transition-all">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-2xs font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                            Motor (Private)
                          </span>
                          <span className="text-2xs font-mono text-gray-400">
                            MV / PV
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-gray-900 break-all select-all">
                          {getPreviewExample(
                            proposalInitialPrefix,
                            proposalFormat,
                            1,
                            { policy: "MV", type: "PV" },
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 mt-1 block">
                          Private Use vehicle
                        </span>
                      </div>

                      {/* Motor Commercial */}
                      <div className="bg-white border border-amber-200 rounded-lg p-3 shadow-2xs hover:border-amber-300 transition-all">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-2xs font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                            Motor (Commercial)
                          </span>
                          <span className="text-2xs font-mono text-gray-400">
                            MV / CV
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-gray-900 break-all select-all">
                          {getPreviewExample(
                            proposalInitialPrefix,
                            proposalFormat,
                            1,
                            { policy: "MV", type: "CV" },
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 mt-1 block">
                          Commercial Use vehicle
                        </span>
                      </div>

                      {/* Personal Accident */}
                      <div className="bg-white border border-indigo-200 rounded-lg p-3 shadow-2xs hover:border-indigo-300 transition-all">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-2xs font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                            Personal Accident
                          </span>
                          <span className="text-2xs font-mono text-gray-400">
                            PAP
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-gray-900 break-all select-all">
                          {getPreviewExample(
                            proposalInitialPrefix,
                            proposalFormat,
                            1,
                            { policy: "PAP", type: "" },
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 mt-1 block">
                          PA policy proposal
                        </span>
                      </div>

                      {/* Overseas Mediclaim */}
                      <div className="bg-white border border-teal-200 rounded-lg p-3 shadow-2xs hover:border-teal-300 transition-all">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-2xs font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                            Overseas Mediclaim
                          </span>
                          <span className="text-2xs font-mono text-gray-400">
                            OMP
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-gray-900 break-all select-all">
                          {getPreviewExample(
                            proposalInitialPrefix,
                            proposalFormat,
                            1,
                            { policy: "OMP", type: "" },
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 mt-1 block">
                          OMP policy proposal
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Policy Number Settings */}
                {/* <div className="p-4 border border-gray-200 rounded-lg space-y-3 bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-900">
                      Policy Number
                    </h4>
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      Example:{" "}
                      {examples.policy ||
                        getPreviewExample(policyPrefix, policyFormat)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-2xs font-bold text-gray-600 mb-1">
                        Prefix
                      </label>
                      <input
                        type="text"
                        value={policyPrefix}
                        onChange={(e) => setPolicyPrefix(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded text-xs font-mono text-gray-900 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-2xs font-bold text-gray-600 mb-1">
                        Format Pattern
                      </label>
                      <input
                        type="text"
                        value={policyFormat}
                        onChange={(e) => setPolicyFormat(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded text-xs font-mono text-gray-900 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>
                </div> */}

                {/* Certificate Number Settings */}
                <div className="p-4 border border-gray-200 rounded-lg space-y-3 bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                        <span>Certificate Number</span>
                        <span className="text-2xs bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded border border-blue-200">
                          Configurable
                        </span>
                      </h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        Supports flexible tokens such as{" "}
                        <code className="text-gray-700 font-mono font-semibold">
                          RIPLC/KAK/{"{polici}"}/{"{TYPE}"}/CERT-{"{SEQ:5}"}
                        </code>{" "}
                        or{" "}
                        <code className="text-gray-700 font-mono font-semibold">
                          RIPLC/KAK/{"{TYPE}"}/{"{polici}"}/CERT-{"{SEQ:5}"}
                        </code>
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      Example:{" "}
                      {getPreviewExample(companyCode, certFormat, 31, {
                        policy: "MV",
                        type: "PV",
                      })}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-2xs font-bold text-gray-600 mb-1">
                        Company Code
                      </label>
                      <input
                        type="text"
                        value={companyCode}
                        onChange={(e) => setCompanyCode(e.target.value)}
                        placeholder="RIPLC"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded text-xs font-mono text-gray-900 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-2xs font-bold text-gray-600 mb-1">
                        Format Pattern
                      </label>
                      <input
                        type="text"
                        value={certFormat}
                        onChange={(e) => setCertFormat(e.target.value)}
                        placeholder="RIPLC/KAK/{polici}/{TYPE}/CERT-{SEQ:5}"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded text-xs font-mono text-gray-900 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] text-gray-500">
                    <span className="font-semibold text-gray-600">
                      Policy Previews:
                    </span>
                    <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200 font-mono">
                      Motor (PV):{" "}
                      {getPreviewExample(companyCode, certFormat, 31, {
                        policy: "MV",
                        type: "PV",
                      })}
                    </span>
                    <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-200 font-mono">
                      Motor (CV):{" "}
                      {getPreviewExample(companyCode, certFormat, 31, {
                        policy: "MV",
                        type: "CV",
                      })}
                    </span>
                    <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200 font-mono">
                      OMP:{" "}
                      {getPreviewExample(companyCode, certFormat, 31, {
                        policy: "OMP",
                        type: "",
                      })}
                    </span>
                    <span className="px-1.5 py-0.5 bg-purple-50 text-purple-700 rounded border border-purple-200 font-mono">
                      PA:{" "}
                      {getPreviewExample(companyCode, certFormat, 31, {
                        policy: "PAP",
                        type: "",
                      })}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Tokens:{" "}
                    <code className="text-gray-600 font-mono font-bold">
                      {"{COMPANY}"}
                    </code>
                    ,{" "}
                    <code className="text-gray-600 font-mono font-bold">
                      {"{polici}"}
                    </code>{" "}
                    (MV/PAP/OMP),{" "}
                    <code className="text-gray-600 font-mono font-bold">
                      {"{TYPE}"}
                    </code>{" "}
                    (PV/CV, omitted for OMP/PAP),{" "}
                    <code className="text-gray-600 font-mono font-bold">
                      {"{SEQ:5}"}
                    </code>
                    ,{" "}
                    <code className="text-gray-600 font-mono font-bold">
                      {"{MONTH}"}
                    </code>
                    ,{" "}
                    <code className="text-gray-600 font-mono font-bold">
                      {"{YEAR}"}
                    </code>
                  </div>
                </div>

                {/* Claim Number Settings */}
                <div className="p-4 border border-gray-200 rounded-lg space-y-3 bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-900">
                      Claim Number
                    </h4>
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      Example:{" "}
                      {examples.claim ||
                        getPreviewExample(claimPrefix, claimFormat)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-2xs font-bold text-gray-600 mb-1">
                        Prefix
                      </label>
                      <input
                        type="text"
                        value={claimPrefix}
                        onChange={(e) => setClaimPrefix(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded text-xs font-mono text-gray-900 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-2xs font-bold text-gray-600 mb-1">
                        Format Pattern
                      </label>
                      <input
                        type="text"
                        value={claimFormat}
                        onChange={(e) => setClaimFormat(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded text-xs font-mono text-gray-900 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Persistent Save Button Bar */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-gray-500">
              {!canEditCurrentTab
                ? "View-Only Mode: You do not have permission to edit the active tab settings."
                : "Changes apply system-wide across all insurance underwriting models."}
            </span>

            {canEditCurrentTab ? (
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                {isSaving ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>
                  {isSaving
                    ? "Saving Configuration..."
                    : "Save All Configuration"}
                </span>
              </button>
            ) : (
              <div className="px-4 py-2 bg-slate-100 text-slate-500 rounded text-xs font-bold border border-slate-200">
                Read-Only (No Edit Permission)
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

export default function SystemSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Loading settings...</div>
      }
    >
      <SystemSettingsContent />
    </Suspense>
  );
}
