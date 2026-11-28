// Action badges for permission pill rendering
export const ACTION_BADGES = {
  View: "bg-sky-50 text-sky-700 border-sky-200",
  Create: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Edit: "bg-amber-50 text-amber-700 border-amber-200",
  Delete: "bg-rose-50 text-rose-700 border-rose-200",
  Manage: "bg-purple-50 text-purple-700 border-purple-200",
};

// Human-friendly title, action category, and description for each permission key
export const PERMISSION_METADATA = {
  // Dashboard
  "dashboard.view": {
    title: "View Dashboard",
    action: "View",
    description: "Access executive summary metrics, policy charts, and recent activity",
  },

  // Underwriting: Motor
  "motor.view": {
    title: "View Motor Policies",
    action: "View",
    description: "Browse and inspect motor insurance policies and proposals",
  },
  "motor.create": {
    title: "Create Motor Policy",
    action: "Create",
    description: "Register new motor vehicles, calculate premiums, and issue proposals",
  },
  "motor.edit": {
    title: "Edit Motor Policy",
    action: "Edit",
    description: "Update vehicle details, coverage options, and recalculate premiums",
  },
  "motor.delete": {
    title: "Delete Motor Policy",
    action: "Delete",
    description: "Cancel or remove motor proposals and draft policies",
  },

  // Underwriting: OMP
  "omp.view": {
    title: "View OMP Policies",
    action: "View",
    description: "Browse overseas mediclaim policies and traveler records",
  },
  "omp.create": {
    title: "Create OMP Policy",
    action: "Create",
    description: "Create new overseas travel medical insurance proposals",
  },
  "omp.edit": {
    title: "Edit OMP Policy",
    action: "Edit",
    description: "Update traveler itinerary, insured members, and plan options",
  },
  "omp.delete": {
    title: "Delete OMP Policy",
    action: "Delete",
    description: "Cancel or remove overseas mediclaim proposals",
  },

  // Underwriting: PA
  "pa.view": {
    title: "View PA Policies",
    action: "View",
    description: "Browse personal accident insurance policies and proposals",
  },
  "pa.create": {
    title: "Create PA Policy",
    action: "Create",
    description: "Create new personal accident insurance proposals",
  },
  "pa.edit": {
    title: "Edit PA Policy",
    action: "Edit",
    description: "Update occupation risks, sum insured, and beneficiary details",
  },
  "pa.delete": {
    title: "Delete PA Policy",
    action: "Delete",
    description: "Cancel or remove personal accident proposals",
  },

  // Claims
  "claims.view": {
    title: "View Claims",
    action: "View",
    description: "Inspect filed insurance claims, claimant details, and settlement logs",
  },
  "claims.create": {
    title: "File New Claim",
    action: "Create",
    description: "Submit and register newly reported incident or loss claims",
  },
  "claims.edit": {
    title: "Process Claim",
    action: "Edit",
    description: "Update claim assessment, survey details, and settlement status",
  },
  "claims.delete": {
    title: "Delete Claim",
    action: "Delete",
    description: "Permanently delete or void claim records",
  },

  // Product Features
  "product_features.view": {
    title: "View Product Features",
    action: "View",
    description: "View promotional highlights and insurance feature lists",
  },
  "product_features.edit": {
    title: "Edit Product Features",
    action: "Edit",
    description: "Update feature descriptions and toggle active display status",
  },

  // Advertisements
  "advertisements.view": {
    title: "View Advertisements",
    action: "View",
    description: "View promotional marketing banners and campaigns",
  },
  "advertisements.create": {
    title: "Add Advertisement",
    action: "Create",
    description: "Upload and publish new promotional banners and links",
  },
  "advertisements.edit": {
    title: "Edit Advertisement",
    action: "Edit",
    description: "Update banner image, link URL, or active schedule",
  },
  "advertisements.delete": {
    title: "Delete Advertisement",
    action: "Delete",
    description: "Remove promotional banners from public portal",
  },

  // Notification Setup
  "global_notifications.view": {
    title: "View Notifications",
    action: "View",
    description: "Browse broadcast notification schedules and history",
  },
  "global_notifications.create": {
    title: "Create Notification",
    action: "Create",
    description: "Compose new broadcast notification campaigns",
  },
  "global_notifications.edit": {
    title: "Edit Notification",
    action: "Edit",
    description: "Update notification message, target category, and status",
  },
  "global_notifications.delete": {
    title: "Delete Notification",
    action: "Delete",
    description: "Delete draft or scheduled broadcast notifications",
  },
  "global_notifications.push": {
    title: "Push Broadcast",
    action: "Manage",
    description: "Push notifications to subscribed user mobile devices",
  },

  // Users
  "users.view": {
    title: "View Users",
    action: "View",
    description: "Browse staff user accounts, emails, and assigned roles",
  },
  "users.create": {
    title: "Create User",
    action: "Create",
    description: "Register new staff accounts and set initial credentials",
  },
  "users.edit": {
    title: "Edit User",
    action: "Edit",
    description: "Modify user profiles, assign roles, and update active status",
  },
  "users.delete": {
    title: "Delete User",
    action: "Delete",
    description: "Deactivate or remove staff accounts from the system",
  },

  // Departments
  "departments.view": {
    title: "View Departments",
    action: "View",
    description: "Browse company department organization structures",
  },
  "departments.create": {
    title: "Add Department",
    action: "Create",
    description: "Create new organizational department units",
  },
  "departments.edit": {
    title: "Edit Department",
    action: "Edit",
    description: "Update department names and descriptions",
  },
  "departments.delete": {
    title: "Delete Department",
    action: "Delete",
    description: "Remove department units from the directory",
  },

  // Designations
  "designations.view": {
    title: "View Designations",
    action: "View",
    description: "Browse employee designation titles and ranks",
  },
  "designations.create": {
    title: "Add Designation",
    action: "Create",
    description: "Add new employee job titles and hierarchy designations",
  },
  "designations.edit": {
    title: "Edit Designation",
    action: "Edit",
    description: "Update job title names and descriptions",
  },
  "designations.delete": {
    title: "Delete Designation",
    action: "Delete",
    description: "Remove designation titles from the directory",
  },

  // Roles & Permissions (Super Admin)
  "roles.view": {
    title: "View Roles",
    action: "View",
    description: "Inspect security roles and their assigned permission matrices",
  },
  "roles.manage": {
    title: "Manage Roles",
    action: "Manage",
    description: "Create custom roles and modify granular security permissions",
  },
  "role_delegations.view": {
    title: "View Delegations",
    action: "View",
    description: "View role assignment delegation rules across staff ranks",
  },
  "role_delegations.manage": {
    title: "Manage Delegations",
    action: "Manage",
    description: "Configure which roles each managerial level is allowed to assign",
  },

  // Clients
  "clients.view": {
    title: "View Clients",
    action: "View",
    description: "Browse policyholder client database, contact information, and KYC",
  },

  // Motor Setup
  "motor_tariff_types.view": { title: "View Tariff Types", action: "View", description: "View motor tariff category classifications" },
  "motor_tariff_types.create": { title: "Add Tariff Type", action: "Create", description: "Create new motor tariff classification types" },
  "motor_tariff_types.edit": { title: "Edit Tariff Type", action: "Edit", description: "Update motor tariff category configurations" },
  "motor_tariff_types.delete": { title: "Delete Tariff Type", action: "Delete", description: "Remove motor tariff classification types" },

  "motor_tariff_groups.view": { title: "View Tariff Groups", action: "View", description: "View motor vehicle rate group categories" },
  "motor_tariff_groups.create": { title: "Add Tariff Group", action: "Create", description: "Add new vehicle grouping classifications" },
  "motor_tariff_groups.edit": { title: "Edit Tariff Group", action: "Edit", description: "Modify vehicle rate group definitions" },
  "motor_tariff_groups.delete": { title: "Delete Tariff Group", action: "Delete", description: "Remove vehicle grouping classifications" },

  "motor_class_sub_types.view": { title: "View Class Sub-Types", action: "View", description: "View vehicle class subtypes and categories" },
  "motor_class_sub_types.create": { title: "Add Class Sub-Type", action: "Create", description: "Add new motor vehicle sub-class definitions" },
  "motor_class_sub_types.edit": { title: "Edit Class Sub-Type", action: "Edit", description: "Modify vehicle class sub-types and rates" },
  "motor_class_sub_types.delete": { title: "Delete Class Sub-Type", action: "Delete", description: "Remove motor vehicle sub-class definitions" },

  "motor_tariffs.view": { title: "View Motor Tariffs", action: "View", description: "Inspect calculated motor premium rates and rules" },
  "motor_tariffs.create": { title: "Add Motor Tariff", action: "Create", description: "Configure new motor tariff formulas and base rates" },
  "motor_tariffs.edit": { title: "Edit Motor Tariff", action: "Edit", description: "Update rate tables, percentages, and minimum premiums" },
  "motor_tariffs.delete": { title: "Delete Motor Tariff", action: "Delete", description: "Remove motor tariff calculation rules" },

  "motor_vehicle_usages.view": { title: "View Vehicle Usages", action: "View", description: "Browse commercial vs private vehicle usage rules" },
  "motor_vehicle_usages.create": { title: "Add Vehicle Usage", action: "Create", description: "Add new vehicle usage classifications" },
  "motor_vehicle_usages.edit": { title: "Edit Vehicle Usage", action: "Edit", description: "Modify vehicle usage terms and risk factors" },
  "motor_vehicle_usages.delete": { title: "Delete Vehicle Usage", action: "Delete", description: "Remove vehicle usage classifications" },

  "motor_comprehensive_liability_configs.view": { title: "View Comp & Liability", action: "View", description: "View comprehensive & third-party liability rules" },
  "motor_comprehensive_liability_configs.create": { title: "Add Comp & Liability", action: "Create", description: "Create new comprehensive & liability rules" },
  "motor_comprehensive_liability_configs.edit": { title: "Edit Comp & Liability", action: "Edit", description: "Modify liability limits, excess, and clauses" },
  "motor_comprehensive_liability_configs.delete": { title: "Delete Comp & Liability", action: "Delete", description: "Remove liability configuration templates" },

  // OMP Setup
  "omp_age_bands.view": { title: "View Age Bands", action: "View", description: "Browse traveler age group classifications" },
  "omp_age_bands.create": { title: "Add Age Band", action: "Create", description: "Add new traveler age bracket ranges" },
  "omp_age_bands.edit": { title: "Edit Age Band", action: "Edit", description: "Update traveler age brackets and risk ratings" },
  "omp_age_bands.delete": { title: "Delete Age Band", action: "Delete", description: "Remove traveler age bracket classifications" },

  "omp_country_options.view": { title: "View Countries", action: "View", description: "Browse supported travel destination countries" },
  "omp_country_options.create": { title: "Add Country", action: "Create", description: "Add new countries or Schengen travel zones" },
  "omp_country_options.edit": { title: "Edit Country", action: "Edit", description: "Update travel country details and risk levels" },
  "omp_country_options.delete": { title: "Delete Country", action: "Delete", description: "Remove country destination options" },

  "omp_plan_options.view": { title: "View Plan Options", action: "View", description: "View travel medical coverage tier plans" },
  "omp_plan_options.create": { title: "Add Plan Option", action: "Create", description: "Create new overseas medical coverage tiers" },
  "omp_plan_options.edit": { title: "Edit Plan Option", action: "Edit", description: "Update coverage limits and deductible terms" },
  "omp_plan_options.delete": { title: "Delete Plan Option", action: "Delete", description: "Remove overseas travel coverage plans" },

  "omp_policy_types.view": { title: "View Policy Types", action: "View", description: "View individual, family, and annual policy categories" },
  "omp_policy_types.create": { title: "Add Policy Type", action: "Create", description: "Add new OMP policy categories" },
  "omp_policy_types.edit": { title: "Edit Policy Type", action: "Edit", description: "Update OMP policy terms and validation criteria" },
  "omp_policy_types.delete": { title: "Delete Policy Type", action: "Delete", description: "Remove OMP policy category options" },

  "omp_tariffs.view": { title: "View OMP Tariffs", action: "View", description: "View overseas mediclaim rate and premium tables" },
  "omp_tariffs.create": { title: "Add OMP Tariff", action: "Create", description: "Define new travel duration rate tables" },
  "omp_tariffs.edit": { title: "Edit OMP Tariff", action: "Edit", description: "Update medical premium rates and duration scales" },
  "omp_tariffs.delete": { title: "Delete OMP Tariff", action: "Delete", description: "Remove overseas mediclaim tariff tables" },

  "omp_claim_form.view": { title: "View Claim Form Setup", action: "View", description: "View overseas claim form fields and questions" },
  "omp_claim_form.create": { title: "Add Claim Form Field", action: "Create", description: "Add new verification questions to claim forms" },
  "omp_claim_form.edit": { title: "Edit Claim Form Field", action: "Edit", description: "Update claim questionnaire requirements" },
  "omp_claim_form.delete": { title: "Delete Claim Form Field", action: "Delete", description: "Remove questionnaire fields from claim forms" },

  // PA Setup
  "pa_occupations.view": { title: "View Occupations", action: "View", description: "Browse occupational hazard classes and risk ratings" },
  "pa_occupations.create": { title: "Add Occupation", action: "Create", description: "Add new profession job risk classifications" },
  "pa_occupations.edit": { title: "Edit Occupation", action: "Edit", description: "Update occupation danger classes and risk factors" },
  "pa_occupations.delete": { title: "Delete Occupation", action: "Delete", description: "Remove occupation hazard classifications" },

  "pa_table_types.view": { title: "View Table Types", action: "View", description: "View benefit table configurations (Table I / II / III)" },
  "pa_table_types.create": { title: "Add Table Type", action: "Create", description: "Add new compensation benefit table structures" },
  "pa_table_types.edit": { title: "Edit Table Type", action: "Edit", description: "Modify compensation scales and coverage terms" },
  "pa_table_types.delete": { title: "Delete Table Type", action: "Delete", description: "Remove personal accident table types" },

  "pa_tariffs.view": { title: "View PA Tariffs", action: "View", description: "Inspect personal accident premium rate tables" },
  "pa_tariffs.create": { title: "Add PA Tariff", action: "Create", description: "Define new PA base rates by occupation class" },
  "pa_tariffs.edit": { title: "Edit PA Tariff", action: "Edit", description: "Update accidental death and disability premium rates" },
  "pa_tariffs.delete": { title: "Delete PA Tariff", action: "Delete", description: "Remove personal accident rate tables" },

  // Reports Desk
  "reports.view": { title: "All Reports (Master)", action: "View", description: "Unrestricted access to all operational and financial reports" },
  "reports_proposal.view": { title: "Proposal Report", action: "View", description: "Access proposal volume, conversion, and underwriting logs" },
  "reports_collection.view": { title: "Premium Collection", action: "View", description: "View collected revenue, MR receipts, and bank reconciliations" },
  "reports_product.view": { title: "Product-Wise Business", action: "View", description: "Compare Motor, OMP, and PA business performance" },
  "reports_officer.view": { title: "Officer Performance", action: "View", description: "Monitor underwriter quotas, issuance, and officer stats" },
  "reports_payment.view": { title: "Payment Tracking", action: "View", description: "Track SSLCommerz gateway transactions vs manual deposits" },
  "reports_certificate.view": { title: "Certificates Feed", action: "View", description: "Audit trail of issued and active certificate documents" },
  "reports_renewal.view": { title: "Policy Renewals", action: "View", description: "Track expiring policies in 7, 15, and 30-day windows" },
  "reports_claim.view": { title: "Claim Settlement", action: "View", description: "Analyze claim loss ratios, settlements, and pending status" },
  "reports_customer.view": { title: "Customer Database", action: "View", description: "Access comprehensive policyholder directory and statistics" },
  "reports_tariff.view": { title: "Tariff Audit Trail", action: "View", description: "Audit trail of tariff modifications and rate adjustments" },

  // Settings
  "company_settings.view": { title: "View Company Info", action: "View", description: "View company contacts, address, and profile settings" },
  "company_settings.edit": { title: "Edit Company Info", action: "Edit", description: "Update company profile, phone numbers, logo, and seal" },
  "product_settings.view": { title: "View Product Settings", action: "View", description: "Check status of enabled insurance product lines" },
  "product_settings.edit": { title: "Edit Product Settings", action: "Edit", description: "Enable or disable Motor, OMP, or PA insurance modules" },
  "numbering_settings.view": { title: "View Numbering Settings", action: "View", description: "View policy, MR, and invoice numbering sequence formats" },
  "numbering_settings.edit": { title: "Edit Numbering Settings", action: "Edit", description: "Configure document prefixes, padding, and counter sequences" },
};

