"use client";

import { useAdmin } from "@/store/AdminContext";

export function getFeatureFromPath(pathname) {
  if (!pathname) return null;
  const clean = pathname.replace(/^\/+|\/+$/g, "");

  // Tariff Setup - Motor
  if (clean.includes("motor-setup/tariff-types")) return "motor_tariff_types";
  if (clean.includes("motor-setup/tariff-groups")) return "motor_tariff_groups";
  if (clean.includes("motor-setup/class-sub-types"))
    return "motor_class_sub_types";
  if (clean.includes("motor-setup/tariffs")) return "motor_tariffs";
  if (clean.includes("motor-setup/vehicle-usages"))
    return "motor_vehicle_usages";
  if (clean.includes("motor-setup/comprehensive-liability-configs"))
    return "motor_comprehensive_liability_configs";

  // Tariff Setup - OMP
  if (clean.includes("omp-setup/age-bands")) return "omp_age_bands";
  if (clean.includes("omp-setup/country-options")) return "omp_country_options";
  if (clean.includes("omp-setup/plan-options")) return "omp_plan_options";
  if (clean.includes("omp-setup/policy-types")) return "omp_policy_types";
  if (clean.includes("omp-setup/tariffs")) return "omp_tariffs";
  if (clean.includes("omp-setup/claim-form")) return "omp_claim_form";

  // Tariff Setup - PA
  if (clean.includes("pa-setup/occupations")) return "pa_occupations";
  if (clean.includes("pa-setup/table-types")) return "pa_table_types";
  if (clean.includes("pa-setup/tariffs")) return "pa_tariffs";

  // User Management
  if (clean.includes("setup/departments")) return "departments";
  if (clean.includes("setup/designations")) return "designations";
  if (clean === "users" || clean.startsWith("users/")) return "users";
  if (clean.includes("setup/roles")) return "roles";
  if (clean.includes("setup/role-delegations")) return "role_delegations";

  // Other modules
  if (clean.includes("setup/uw-clients")) return "clients";
  if (clean.includes("underwriting/motor-vehicle")) return "motor";
  if (clean.includes("underwriting/omp")) return "omp";
  if (clean.includes("underwriting/personal-accident")) return "pa";
  if (clean.includes("claims")) return "claims";
  if (clean.includes("product-features")) return "product_features";
  if (clean.includes("advertisements")) return "advertisements";
  if (clean.includes("setup/system-settings")) return "company_settings";
  if (clean.includes("reports")) return "reports";
  if (clean === "dashboard") return "dashboard";

  return null;
}

export function usePermission() {
  const { can, isSuperAdmin, state } = useAdmin();

  return {
    can: can || (() => true),
    isSuperAdmin: Boolean(isSuperAdmin),
    permissions: state?.currentUser?.permissions || [],
    currentUser: state?.currentUser,
    isLoading: Boolean(state?.isLoading),
    getFeatureFromPath,
  };
}

export default usePermission;
