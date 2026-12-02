"use client";

import React, { useRef } from "react";
import { useCompactScene, useDayNightCycle } from "@/hooks/useDayNightCycle";
import { Sky } from "./Sky";
import { Sun } from "./Sun";
import { Moon } from "./Moon";
import { Stars } from "./Stars";
import { Clouds } from "./Clouds";
import { Birds } from "./Birds";
import { Horizon } from "./Horizon";

export function AnimatedBackground({ mode = "realtime", cycleSeconds = 90 }) {
  const sceneRef = useRef(null);
  const compact = useCompactScene();
  const reduced = useDayNightCycle(sceneRef, mode, cycleSeconds);

  return (
    <div
      ref={sceneRef}
      className="absolute inset-0 overflow-hidden"
      aria-hidden="true"
      style={{ contain: "strict" }}
    >
      <Sky />
      <Stars compact={compact} />
      <Sun />
      <Moon />
      <Clouds compact={compact} />
      {!compact && !reduced && <Birds />}
      <Horizon />

      <div
        className="absolute inset-0"
        style={{
          opacity: "var(--scrim-op)",
          backgroundImage:
            "linear-gradient(105deg, rgba(4,8,20,0.9) 0%, rgba(4,8,20,0.45) 48%, rgba(4,8,20,0.12) 100%)",
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "180px 180px",
          mixBlendMode: "overlay",
        }}
      />
    </div>
  );
}