export function getPermissionInfo(perm) {
  const permName = perm?.name || "";
  if (PERMISSION_METADATA[permName]) {
    return PERMISSION_METADATA[permName];
  }

  // Fallback parsing
  const parts = permName.split(".");
  const feature = parts[0] || "";
  const action = parts[1] || "";
  const cleanFeature = feature
    .replace(/^(motor_|omp_|pa_)/i, "")
    .replace(/_/g, " ");

  const formattedAction = action ? action.charAt(0).toUpperCase() + action.slice(1) : "Access";
  const formattedFeature = cleanFeature
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const actionDescriptions = {
    view: `Can browse and inspect ${cleanFeature} records`,
    create: `Can add and create new ${cleanFeature} entries`,
    edit: `Can modify and update ${cleanFeature} details`,
    delete: `Can remove and delete ${cleanFeature} records`,
    manage: `Full management control over ${cleanFeature}`,
  };

  return {
    title: `${formattedAction} ${formattedFeature}`.trim(),
    action: formattedAction,
    description: actionDescriptions[action?.toLowerCase()] || `Permissions for ${cleanFeature || permName}`,
  };
}

// Sequence mirroring the sidebar navigation structure
export const SIDEBAR_GROUP_ORDER = {
  "Dashboard": 1,
  "Underwriting Desk": 2,
  "Claims Settlement": 3,
  "Product Features": 4,
  "Advertisements": 5,
  "Notification Setup": 5.5,
  "User Management": 6,
  "Clients Desk": 7,
  "Tariff Setup - Motor": 8,
  "Tariff Setup - OMP": 9,
  "Tariff Setup - PA": 10,
  "Reports Desk": 11,
  "Settings": 12,
};

