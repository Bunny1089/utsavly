import React, { useEffect } from "react";
import { X, Sparkles, Clock } from "lucide-react";
import type { Event } from "../types";

interface CopilotSlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
  onRefresh: () => Promise<void>;
}

export const CopilotSlideOver: React.FC<CopilotSlideOverProps> = ({
  isOpen,
  onClose,
  event
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
      <div
        className="w-full sm:w-[420px] bg-[var(--surface)] border-l border-[var(--border)] h-full flex flex-col shadow-2xl transition-transform duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Planner Copilot"
      >
        <div className="p-4 sm:p-5 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--primary)]">
              <Sparkles className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">
                Planner Copilot
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {event.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Copilot"
            className="p-1.5 rounded-[8px] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--accent)] flex items-center justify-center">
            <Clock className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <span className="px-2.5 py-1 rounded-[6px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--accent)] text-xs font-semibold">
            Coming Soon
          </span>
          <h3 className="text-lg font-bold text-[var(--text)]">
            Planner Copilot Coming Soon
          </h3>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-xs">
            AI assistant actions are not yet migrated to the Express + MongoDB backend. Use the Dashboard, Budget, and Timeline tabs to manage your celebration.
          </p>
        </div>
      </div>
    </div>
  );
};
