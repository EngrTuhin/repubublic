"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Generic Reusable Modal Dialog Component
 *
 * @param {boolean} isOpen - Whether the modal is currently open
 * @param {function} onClose - Callback when modal is closed (backdrop, ESC, close button)
 * @param {string|React.ReactNode} [title] - Header title
 * @param {string|React.ReactNode} [description] - Header subtitle / description
 * @param {React.ReactNode} [icon] - Icon to display in the header
 * @param {string} [iconClassName] - Custom classes for the icon container
 * @param {"sm"|"md"|"lg"|"xl"|"2xl"|"3xl"|"4xl"|"full"|string} [size="md"] - Modal width preset or Tailwind max-w-* class
 * @param {boolean} [showCloseButton=true] - Whether to show the top-right close 'X' button
 * @param {boolean} [closeOnBackdropClick=true] - Whether clicking the background closes the modal
 * @param {boolean} [closeOnEsc=true] - Whether pressing Escape closes the modal
 * @param {string} [className] - Additional classes for the modal card container
 * @param {string} [bodyClassName] - Additional classes for the body wrapper
 * @param {React.ReactNode} [header] - Fully custom header replacement
 * @param {React.ReactNode} [footer] - Optional footer section
 * @param {React.ReactNode} children - Modal body content
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  icon,
  iconClassName,
  size = "md",
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEsc = true,
  className = "",
  bodyClassName = "",
  header,
  footer,
  children,
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle ESC key press
  useEffect(() => {
    if (!isOpen || !closeOnEsc) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeOnEsc, onClose]);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    "3xl": "max-w-3xl",
    "4xl": "max-w-4xl",
    full: "max-w-5xl",
  };

  const maxWidthClass = sizeClasses[size] || size;

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in duration-200"
      onClick={closeOnBackdropClick ? onClose : undefined}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          "bg-white rounded-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]",
          maxWidthClass,
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Custom Header or Default Header */}
        {header ? (
          header
        ) : title || icon || showCloseButton ? (
          <div className="px-6 py-5 flex items-center justify-between border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-3">
              {icon && (
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                    iconClassName || "bg-purple-100 text-purple-700"
                  )}
                >
                  {icon}
                </div>
              )}
              <div>
                {title && (
                  <h3 className="text-base font-black text-slate-900 tracking-tight leading-snug">
                    {title}
                  </h3>
                )}
                {description && (
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {description}
                  </p>
                )}
              </div>
            </div>

            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer ml-auto"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : null}

        {/* Modal Body */}
        <div className={cn("p-6 overflow-y-auto", bodyClassName)}>
          {children}
        </div>

        {/* Modal Footer (Optional) */}
        {footer && (
          <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export { Modal };
