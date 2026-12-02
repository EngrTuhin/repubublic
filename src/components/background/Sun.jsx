"use client";

import React from "react";

export function Sun() {
  return (
    <div
      className="pointer-events-none absolute left-0 top-0 will-change-transform"
      style={{
        transform: "translate3d(var(--sun-x), var(--sun-y), 0)",
        opacity: "var(--sun-op)",
      }}
      aria-hidden="true"
    >
      <div
        className="relative"
        style={{
          transform:
            "translate(-50%, -50%) scale(calc(var(--sun-scale)), calc(var(--sun-scale) * var(--sun-squash)))",
        }}
      >
        <div
          className="h-[52vmin] w-[52vmin] rounded-full"
          style={{
            backgroundImage:
              "radial-gradient(circle, var(--sun-core) 0%, transparent 58%)",
            opacity: 0.35,
          }}
        />

        <div className="absolute inset-0 grid place-items-center">
          <div
            className="h-[20vmin] w-[20vmin] rounded-full"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--sun-core) 0%, transparent 66%)",
              opacity: 0.6,
            }}
          />
        </div>

        <div className="absolute inset-0 grid place-items-center">
          <div
            className="h-[7.4vmin] w-[7.4vmin] min-h-[46px] min-w-[46px] rounded-full"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 46%, #ffffff 0%, var(--sun-core) 62%, var(--sun-core) 100%)",
              boxShadow: "0 0 3vmin 0.6vmin var(--sun-core)",
              filter: "blur(0.4px)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
