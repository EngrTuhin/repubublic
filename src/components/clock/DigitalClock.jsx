"use client";

import React from "react";
import { splitTime } from "@/utils/time";

export function DigitalClock({
  now,
  hour12 = true,
  size = "hero",
  align = "center",
}) {
  const { hours, minutes, seconds, suffix } = splitTime(now, hour12);

  const fontSize =
    size === "hero"
      ? "clamp(4.25rem, 15vw, 9rem)"
      : "clamp(2.75rem, 9vw, 4.75rem)";

  return (
    <div
      className={`flex items-end gap-3 sm:gap-4 ${
        align === "center" ? "justify-center" : "justify-start"
      }`}
      role="timer"
      aria-live="off"
      suppressHydrationWarning
    >
      <span
        className="font-semibold leading-none tracking-[-0.03em] text-white [text-shadow:0_6px_40px_rgba(2,6,23,0.55)]"
        style={{ fontSize, fontVariantNumeric: "tabular-nums" }}
        suppressHydrationWarning
      >
        {hours}
        <span className="mx-1 text-white/45">:</span>
        {minutes}
      </span>

      <span
        className={`flex flex-col items-start gap-1 ${
          size === "hero"
            ? "pb-[clamp(0.6rem,2vw,1.4rem)]"
            : "pb-[clamp(0.3rem,1vw,0.6rem)]"
        }`}
      >
        <span
          className={`font-medium leading-none text-indigo-200 ${
            size === "hero" ? "text-lg sm:text-xl" : "text-sm"
          }`}
          style={{ fontVariantNumeric: "tabular-nums" }}
          suppressHydrationWarning
        >
          {seconds}
        </span>
        {suffix && (
          <span
            className="text-[11px] font-semibold tracking-[0.18em] text-white/70"
            suppressHydrationWarning
          >
            {suffix}
          </span>
        )}
      </span>
    </div>
  );
}
