"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  useGetOmpPolicyTypesQuery,
  useGetOmpPlanOptionsQuery,
  useGetOmpCountryOptionsQuery,
  useGetOmpInsuranceQuery,
  useCreateOmpInsuranceMutation,
  useUpdateOmpInsuranceMutation,
} from "./ompApi";
import { splitBillNo } from "@/components/form/fields/BillNoInput";

const OMP_DEFAULTS = {
  bill_no: "",
  status: "Pending Underwriting",
  mr_status: "",
  insured_name: "",
  dob: "",
  age: "",
  passport_no: "",
  passport_issue_date: "",
  passport_expiry_date: "",
  policy_type: "",
  country_of_visit: "",
  plan_type: "",
  sdate: "",
  edate: "",
  duration_days: "",
  insamt: "",
  include_dental: false,
  totprem: "",
  additional_loading: "",
  vat: "",
  total: "",
};

export function useOmpUnderwriting(id) {
  const router = useRouter();
  const isEditMode = !!id;

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeTab, setActiveTab] = useState("coverage");

  const formMethods = useForm({ defaultValues: OMP_DEFAULTS });
  const { reset, formState: { errors } } = formMethods;

  const { data: existingData, isLoading: isLoadingData, error: loadError } =
    useGetOmpInsuranceQuery(id, { skip: !id });
  const { data: policyTypesRes } = useGetOmpPolicyTypesQuery();
  const { data: planOptionsRes } = useGetOmpPlanOptionsQuery();
  const { data: countryOptionsRes } = useGetOmpCountryOptionsQuery();

  const [createOmpInsurance, { isLoading: isCreating }] = useCreateOmpInsuranceMutation();
  const [updateOmpInsurance, { isLoading: isUpdating }] = useUpdateOmpInsuranceMutation();

  const policyTypes = policyTypesRes?.data?.data ?? policyTypesRes?.data ?? [];
  const planOptions = planOptionsRes?.data?.data ?? planOptionsRes?.data ?? [];
  const countryOptions = countryOptionsRes?.data?.data ?? countryOptionsRes?.data ?? [];

  // Populate form when data loads
  useEffect(() => {
    if (existingData) {
      const record = existingData.data || existingData;
      reset({ ...OMP_DEFAULTS, ...record, include_dental: !!record.include_dental });
    }
  }, [existingData, reset]);

  const onSubmit = async (data) => {
    setErrorMessage("");
    setSaveSuccess(false);

    const billNoStr = String(data.bill_no || "").trim();
    const { seq: ompSeq } = splitBillNo(billNoStr);
    if (!billNoStr || billNoStr.endsWith("/") || !ompSeq || !ompSeq.trim()) {
      formMethods.setError("bill_no", {
        type: "manual",
        message: "Bill number is required to update underwriting.",
      });
      setErrorMessage("Please enter a valid bill number before updating.");
      return;
    }

    const sanitizedData = {
      ...data,
      include_dental: data.include_dental ? 1 : 0,
    };
    try {
      if (isEditMode) {
        await updateOmpInsurance({ id, data: sanitizedData }).unwrap();
      } else {
        await createOmpInsurance(sanitizedData).unwrap();
      }
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        router.push("/underwriting/omp");
      }, 1500);
    } catch (err) {
      if (err?.data?.errors) {
        Object.keys(err.data.errors).forEach((key) => {
          formMethods.setError(key, {
            type: "server",
            message: Array.isArray(err.data.errors[key]) ? err.data.errors[key][0] : err.data.errors[key],
          });
        });
      }
      setErrorMessage(err?.data?.message || err?.message || "Failed to save OMP proposal.");
    }
  };

  return {
    isEditMode,
    saveSuccess,
    errorMessage,
    activeTab,
    setActiveTab,
    isLoading: isLoadingData || isUpdating || isCreating,
    isLoadingData,
    loadError,
    underwritingData: existingData?.data || existingData,
    isSaving: isUpdating || isCreating,
    ...formMethods,
    errors,
    onSubmit,
    getOptionsForField: (field) => {
      if (field.name === "policy_type") return policyTypes;
      if (field.name === "plan_type") return planOptions;
      if (field.name === "country_of_visit") return countryOptions;
      return field.options || [];
    },
  };
}
