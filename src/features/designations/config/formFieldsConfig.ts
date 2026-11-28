export const formFieldsConfig = [
  {
    name: "department_id",
    label: "Department",
    type: "select",
    required: false,
    endpoint: "v1/departments?all=1",
    valueKey: "id",
    labelKey: "name",
    placeholder: "General (No Department)",
    isSearchable: true,
    colSpan: "col-span-12",
  },
  {
    name: "name",
    label: "Designation Title",
    type: "text",
    required: true,
    placeholder: "e.g. Senior Underwriter",
    colSpan: "col-span-12",
  },
  {
    name: "code",
    label: "Code",
    type: "text",
    required: false,
    placeholder: "e.g. SR_UW",
    colSpan: "col-span-12 md:col-span-6",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    defaultValue: "active",
    options: [
      { label: "Active", value: "active" },
      { label: "Inactive", value: "inactive" },
    ],
    colSpan: "col-span-12 md:col-span-6",
  },
];

export default formFieldsConfig;
