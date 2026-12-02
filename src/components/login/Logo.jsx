"use client";

import React, { useState } from "react";

export function Logo({
  size = "md",
  withWordmark = true,
  companyName = "",
  logoUrl = "",
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const showImage = Boolean(logoUrl) && !imgFailed;

  return (
    <div className="flex items-center gap-3">
      <div
        className={`${box} grid shrink-0 place-items-center rounded-xl bg-white/12 ring-1 ring-inset ring-white/25 overflow-hidden p-1.5`}
      >
        {showImage ? (
          <img
            src={logoUrl}
            alt={companyName || "Logo"}
            className="w-full h-full object-contain rounded-md"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <svg
            viewBox="0 0 24 24"
            className={size === "sm" ? "h-5 w-5" : "h-6 w-6"}
            fill="none"
            role="img"
            aria-label={companyName || "Logo"}
          >
            <path
              d="M12 2.5 21 8.2v7.6L12 21.5 3 15.8V8.2L12 2.5Z"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M12 7.6 16.6 12 12 16.4 7.4 12 12 7.6Z" fill="#ffffff" />
          </svg>
        )}
      </div>
      {withWordmark && companyName && (
        <span className="text-[15px] font-semibold tracking-[0.14em] text-white uppercase">
          {companyName}
        </span>
      )}
    </div>
  );
}
