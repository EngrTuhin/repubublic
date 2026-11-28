export const formConfig = {
  modalWidth: "max-w-4xl",

  fields: [
    {
      name: "title",
      label: "Notification Title",
      type: "text",
      required: true,
      placeholder: "e.g. Special Discount on Motor Insurance Policies",
      colSpan: "col-span-12",
    },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      defaultValue: "motor",
      options: [
        { value: "motor", label: "Motor Insurance (MOTOR)" },
        { value: "omp", label: "Overseas Mediclaim (OMP)" },
        { value: "pa", label: "Personal Accident (PA)" },
      ],
      colSpan: "col-span-12 md:col-span-6",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      defaultValue: 1,
      options: [
        { value: 1, label: "Active" },
        { value: 0, label: "Inactive" },
      ],
      colSpan: "col-span-12 md:col-span-6",
    },
    {
      name: "description",
      label: "Notification Description / Message",
      type: "textarea",
      required: true,
      rows: 4,
      placeholder: "Enter the notification body text that will be displayed in push notifications and user notification history...",
      colSpan: "col-span-12",
    },
  ],
};

export const formFieldsConfig = formConfig.fields;
