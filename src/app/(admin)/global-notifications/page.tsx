"use client";

import PageBuilder from "@/components/setup/PageBuilder";
import { useGlobal } from "@/hooks/useGlobal";
import {
  tableConfig,
  formConfig,
  formFieldsConfig,
} from "@/features/global-notifications/config";
import { usePushGlobalNotificationMutation } from "@/features/api/globalSetupApi";
import toast from "react-hot-toast";

export default function GlobalNotificationsPage() {
  const state = useGlobal("v1/global-notifications", {
    defaultValues: {
      type: "commercial",
      category: "motor",
      status: 1,
    },
    transformSubmitData: (data: any) => ({
      ...data,
      type: data.type || "commercial",
    }),
  });
  const [pushNotification] = usePushGlobalNotificationMutation();

  const handlePushNotification = async (row: any) => {
    if (!row.status) {
      toast.error("Cannot push an inactive notification. Please activate it first.");
      return;
    }

    if (!window.confirm(`Push "${row.title}" to subscribed users?`)) {
      return;
    }

    const toastId = toast.loading("Scheduling push broadcast...");
    try {
      const res = await pushNotification({ id: row.id }).unwrap();
      toast.success(res?.message || "Notification push scheduled successfully!", { id: toastId });
      state.refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || "Failed to push notification", { id: toastId });
    }
  };

  return (
    <PageBuilder
      tableConfig={tableConfig}
      formConfig={formConfig}
      formFieldsConfig={formFieldsConfig}
      state={{ ...state, handlePushNotification }}
    />
  );
}
