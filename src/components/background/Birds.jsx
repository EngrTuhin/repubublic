"use client";

import React from "react";

const FLOCK = [
  { x: 0, y: 0, scale: 1 },
  { x: 26, y: 14, scale: 0.8 },
  { x: 48, y: -8, scale: 0.68 },
];

export function Birds() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ opacity: "var(--bird-op)" }}
      aria-hidden="true"
    >
      <div
        className="absolute left-0 top-[24%] will-change-transform"
        style={{ animation: "mp-drift 78s linear -12s infinite" }}
      >
        <div className="relative h-10 w-24">
          {FLOCK.map((bird, i) => (
            <svg
              key={i}
              className="absolute will-change-transform"
              style={{
                left: bird.x,
                top: bird.y,
                transform: `scale(${bird.scale})`,
                animation: `mp-flap ${1.1 + i * 0.22}s ease-in-out ${i * 0.18}s infinite`,
              }}
              width="18"
              height="10"
              viewBox="0 0 18 10"
              fill="none"
            >
              <path
                d="M1 8C4 8 6.5 1.5 9 1.5S14 8 17 8"
                stroke="rgba(28,36,54,0.8)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
