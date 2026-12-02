"use client";

import { useEffect, useState } from "react";
import { computeCycleState, STATIC_TIME } from "@/utils/cycle";

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export function getBangladeshTimeRatio() {
  const bdString = new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" });
  const bdDate = new Date(bdString);
  const bdHours =
    bdDate.getHours() + bdDate.getMinutes() / 60 + bdDate.getSeconds() / 3600;

  const keyframes = [
    [0.0, 0.92],
    [2.0, 0.95],
    [5.0, 0.99],
    [5.25, 0.0],
    [6.0, 0.06],
    [12.0, 0.32],
    [17.5, 0.58],
    [18.0, 0.67],
    [19.0, 0.76],
    [22.0, 0.88],
    [24.0, 0.92],
  ];

  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const [h0, t0] = keyframes[i];
    const [h1, t1] = keyframes[i + 1];
    if (bdHours >= h0 && bdHours <= h1) {
      const p = (bdHours - h0) / (h1 - h0);
      return t0 + (t1 - t0) * p;
    }
  }

  return 0.67;
}

export function useDayNightCycle(ref, mode = "realtime", cycleSeconds = 90) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let size = { w: el.clientWidth || 1, h: el.clientHeight || 1 };

    const apply = (t) => {
      const vars = computeCycleState(t, size);
      for (const key of Object.keys(vars)) {
        el.style.setProperty(key, vars[key]);
      }
    };

    let frame = 0;
    let elapsed = 0;
    let last = 0;

    const observer = new ResizeObserver(() => {
      size = { w: el.clientWidth || 1, h: el.clientHeight || 1 };
      if (reduced) apply(STATIC_TIME);
    });
    observer.observe(el);

    if (reduced) {
      apply(STATIC_TIME);
      return () => observer.disconnect();
    }

    const loop = (now) => {
      if (mode === "realtime") {
        apply(getBangladeshTimeRatio());
      } else {
        if (last) elapsed += Math.min(now - last, 120);
        last = now;
        apply((elapsed / 1000 / (cycleSeconds || 90)) % 1);
      }
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        last = 0;
      } else {
        frame = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, [ref, mode, cycleSeconds, reduced]);

  return reduced;
}

export function useCompactScene() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < 768);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return compact;
}
