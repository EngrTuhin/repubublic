"use client";

import React, { useState, useEffect } from "react";
import PageBuilder from "@/components/setup/PageBuilder";
import { useGlobal } from "@/hooks/useGlobal";
import apiClient from "@/lib/apiClient";
import { tableConfig, formFieldsConfig } from "@/features/designations/config";

export default function DesignationsSetupPage() {
  const [selectedDept, setSelectedDept] = useState("");
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    async function loadDepartments() {
      try {
        const res = await apiClient.get("v1/departments?all=1");
        const json = await res.json();
        if (json?.success) setDepartments(json.data || []);
      } catch (err) {
        console.error("Failed to load departments:", err);
      }
    }
    loadDepartments();
  }, []);

  const state = useGlobal("v1/designations", {
    queryParams: {
      department_id: selectedDept || undefined,
    },
  });

  return (
    <PageBuilder
      tableConfig={tableConfig}
      formFieldsConfig={formFieldsConfig}
      state={state}
      filterControls={() => (
        <select
          value={selectedDept}
          onChange={(e) => {
            setSelectedDept(e.target.value);
            state.setPage(1);
          }}
          className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 cursor-pointer shadow-2xs"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      )}
    />
  );
}
