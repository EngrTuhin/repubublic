"use client";

import React from "react";

export default function AdminFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="h-9 shrink-0 bg-white/80 backdrop-blur-md border-t border-slate-200/80 px-4 md:px-6 flex items-center justify-between text-[11px] text-slate-500 font-medium select-none z-20">
      <div className="flex items-center gap-1 truncate">
        <span>© {currentYear}</span>
        <span className="font-semibold text-slate-700 truncate">
          DATADSS LTD.
        </span>
        <span className="hidden sm:inline">All rights reserved.</span>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-slate-400 shrink-0">
        <span className="hidden md:inline font-medium">
          Underwriting & Management Portal
        </span>
        <span
          className="w-1.5 h-1.5 rounded-full bg-emerald-500"
          title="System Operational"
        />
      </div>
    </footer>
  );
}
