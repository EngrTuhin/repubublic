"use client";

import React from "react";
import { usePrefersReducedMotion } from "@/hooks/useDayNightCycle";

const CLOUDS = [
  { top: "12%", left: "6%", scale: 1.45, duration: 168, delay: -24, opacity: 0.95, blur: 1, seed: 3, wisp: 26 },
  { top: "25%", left: "58%", scale: 0.95, duration: 124, delay: -78, opacity: 0.7, blur: 0.5, seed: 11, wisp: 18 },
  { top: "37%", left: "28%", scale: 2.0, duration: 214, delay: -146, opacity: 0.5, blur: 3, seed: 7, wisp: 34 },
  { top: "18%", left: "84%", scale: 0.72, duration: 104, delay: -50, opacity: 0.55, blur: 0, seed: 19, wisp: 14 },
  { top: "47%", left: "72%", scale: 1.3, duration: 186, delay: -118, opacity: 0.4, blur: 4, seed: 23, wisp: 30 },
];

function Cloud({ spec, still }) {
  const filterId = `mp-wisp-${spec.seed}`;

  return (
    <div
      className="absolute will-change-transform"
      style={{
        top: spec.top,
        left: still ? spec.left : 0,
        animation: still ? undefined : `mp-drift ${spec.duration}s linear ${spec.delay}s infinite`,
      }}
    >
      <div style={{ animation: still ? undefined : `mp-bob ${26 + spec.seed}s ease-in-out infinite` }}>
        <svg
          width={340 * spec.scale}
          height={140 * spec.scale}
          viewBox="0 0 340 140"
          style={{ opacity: spec.opacity, filter: `blur(${spec.blur}px)` }}
        >
          <defs>
            <filter id={filterId} x="-25%" y="-40%" width="150%" height="190%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012 0.028"
                numOctaves={4}
                seed={spec.seed}
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={spec.wisp}
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>

          <g filter={`url(#${filterId})`}>
            <g fill="var(--cloud-shade)" opacity="0.85">
              <ellipse cx="110" cy="92" rx="86" ry="22" />
              <ellipse cx="192" cy="88" rx="74" ry="20" />
              <ellipse cx="152" cy="80" rx="64" ry="26" />
            </g>
            <g fill="var(--cloud-lit)">
              <ellipse cx="104" cy="74" rx="78" ry="26" />
              <ellipse cx="160" cy="58" rx="58" ry="32" />
              <ellipse cx="216" cy="70" rx="66" ry="24" />
              <ellipse cx="138" cy="44" rx="34" ry="22" />
              <ellipse cx="192" cy="40" rx="26" ry="17" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function Clouds({ compact }) {
  const still = usePrefersReducedMotion();
  const specs = compact ? CLOUDS.slice(0, 2) : CLOUDS;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ opacity: "var(--cloud-op)" }}
      aria-hidden="true"
    >
      {specs.map((spec) => (
        <Cloud key={spec.seed} spec={spec} still={still} />
      ))}
    </div>
  );
}
