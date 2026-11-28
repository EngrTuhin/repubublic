export const formFieldsConfig = [
  {
    name: "name",
    label: "Department Name",
    type: "text",
    required: true,
    placeholder: "e.g. Underwriting",
    colSpan: "col-span-12",
  },
  {
    name: "code",
    label: "Code",
    type: "text",
    required: false,
    placeholder: "e.g. UW",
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
  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: false,
    placeholder: "Optional brief description...",
    colSpan: "col-span-12",
  },
];

export default formFieldsConfig;
