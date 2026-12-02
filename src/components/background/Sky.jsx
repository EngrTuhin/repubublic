"use client";

import React from "react";

export function Sky() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, var(--sky-0) 0%, var(--sky-1) 26%, var(--sky-2) 52%, var(--sky-3) 76%, var(--sky-4) 100%)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          opacity: "var(--bloom-op)",
          backgroundImage:
            "radial-gradient(48vmax 42vmax at var(--bloom-x) var(--sun-y), var(--bloom-color) 0%, transparent 70%)",
          mixBlendMode: "screen",
        }}
      />

      <div
        className="absolute inset-x-0 bottom-0 h-[48%]"
        style={{
          opacity: "var(--haze-op)",
          backgroundImage:
            "linear-gradient(to top, var(--sky-4) 0%, transparent 100%)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(2,6,18,0.55) 100%)",
        }}
      />
    </>
  );
}
