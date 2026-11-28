"use client";

import PageBuilder from "@/components/setup/PageBuilder";
import { useGlobal } from "@/hooks/useGlobal";
import { tableConfig } from "@/features/uw-clients/config";

export default function UwClientsSetupPage() {
  const state = useGlobal("v1/uw-clients");

  return (
    <PageBuilder
      tableConfig={tableConfig}
      state={state}
    />
  );
}
