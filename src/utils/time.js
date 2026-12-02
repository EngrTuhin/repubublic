/**
 * Bangladesh Timezone (Asia/Dhaka - UTC+6) Utilities
 */

export function getBDDate(date = new Date()) {
  const bdTimeString = date.toLocaleString("en-US", { timeZone: "Asia/Dhaka" });
  return new Date(bdTimeString);
}

export function splitTime(date = new Date(), hour12 = true) {
  const bdDate = getBDDate(date);
  const h24 = bdDate.getHours();
  const h = hour12 ? h24 % 12 || 12 : h24;
  return {
    hours: hour12 ? String(h) : String(h).padStart(2, "0"),
    minutes: String(bdDate.getMinutes()).padStart(2, "0"),
    seconds: String(bdDate.getSeconds()).padStart(2, "0"),
    suffix: hour12 ? (h24 < 12 ? "AM" : "PM") : "",
  };
}

export function greeting(date = new Date()) {
  const bdDate = getBDDate(date);
  const h = bdDate.getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

export function formatLongDate(date = new Date()) {
  const bdDate = getBDDate(date);
  return bdDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
