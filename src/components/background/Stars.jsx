"use client";

import React, { useMemo } from "react";

function random(seed) {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

const TINTS = ["#ffffff", "#eaf1ff", "#cdd9ff", "#fff2dc", "#ffe3c4"];

export function Stars({ compact }) {
  const stars = useMemo(() => {
    const count = compact ? 60 : 170;
    return Array.from({ length: count }, (_, i) => {
      const brightness = Math.pow(random(i + 101), 2.2);
      const size = Number((0.8 + brightness * 2.1).toFixed(2));
      return {
        x: (random(i + 1) * 100).toFixed(2),
        y: (Math.pow(random(i + 21), 1.3) * 72).toFixed(2),
        size,
        delay: (random(i + 61) * 8).toFixed(2),
        duration: (3.2 + random(i + 81) * 5).toFixed(2),
        base: Number((0.25 + brightness * 0.75).toFixed(2)),
        color: TINTS[Math.floor(random(i + 131) * TINTS.length)],
      };
    });
  }, [compact]);

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ opacity: "var(--star-op)" }}
      aria-hidden="true"
    >
      <div
        className="absolute -left-[10%] top-[6%] h-[40%] w-[120%] -rotate-[14deg]"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 50% 50%, rgba(190,205,255,0.16) 0%, transparent 72%)",
          filter: "blur(14px)",
        }}
      />

      {stars.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full will-change-[opacity]"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: star.color,
            opacity: star.base,
            boxShadow:
              star.size > 2
                ? `0 0 ${(star.size * 2).toFixed(2)}px ${star.color}`
                : undefined,
            animation: `mp-twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
          }}
        />
      ))}

      <div className="absolute left-[8%] top-[8%]" style={{ opacity: "var(--night-op)" }}>
        <span
          className="block h-px w-[14vw] origin-left rounded-full will-change-transform"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.9) 100%)",
            animation: "mp-shoot 23s linear 7s infinite",
          }}
        />
      </div>
      <div className="absolute left-[54%] top-[4%]" style={{ opacity: "var(--night-op)" }}>
        <span
          className="block h-px w-[10vw] origin-left rounded-full will-change-transform"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(220,235,255,0.75) 100%)",
            animation: "mp-shoot 31s linear 18s infinite",
          }}
        />
      </div>
    </div>
  );
}
