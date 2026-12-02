"use client";

import React from "react";

export function Horizon() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%]" aria-hidden="true">
      <div
        className="absolute inset-x-0 top-[18%] h-[30%]"
        style={{
          opacity: "var(--haze-op)",
          backgroundImage: "linear-gradient(to top, var(--sky-4) 0%, transparent 100%)",
        }}
      />

      <svg
        className="absolute inset-x-0 bottom-0 h-full w-full"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
      >
        <path
          d="M0 150 L96 118 L168 138 L262 92 L342 126 L432 84 L520 128 L618 96 L714 134 L806 104 L904 140 L1000 108 L1096 146 L1198 112 L1300 150 L1380 126 L1440 148 V420 H0 Z"
          fill="var(--ridge-far)"
          opacity="0.6"
        />
        <path
          d="M0 196 L108 168 L204 192 L316 146 L418 186 L534 152 L648 196 L764 160 L880 198 L996 166 L1112 204 L1226 172 L1340 200 L1440 182 V420 H0 Z"
          fill="var(--ridge-far)"
          opacity="0.9"
        />
        <path
          d="M0 244 L124 220 L238 250 L360 214 L486 252 L612 220 L742 256 L868 226 L998 258 L1124 228 L1254 256 L1360 236 L1440 250 V420 H0 Z"
          fill="var(--ridge-near)"
        />
        <rect x="0" y="292" width="1440" height="128" fill="var(--water)" />
        <rect x="0" y="292" width="1440" height="3" fill="var(--sky-4)" opacity="0.35" />
      </svg>

      <div
        className="absolute inset-x-0 bottom-0 h-[30%] overflow-hidden"
        style={{ opacity: "var(--refl-op)" }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(26% 130% at var(--bloom-x) 0%, var(--bloom-color) 0%, transparent 72%)",
            mixBlendMode: "screen",
          }}
        />
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 1px, transparent 1px, transparent 7px)",
            animation: "mp-shimmer 9s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  );
}
