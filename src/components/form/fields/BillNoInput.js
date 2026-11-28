"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import * as LucideIcons from "lucide-react";

/**
 * Splits a full bill number into its non-editable prefix and editable sequence.
 * Examples:
 *   "RIPLC/KAK/MV/0000040"    => prefix: "RIPLC/KAK/MV/",    seq: "0000040"
 *   "RIPLC/KAK/MV/CV/0000044" => prefix: "RIPLC/KAK/MV/CV/", seq: "0000044"
 *   "RIPLC/KAK/PAP/0000001"   => prefix: "RIPLC/KAK/PAP/",   seq: "0000001"
 *   "RIPLC/KAK/OMP/0000008"   => prefix: "RIPLC/KAK/OMP/",   seq: "0000008"
 *   "PROP-2026-00001"         => prefix: "PROP-2026-",       seq: "00001"
 */
export function splitBillNo(fullStr, fallbackPrefix = "RIPLC/KAK/MV/") {
  let cleanFallback = String(fallbackPrefix || "RIPLC/KAK/MV/").trim();
  if (cleanFallback && !cleanFallback.endsWith("/") && !cleanFallback.endsWith("-")) {
    cleanFallback += "/";
  }

  const str = String(fullStr || "").trim();
  if (!str) {
    return { prefix: cleanFallback, seq: "" };
  }

  const lastSlash = str.lastIndexOf("/");
  if (lastSlash !== -1) {
    return {
      prefix: str.substring(0, lastSlash + 1),
      seq: str.substring(lastSlash + 1),
    };
  }

  const lastHyphen = str.lastIndexOf("-");
  if (lastHyphen !== -1) {
    return {
      prefix: str.substring(0, lastHyphen + 1),
      seq: str.substring(lastHyphen + 1),
    };
  }

  return {
    prefix: cleanFallback,
    seq: str,
  };
}

