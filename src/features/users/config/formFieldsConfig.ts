export const getFormFieldsConfig = ({
  editingItem,
  departments = [],
  designations = [],
  assignableRoles = [],
  isCurrentUser = false,
  isSuperAdmin = false,
}: {
  editingItem?: any;
  departments?: any[];
  designations?: any[];
  assignableRoles?: string[];
  isCurrentUser?: boolean;
  isSuperAdmin?: boolean;
} = {}) => {
  const isEditing = Boolean(editingItem?.id);
  const isOwnAccount = Boolean(isCurrentUser && !isSuperAdmin);

  const deptOptions =
    departments.length > 0
      ? departments.map((d: any) => ({
          label: d.name,
          value: String(d.id),
        }))
      : undefined;

  const desigOptions =
    designations.length > 0
      ? designations.map((d: any) => ({
          label: d.department ? `${d.name} (${d.department.name})` : d.name,
          value: String(d.id),
        }))
      : undefined;

  return [
    {
      name: "name",
      label: "Full Name",
      type: "text",
      required: true,
      placeholder: "e.g. John Doe",
      colSpan: "col-span-12",
    },
    {
      name: "email",
      label: "Email Address",
      type: "text",
      required: true,
      placeholder: "user@republic.com",
      colSpan: "col-span-12 md:col-span-6",
    },
    {
      name: "password",
      label: isEditing ? "Change Password (Optional)" : "Password",
      type: "password",
      required: isEditing ? false : "Password is required for new accounts.",
      placeholder: isEditing ? "Leave blank to keep current" : "Min. 6 characters",
      colSpan: "col-span-12 md:col-span-6",
    },
    {
      name: "department_id",
      label: "Department",
      type: "select",
      endpoint: "/v1/departments?all=1",
      options: deptOptions,
      valueKey: "id",
      labelKey: "name",
      placeholder: "Select Department...",
      isSearchable: true,
      colSpan: "col-span-12 md:col-span-6",
    },
    {
      name: "designation_id",
      label: "Designation",
      type: "select",
      endpoint: "/v1/designations?all=1",
      options: desigOptions,
      valueKey: "id",
      labelKey: "name",
      placeholder: "Select Designation...",
      isSearchable: true,
      colSpan: "col-span-12 md:col-span-6",
    },
    {
      name: "role",
      label: "Assigned Role",
      type: "select",
      required: true,
      placeholder: "Select Role...",
      disabled: isOwnAccount,
      options: assignableRoles.map((r) => ({
        label: r.toUpperCase(),
        value: r,
      })),
      colSpan: "col-span-12 md:col-span-6",
    },
    {
      name: "status",
      label: "Account Status",
      type: "select",
      required: true,
      defaultValue: "active",
      disabled: isOwnAccount,
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
      colSpan: "col-span-12 md:col-span-6",
    },
  ];
};

export const transformUserSubmitData = (data: any, isEditing: boolean) => {
  const payload = { ...data };
  if (isEditing && !payload.password) {
    delete payload.password;
  }
  if (payload.role) {
    payload.roles = [payload.role];
  }
  if (payload.department_id) {
    payload.department_id = Number(payload.department_id);
  }
  if (payload.designation_id) {
    payload.designation_id = Number(payload.designation_id);
  }
  return payload;
};

export const transformUserEditData = (item: any) => {
  if (!item) return item;
  const initialRole =
    Array.isArray(item.role_names) && item.role_names.length > 0
      ? item.role_names[0]
      : Array.isArray(item.roles) && item.roles.length > 0
      ? item.roles[0]?.name || item.roles[0]
      : "";

  return {
    ...item,
    password: "",
    department_id: item.department_id ? String(item.department_id) : "",
    designation_id: item.designation_id ? String(item.designation_id) : "",
    status: item.status || "active",
    role: initialRole,
    roles: initialRole ? [initialRole] : [],
  };
};

export default getFormFieldsConfig;