export const PERMISSION_ITEM_ORDER = {
  // 1. Dashboard
  dashboard: 1,

  // 2. Underwriting
  motor: 10,
  omp: 11,
  pa: 12,

  // 3. Claims
  claims: 20,

  // 4. Product Features
  product_features: 30,

  // 5. Advertisements
  advertisements: 40,
  global_notifications: 45,

  // 6. User Management
  users: 50,
  departments: 51,
  designations: 52,
  roles: 53,
  role_delegations: 54,

  // 7. Clients
  clients: 60,

  // 8. Motor Setup
  motor_tariff_types: 70,
  motor_tariff_groups: 71,
  motor_class_sub_types: 72,
  motor_tariffs: 73,
  motor_vehicle_usages: 74,
  motor_comprehensive_liability_configs: 75,

  // 9. OMP Setup
  omp_age_bands: 80,
  omp_country_options: 81,
  omp_plan_options: 82,
  omp_policy_types: 83,
  omp_tariffs: 84,
  omp_claim_form: 85,

  // 10. PA Setup
  pa_occupations: 90,
  pa_table_types: 91,
  pa_tariffs: 92,

  // 11. Reports Desk
  reports: 100,
  reports_proposal: 101,
  reports_collection: 102,
  reports_product: 103,
  reports_officer: 104,
  reports_payment: 105,
  reports_certificate: 106,
  reports_renewal: 107,
  reports_claim: 108,
  reports_customer: 109,
  reports_tariff: 110,

  // 12. Settings
  company_settings: 120,
  product_settings: 121,
  numbering_settings: 122,
};

