import React from "react";
import { Store, Clock } from "lucide-react";
import type { Vendor, Event } from "../types";

interface VendorsViewProps {
  event: Event;
  vendors: Vendor[];
  onRefresh: () => Promise<void>;
}

export const VendorsView: React.FC<VendorsViewProps> = ({ event }) => {
  return (
    <div className="space-y-8 page-transition">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)]">
            Vendor Directory
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-[65ch]">
            Vendor registry, quote tracking, and contract screening for {event.title}.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--accent)] text-xs font-semibold self-start sm:self-auto">
          <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Coming Soon</span>
        </span>
      </div>

      <div className="ui-card text-center max-w-xl mx-auto my-12 space-y-4">
        <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--primary)] flex items-center justify-center mx-auto">
          <Store className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h2 className="text-xl font-bold text-[var(--text)]">
          Vendor Management Coming Soon
        </h2>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          The Vendors module is not yet migrated to the Express + MongoDB backend. Event, Budget, and Tasks CRUD are fully active.
        </p>
      </div>
    </div>
  );
};
