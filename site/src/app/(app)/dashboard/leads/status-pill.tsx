import { cn } from "@/lib/utils";
import { type LeadStatus } from "@/lib/leads/types";

const STATUS_META: Record<LeadStatus, { label: string; classes: string }> = {
  new: { label: "New", classes: "bg-blue-100 text-blue-800" },
  pending_payment: {
    label: "Pending Payment",
    classes: "bg-amber-100 text-amber-800",
  },
  awaiting_reply: {
    label: "Awaiting Reply",
    classes: "bg-orange-100 text-orange-800",
  },
  in_communication: {
    label: "In Communication",
    classes: "bg-violet-100 text-violet-800",
  },
  booking: { label: "Booking", classes: "bg-emerald-100 text-emerald-800" },
  on_hold: { label: "On Hold", classes: "bg-neutral-200 text-neutral-700" },
  closed: { label: "Closed", classes: "bg-neutral-100 text-neutral-500" },
};

export function StatusPill({ status }: { status: LeadStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        meta.classes,
      )}
    >
      {meta.label}
    </span>
  );
}
