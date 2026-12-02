"use client";

import React from "react";

export function Moon() {
  return (
    <div
      className="pointer-events-none absolute left-0 top-0 will-change-transform"
      style={{
        transform: "translate3d(var(--moon-x), var(--moon-y), 0)",
        opacity: "var(--moon-op)",
      }}
      aria-hidden="true"
    >
      <div className="relative -translate-x-1/2 -translate-y-1/2">
        <div
          className="h-[36vmin] w-[36vmin] rounded-full"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(196,216,255,0.42) 0%, rgba(150,180,240,0.14) 38%, transparent 68%)",
          }}
        />

        <div className="absolute inset-0 grid place-items-center">
          <div
            className="relative h-[6.4vmin] w-[6.4vmin] min-h-[40px] min-w-[40px] overflow-hidden rounded-full"
            style={{
              backgroundImage:
                "radial-gradient(circle at 34% 30%, #ffffff 0%, #e6ecf8 46%, #b9c4da 82%, #93a0bd 100%)",
              boxShadow:
                "0 0 3.4vmin 0.5vmin rgba(200,220,255,0.45), inset -3px -4px 8px rgba(40,56,92,0.35)",
            }}
          >
            <span
              className="absolute left-[16%] top-[22%] h-[26%] w-[30%] rounded-full"
              style={{ background: "rgba(130,145,175,0.28)", filter: "blur(2px)" }}
            />
            <span
              className="absolute left-[48%] top-[46%] h-[34%] w-[36%] rounded-full"
              style={{ background: "rgba(125,140,172,0.3)", filter: "blur(2.5px)" }}
            />
            <span
              className="absolute left-[28%] top-[66%] h-[16%] w-[18%] rounded-full"
              style={{ background: "rgba(120,136,168,0.26)", filter: "blur(1.5px)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