export default function BillNoInput({
  label = "Bill No",
  name = "bill_no",
  placeholder = "e.g. 0000010",
  required = false,
  readOnly = false,
  disabled = false,
  error,
  className,
  prefix: fallbackPrefix = "RIPLC/KAK/MV/",
  module,
  hookData,
  register,
  validationRules,
  onChange,
  value,
  ...props
}) {
  const watchedValue = hookData?.watch ? hookData.watch(name) : (value ?? "");
  const currentValue = (watchedValue !== undefined && watchedValue !== null && watchedValue !== "")
    ? watchedValue
    : (value ?? "");

  const { prefix: parsedPrefix, seq: parsedSeq } = splitBillNo(currentValue, fallbackPrefix);

  const [activePrefix, setActivePrefix] = useState(parsedPrefix);
  const [localSeq, setLocalSeq] = useState(parsedSeq);
  const [uniqueError, setUniqueError] = useState("");
  const [isCheckingUnique, setIsCheckingUnique] = useState(false);
  const debounceTimerRef = useRef(null);

  useEffect(() => {
    if (parsedPrefix) {
      setActivePrefix(parsedPrefix);
    }
  }, [parsedPrefix]);

  useEffect(() => {
    setLocalSeq(parsedSeq);
  }, [parsedSeq]);

  const resolvedModule = module || (
    fallbackPrefix.includes("OMP") ? "omp" :
    fallbackPrefix.includes("PAP") || fallbackPrefix.includes("PA") ? "pa" : "motor"
  );

  const recordId = hookData?.id || hookData?.underwritingData?.id || "";

  // Real-time debounced uniqueness validation check against the database
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmedValue = String(currentValue || "").trim();
    const { seq: curSeq } = splitBillNo(trimmedValue, fallbackPrefix);

    // If sequence is empty or same as original initial record in edit mode, clear unique warning
    if (!curSeq) {
      setUniqueError("");
      setIsCheckingUnique(false);
      return;
    }

    const initialBillNo = hookData?.underwritingData?.bill_no;
    if (initialBillNo && trimmedValue === String(initialBillNo).trim()) {
      setUniqueError("");
      setIsCheckingUnique(false);
      return;
    }

    setIsCheckingUnique(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const apiBase = (process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");
        const token = typeof window !== "undefined"
          ? (localStorage.getItem("auth_token") || localStorage.getItem("token") || sessionStorage.getItem("token") || "")
          : "";

        const params = new URLSearchParams({
          bill_no: trimmedValue,
          module: resolvedModule,
        });
        if (recordId) {
          params.append("id", String(recordId));
        }

        const res = await fetch(`${apiBase}/v1/underwriting/check-bill-no?${params.toString()}`, {
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (res.ok) {
          const json = await res.json();
          if (json.is_unique === false) {
            const msg = json.message || "The bill number has already been taken.";
            setUniqueError(msg);
            if (hookData?.setError) {
              hookData.setError(name, { type: "unique", message: msg });
            }
          } else {
            setUniqueError("");
            if (hookData?.clearErrors && hookData?.formState?.errors?.[name]?.type === "unique") {
              hookData.clearErrors(name);
            }
          }
        }
      } catch (err) {
        console.warn("Bill number uniqueness check failed:", err);
      } finally {
        setIsCheckingUnique(false);
      }
    }, 450);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [currentValue, resolvedModule, recordId, fallbackPrefix, name, hookData]);

  useEffect(() => {
    if (!required && hookData?.clearErrors && hookData?.formState?.errors?.[name]?.type === "required") {
      hookData.clearErrors(name);
    }
  }, [required, name, hookData]);

  const handleSeqChange = (e) => {
    // Strip slashes to ensure the prefix delimiter remains clean and separated
    const newSeq = e.target.value.replace(/\//g, "").trim();
    setLocalSeq(newSeq);

    const prefixToUse = activePrefix || parsedPrefix || fallbackPrefix;
    const combined = newSeq ? `${prefixToUse}${newSeq}` : prefixToUse;

    if (hookData?.setValue) {
      hookData.setValue(name, combined, { shouldDirty: true, shouldValidate: true });
    }

    if (!newSeq && required) {
      if (hookData?.setError) {
        hookData.setError(name, { type: "required", message: "Sequence number is required." });
      }
    } else if (hookData?.clearErrors && hookData?.formState?.errors?.[name]?.type === "required") {
      hookData.clearErrors(name);
    }

    if (typeof onChange === "function") {
      onChange({ target: { name, value: combined } });
    }
  };

  const displayPrefix = activePrefix || parsedPrefix || fallbackPrefix;
  const activeError = error?.message || (typeof error === "string" ? error : "") || uniqueError;

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label
          htmlFor={name}
          className="block text-xs font-bold text-slate-700 mb-1 select-none flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </span>
          {isCheckingUnique && (
            <span className="text-[10px] text-blue-500 font-normal flex items-center gap-1">
              <LucideIcons.Loader2 className="w-3 h-3 animate-spin" /> Checking availability...
            </span>
          )}
        </label>
      )}

      <div
        className={cn(
          "flex items-stretch rounded-lg border bg-white overflow-hidden transition shadow-2xs",
          disabled || readOnly
            ? "bg-slate-50 border-slate-200 cursor-not-allowed opacity-80"
            : activeError
            ? "border-red-500 ring-2 ring-red-100"
            : "border-gray-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
        )}
      >
        {/* Non-editable Prefix Segment */}
        <div
          title="Bill Number Prefix (Non-editable)"
          className="flex items-center px-2.5 py-1.5 bg-slate-100 text-slate-700 border-r border-slate-200 text-xs font-mono font-bold select-none whitespace-nowrap cursor-default"
        >
          <span>{displayPrefix}</span>
        </div>

        {/* Editable Sequence Number Segment */}
        <input
          id={name}
          type="text"
          value={localSeq}
          onChange={handleSeqChange}
          placeholder={placeholder}
          disabled={disabled || readOnly}
          className="w-full px-2.5 py-1.5 text-xs font-mono font-bold text-gray-900 bg-transparent outline-none focus:outline-none placeholder:text-gray-400 placeholder:font-normal"
          {...props}
        />

        {isCheckingUnique && (
          <div className="flex items-center px-2 text-slate-400">
            <LucideIcons.Loader2 className="w-3.5 h-3.5 animate-spin" />
          </div>
        )}
      </div>

      {/* Hidden input to link with React Hook Form registration */}
      {register && (
        <input
          type="hidden"
          {...register(name, {
            ...validationRules,
            validate: {
              ...(validationRules?.validate || {}),
              hasSequence: (val) => {
                if (!required) return true;
                const trimmed = String(val || "").trim();
                const { seq } = splitBillNo(trimmed, fallbackPrefix);
                if (!trimmed || trimmed.endsWith("/") || !seq || !seq.trim()) {
                  return "A bill number sequence is required.";
                }
                return true;
              },
            },
          })}
        />
      )}

      {activeError && (
        <p className="mt-1 text-xs text-red-500 font-medium">
          {activeError}
        </p>
      )}
    </div>
  );
}