export const ACTION_ORDER = {
  view: 1,
  create: 2,
  edit: 3,
  delete: 4,
  manage: 5,
};

export function sortModulesBySidebar(rawModules) {
  return [...rawModules]
    .sort((a, b) => {
      const orderA = SIDEBAR_GROUP_ORDER[a.group] ?? 999;
      const orderB = SIDEBAR_GROUP_ORDER[b.group] ?? 999;
      if (orderA !== orderB) return orderA - orderB;
      return a.group.localeCompare(b.group);
    })
    .map((mod) => {
      const sortedPerms = [...(mod.permissions || [])].sort((a, b) => {
        const [featA, actA] = (a.name || "").split(".");
        const [featB, actB] = (b.name || "").split(".");

        const itemOrderA = PERMISSION_ITEM_ORDER[featA] ?? 999;
        const itemOrderB = PERMISSION_ITEM_ORDER[featB] ?? 999;
        if (itemOrderA !== itemOrderB) return itemOrderA - itemOrderB;

        const actionOrderA = ACTION_ORDER[actA?.toLowerCase()] ?? 99;
        const actionOrderB = ACTION_ORDER[actB?.toLowerCase()] ?? 99;
        return actionOrderA - actionOrderB;
      });

      return {
        ...mod,
        permissions: sortedPerms,
      };
    });
}
