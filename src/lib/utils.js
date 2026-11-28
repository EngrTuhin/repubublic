// Formatting helpers and utility functions
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Format number in South Asian / Bangladeshi format (e.g. 1,00,000.00)
 */
export function formatAmount(amount, decimals = 2) {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return "0.00";
  }
  return Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format currency with BDT prefix in Bangladeshi format (e.g. BDT 1,00,000.00)
 */
export function formatCurrency(amount, currency = "BDT") {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return `${currency} 0.00`;
  }
  return `${currency} ${formatAmount(amount, 2)}`;
}

export function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getFilterParams(param = false) {
  if (typeof window === "undefined") {
    return param ? null : {};
  }
  const url = new URL(window.location.href);
  if (!param) {
    return Object.fromEntries(url.searchParams.entries());
  }

  return url.searchParams.get(param);
}

